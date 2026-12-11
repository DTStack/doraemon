import React, { useEffect, useState } from 'react';
import { Alert, Button, Card, Empty, Radio, Spin, Statistic, Table, Tooltip } from 'antd';

import { API } from '@/api';
import type {
    AgentMetricDefinition,
    AgentMetricRate,
    AgentMetricsDetail,
    AgentMetricsRange,
    AgentMetricVersion,
} from '../types';
import './AgentMetrics.scss';

const LABELS = {
    installUsers: '安装人数',
    activeUsers: '使用人数',
    runCount: '使用次数',
    taskCount: '使用任务数',
};
export const CHART_COLORS = [
    '#1677FF', // 亮蓝
    '#00C853', // 翠绿
    '#FF7A00', // 活力橙
    '#9254DE', // 紫罗兰
    '#13C2C2', // 湖青
    '#EB2F96', // 玫红
    '#D4A106', // 金黄
    '#4F46E5', // 靛蓝
    '#F5222D', // 珊瑚红
    '#7CB305', // 青柠绿
    '#08979C', // 深青
    '#64748B', // 石板灰
];
const GRID = [100, 80, 60, 40, 20, 0];

interface TrendPoint {
    x: number;
    y: number;
    rate: AgentMetricRate;
}

// 无有效样本和实际零通过率分别展示
function formatRate(rate?: AgentMetricRate): string {
    return rate?.denominator
        ? `${Number(((rate.numerator * 100) / rate.denominator).toFixed(1))}%`
        : '—';
}

// 趋势反转时将切线设平，避免平滑曲线越过相邻版本的实际值
function getTangent(before: number, after: number): number {
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
}

// 相邻有效点使用三次贝塞尔曲线，缺少样本的版本会断开曲线
function buildTrendPath(points: (TrendPoint | null)[]): string {
    return points
        .map((point, index) => {
            if (!point) return '';
            const previous = points[index - 1];
            if (!previous) return `M${point.x},${point.y}`;

            const before = points[index - 2];
            const after = points[index + 1];
            const delta = point.y - previous.y;
            const startTangent = before ? getTangent(previous.y - before.y, delta) : delta;
            const endTangent = after ? getTangent(delta, after.y - point.y) : delta;
            const segment = (point.x - previous.x) / 3;
            return `C${previous.x + segment},${previous.y + startTangent / 3} ${
                point.x - segment
            },${point.y - endTangent / 3} ${point.x},${point.y}`;
        })
        .join(' ');
}

