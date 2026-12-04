const { Service } = require('egg');
const { arrangements, calendarDay } = require('../shared/zentaoWorkdays');
// 从实际完成日向前扣减工时，只使用已知的工作日
function estimateTaskRange(finished, consumed) {
    let remainingDays = Math.ceil(Number(consumed) / 8);
    if (!Number.isFinite(remainingDays) || remainingDays < 1) return null;

    const date = new Date(finished.slice(0, 10) + 'T00:00:00Z');
    let lastWorkday;
    while (remainingDays > 0) {
        const key = date.toISOString().slice(0, 10);
        const { work } = calendarDay(key);
        if (work === null) return null;
        if (work) {
            if (!lastWorkday) lastWorkday = key;
            remainingDays--;
            if (!remainingDays) return { from: key, to: lastWorkday };
        }
        date.setUTCDate(date.getUTCDate() - 1);
    }
    return null;
}

class ZentaoCalendarService extends Service {
    async monthRecords(account, month) {
        // 仅将字符范围已校验的账号插入固定查询模板
        if (typeof account !== 'string' || !/^[a-zA-Z0-9_.@-]{1,64}$/.test(account)) {
            this.ctx.throw(400, '请输入有效的禅道账号');
        }
        if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            this.ctx.throw(400, '月份格式无效');
        }
        const [year, monthNumber] = month.split('-').map(Number);
        if (year < 2000 || year > 2099) this.ctx.throw(400, '年份超出查询范围');

        // 扩展到日历显示的完整周，结束边界取最后一周之后的周一
        const start = new Date(Date.UTC(year, monthNumber - 1, 1));
        const end = new Date(Date.UTC(year, monthNumber, 1));
        const monthStart = `${month}-01`;
        const monthEnd = end.toISOString().slice(0, 10);
        start.setUTCDate(1 - ((start.getUTCDay() + 6) % 7));
        end.setUTCDate(1 + ((8 - end.getUTCDay()) % 7));
        const gridStart = start.toISOString().slice(0, 10);
        const gridEnd = end.toISOString().slice(0, 10);

        const knownYears = Object.keys(arrangements).map(Number);
        const estimateEnd =
            gridEnd > `${Math.min(...knownYears)}-01-01`
                ? `${Math.max(...knownYears) + 1}-01-01`
                : gridStart;

        // 按完成人、缺少完成人时的指派人以及多人任务成员匹配账号
        const owner = `(t.finishedBy='${account}'
        or (coalesce(t.finishedBy,'')='' and t.assignedTo='${account}')
        or exists (select 1 from zt_team m where m.type='task'
                   and m.root=t.id and m.account='${account}'))`;
        const valid = `t.realStarted >= '1000-01-01' and t.finishedDate >= t.realStarted`;
        const [user] = await this.selectRows(`
        select u.account, (select date_format(max(t.finishedDate), '%Y-%m-%d')
          from zt_task t where t.deleted='0' and t.finishedDate >= '1000-01-01' and ${owner}) as latest
        from zt_user u where u.account='${account}' limit 1
    `);
        if (!user) this.ctx.throw(404, '未找到该禅道账号，请检查拼写');
        // 同时查询之后完成且有耗时的任务，保留倒推后与当前日历相交的区间
        // 父任务根据全部未删除的子任务判断，不受当前账号与月份限制
        const rows = await this.selectRows(`
        select t.id as taskId, t.name as title, t.consumed, (t.parent > 0) as isChild,
               exists (select 1 from zt_task c where c.parent=t.id and c.deleted='0') as isParent,
               case when t.realStarted >= '1000-01-01'
                 then date_format(t.realStarted,'%Y-%m-%d') end as started,
               case when t.finishedDate >= '1000-01-01'
                 then date_format(t.finishedDate,'%Y-%m-%d %H:%i:%s') end as finished
        from zt_task t where t.deleted='0' and ${owner}
          and (
            (${valid} and t.realStarted < '${gridEnd}' and t.finishedDate >= '${gridStart}')
            or ((t.realStarted is null or t.realStarted < '1000-01-01')
                and ((t.finishedDate >= '${monthStart}' and t.finishedDate < '${monthEnd}')
                     or (t.consumed > 0 and t.finishedDate >= '${gridStart}' and t.finishedDate < '${estimateEnd}')))
            or (t.status not in ('wait', 'cancel')
                and (t.finishedDate is null or t.finishedDate < '1000-01-01')
                and t.realStarted >= '${monthStart}' and t.realStarted < '${monthEnd}')
          )
        order by t.realStarted, t.id
    `);
        const tasks = [];
        const missingDates = { started: 0, finishedTaskIds: [] };
        for (const task of rows) {
            task.consumed = Number(task.consumed) || 0;
            task.isParent = Number(task.isParent) === 1;
            task.isChild = Number(task.isChild) === 1;
            if (task.started && task.finished) {
                tasks.push({ ...task, from: task.started, to: task.finished.slice(0, 10) });
            } else if (task.finished) {
                const range = estimateTaskRange(task.finished, task.consumed);
                if (range && range.from < gridEnd && range.to >= gridStart) {
                    tasks.push({ ...task, ...range, estimated: true });
                } else if (!range && task.finished.startsWith(month)) {
                    missingDates.started++;
                }
            } else {
                missingDates.finishedTaskIds.push(task.taskId);
            }
        }
        tasks.sort((a, b) => a.from.localeCompare(b.from) || a.taskId - b.taskId);
        return {
            ...user,
            month,
            tasks,
            missingDates: { ...missingDates, finished: missingDates.finishedTaskIds.length },
        };
    }

    // 仅重试网关的临时 502 错误，保留原日历的只读查询和超时行为
    async selectRows(sql) {
        for (let attempt = 0; attempt < 2; attempt++) {
            try {
                const response = await this.ctx.curl(this.config.zentaoCalendar.queryUrl, {
                    method: 'POST',
                    contentType: 'json',
                    dataType: 'json',
                    timeout: 15000,
                    data: { sql },
                });
                if (response.status === 502 && attempt === 0) continue;
                if (
                    response.status === 200 &&
                    response.data &&
                    response.data.code === 200 &&
                    Array.isArray(response.data.data)
                ) {
                    return response.data.data;
                }
                this.ctx.logger.warn('禅道工作日历查询失败，网关状态 %s', response.status);
            } catch (err) {
                // 代理可能返回非 JSON 的 502 页面
                if (attempt === 0 && err.status === 502) continue;
                this.ctx.logger.warn('禅道工作日历连接失败 %s', err.code || err.name);
            }
            break;
        }
        this.ctx.throw(502, '禅道接口暂时不可用，请稍后重试');
    }
}
module.exports = ZentaoCalendarService;
