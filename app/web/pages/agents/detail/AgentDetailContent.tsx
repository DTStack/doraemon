import React, { useEffect, useMemo, useState } from 'react';
import type { RouteComponentProps } from 'react-router-dom';
import {
    CodeOutlined,
    CopyOutlined,
    DownloadOutlined,
    GitlabOutlined,
    QuestionCircleOutlined,
    SettingOutlined,
    SyncOutlined,
} from '@ant-design/icons';
import { Button, Card, Empty, message, Space, Spin, Tabs, Tag, Tooltip, Typography } from 'antd';
import moment from 'moment';

import { API } from '@/api';
import { copyToClipboard } from '@/utils/copyUtils';
import { safeOpenUrl } from '@/utils/safeOpenUrl';
import { buildAgentDetailCodexPrompt, buildCodexNewThreadUrl } from '../codex-button-utils';
import { AgentGitOpsModal } from '../components/AgentGitOpsModal';
import { AgentLogo } from '../components/AgentLogo';
import type { AgentDetail, AgentItem, AgentSkill } from '../types';
import AgentMetrics from './AgentMetrics';
import './style.scss';

const { Paragraph, Text, Title } = Typography;
const { normalizeAgentCapabilities } = require('./capability-utils');
const { buildAgentIntroBlocks } = require('./intro-utils');

// 将 gitUrl 转换为可在浏览器中直接打开的 HTTP(S) 仓库页面地址
const getRepoWebUrl = (gitUrl?: string): string => {
    if (!gitUrl) return '';
    const trimmed = gitUrl.trim();
    if (!trimmed) return '';
    // 兼容 SSH 格式：git@gitlab.xxx:group/project.git
    const sshMatch = trimmed.match(/^git@([^:]+):(.+?)(\.git)?$/i);
    if (sshMatch) {
        return `http://${sshMatch[1]}/${sshMatch[2]}`;
    }
    // 兼容 HTTP(S) 格式，去除末尾 .git 后缀方便直接访问网页
    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed.replace(/\.git$/i, '');
    }
    return trimmed;
};

const RelatedAgentCard: React.FC<{
    item: AgentItem;
    history: { push: (path: string) => void };
}> = ({ item, history }) => (
    <Card
        size="small"
        hoverable
        className="related-agent-card"
        onClick={() => history.push(`/page/agents/${item.name}`)}
    >
        <div className="related-agent-head">
            <AgentLogo
                className="related-agent-logo"
                src={item.logoUrl}
                alt={item.displayName}
                previewPlacement="leftTop"
                previewSize={360}
            />
            <div className="related-agent-meta">
                <Text strong>{item.displayName}</Text>
                <Paragraph ellipsis={{ rows: 2 }}>{item.description || '暂无描述'}</Paragraph>
            </div>
        </div>
    </Card>
);

interface AgentDetailContentProps extends Pick<RouteComponentProps, 'history' | 'location'> {
    name: string;
}

