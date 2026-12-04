import * as React from 'react';

import { arrangements, calendarDay } from '../../../shared/zentaoWorkdays';
import {
    dateKey,
    firstYear,
    lastYear,
    lunarLabel,
    Task,
    taskDates,
    taskUrl,
    weekSegments,
    years,
} from './calendar';

// 同时有父任务和子任务时保留两种标识
function taskRoles(task: Task) {
    const roles: string[] = [];
    if (task.isParent) roles.push('父任务');
    if (task.isChild) roles.push('子任务');
    return roles;
}

export function TaskLabel({ task }: { task: Task }) {
    return (
        <>
            #{task.taskId}{' '}
            {taskRoles(task).map((role) => (
                <small className="task-role" key={role}>
                    {role}
                </small>
            ))}
        </>
    );
}

interface Props {
    today: string;
    month: string;
    selected: string;
    weeks: string[][];
    days: Record<string, Task[]>;
    ready: boolean;
    go: (key: string, selected?: boolean) => void;
}

export default function MonthGrid({ today, month, selected, weeks, days, ready, go }: Props) {
    const [year, number] = month.split('-').map(Number);
    const arrangement = arrangements[year];
    return (
        <section className="card calendar-panel">
            <div className="calendar-tools">
                <div className="month-select">
                    <label className="picker">
                        <span aria-hidden="true">{year}年</span>
                        <select
                            aria-label="年份"
                            value={year}
                            onChange={(e) => go(dateKey(Number(e.target.value), number, 1))}
                        >
                            {years.map((value) => (
                                <option key={value} value={value}>
                                    {value}年
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="month-nav">
                        <button
                            type="button"
                            aria-label="上个月"
                            disabled={year === firstYear && number === 1}
                            onClick={() => go(dateKey(year, number - 1, 1))}
                        />
                        <strong aria-live="polite">{number}月</strong>
                        <button
                            className="next"
                            type="button"
                            aria-label="下个月"
                            disabled={year === lastYear && number === 12}
                            onClick={() => go(dateKey(year, number + 1, 1))}
                        />
                    </div>
                </div>
                <button type="button" onClick={() => go(today)}>
                    今天
                </button>
            </div>
            <div className="week-labels">
                {'一二三四五六日'.split('').map((day) => (
                    <span key={day}>{day}</span>
                ))}
            </div>
            <div aria-label="月历">
                {weeks.map((keys) => (
                    <div className="calendar-week" key={keys[0]}>
                        <div className="week-days">
                            {keys.map((key) => {
                                const { work, badge, label } = calendarDay(key);
                                const outside = !key.startsWith(month);
                                const missing =
                                    !outside && ready && work && key <= today && !days[key].length;
                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        data-date={key}
                                        aria-pressed={selected === key}
                                        aria-label={[
                                            key,
                                            label,
                                            days[key].length
                                                ? days[key].length + ' 项任务'
                                                : missing && '无任务覆盖',
                                        ]
                                            .filter(Boolean)
                                            .join('，')}
                                        className={[
                                            'day',
                                            work === false && 'rest',
                                            outside && 'outside',
                                            selected === key && 'selected',
                                        ]
                                            .filter(Boolean)
                                            .join(' ')}
                                        onClick={() => go(key, selected !== key)}
                                    >
                                        <span className="date">
                                            <b>{Number(key.slice(-2))}</b>
                                            {(key === today || badge) && (
                                                <span className="date-badges">
                                                    {key === today && (
                                                        <small className="now">今</small>
                                                    )}
                                                    {badge && (
                                                        <small className={work ? 'shift' : 'off'}>
                                                            {badge}
                                                        </small>
                                                    )}
                                                </span>
                                            )}
                                            <span className="lunar">
                                                {badge === '休' ? label : lunarLabel(key)}
                                            </span>
                                        </span>
                                        {missing && (
                                            <span className="missing">
                                                <i className="ring" />
                                                <span>无任务</span>
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        <div className="lanes">
                            {weekSegments(keys, days).map(({ task, start, end, lane }) => {
                                const hue = (task.taskId * 53) % 360;
                                const title = task.title || '未命名任务';
                                return (
                                    <a
                                        key={task.taskId + '-' + start}
                                        className={[
                                            'task-bar',
                                            task.estimated && 'estimated',
                                            !task.estimated &&
                                                task.from < keys[0] &&
                                                'continues-left',
                                            !task.estimated &&
                                                task.to > keys[6] &&
                                                'continues-right',
                                        ]
                                            .filter(Boolean)
                                            .join(' ')}
                                        href={taskUrl(task.taskId)}
                                        target="_blank"
                                        rel="noreferrer"
                                        title={[...taskRoles(task), title, taskDates(task)].join(
                                            ' · '
                                        )}
                                        style={
                                            {
                                                gridColumn: start + 1 + ' / ' + (end + 2),
                                                gridRow: lane + 1,
                                                '--hue': hue,
                                            } as React.CSSProperties
                                        }
                                    >
                                        <TaskLabel task={task} /> {title}
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
            <footer>
                <span>农历 · 中国大陆工作日</span>
                {arrangement ? (
                    <a target="_blank" rel="noreferrer" href={arrangement.source}>
                        节假日安排
                    </a>
                ) : (
                    <span className="holiday-notice">{year} 年节假日数据未收录，请更新数据</span>
                )}
            </footer>
        </section>
    );
}
