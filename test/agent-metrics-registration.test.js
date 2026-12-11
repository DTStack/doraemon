const assert = require('node:assert/strict');
const test = require('node:test');
const AgentMetricsService = require('../app/service/agentMetrics');
const { buildMetricsDetail, getMetricsRange } = require('../app/utils/agent-metrics');

test('安装补登记保留原时间，真实新装按实际时间纳入所选期间', async () => {
    const rows = [];
    const transaction = { LOCK: { UPDATE: 'UPDATE' } };
    const app = {
        model: {
            transaction: (callback) => callback(transaction),
            Agent: { findOne: async () => ({ id: 7 }) },
            AgentMetricRecord: {
                findOne: async ({ where }) =>
                    rows.find((row) =>
                        Object.entries(where).every(([key, value]) => row[key] === value)
                    ),
                create: async (record) => rows.push(record),
            },
        },
    };
    const metrics = new AgentMetricsService({
        app,
        service: { agents: { ensureStorageReady: async () => {} } },
    });
    const oldInstall = {
        kind: 'install',
        eventId: 'old-install',
        gitlabUserId: 11,
        installedAt: '2026-11-25T08:00:00Z',
    };
    const legacyUserRegistration = {
        ...oldInstall,
        eventId: 'registration-11',
        registration: true,
        installedAt: '2026-12-11T08:00:00Z',
    };
    const newUserRegistration = {
        ...legacyUserRegistration,
        eventId: 'registration-12',
        gitlabUserId: 12,
    };
    const repeatedRegistration = {
        ...newUserRegistration,
        installedAt: '2026-12-12T08:00:00Z',
    };
    const actualInstall = {
        ...oldInstall,
        eventId: 'actual-install-on-new-device',
        installedAt: '2026-12-11T08:00:00Z',
    };

    const records = [
        oldInstall,
        legacyUserRegistration,
        newUserRegistration,
        repeatedRegistration,
        actualInstall,
    ];
    assert.deepEqual(await metrics.report({ agentName: 'bugfix-agent', records }), {
        accepted: records.map(({ eventId }) => eventId),
        rejected: [],
    });
    assert.deepEqual(
        rows.map(({ record_id, occurred_at }) => [record_id, occurred_at.toISOString()]),
        [oldInstall, newUserRegistration, actualInstall].map(({ eventId, installedAt }) => [
            eventId,
            new Date(installedAt).toISOString(),
        ])
    );
    const [from, to] = getMetricsRange('7d', Date.parse('2026-12-11T10:00:00Z'));
    const recent = rows.filter((row) => row.occurred_at >= from && row.occurred_at < to);
    assert.equal(buildMetricsDetail(recent, [], {}).summary.installUsers, 2);
    assert.equal(buildMetricsDetail(rows, [], {}).summary.installUsers, 2);
});
