import type { AgentMetricRate } from '../types';

// 无有效样本和实际零通过率分别展示
export function formatRate(rate?: AgentMetricRate): string {
    return rate?.denominator
        ? `${Number(((rate.numerator * 100) / rate.denominator).toFixed(1))}%`
        : '—';
}
