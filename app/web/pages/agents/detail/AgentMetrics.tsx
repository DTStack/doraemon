import React, { useEffect, useState } from 'react';
import Loadable from 'react-loadable';
import { ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Empty, Radio, Space, Spin, Statistic, Table, Tooltip } from 'antd';

import { API } from '@/api';
import type { AgentMetricsDetail, AgentMetricsRange, AgentMetricVersion } from '../types';
import { formatRate } from './metricsFormat';
import './AgentMetrics.scss';

const AgentVersionTrend = Loadable({
    loader: () => import('./AgentVersionTrend'),
    loading: ({ error, pastDelay }) => {
        if (error) return <Alert type="error" message="版本趋势加载失败" />;
        return pastDelay ? <Spin /> : null;
    },
});

const LABELS = {
    installUsers: '安装人数',
    activeUsers: '使用人数',
    runCount: '使用次数',
    taskCount: '使用任务数',
};

interface AgentMetricsProps {
    name: string;
    range: AgentMetricsRange;
    active: boolean;
    revision: number;
    onRangeChange: (range: AgentMetricsRange) => void;
}

// 切换范围时由父组件重新挂载，同一范围内刷新时保留已加载的数据
export default function AgentMetrics({
    name,
    range,
    active,
    revision,
    onRangeChange,
}: AgentMetricsProps) {
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<{
        status: 'loading' | 'success' | 'error';
        data?: AgentMetricsDetail;
    }>({ status: 'loading' });
    const { status, data } = result;

    useEffect(() => {
        if (!active) return;
        // 离开页签、切换范围或重新查询后，忽略上一轮响应
        let current = true;
        setResult((previous) => ({ ...previous, status: 'loading' }));
        API.getAgentMetrics({ name, range })
            .then((response: { success: boolean; data: AgentMetricsDetail }) => {
                if (!response.success) throw new Error('量化指标查询失败');
                if (current) setResult({ status: 'success', data: response.data });
            })
            .catch(() => {
                if (current) setResult((previous) => ({ ...previous, status: 'error' }));
            });
        return () => {
            current = false;
        };
    }, [name, range, active, attempt, revision]);

    const refreshMetrics = () => setAttempt((value) => value + 1);
    const columns = [
        { title: '版本', dataIndex: 'label', key: 'version', width: 160 },
        { title: '任务数', dataIndex: 'taskCount', key: 'taskCount', width: 86 },
        ...(data?.definitions || []).map(({ key, name: label, description }) => ({
            title: (
                <Tooltip title={description}>
                    <span className="agent-metrics-definition" tabIndex={0}>
                        {label}
                    </span>
                </Tooltip>
            ),
            key: `metric-${key}`,
            width: 150,
            render: (_: unknown, row: AgentMetricVersion) => {
                const rate = row.metrics[key];
                return (
                    <>
                        <div>{formatRate(rate)}</div>
                        {rate?.denominator ? (
                            <small>
                                {rate.numerator} / {rate.denominator}
                            </small>
                        ) : null}
                    </>
                );
            },
        })),
    ];

    return (
        <div className="agent-section-stack agent-metrics">
            <Card
                title="使用情况"
                className="agent-section-card agent-metrics-usage"
                extra={
                    <Space wrap>
                        <Radio.Group
                            value={range}
                            onChange={(event) => onRangeChange(event.target.value)}
                        >
                            <Radio.Button value="7d">近 7 天</Radio.Button>
                            <Radio.Button value="30d">近 30 天</Radio.Button>
                            <Radio.Button value="all">全部</Radio.Button>
                        </Radio.Group>
                        <Tooltip title="刷新数据">
                            <Button
                                className="agent-metrics-refresh"
                                aria-label="刷新数据"
                                icon={<ReloadOutlined />}
                                loading={status === 'loading'}
                                onClick={refreshMetrics}
                            />
                        </Tooltip>
                    </Space>
                }
            >
                {status === 'loading' && !data ? <Spin /> : null}
                {status === 'error' ? (
                    <Alert
                        type="error"
                        showIcon
                        message="量化指标查询失败"
                        action={
                            <Button size="small" onClick={refreshMetrics}>
                                重试
                            </Button>
                        }
                    />
                ) : null}
                {data ? (
                    <div className="agent-metrics-summary">
                        {(Object.keys(LABELS) as Array<keyof typeof LABELS>).map((key) => (
                            <Statistic key={key} title={LABELS[key]} value={data.summary[key]} />
                        ))}
                    </div>
                ) : null}
            </Card>
            {data && !data.hasRecords ? (
                <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="当前时间范围暂无统计数据"
                />
            ) : null}
            {data?.definitions.length ? (
                <Card title="版本趋势" className="agent-section-card">
                    <AgentVersionTrend definitions={data.definitions} versions={data.versions} />
                </Card>
            ) : null}
            {data ? (
                <Card title="版本明细" className="agent-section-card">
                    <Table
                        size="small"
                        pagination={false}
                        scroll={{ x: 'max-content' }}
                        columns={columns}
                        rowClassName={(_, index) => (index === 0 ? 'agent-metrics-overall' : '')}
                        dataSource={[
                            { ...data.overall, version: null, label: '全部版本', key: 'overall' },
                            ...data.versions.map((row) => ({
                                ...row,
                                label: row.version ?? '未知版本',
                                key: row.version ? `version-${row.version}` : 'unknown',
                            })),
                        ]}
                    />
                </Card>
            ) : null}
        </div>
    );
}
