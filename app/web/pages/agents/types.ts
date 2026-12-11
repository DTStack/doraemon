export interface AgentPrompt {
    title: string;
    prompt: string;
}

export interface AgentCapability {
    id: string;
    name: string;
    description: string;
}

export interface AgentSkill {
    slug: string;
    installKey: string;
    name: string;
    description: string;
    isPackage?: number;
    parentSlug?: string | null;
    installed: boolean;
}

export interface AgentItem {
    name: string;
    displayName: string;
    description: string;
    authorName: string;
    category: string;
    tags: string[];
    version: string;
    updatedAt: string;
    logoUrl: string;
    skillCount?: number;
    gitUrl?: string;
    gitBranch?: string;
    lastGitRefreshAt?: string;
    lastGitSyncAt?: string;
}

export interface AgentListResponse {
    list: AgentItem[];
    total: number;
    pageNum: number;
    pageSize: number;
    categories: string[];
}

export interface AgentDetail extends AgentItem {
    longDescription: string;
    defaultPrompt: AgentPrompt[];
    capabilities: AgentCapability[];
    skills: AgentSkill[];
}

export type AgentMetricsRange = '7d' | '30d' | 'all';

export interface AgentMetricDefinition {
    key: string;
    name: string;
    description: string;
    type: 'rate';
}

export interface AgentMetricRate {
    numerator: number;
    denominator: number;
}

export interface AgentMetricRow {
    taskCount: number;
    metrics: Record<string, AgentMetricRate>;
}

export interface AgentMetricVersion extends AgentMetricRow {
    version: string | null;
}

export interface AgentMetricsDetail {
    summary: {
        installUsers: number;
        activeUsers: number;
        runCount: number;
        taskCount: number;
    };
    hasRecords: boolean;
    definitions: AgentMetricDefinition[];
    overall: AgentMetricRow;
    versions: AgentMetricVersion[];
}
