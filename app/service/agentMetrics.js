const Service = require('egg').Service;
const {
    MetricValidationError,
    getMetricsRange,
    buildMetricsDetail,
} = require('../utils/agent-metrics');

const RECORD_ID = /^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/;
const ISO_TIME = /^(\d{4}-\d\d-\d\d)T\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:\d\d)$/;

function requiredString(value, field, maxLength, pattern) {
    if (
        typeof value !== 'string' ||
        !value.length ||
        value.length > maxLength ||
        (pattern && !pattern.test(value))
    ) {
        throw new MetricValidationError(`${field} 无效`);
    }
    return value;
}

// 历史记录允许显式标记时间未知，其余记录必须携带原始发生时间
function parseOccurredAt(record, isRun) {
    const field = isRun ? 'startedAt' : 'installedAt';
    const value = record[field];
    if (isRun && record.legacy === true && value === null) return null;
    const match = typeof value === 'string' && ISO_TIME.exec(value);
    const date = match && new Date(value);
    const calendarDay = match && new Date(`${match[1]}T00:00:00Z`);
    if (
        !date ||
        !Number.isFinite(date.getTime()) ||
        !Number.isFinite(calendarDay.getTime()) ||
        calendarDay.toISOString().slice(0, 10) !== match[1] ||
        date.getUTCFullYear() < 1000 ||
        date.getUTCFullYear() > 9999
    ) {
        throw new MetricValidationError(`${field} 必须是带时区的有效时间`);
    }
    return date;
}

// 规范化单条上报，确保写入字段和用于去重的身份一致
function parseRecord(record) {
    if (record?.kind !== 'install' && record?.kind !== 'run') {
        throw new MetricValidationError('kind 仅支持 install、run');
    }
    const isRun = record.kind === 'run';
    const idField = isRun ? 'runId' : 'eventId';
    const userId = record.gitlabUserId ?? null;
    if (userId !== null && (!Number.isSafeInteger(userId) || userId <= 0)) {
        throw new MetricValidationError('gitlabUserId 必须为正整数');
    }

    return {
        kind: record.kind,
        record_id: requiredString(record[idField], idField, 128, RECORD_ID),
        task_id: isRun ? requiredString(record.taskId, 'taskId', 128, /^\S+$/u) : null,
        agent_version:
            record.agentVersion == null
                ? null
                : requiredString(
                      record.agentVersion,
                      'agentVersion',
                      64,
                      /^[a-zA-Z0-9][a-zA-Z0-9._+-]*$/
                  ),
        gitlab_user_id: userId,
        gitlab_username:
            userId !== null && record.gitlabUsername != null
                ? requiredString(record.gitlabUsername, 'gitlabUsername', 255, /^\S+$/u)
                : null,
        occurred_at: parseOccurredAt(record, isRun),
    };
}

// 空值不能擦除旧结果，首次决策只写一次，交付成功只能增长
function mergeMetricValues(values, incoming, definitions) {
    if (incoming === undefined) return values;
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
        throw new MetricValidationError('metrics 必须是对象');
    }
    for (const [key, value] of Object.entries(incoming)) {
        const definition = definitions.get(key);
        // 老版本可能继续携带已下架指标，通用统计和其他有效指标仍可入库
        if (!definition) continue;
        if (value === null) continue;
        if (typeof value !== 'boolean')
            throw new MetricValidationError(`指标 ${key} 必须为布尔值或 null`);
        if (!Object.hasOwn(values, key) || (definition.aggregation === 'anyTrue' && value)) {
            values[key] = value;
        }
    }
    return values;
}

// 仅补齐运行的缺失版本和身份，固定任务及原始时间
function mergeRecord(previous, record) {
    if (
        previous.task_id !== record.task_id ||
        previous.occurred_at?.getTime() !== record.occurred_at?.getTime()
    ) {
        throw new MetricValidationError('任务或发生时间与既有记录冲突');
    }
    for (const field of ['agent_version', 'gitlab_user_id']) {
        if (
            previous[field] != null &&
            record[field] != null &&
            String(previous[field]) !== String(record[field])
        ) {
            throw new MetricValidationError(`${field} 与既有记录冲突`);
        }
        record[field] = previous[field] ?? record[field];
    }
    record.gitlab_username = previous.gitlab_username ?? record.gitlab_username;
}

