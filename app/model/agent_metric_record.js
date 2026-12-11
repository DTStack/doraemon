module.exports = (app) => {
    const { BIGINT, DATE, INTEGER, STRING, TEXT } = app.Sequelize;

    return app.model.define(
        'agent_metric_record',
        {
            id: { type: BIGINT, primaryKey: true, autoIncrement: true },
            agent_id: { type: INTEGER, allowNull: false },
            kind: { type: STRING(8), allowNull: false },
            record_id: { type: STRING(128), allowNull: false },
            agent_version: { type: STRING(64), allowNull: true },
            task_id: { type: STRING(128), allowNull: true },
            gitlab_user_id: { type: BIGINT, allowNull: true },
            gitlab_username: { type: STRING(255), allowNull: true },
            occurred_at: { type: DATE(3), allowNull: true },
            metrics_json: { type: TEXT('long'), allowNull: true },
        },
        {
            tableName: 'agent_metric_records',
            charset: 'utf8mb4',
            collate: 'utf8mb4_bin',
            timestamps: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            indexes: [
                {
                    name: 'uk_agent_metric_record',
                    unique: true,
                    fields: ['agent_id', 'kind', 'record_id'],
                },
                { name: 'idx_agent_metric_occurred', fields: ['agent_id', 'kind', 'occurred_at'] },
            ],
        }
    );
};
