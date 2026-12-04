import Loadable from 'react-loadable';

import BasicLayout from '@/layouts/basicLayout';
import AgentMarket from '@/pages/agents';
import AgentDetail from '@/pages/agents/detail';
// 文章订阅管理
import ArticleSubscriptionList from '@/pages/articleSubscription';
// 配置中心
import ConfigCenter from '@/pages/configCenter';
// 环境管理
import EnvManagement from '@/pages/envManagement';
import NotFound from '@/pages/exception/404';
import Home from '@/pages/home';
// 主机管理
import HostManagement from '@/pages/hostManagement';
// 内部网址导航
import InnerUrlNavigation from '@/pages/innerUrlNavigation';
// 邮件签名生成
import MailSign from '@/pages/mailSign';
import McpServerDetail from '@/pages/mcpServer/detail';
import McpServerInspector from '@/pages/mcpServer/inspector';
import McpServerManagement from '@/pages/mcpServer/management';
import McpServerMarket from '@/pages/mcpServer/mcpMarket';
import McpServerRegistryCenter from '@/pages/mcpServer/registryCenter';
// 代理服务
import ProxyServer from '@/pages/proxyServer';
import SkillsMarket from '@/pages/skills';
import SkillDetail from '@/pages/skills/detail';
// hosts列表
import SwitchHostsList from '@/pages/switchHosts';
import TagsManagement from '@/pages/tagsManagement';
// 工具箱
import Toolbox from '@/pages/toolbox';
import ZentaoCalendar from '@/pages/zentaoCalendar';

const ConfigDetail = Loadable({
    loader: () => import('@/pages/configDetail'),
    loading: () => null,
});

const SwitchHostsEdit = Loadable({
    loader: () => import('@/pages/switchHosts/editHosts'),
    loading: () => null,
});

const urlPrefix = '/page';
const routes: any = [
    {
        path: '/',
        component: BasicLayout,
        routes: [
            {
                path: `${urlPrefix}/toolbox`,
                component: Toolbox,
            },
            {
                path: `${urlPrefix}/home`,
                component: Home,
            },
            {
                path: `${urlPrefix}/internal-url-navigation`,
                component: InnerUrlNavigation,
            },
            {
                path: `${urlPrefix}/proxy-server`,
                component: ProxyServer,
            },
            {
                path: `${urlPrefix}/mail-sign`,
                component: MailSign,
            },
            {
                path: `${urlPrefix}/host-management`,
                component: HostManagement,
            },
            {
                path: `${urlPrefix}/env-management`,
                component: EnvManagement,
            },
            {
                path: `${urlPrefix}/config-center`,
                component: ConfigCenter,
            },
            {
                path: `${urlPrefix}/config-detail/:id`,
                component: ConfigDetail,
            },
            {
                path: `${urlPrefix}/switch-hosts-list`,
                component: SwitchHostsList,
            },
            {
                path: `${urlPrefix}/switch-hosts-edit/:id/:type`,
                component: SwitchHostsEdit,
            },
            {
                path: `${urlPrefix}/zentao-calendar`,
                component: ZentaoCalendar,
            },
            {
                path: `${urlPrefix}/article-subscription-list`,
                component: ArticleSubscriptionList,
            },
            {
                path: `${urlPrefix}/tags`,
                component: TagsManagement,
            },
            {
                path: `${urlPrefix}/mcp-server-market`,
                component: McpServerMarket,
            },
            {
                path: `${urlPrefix}/mcp-server-registry/edit/:serverId`,
                component: McpServerRegistryCenter,
            },
            {
                path: `${urlPrefix}/mcp-server-registry`,
                component: McpServerRegistryCenter,
            },
            {
                path: `${urlPrefix}/mcp-server-detail/:serverId`,
                component: McpServerDetail,
            },
            {
                path: `${urlPrefix}/mcp-server-inspector`,
                component: McpServerInspector,
            },
            {
                path: `${urlPrefix}/mcp-server-management`,
                component: McpServerManagement,
            },
            {
                path: `${urlPrefix}/agents/:name`,
                component: AgentDetail,
            },
            {
                path: `${urlPrefix}/agents`,
                component: AgentMarket,
            },
            {
                path: `${urlPrefix}/skills/:parentSlug/:slug`,
                component: SkillDetail,
            },
            {
                path: `${urlPrefix}/skills/:slug`,
                component: SkillDetail,
            },
            {
                path: `${urlPrefix}/skills`,
                component: SkillsMarket,
            },
            {
                path: '*',
                component: NotFound,
            },
        ],
    },
];

export default routes;