const AgentDetailContent: React.FC<AgentDetailContentProps> = ({ name, history, location }) => {
    const [loading, setLoading] = useState(true);
    const [detail, setDetail] = useState<AgentDetail | null>(null);
    const [related, setRelated] = useState<AgentItem[]>([]);
    const [syncing, setSyncing] = useState(false);
    const [metricsRevision, setMetricsRevision] = useState(0);
    const [settingVisible, setSettingVisible] = useState(false);
    const [settingLoading, setSettingLoading] = useState(false);
    const query = new URLSearchParams(location.search);
    const activeTab = query.get('tab') === 'metrics' ? 'metrics' : 'overview';
    const requestedRange = query.get('range');
    const metricsRange =
        requestedRange === '7d' || requestedRange === '30d' ? requestedRange : 'all';

    // 将页签和范围写入地址栏，刷新后恢复当前视图并保留其他参数
    const updateDetailQuery = (key: 'tab' | 'range', value?: string) => {
        const nextQuery = new URLSearchParams(location.search);
        if (value) nextQuery.set(key, value);
        else nextQuery.delete(key);
        history.replace({ ...location, search: nextQuery.toString() });
    };

    // 最近一次向 Git 远端检查刷新的时间
    const lastRefreshTime = useMemo(() => {
        const timeVal = detail?.lastGitRefreshAt || detail?.updatedAt;
        if (!timeVal) return '-';
        const m = moment(timeVal);
        return m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : '-';
    }, [detail?.lastGitRefreshAt, detail?.updatedAt]);

    // 最近一次 Git 代码发生变动并同步生效的时间
    const lastSyncTime = useMemo(() => {
        const timeVal = detail?.lastGitSyncAt || detail?.updatedAt;
        if (!timeVal) return '-';
        const m = moment(timeVal);
        return m.isValid() ? m.format('YYYY-MM-DD HH:mm:ss') : '-';
    }, [detail?.lastGitSyncAt, detail?.updatedAt]);

    // 打开 GitLab 远端仓库网页地址
    const handleOpenGitLab = () => {
        if (!detail?.gitUrl) {
            message.info('尚未配置 Git 仓库地址');
            return;
        }
        const webUrl = getRepoWebUrl(detail.gitUrl);
        if (webUrl) {
            safeOpenUrl(webUrl);
        } else {
            message.warning('无效的 Git 仓库地址');
        }
    };

    const handleOpenSetting = () => {
        if (!detail) return;
        setSettingVisible(true);
    };

    const handleSaveSetting = async (data: {
        gitUrl: string;
        gitBranch: string;
        category: string;
    }) => {
        if (!detail) return;
        if (!data.gitUrl) {
            message.error('请填写 GitLab 仓库地址');
            return;
        }

        setSettingLoading(true);
        try {
            const response = await API.updateAgentGitConfig({
                name: detail.name,
                gitUrl: data.gitUrl,
                gitBranch: data.gitBranch || 'master',
                category: data.category,
                syncNow: false,
            });

            if (!response.success) {
                message.error(response.msg || '保存失败');
                return;
            }

            message.success('配置保存成功');
            setSettingVisible(false);
            // 若配置保存并发生重命名，重定向至新路由
            const newConfigName = response.data?.name;
            if (newConfigName && newConfigName !== detail.name) {
                history.push(`/page/agents/${encodeURIComponent(newConfigName)}`);
                return;
            }
            const detailRes = await API.getAgentDetail({ name });
            if (detailRes.success) {
                setDetail(detailRes.data as AgentDetail);
            }
        } catch (error) {
            message.error('保存配置失败');
            console.error('更新 Agent Git 配置失败:', error);
        } finally {
            setSettingLoading(false);
        }
    };

    const handleSyncSingleAgent = async () => {
        if (!detail) return;
        setSyncing(true);
        try {
            const res = await API.syncSingleGitAgent({ name: detail.name });
            if (!res.success) {
                message.error(res.msg || '同步失败');
                return;
            }
            if (res.data?.metricsWarning) message.warning(res.data.metricsWarning);
            setMetricsRevision((value) => value + 1);
            // 若远端仓库改名发生 Agent 重命名迁移，提示并自动平滑重定向至新详情页
            const newAgentName = res.data?.name;
            if (newAgentName && newAgentName !== detail.name) {
                message.success(`Agent 名称已更新为「${newAgentName}」，正在跳转...`);
                history.push(`/page/agents/${encodeURIComponent(newAgentName)}`);
                return;
            }
            // 根据远端代码是否发生变更给出差异化反馈
            if (res.data?.isContentChanged) {
                message.success('同步成功，已更新至最新代码');
            } else {
                message.info('当前已是最新版本，无代码变动');
            }
            // 重新拉取最新详情刷新展示
            const detailRes = await API.getAgentDetail({ name });
            if (detailRes.success) {
                setDetail(detailRes.data as AgentDetail);
            }
        } catch (error) {
            message.error('同步失败，请检查服务端 Git 访问权限');
        } finally {
            setSyncing(false);
        }
    };

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            setLoading(true);
            try {
                const [detailRes, relatedRes] = await Promise.all([
                    API.getAgentDetail({ name }),
                    API.getRelatedAgents({ name, limit: 3 }),
                ]);

                if (cancelled) return;
                setDetail(detailRes.success ? (detailRes.data as AgentDetail) : null);
                setRelated(relatedRes.success ? relatedRes.data || [] : []);
            } catch (error) {
                console.error('获取 Agent 详情失败:', error);
                if (!cancelled) {
                    setDetail(null);
                    setRelated([]);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        load();
        return () => {
            cancelled = true;
        };
    }, [name]);

    const introBlocks = useMemo(
        () =>
            buildAgentIntroBlocks({
                longDescription: detail?.longDescription || '',
                defaultPrompt: detail?.defaultPrompt || [],
            }),
        [detail?.longDescription, detail?.defaultPrompt]
    );
    const normalizedCapabilities = useMemo(
        () => normalizeAgentCapabilities(detail?.capabilities || []),
        [detail?.capabilities]
    );
    const currentOrigin = useMemo(() => {
        if (typeof window === 'undefined') return '';
        return window.location.origin;
    }, []);
    const installCommand = detail
        ? `curl -fsSL ${currentOrigin}/agent-market/install.sh | bash -s -- ${detail.name}`
        : '';

    const openCodexInstall = (selectedPrompt?: { title?: string; prompt?: string }) => {
        if (!detail) return;

        const originUrl = typeof window !== 'undefined' ? window.location.href : '';
        const prompt = buildAgentDetailCodexPrompt(detail, originUrl, selectedPrompt);
        const codexUrl = buildCodexNewThreadUrl({ prompt, originUrl });

        window.location.href = codexUrl;
    };

    if (loading) {
        return (
            <div className="page-agent-detail loading-wrap">
                <Spin size="large" />
            </div>
        );
    }

    if (!detail) {
        return (
            <div className="page-agent-detail page-agent-detail-empty">
                <Empty description="Agent 不存在或已被删除">
                    <Button onClick={() => history.push('/page/agents')}>返回 Agent 列表</Button>
                </Empty>
            </div>
        );
    }

    return (
        <div className="page-agent-detail">
            <div className="agent-detail-shell">
                <main className="agent-detail-main">
                    <div className="agent-hero">
                        <div className="agent-hero-brand">
                            <AgentLogo
                                className="agent-hero-logo"
                                src={detail.logoUrl}
                                alt={detail.displayName}
                                previewPlacement="bottomLeft"
                                previewSize={360}
                            />
                            <div className="agent-hero-meta">
                                <Title level={2}>{detail.displayName}</Title>
                                <div className="agent-hero-subline">
                                    <Text>{detail.authorName || '未知作者'}</Text>
                                    <span className="dot">•</span>
                                    <Text>版本 {detail.version || '-'}</Text>
                                    <span className="dot">•</span>
                                    <Text>{detail.category}</Text>
                                </div>
                                {normalizedCapabilities.length > 0 ? (
                                    <div className="agent-hero-capabilities">
                                        <Text className="agent-hero-capabilities-label">
                                            功能：
                                        </Text>
                                        <Text>
                                            {normalizedCapabilities
                                                .map((item) => item.name)
                                                .join(', ')}
                                        </Text>
                                    </div>
                                ) : null}
                                {detail.tags && detail.tags.length > 0 ? (
                                    <div className="agent-hero-capabilities">
                                        <Text className="agent-hero-capabilities-label">
                                            关键词：
                                        </Text>
                                        {detail.tags.map((tag) => (
                                            <Tag key={tag}>{tag}</Tag>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>

                    <div className="agent-detail-content">
                        <Tabs
                            key={name}
                            activeKey={activeTab}
                            onChange={(tab) =>
                                updateDetailQuery('tab', tab === 'metrics' ? tab : undefined)
                            }
                        >
                            <Tabs.TabPane tab="功能概览" key="overview">
                                <div className="agent-section-stack">
                                    <Card className="agent-section-card">
                                        <div className="agent-intro-panel agent-profile-copy agent-overview-description">
                                            <Paragraph>
                                                {detail.description || '暂无描述'}
                                            </Paragraph>
                                        </div>
                                    </Card>

                                    <Card className="agent-section-card">
                                        <div className="agent-intro-sections">
                                            <div className="agent-intro-block">
                                                <div className="agent-intro-block-head">
                                                    <Title level={4}>Agent 简介</Title>
                                                </div>
                                                <div className="agent-intro-panel agent-profile-copy">
                                                    {introBlocks.introParagraphs.map(
                                                        (item: string, index: number) => (
                                                            <Paragraph
                                                                key={`${index}-${item.slice(
                                                                    0,
                                                                    12
                                                                )}`}
                                                            >
                                                                {item}
                                                            </Paragraph>
                                                        )
                                                    )}
                                                </div>
                                            </div>

                                            <div className="agent-intro-block">
                                                <div className="agent-intro-block-head">
                                                    <Title level={4}>快速使用（Codex）</Title>
                                                    <Tag className="agent-intro-count">
                                                        {introBlocks.openingQuestions.length} 个
                                                    </Tag>
                                                </div>
                                                <div className="agent-prompts agent-prompts-compact">
                                                    {introBlocks.openingQuestions.length > 0 ? (
                                                        introBlocks.openingQuestions.map(
                                                            (item: any, index: number) => {
                                                                const promptText =
                                                                    typeof item === 'string'
                                                                        ? item
                                                                        : item?.prompt ||
                                                                          item?.title ||
                                                                          '';
                                                                return (
                                                                    <Card
                                                                        key={`${
                                                                            item.title || index
                                                                        }-${index}`}
                                                                        size="small"
                                                                        className="agent-intro-panel agent-question-card"
                                                                    >
                                                                        <div className="agent-question-card-body">
                                                                            <div className="agent-intro-icon-wrap is-question">
                                                                                <QuestionCircleOutlined />
                                                                            </div>
                                                                            <Tooltip title="点击复制">
                                                                                <div
                                                                                    className="agent-question-copy"
                                                                                    onClick={(
                                                                                        event
                                                                                    ) => {
                                                                                        event.stopPropagation();
                                                                                        // 点击提示词文本区域直接复制到剪贴板
                                                                                        if (
                                                                                            promptText
                                                                                        ) {
                                                                                            copyToClipboard(
                                                                                                promptText,
                                                                                                '复制成功'
                                                                                            );
                                                                                        }
                                                                                    }}
                                                                                >
                                                                                    <Paragraph>
                                                                                        {promptText}
                                                                                    </Paragraph>
                                                                                </div>
                                                                            </Tooltip>
                                                                            <Button
                                                                                size="small"
                                                                                className="agent-question-quick-use"
                                                                                icon={
                                                                                    <span className="agent-question-quick-use-icon">
                                                                                        <CodeOutlined />
                                                                                    </span>
                                                                                }
                                                                                onClick={() =>
                                                                                    openCodexInstall(
                                                                                        item
                                                                                    )
                                                                                }
                                                                            >
                                                                                快捷使用
                                                                            </Button>
                                                                        </div>
                                                                    </Card>
                                                                );
                                                            }
                                                        )
                                                    ) : (
                                                        <Empty
                                                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                                                            description="暂无数据"
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </Card>

                                    <Card className="agent-section-card">
                                        <div className="agent-skills-head">
                                            <Title level={4}>Skills</Title>
                                            <Tag className="agent-intro-count">
                                                {detail.skills ? detail.skills.length : 0} 个
                                            </Tag>
                                        </div>
                                        {detail.skills && detail.skills.length > 0 ? (
                                            <div className="agent-skill-grid">
                                                {detail.skills.map(
                                                    (skill: AgentSkill, index: number) => (
                                                        <Card
                                                            key={`${skill.slug}-${index}`}
                                                            size="small"
                                                            hoverable={skill.installed}
                                                            className={`agent-skill-card ${
                                                                skill.installed
                                                                    ? 'is-clickable'
                                                                    : 'is-disabled'
                                                            }`}
                                                            onClick={() => {
                                                                if (!skill.installed) return;
                                                                if (typeof window !== 'undefined') {
                                                                    const base =
                                                                        skill.parentSlug &&
                                                                        skill.parentSlug !==
                                                                            skill.slug
                                                                            ? `/page/skills/${skill.parentSlug}/${skill.slug}`
                                                                            : `/page/skills/${skill.slug}`;
                                                                    window.open(
                                                                        base,
                                                                        '_blank',
                                                                        'noopener,noreferrer'
                                                                    );
                                                                }
                                                            }}
                                                        >
                                                            <div className="agent-skill-card-title">
                                                                <span>{skill.name}</span>
                                                                {!skill.installed ? (
                                                                    <Tag>暂未收录</Tag>
                                                                ) : null}
                                                            </div>
                                                            <Paragraph
                                                                ellipsis={{ rows: 2 }}
                                                                className="agent-skill-card-description"
                                                            >
                                                                {skill.description || '暂无描述'}
                                                            </Paragraph>
                                                        </Card>
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <Empty
                                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                                description="暂无 Skills"
                                            />
                                        )}
                                    </Card>
                                </div>
                            </Tabs.TabPane>
                            <Tabs.TabPane tab="量化指标" key="metrics">
                                <AgentMetrics
                                    key={metricsRange}
                                    name={name}
                                    range={metricsRange}
                                    active={activeTab === 'metrics'}
                                    revision={metricsRevision}
                                    onRangeChange={(range) =>
                                        updateDetailQuery(
                                            'range',
                                            range === 'all' ? undefined : range
                                        )
                                    }
                                />
                            </Tabs.TabPane>
                        </Tabs>
                    </div>
                </main>

                <aside className="agent-detail-side">
                    <Card
                        className="agent-side-actions"
                        title="安装命令"
                        extra={
                            <Tooltip title="下载 Agent ZIP">
                                <Button
                                    type="text"
                                    size="small"
                                    className="agent-side-download-btn"
                                    icon={<DownloadOutlined />}
                                    aria-label="下载 Agent ZIP"
                                    onClick={() => {
                                        safeOpenUrl(
                                            `/api/agents/download?name=${encodeURIComponent(
                                                detail.name
                                            )}`,
                                            '_self'
                                        );
                                        message.info('Agent ZIP 下载已开始');
                                    }}
                                />
                            </Tooltip>
                        }
                    >
                        <div className="agent-install-terminal">
                            <div className="agent-install-terminal-head">
                                <span className="agent-install-terminal-dots">
                                    <i />
                                    <i />
                                    <i />
                                </span>
                                <span>BASH</span>
                            </div>
                            <div className="agent-install-terminal-body">
                                <span className="agent-install-prompt">$</span>
                                <code>{installCommand}</code>
                                <Button
                                    type="text"
                                    className="agent-install-copy"
                                    icon={<CopyOutlined />}
                                    aria-label="复制 Agent 安装命令"
                                    onClick={() =>
                                        copyToClipboard(
                                            installCommand,
                                            'Agent 安装命令已复制到剪贴板'
                                        )
                                    }
                                />
                            </div>
                        </div>
                    </Card>

                    <Card
                        className="agent-side-sync"
                        title="Git 仓库设置"
                        extra={
                            <Space size={4}>
                                <Tooltip title={detail?.gitUrl ? '打开仓库地址' : '未配置仓库地址'}>
                                    <span>
                                        <Button
                                            type="text"
                                            size="small"
                                            disabled={!detail?.gitUrl}
                                            className="agent-side-sync-gitlab-btn"
                                            icon={<GitlabOutlined />}
                                            onClick={handleOpenGitLab}
                                        />
                                    </span>
                                </Tooltip>
                                <Tooltip title="Git 仓库设置">
                                    <Button
                                        type="text"
                                        size="small"
                                        className="agent-side-sync-setting-btn"
                                        icon={<SettingOutlined />}
                                        onClick={handleOpenSetting}
                                    />
                                </Tooltip>
                            </Space>
                        }
                    >
                        {detail.gitUrl ? (
                            <>
                                <Button
                                    block
                                    style={{
                                        height: 36,
                                        borderRadius: 8,
                                        fontWeight: 500,
                                    }}
                                    icon={<SyncOutlined spin={syncing} />}
                                    loading={syncing}
                                    onClick={handleSyncSingleAgent}
                                >
                                    从 Git 同步最新代码
                                </Button>
                                <div className="agent-sync-meta-list">
                                    <div className="agent-sync-meta-item">
                                        <span className="meta-label">
                                            最近刷新时间
                                            <Tooltip title="最近一次向 GitLab 发起检查（确认远端是否有新提交）的时间，定时间隔：1小时">
                                                <QuestionCircleOutlined className="meta-tip-icon" />
                                            </Tooltip>
                                        </span>
                                        <span className="meta-value">{lastRefreshTime || '-'}</span>
                                    </div>
                                    <div className="agent-sync-meta-item">
                                        <span className="meta-label">
                                            最近同步代码时间
                                            <Tooltip title="最近一次成功拉取新代码变动并完成同步入库的时间，定时间隔：1小时">
                                                <QuestionCircleOutlined className="meta-tip-icon" />
                                            </Tooltip>
                                        </span>
                                        <span className="meta-value">{lastSyncTime}</span>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="agent-sync-empty">
                                <Text type="secondary">尚未配置 Git 仓库地址</Text>
                                <Button
                                    type="link"
                                    size="small"
                                    style={{ padding: 0, marginTop: 4, display: 'block' }}
                                    onClick={handleOpenSetting}
                                >
                                    去配置
                                </Button>
                            </div>
                        )}
                    </Card>

                    <Card className="agent-side-related" title="相关 Agent">
                        <div className="related-agent-list">
                            {related.length > 0 ? (
                                related.map((item) => (
                                    <RelatedAgentCard
                                        key={item.name}
                                        item={item}
                                        history={history}
                                    />
                                ))
                            ) : (
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description="暂无相关 Agent"
                                />
                            )}
                        </div>
                    </Card>
                </aside>
            </div>

            <AgentGitOpsModal
                visible={settingVisible}
                title={`设置 Agent Git 仓库 - ${detail.displayName || detail.name}`}
                description="配置当前 Agent 的远程 GitLab 仓库地址与默认拉取分支"
                mode="setting"
                loading={settingLoading}
                initialUrl={detail?.gitUrl || ''}
                initialBranch={detail?.gitBranch || 'master'}
                initialCategory={detail?.category || '工程效率'}
                onCancel={() => setSettingVisible(false)}
                onOk={handleSaveSetting}
            />
        </div>
    );
};
export default AgentDetailContent;
