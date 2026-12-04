import * as React from 'react';

import { arrangements, calendarDay } from '../../../shared/zentaoWorkdays';
import { MonthRecords, Task, taskDates, taskUrl } from './calendar';
import { TaskLabel } from './MonthGrid';

const uncoveredDateFormat = new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'Asia/Shanghai',
});

interface Props {
    today: string;
    month: string;
    selected: string;
    days: Record<string, Task[]>;
    records?: MonthRecords;
    error?: string;
    loading: boolean;
    retry: () => void;
    go: (key: string, select?: boolean) => void;
    clear: () => void;
}

// 有查询结果时，指标支持鼠标悬停和键盘聚焦查看说明
function MetricWithTooltip({
    label,
    value,
    tooltipId,
    children,
}: {
    label: string;
    value?: number | string;
    tooltipId: string;
    children: React.ReactNode;
}) {
    const content = (
        <>
            <b>{value ?? '—'}</b>
            <span>{label}</span>
        </>
    );
    if (value === undefined) return <div>{content}</div>;
    return (
        <div className="metric-with-tooltip">
            <button className="metric-trigger" type="button" aria-describedby={tooltipId}>
                {content}
            </button>
            <div className="metric-tooltip" id={tooltipId} role="tooltip">
                {children}
            </div>
        </div>
    );
}

export default function CalendarDetails({
    today,
    month,
    selected,
    days,
    records,
    error,
    loading,
    retry,
    go,
    clear,
}: Props) {
    // 工作日覆盖只统计本月已过日期，任务数和总工时按本月日历中的任务编号去重
    const keys = Object.keys(days).filter((key) => key.startsWith(month));
    const workdays = keys.filter((key) => calendarDay(key).work);
    const elapsed = workdays.filter((key) => key <= today);
    const uncovered = elapsed.filter((key) => !days[key].length);
    const covered = elapsed.length - uncovered.length;
    const hoursByTask = new Map<number, number>();
    keys.forEach((key) => days[key].forEach((task) => hoursByTask.set(task.taskId, task.consumed)));
    const totalHours = Array.from(hoursByTask.values()).reduce((sum, hours) => sum + hours, 0);
    const known = Boolean(arrangements[month.slice(0, 4)]);
    const missing = records && records.missingDates;
    const rows = days[selected] || [];
    const date = selected && new Date(selected + 'T12:00:00Z');
    const estimate = records && records.tasks.some((task) => task.estimated);
    let details: React.ReactNode;
    if (error) {
        details = (
            <div role="alert">
                {error}{' '}
                <button type="button" className="text-button" onClick={retry}>
                    重新查询
                </button>
            </div>
        );
    } else if (loading || !records || !selected || !rows.length) {
        let message = '请输入禅道账号查询任务';
        if (loading) message = '正在查询…';
        else if (records && !selected) message = '点击具体日期查看任务';
        else if (records) message = selected > today ? '尚未到这一天' : '当天无任务覆盖';
        details = <p className="message">{message}</p>;
    } else {
        details = (
            <>
                <p className="muted">{rows.length} 项任务覆盖当天</p>
                <ul>
                    {rows.map((task) => (
                        <li key={task.taskId}>
                            <small>
                                <TaskLabel task={task} /> · {taskDates(task)}
                            </small>
                            <a href={taskUrl(task.taskId)} target="_blank" rel="noreferrer">
                                {task.title || '查看任务'}
                            </a>
                        </li>
                    ))}
                </ul>
            </>
        );
    }
    return (
        <aside>
            <section className="card summary-panel">
                <h3>本月概览</h3>
                <div className="metrics">
                    <div>
                        <b>{records ? hoursByTask.size : '—'}</b>
                        <span>本月任务数</span>
                    </div>
                    <MetricWithTooltip
                        label="任务总工时"
                        value={records ? totalHours.toLocaleString('zh-CN') : undefined}
                        tooltipId="zentao-average-hours"
                    >
                        <div>
                            {hoursByTask.size
                                ? `任务平均工时：${(totalHours / hoursByTask.size).toLocaleString(
                                      'zh-CN',
                                      { maximumFractionDigits: 2 }
                                  )} 小时`
                                : '本月暂无任务'}
                            <br />
                            工作日总工时：{known ? `${workdays.length * 8} 小时` : '调休安排未收录'}
                        </div>
                    </MetricWithTooltip>
                    <div>
                        <b>{records && known ? covered : '—'}</b>
                        <span>有任务工作日</span>
                    </div>
                    <MetricWithTooltip
                        label="无覆盖工作日"
                        value={records && known ? uncovered.length : undefined}
                        tooltipId="zentao-uncovered-dates"
                    >
                        {uncovered.length
                            ? uncovered.map((key) => (
                                  <time dateTime={key} key={key}>
                                      {uncoveredDateFormat.format(new Date(key + 'T04:00:00Z'))}
                                  </time>
                              ))
                            : '截至今天，本月无未覆盖工作日'}
                    </MetricWithTooltip>
                </div>
                <div className="track">
                    <i
                        style={{
                            width:
                                (records && elapsed.length ? (covered / elapsed.length) * 100 : 0) +
                                '%',
                        }}
                    />
                </div>
                <p className="scope">
                    {!known
                        ? '该年的调休安排尚未收录，仅展示任务区间。'
                        : estimate
                        ? '虚线表示任务缺少实际开始时间，区间按实际完成日期和总计消耗倒推。'
                        : '实际起止日期齐全的任务，起止当天都计入覆盖。'}
                </p>
                {missing && (missing.started > 0 || missing.finishedTaskIds.length > 0) && (
                    <p className="notice">
                        本月任务 {missing.started > 0 && ` ${missing.started} 项缺少实际开始日期`}
                        {missing.started > 0 && missing.finishedTaskIds.length > 0 && '，'}
                        {missing.finishedTaskIds.map((id, i) => (
                            <React.Fragment key={id}>
                                {i > 0 && '、'}
                                <a href={taskUrl(id)} target="_blank" rel="noreferrer">
                                    #{id}
                                </a>
                            </React.Fragment>
                        ))}
                        {missing.finishedTaskIds.length > 0 && ' 缺少实际完成日期'}，未计入
                    </p>
                )}
                {records && records.latest && (
                    <div className="latest">
                        <button
                            className="text-button"
                            type="button"
                            onClick={() => go(records.latest, true)}
                        >
                            最近完成 · {records.latest}
                        </button>
                    </div>
                )}
            </section>
            <section className="card detail-panel" aria-live="polite">
                <div className="detail-heading">
                    <h3>
                        {date ? `${date.getUTCMonth() + 1}月${date.getUTCDate()}日` : '日期详情'}
                    </h3>
                    {date && (
                        <>
                            <span>
                                周{'日一二三四五六'[date.getUTCDay()]} ·{' '}
                                {calendarDay(selected).label}
                            </span>
                            <button
                                className="clear-date"
                                type="button"
                                aria-label="取消日期选择"
                                title="取消日期选择"
                                onClick={clear}
                            />
                        </>
                    )}
                </div>
                {details}
            </section>
        </aside>
    );
}