// 已知版本按发布时间展开，悬停沿版本轴对比当前可见的指标
function VersionTrend({
    definitions,
    versions,
}: {
    definitions: AgentMetricDefinition[];
    versions: AgentMetricVersion[];
}) {
    const [hidden, setHidden] = useState<string[]>([]);
    const known = versions.filter((row) => row.version !== null).reverse();
    const step = known.length > 1 ? 100 / (known.length - 1) : 100;
    const x = (index: number) => (known.length === 1 ? 50 : step * index);

    if (!known.length) {
        return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无可对比的已知版本" />;
    }

    const series = definitions.map(({ key, name }, index) => ({
        key,
        name,
        color: CHART_COLORS[index % CHART_COLORS.length],
        visible: !hidden.includes(key),
        points: known.map((row, position) => {
            const rate = row.metrics[key];
            return rate?.denominator
                ? { x: x(position), y: 100 - (100 * rate.numerator) / rate.denominator, rate }
                : null;
        }),
    }));
    const visibleSeries = series.filter((item) => item.visible);

    return (
        <>
            <div className="agent-metrics-legend" aria-label="版本趋势图例">
                {series.map(({ key, name, color, visible }) => (
                    <button
                        key={key}
                        type="button"
                        aria-pressed={visible}
                        onClick={() =>
                            setHidden((current) =>
                                current.includes(key)
                                    ? current.filter((item) => item !== key)
                                    : [...current, key]
                            )
                        }
                    >
                        <span
                            className="agent-metrics-swatch"
                            style={{ color: visible ? color : '#aab1bc' }}
                            aria-hidden="true"
                        />
                        {name}
                    </button>
                ))}
            </div>
            <div className="agent-metrics-chart">
                <div className="agent-metrics-axis">
                    {GRID.map((value) => (
                        <span key={value} style={{ top: `${100 - value}%` }}>
                            {value}%
                        </span>
                    ))}
                </div>
                <div className="agent-metrics-scroll">
                    <div
                        className="agent-metrics-plot-frame"
                        style={{ minWidth: known.length * 76 }}
                    >
                        <div className="agent-metrics-plot">
                            <svg
                                viewBox="0 0 100 100"
                                preserveAspectRatio="none"
                                aria-hidden="true"
                            >
                                {GRID.map((value) => (
                                    <line
                                        key={value}
                                        x1={0}
                                        x2={100}
                                        y1={100 - value}
                                        y2={100 - value}
                                        stroke={value === 0 ? '#6e7079' : '#e0e6f1'}
                                        vectorEffect="non-scaling-stroke"
                                    />
                                ))}
                                {visibleSeries.map(({ key, color, points }) => (
                                    <path
                                        key={key}
                                        d={buildTrendPath(points)}
                                        fill="none"
                                        stroke={color}
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                ))}
                            </svg>
                            {visibleSeries.map(({ key, color, points }) =>
                                points.map((point, index) =>
                                    point ? (
                                        <span
                                            key={`${key}-${known[index].version}`}
                                            className="agent-metrics-point"
                                            aria-hidden="true"
                                            style={{
                                                left: `${point.x}%`,
                                                top: `${point.y}%`,
                                                borderColor: color,
                                            }}
                                        />
                                    ) : null
                                )
                            )}
                            {known.map(({ version }, index) => {
                                const samples: {
                                    key: string;
                                    name: string;
                                    color: string;
                                    rate: AgentMetricRate;
                                }[] = [];
                                for (const { key, name, color, points } of visibleSeries) {
                                    const point = points[index];
                                    if (point) samples.push({ key, name, color, rate: point.rate });
                                }
                                if (!samples.length) return null;

                                // 版本轴的热区延伸到相邻刻度的中点，首尾热区限制在图内
                                const center = x(index);
                                const start = Math.max(0, center - step / 2);
                                const end = Math.min(100, center + step / 2);
                                const labels = samples.map(
                                    ({ name, rate }) =>
                                        `${name} ${formatRate(rate)}（${rate.numerator}/${
                                            rate.denominator
                                        }）`
                                );
                                return (
                                    <Tooltip
                                        key={version}
                                        placement="right"
                                        color="#fff"
                                        overlayClassName="agent-metrics-trend-tooltip"
                                        title={
                                            <>
                                                <strong>{version}</strong>
                                                {samples.map(({ key, color }, position) => (
                                                    <div key={key}>
                                                        <span style={{ background: color }} />
                                                        {labels[position]}
                                                    </div>
                                                ))}
                                            </>
                                        }
                                    >
                                        <button
                                            className="agent-metrics-version-hit"
                                            type="button"
                                            aria-label={`${version} ${labels.join('，')}`}
                                            style={{ left: `${start}%`, width: `${end - start}%` }}
                                        >
                                            <span
                                                aria-hidden="true"
                                                style={{
                                                    left: `${
                                                        (100 * (center - start)) / (end - start)
                                                    }%`,
                                                }}
                                            />
                                        </button>
                                    </Tooltip>
                                );
                            })}
                        </div>
                        <div className="agent-metrics-versions">
                            {known.map(({ version }, index) => (
                                <span
                                    key={version}
                                    title={version ?? undefined}
                                    style={{ left: `${x(index)}%` }}
                                >
                                    {version}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

// 组件由 Tab 首次激活时挂载，范围变更后旧请求结果不进入当前视图
export default function AgentMetrics({ name, revision }: { name: string; revision: number }) {
    const [range, setRange] = useState<AgentMetricsRange>('all');
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<{ key: string; data?: AgentMetricsDetail }>();
    const requestKey = JSON.stringify([name, range, attempt, revision]);

    useEffect(() => {
        let current = true;
        API.getAgentMetrics({ name, range })
            .then((response: { success: boolean; data: AgentMetricsDetail }) => {
                if (current)
                    setResult({
                        key: requestKey,
                        data: response.success ? response.data : undefined,
                    });
            })
            .catch(() => {
                if (current) setResult({ key: requestKey });
            });
        return () => {
            current = false;
        };
    }, [name, range, requestKey]);

    const data = result?.key === requestKey ? result.data : undefined;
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
                className="agent-section-card"
                extra={
                    <Radio.Group
                        value={range}
                        onChange={(event) => {
                            // 回到之前的范围时也生成新请求，避免瞬间显示旧统计
                            setAttempt((value) => value + 1);
                            setRange(event.target.value);
                        }}
                    >
                        <Radio.Button value="7d">近 7 天</Radio.Button>
                        <Radio.Button value="30d">近 30 天</Radio.Button>
                        <Radio.Button value="all">全部</Radio.Button>
                    </Radio.Group>
                }
            >
                {result?.key !== requestKey ? <Spin /> : null}
                {result?.key === requestKey && !data ? (
                    <Alert
                        type="error"
                        showIcon
                        message="量化指标查询失败"
                        action={
                            <Button size="small" onClick={() => setAttempt(attempt + 1)}>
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
                    <VersionTrend definitions={data.definitions} versions={data.versions} />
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
