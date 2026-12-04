import * as React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Breadcrumb, Button, Input, message } from 'antd';

import { firstYear, getCalendarWeeks, lastYear, MonthRecords, tasksByDate } from './calendar';
import CalendarDetails from './CalendarDetails';
import MonthGrid from './MonthGrid';
import './style.scss';

interface Result {
    query: string;
    attempt: number;
    data?: MonthRecords;
    error?: string;
}

export default function ZentaoCalendar({ location, history }: RouteComponentProps) {
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(
        new Date()
    );
    const account = (new URLSearchParams(location.search).get('name') || '').trim();
    const [input, setInput] = React.useState(account);
    const [month, setMonth] = React.useState(today.slice(0, 7));
    const [selected, setSelected] = React.useState('');
    const [attempt, setAttempt] = React.useState(0);
    const [result, setResult] = React.useState<Result>();
    const grid = React.useRef<HTMLDivElement>(null);
    const query = new URLSearchParams({ name: account, month }).toString();
    const current =
        account && result && result.query === query && result.attempt === attempt
            ? result
            : undefined;
    const records = current && current.data;
    const weeks = React.useMemo(() => getCalendarWeeks(month), [month]);
    const days = React.useMemo(
        () => tasksByDate(weeks, records ? records.tasks : []),
        [weeks, records]
    );
    const loading = Boolean(account && !current);
    // 每次进入页面只上报一次，切换账号或月份不会重复计数
    React.useEffect(() => {
        fetch('/api/zentao-calendar/visit', { method: 'POST', keepalive: true }).catch((error) => {
            console.warn('禅道日历访问计数上报失败', error);
        });
    }, []);

    React.useEffect(() => {
        const title = document.title;
        document.title = account ? `禅道工作日历 - ${account}` : '禅道工作日历';
        return () => {
            document.title = title;
        };
    }, [account]);
    React.useEffect(() => {
        setInput(account);
    }, [account]);
    React.useEffect(() => {
        if (!account) {
            setResult(undefined);
            return;
        }
        // 翻月、切换账号和离开页面都会取消旧查询，避免较慢的响应覆盖当前月历
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch('/api/zentao-calendar/month?' + query, {
                    signal: controller.signal,
                });
                const { success, data, message } = await response.json();
                if (!response.ok || !success) throw new Error(message || '查询失败');
                if (!controller.signal.aborted) setResult({ query, attempt, data });
            } catch (err) {
                if (!controller.signal.aborted)
                    setResult({ query, attempt, error: err.message || '查询失败' });
            }
        }
        load();
        return () => controller.abort();
    }, [account, query, attempt]);

    function go(key: string, select = false) {
        const year = Number(key.slice(0, 4));
        if (year < firstYear || year > lastYear) return;
        setMonth(key.slice(0, 7));
        setSelected(select ? key : '');
    }
    function search(event: React.FormEvent) {
        event.preventDefault();
        const name = input.trim();
        setInput(name);
        const params = new URLSearchParams(location.search);
        params.set('name', name);
        if (name === account) setAttempt((value) => value + 1);
        else history.replace({ ...location, search: params.toString() });
    }
    function clear() {
        const day =
            grid.current &&
            grid.current.querySelector<HTMLButtonElement>('[data-date="' + selected + '"]');
        setSelected('');
        if (day) day.focus();
    }
    return (
        <div className="zentao-calendar" ref={grid}>
            <div className="page-tools">
                <div>
                    <Breadcrumb>
                        <Breadcrumb.Item href="/page/toolbox">应用中心</Breadcrumb.Item>
                        <Breadcrumb.Item>禅道工作日历</Breadcrumb.Item>
                    </Breadcrumb>
                    <p className="calendar-intro">
                        输入禅道账号，按任务实际起止日期查看哪些工作日有任务覆盖，以及哪些任务的日期重叠。仅供个人自查。
                    </p>
                </div>
                <form onSubmit={search}>
                    <label htmlFor="zentao-account">
                        <span className="required-mark" aria-hidden="true">
                            *
                        </span>
                        禅道账号
                    </label>
                    <Input
                        id="zentao-account"
                        required
                        pattern={'.*\\S.*'}
                        onInvalid={(event) => {
                            event.preventDefault();
                            event.currentTarget.focus();
                            message.warning('请输入禅道账号');
                        }}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        maxLength={64}
                        placeholder="例如：liuyi"
                        autoComplete="off"
                    />
                    <Button type="primary" htmlType="submit" loading={loading}>
                        查询
                    </Button>
                </form>
            </div>
            <div className="calendar-layout">
                <MonthGrid
                    {...{ today, month, selected, weeks, days, go }}
                    ready={Boolean(records)}
                />
                <CalendarDetails
                    {...{ today, month, selected, days, records, loading, go, clear }}
                    error={current && current.error}
                    retry={() => setAttempt((value) => value + 1)}
                />
            </div>
        </div>
    );
}
