import { calendarDay } from '../../../shared/zentaoWorkdays';

export interface Task {
    taskId: number;
    title: string;
    isParent: boolean;
    isChild: boolean;
    started?: string;
    finished: string;
    from: string;
    to: string;
    estimated?: boolean;
    consumed: number;
}

export interface MonthRecords {
    account: string;
    latest: string | null;
    tasks: Task[];
    missingDates: { started: number; finishedTaskIds: number[] };
}

export const firstYear = 2020;
export const lastYear = 2030;
export const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
const lunarFormat = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Shanghai',
});

export function lunarLabel(key: string) {
    const parts = lunarFormat.formatToParts(new Date(key + 'T04:00:00Z'));
    const day = Number(parts.find((part) => part.type === 'day').value);
    if (day === 1) return parts.find((part) => part.type === 'month').value;
    if (day % 10 === 0) return ['初十', '二十', '三十'][day / 10 - 1];
    return ['初', '十', '廿'][Math.floor(day / 10)] + '一二三四五六七八九'[(day - 1) % 10];
}

export function dateKey(year: number, month: number, day: number) {
    return new Date(Date.UTC(year, month - 1, day, 12)).toISOString().slice(0, 10);
}

// 补齐首尾两周，保留相邻月份落在当前网格内的任务
export function getCalendarWeeks(month: string) {
    const [year, number] = month.split('-').map(Number);
    const offset = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;
    const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
    return Array.from({ length: Math.ceil((offset + length) / 7) }, (_, week) =>
        Array.from({ length: 7 }, (unused, column) =>
            dateKey(year, number, week * 7 + column - offset + 1)
        )
    );
}

export function tasksByDate(weeks: string[][], tasks: Task[]) {
    const days: Record<string, Task[]> = {};
    weeks.forEach((week) =>
        week.forEach((key) => {
            const work = calendarDay(key).work;
            days[key] = tasks.filter(
                (task) => task.from <= key && key <= task.to && (!task.estimated || work)
            );
        })
    );
    return days;
}

interface Segment {
    task: Task;
    start: number;
    end: number;
    lane: number;
}

// 只合并同一周内连续的任务日期，重叠的区间放入不同的行
export function weekSegments(keys: string[], days: Record<string, Task[]>) {
    const segments: Segment[] = [];
    const lastByTask = new Map<number, Segment>();
    keys.forEach((key, column) =>
        days[key].forEach((task) => {
            const last = lastByTask.get(task.taskId);
            if (last && last.end === column - 1) {
                last.end = column;
            } else {
                const segment = { task, start: column, end: column, lane: 0 };
                lastByTask.set(task.taskId, segment);
                segments.push(segment);
            }
        })
    );
    const ends: number[] = [];
    segments.forEach((segment) => {
        const free = ends.findIndex((end) => end < segment.start);
        segment.lane = free < 0 ? ends.length : free;
        ends[segment.lane] = segment.end;
    });
    return segments;
}

export const taskUrl = (id: number) =>
    'http://zenpms.dtstack.cn/zentao/task-view-' + Number(id) + '.html';

export function taskDates(task: Task) {
    return task.estimated
        ? `推算开始 ${task.from} · 实际完成 ${task.finished} · 总计消耗 ${task.consumed} 小时`
        : `实际开始 ${task.started} · 实际完成 ${task.finished}`;
}
