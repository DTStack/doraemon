const SHANGHAI_OFFSET = 8 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
const numericVersion = new Intl.Collator('en', { numeric: true });

class MetricValidationError extends Error {}

// 从 Git 文件读取有序的指标定义，并定位无效字段
function parseMetricsConfig(source) {
    let config;
    try {
        config = JSON.parse(source);
    } catch (error) {
        throw new MetricValidationError(`metrics.json JSON 解析失败: ${error.message}`);
    }
    if (!Array.isArray(config?.metrics) || config.metrics.length > 50) {
        throw new MetricValidationError('metrics.json 的 metrics 必须是最多 50 项的数组');
    }

    const keys = new Set();
    return config.metrics.map((metric, index) => {
        const invalid = (field) => {
            throw new MetricValidationError(`metrics.json 的 metrics[${index}].${field} 无效`);
        };
        const { key, name, description, type, groupBy, aggregation } = metric || {};
        if (typeof key !== 'string' || !/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(key)) invalid('key');
        if (keys.has(key)) invalid('key（重复）');
        if (typeof name !== 'string' || !name.trim() || name.length > 100) invalid('name');
        if (typeof description !== 'string' || !description.trim() || description.length > 500) {
            invalid('description');
        }
        if (type !== 'rate') invalid('type');
        if (groupBy !== 'runId' && groupBy !== 'taskId') invalid('groupBy');
        if (aggregation !== (groupBy === 'runId' ? 'first' : 'anyTrue')) invalid('aggregation');
        keys.add(key);
        return {
            key,
            name: name.trim(),
            description: description.trim(),
            type,
            groupBy,
            aggregation,
        };
    });
}

// 用上海自然日计算含今天的区间，右边界为明天零点
function getMetricsRange(range, now = Date.now()) {
    if (range === 'all') return null;
    if (range !== '7d' && range !== '30d') {
        throw new MetricValidationError('range 仅支持 7d、30d、all');
    }
    const today = Math.floor((now + SHANGHAI_OFFSET) / DAY) * DAY - SHANGHAI_OFFSET;
    return [new Date(today - (parseInt(range, 10) - 1) * DAY), new Date(today + DAY)];
}

// 先按配置分组去重，再以有效分组作为比例分母
function summarizeRuns(runs, definitions) {
    const tasks = new Set();
    const groups = definitions.map(() => new Map());
    for (const run of runs) {
        tasks.add(run.task_id);
        const values = JSON.parse(run.metrics_json || '{}');
        definitions.forEach(({ key, groupBy, aggregation }, index) => {
            const value = values[key];
            if (typeof value !== 'boolean') return;
            const id = groupBy === 'runId' ? run.record_id : run.task_id;
            const group = groups[index];
            if (!group.has(id) || (aggregation === 'anyTrue' && value)) group.set(id, value);
        });
    }

    return {
        taskCount: tasks.size,
        metrics: Object.fromEntries(
            definitions.map(({ key }, index) => {
                const group = groups[index];
                let numerator = 0;
                for (const success of group.values()) {
                    if (success) numerator += 1;
                }
                return [key, { numerator, denominator: group.size }];
            })
        ),
    };
}

// 使用全历史确定版本顺序，单独计算所选期间的用量和质量
function buildMetricsDetail(records, definitions, firstSeen, historicalVersions = []) {
    const firstOccurrence = new Map(
        historicalVersions.map(({ agent_version, occurred_at }) => [agent_version, occurred_at])
    );
    const byVersion = new Map();
    const installUsers = new Set();
    const activeUsers = new Set();
    const runs = [];

    Object.keys(firstSeen).forEach((version) => byVersion.set(version, []));
    historicalVersions.forEach(({ agent_version }) => {
        if (agent_version) byVersion.set(agent_version, []);
    });
    for (const record of records) {
        const version = record.agent_version || null;
        const occurredAt = record.occurred_at;
        if (
            version &&
            occurredAt &&
            (!firstOccurrence.has(version) || occurredAt < firstOccurrence.get(version))
        ) {
            firstOccurrence.set(version, occurredAt);
        }
        if (version && !byVersion.has(version)) byVersion.set(version, []);
        if (record.kind === 'install') {
            if (record.gitlab_user_id != null) installUsers.add(String(record.gitlab_user_id));
        } else {
            if (record.gitlab_user_id != null) activeUsers.add(String(record.gitlab_user_id));
            runs.push(record);
            if (!byVersion.has(version)) byVersion.set(version, []);
            byVersion.get(version).push(record);
        }
    }

    const overall = summarizeRuns(runs, definitions);
    const timestamp = (version) =>
        new Date(firstSeen[version] ?? firstOccurrence.get(version) ?? 0).getTime();
    const versions = [...byVersion.keys()]
        .sort((left, right) => {
            if (left === null) return 1;
            if (right === null) return -1;
            return timestamp(right) - timestamp(left) || numericVersion.compare(right, left);
        })
        .map((version) => ({ version, ...summarizeRuns(byVersion.get(version), definitions) }));

    return {
        summary: {
            installUsers: installUsers.size,
            activeUsers: activeUsers.size,
            runCount: runs.length,
            taskCount: overall.taskCount,
        },
        hasRecords: records.length > 0,
        definitions: definitions.map(({ key, name, description, type }) => ({
            key,
            name,
            description,
            type,
        })),
        overall,
        versions,
    };
}

module.exports = { MetricValidationError, parseMetricsConfig, getMetricsRange, buildMetricsDetail };
