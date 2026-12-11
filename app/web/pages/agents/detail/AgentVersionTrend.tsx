import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Empty } from 'antd';
import { LineChart } from 'echarts/charts.js';
import type { TooltipComponentOption } from 'echarts/components.js';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components.js';
import type { EChartsCoreOption, EChartsType } from 'echarts/core.js';
import { init, use } from 'echarts/core.js';
import { CanvasRenderer } from 'echarts/renderers.js';
import escape from 'lodash/escape';

import type { AgentMetricDefinition, AgentMetricVersion } from '../types';
import { formatRate } from './metricsFormat';

use([LineChart, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer]);

const COLORS = [
    '#1677FF',
    '#00C853',
    '#FF7A00',
    '#9254DE',
    '#13C2C2',
    '#EB2F96',
    '#D4A106',
    '#4F46E5',
    '#F5222D',
    '#7CB305',
    '#08979C',
    '#64748B',
];

interface AgentVersionTrendProps {
    definitions: AgentMetricDefinition[];
    versions: AgentMetricVersion[];
}

export default function AgentVersionTrend({ definitions, versions }: AgentVersionTrendProps) {
    const container = useRef<HTMLDivElement>(null);
    const chart = useRef<EChartsType>();
    const [hidden, setHidden] = useState<string[]>([]);
    const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
    const known = useMemo(
        () => versions.filter((row) => row.version !== null).reverse(),
        [versions]
    );
    const hasKnownVersions = known.length > 0;
    const metrics = useMemo(
        () =>
            definitions.map(({ key, name }, index) => ({
                key,
                name,
                color: COLORS[index % COLORS.length],
                visible: !hidden.includes(key),
            })),
        [definitions, hidden]
    );

    const option = useMemo<EChartsCoreOption>(() => {
        // 与易测相同，按横轴触发提示并由 ECharts 管理定位和参考线
        const formatter: TooltipComponentOption['formatter'] = (params) => {
            const first = Array.isArray(params) ? params[0] : params;
            const version = known[first?.dataIndex];
            if (!version) return '';
            const items = metrics
                .filter(({ visible }) => visible)
                .map(({ key, name, color }) => {
                    const rate = version.metrics[key];
                    const fraction = rate?.denominator
                        ? `<small>${rate.numerator}/${rate.denominator}</small>`
                        : '';
                    return `<div class="agent-metrics-tooltip-row">
                    <span class="agent-metrics-tooltip-dot" style="background:${color}"></span>
                    <span class="agent-metrics-tooltip-name">${escape(name)}</span>
                    <span class="agent-metrics-tooltip-value"><strong>${formatRate(
                        rate
                    )}</strong>${fraction}</span>
                </div>`;
                });
            return `<div class="agent-metrics-tooltip-version">${escape(
                version.version
            )}</div>${items.join('')}`;
        };

        return {
            animation: false,
            grid: { left: 56, right: 32, top: 18, bottom: 32 },
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'line', lineStyle: { color: '#9AA4B2', type: 'dashed' } },
                formatter,
                className: 'agent-metrics-trend-tooltip',
                appendTo: 'body',
                // ECharts 传入画布坐标，裁切判断使用实际浏览器视口
                position: ([x, y], _params, _dom, _rect, { contentSize: [width, height] }) => {
                    const bounds = container.current?.getBoundingClientRect();
                    if (!bounds) return [x, y];
                    const gap = 12;
                    const pointerX = x + bounds.left;
                    const pointerY = y + bounds.top;
                    const maxLeft = document.documentElement.clientWidth - width - gap;
                    const maxTop = document.documentElement.clientHeight - height - gap;
                    const left =
                        pointerX + gap <= maxLeft ? pointerX + gap : pointerX - width - gap;
                    return [
                        Math.max(gap, Math.min(left, maxLeft)) - bounds.left,
                        Math.max(gap, Math.min(pointerY + gap, maxTop)) - bounds.top,
                    ];
                },
                transitionDuration: 0,
                borderWidth: 0,
                padding: [10, 12],
            },
            // 图例由原生按钮提供键盘操作，系列显隐仍交给 ECharts 处理
            legend: {
                show: false,
                selected: Object.fromEntries(metrics.map(({ key, visible }) => [key, visible])),
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: known.map(({ version }) => version),
                axisLabel: { color: '#6E7079' },
            },
            yAxis: {
                type: 'value',
                min: 0,
                max: 100,
                interval: 20,
                axisLabel: { formatter: '{value}%', color: '#6E7079' },
                splitLine: { lineStyle: { color: '#E0E6F1' } },
            },
            series: metrics.map(({ key, color }) => ({
                id: key,
                name: key,
                type: 'line',
                smooth: true,
                smoothMonotone: 'x',
                connectNulls: false,
                symbol: 'emptyCircle',
                symbolSize: 7,
                itemStyle: { color },
                data: known.map(({ metrics: values }) => {
                    const rate = values[key];
                    return rate?.denominator ? (rate.numerator * 100) / rate.denominator : null;
                }),
            })),
        };
    }, [known, metrics]);
    const latestOption = useRef(option);

    useEffect(() => {
        latestOption.current = option;
        chart.current?.setOption(option, { replaceMerge: ['series'] });
    }, [option]);

    useEffect(() => {
        const node = container.current;
        if (!node) return;
        // 页签隐藏时容器没有宽度，等显示后再初始化或调整图表
        const resize = () => {
            if (!node.clientWidth || !node.clientHeight) return;
            if (chart.current) {
                chart.current.resize();
            } else {
                chart.current = init(node);
                chart.current.setOption(latestOption.current);
            }
        };
        const observer = new ResizeObserver(resize);
        observer.observe(node);
        resize();
        return () => {
            observer.disconnect();
            chart.current?.dispose();
            chart.current = undefined;
        };
    }, [hasKnownVersions]);

    const focusVersion = (index: number) => {
        const instance = chart.current;
        const version = known[index]?.version;
        if (!instance || !version) return;
        const x = instance.convertToPixel({ xAxisIndex: 0 }, version);
        const y = instance.convertToPixel({ yAxisIndex: 0 }, 50);
        instance.dispatchAction({ type: 'updateAxisPointer', currTrigger: 'mousemove', x, y });
        setFocusedIndex(index);
    };
    const hideTooltip = () => {
        chart.current?.dispatchAction({ type: 'updateAxisPointer', currTrigger: 'leave' });
        setFocusedIndex(null);
    };

    if (!hasKnownVersions) {
        return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无可对比的已知版本" />;
    }

    const focused = focusedIndex === null ? undefined : known[focusedIndex];
    return (
        <>
            <div className="agent-metrics-legend" aria-label="版本趋势图例">
                {metrics.map(({ key, name, color, visible }) => (
                    <button
                        key={key}
                        type="button"
                        aria-pressed={visible}
                        onClick={() =>
                            setHidden((current) =>
                                visible ? [...current, key] : current.filter((item) => item !== key)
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
            <div
                className="agent-metrics-scroll"
                role="group"
                aria-label="版本趋势图，使用左右方向键查看各版本指标"
                tabIndex={0}
                onFocus={() => focusVersion(0)}
                onBlur={hideTooltip}
                onScroll={hideTooltip}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                        hideTooltip();
                    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                        event.preventDefault();
                        const next = (focusedIndex ?? 0) + (event.key === 'ArrowLeft' ? -1 : 1);
                        focusVersion(Math.max(0, Math.min(known.length - 1, next)));
                    }
                }}
            >
                <div
                    className="agent-metrics-chart"
                    ref={container}
                    style={{ minWidth: known.length * 76 }}
                />
                <div className="agent-metrics-chart-announcement" role="status">
                    {focused &&
                        [
                            focused.version,
                            ...metrics
                                .filter(({ visible }) => visible)
                                .map(
                                    ({ key, name }) => `${name} ${formatRate(focused.metrics[key])}`
                                ),
                        ].join('，')}
                </div>
            </div>
        </>
    );
}
