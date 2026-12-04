const { test } = require('node:test');
const assert = require('node:assert/strict');
const ZentaoCalendar = require('../app/service/zentaoCalendar');
const { calendarDay } = require('../app/shared/zentaoWorkdays');

test('缺少开始时间时按每八小时一个工作日回推，保留调休和跨月区间', async () => {
    const queries = [];
    const service = Object.create(ZentaoCalendar.prototype);
    service.selectRows = async (query) => {
        queries.push(query);
        if (queries.length === 1) return [{ account: 'demo', latest: '2026-10-12' }];
        return [
            {
                taskId: 1,
                started: null,
                finished: '2026-10-12 18:00:00',
                consumed: 40,
                isParent: 1,
            },
            { taskId: 2, started: null, finished: '2026-09-18 18:00:00', consumed: 0 },
            { taskId: 3, started: '2026-09-16', finished: null },
        ];
    };
    const result = await service.monthRecords('demo', '2026-09');
    assert.equal(result.tasks.length, 1);
    const [task] = result.tasks;
    assert.equal(task.from, '2026-09-30');
    assert.equal(task.to, '2026-10-12');
    assert.equal(task.isParent, true);
    assert.equal(task.estimated, true);
    assert.equal(calendarDay('2026-10-10').work, true);
    assert.equal(calendarDay('2026-10-01').work, false);
    assert.deepEqual(result.missingDates, { started: 1, finished: 1, finishedTaskIds: [3] });
    assert.match(queries[1], /2026-08-31/);
    assert.match(queries[1], /2026-10-05/);
});

test('调休安排未知时不推算任务区间', async () => {
    const service = Object.create(ZentaoCalendar.prototype);
    let result = [{ account: 'demo' }];
    service.selectRows = async () => {
        const rows = result;
        result = [{ taskId: 1, finished: '2028-06-10', consumed: 8 }];
        return rows;
    };
    const records = await service.monthRecords('demo', '2028-06');
    assert.deepEqual(records.tasks, []);
    assert.equal(records.missingDates.started, 1);
});