class AgentMetricsService extends Service {
    // 使用已有 Agent 市场初始化旧库，并按名称限定查询对象
    async findAgent(name, transaction) {
        if (typeof name !== 'string' || !name.trim()) this.ctx.throw(400, '缺少 Agent 名称');
        const agent = await this.app.model.Agent.findOne({
            where: { name, is_delete: 0 },
            ...(transaction && { transaction, lock: transaction.LOCK.UPDATE }),
        });
        if (!agent) this.ctx.throw(404, 'Agent 不存在');
        return agent;
    }

    // 同 Agent 的事务共享行锁，串行合并首次结果和交付状态
    async report({ agentName, records }) {
        if (!Array.isArray(records) || !records.length || records.length > 50) {
            this.ctx.throw(400, 'records 必须包含 1 至 50 条记录');
        }
        await this.service.agents.ensureStorageReady();
        const { AgentMetricRecord } = this.app.model;
        return this.app.model.transaction(async (transaction) => {
            const agent = await this.findAgent(agentName, transaction);
            const definitions = new Map(
                JSON.parse(agent.metrics_config || '[]').map((item) => [item.key, item])
            );
            const accepted = [];
            const rejected = [];
            for (const input of records) {
                const id = input?.kind === 'install' ? input.eventId : input?.runId;
                try {
                    const record = parseRecord(input);
                    const previous = await AgentMetricRecord.findOne({
                        where: {
                            agent_id: agent.id,
                            kind: record.kind,
                            record_id: record.record_id,
                        },
                        transaction,
                    });
                    // 补登记沿用该账号已有的安装记录，兼容旧安装器生成的随机事件 ID
                    if (
                        input.registration === true &&
                        record.kind === 'install' &&
                        record.gitlab_user_id !== null
                    ) {
                        const registered = previous
                            ? String(previous.gitlab_user_id) === String(record.gitlab_user_id)
                            : await AgentMetricRecord.findOne({
                                  where: {
                                      agent_id: agent.id,
                                      kind: 'install',
                                      gitlab_user_id: record.gitlab_user_id,
                                  },
                                  transaction,
                              });
                        if (registered) {
                            accepted.push(id);
                            continue;
                        }
                    }
                    if (previous) mergeRecord(previous, record);
                    if (record.kind === 'run') {
                        record.metrics_json = JSON.stringify(
                            mergeMetricValues(
                                JSON.parse(previous?.metrics_json || '{}'),
                                input.metrics,
                                definitions
                            )
                        );
                    }
                    if (previous) {
                        await previous.update(record, { transaction });
                    } else {
                        await AgentMetricRecord.create(
                            { ...record, agent_id: agent.id },
                            { transaction }
                        );
                    }
                    accepted.push(id);
                } catch (error) {
                    if (!(error instanceof MetricValidationError)) throw error;
                    rejected.push({
                        id: typeof id === 'string' ? id.slice(0, 128) : null,
                        reason: error.message,
                    });
                }
            }
            return { accepted, rejected };
        });
    }

    // 返回可供图表和表格共用的分子与分母
    async detail({ name, range = 'all' }) {
        let bounds;
        try {
            bounds = getMetricsRange(range);
        } catch (error) {
            this.ctx.throw(400, error.message);
        }
        await this.service.agents.ensureStorageReady();
        const agent = await this.findAgent(name);
        const { AgentMetricRecord } = this.app.model;
        const { Op, fn, col } = this.app.Sequelize;
        const where = { agent_id: agent.id };
        if (bounds) where.occurred_at = { [Op.gte]: bounds[0], [Op.lt]: bounds[1] };
        const [records, historicalVersions] = await Promise.all([
            AgentMetricRecord.findAll({
                where,
                attributes: [
                    'kind',
                    'record_id',
                    'task_id',
                    'agent_version',
                    'gitlab_user_id',
                    'occurred_at',
                    'metrics_json',
                ],
                raw: true,
            }),
            // 短期查询用全历史的版本和最早时间保持排序，避免读取区间外的运行明细
            bounds &&
                AgentMetricRecord.findAll({
                    where: { agent_id: agent.id, agent_version: { [Op.ne]: null } },
                    attributes: ['agent_version', [fn('MIN', col('occurred_at')), 'occurred_at']],
                    group: ['agent_version'],
                    raw: true,
                }),
        ]);
        return buildMetricsDetail(
            records,
            JSON.parse(agent.metrics_config || '[]'),
            JSON.parse(agent.version_first_seen || '{}'),
            historicalVersions || []
        );
    }
}

module.exports = AgentMetricsService;
