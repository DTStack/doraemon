# 配置项

你可以配置在根目录下的 `env.json` 里。

```json
{
    "webhookUrls": [],
    "articleResultWebhook": "",
    "msgSingleUrl": "https://github.com/DTStack/doraemon/blob/master/CHANGELOG.md",
    "helpDocUrl": "https://dtstack.github.io/doraemon/docsify/#/",
    "agentHelpDocUrl": "https://dtstack.github.io/doraemon/docsify/#/zh-cn/guide/agent-market"
}
```

## webhookUrls

- 类型：Array
- 默认值：[]

dingBot 的钉钉接收群 token 集合，默认为空，如果需要配置通知群，请将对应 token 配置在 webhookUrls 中。

```json
{
    "webhookUrls": []
}
```

## articleResultWebhook

- 类型：String
- 默认值：""

文章订阅发送结果通知助手的 webhook，默认为空，如果需要配置钉钉通知机器人，请将对应 webhook 配置给 articleResultWebhook。

```json
{
    "articleResultWebhook": ""
}
```

## msgSingleUrl

- 类型：String
- 默认值：'https://github.com/DTStack/doraemon/blob/master/CHANGELOG.md'

dingBot 发布通知中「查看更新日志」按钮的跳转地址，可自行配置。卡片从根目录 CHANGELOG.md 中提取当前版本的前 5 条更新，未找到时仅显示发布标题和按钮。

```json
{
    "msgSingleUrl": "https://github.com/DTStack/doraemon/blob/master/CHANGELOG.md"
}
```

## helpDocUrl

- 类型：String
- 默认值：'https://dtstack.github.io/doraemon/docsify/#/'

导航栏帮助文档跳转链接，默认跳转到 GitHub 文档，可自行配置

```json
{
    "helpDocUrl": "https://dtstack.github.io/doraemon/docsify/#/"
}
```

## proxyHelpDocUrl

- 类型：String
- 默认值：'https://dtstack.github.io/doraemon/docsify/#/zh-cn/guide/代理服务'

点击帮助文档的悬浮 Icon 跳转帮助文档链接，默认跳转到 GitHub 文档，可自行配置

```json
{
    "proxyHelpDocUrl": "https://dtstack.github.io/doraemon/docsify/#/zh-cn/guide/代理服务"
}
```

## articleHelpDocUrl

- 类型：String
- 默认值：'https://dtstack.github.io/doraemon/docsify/#/zh-cn/guide/文章订阅'

点击帮助文档的悬浮 Icon 跳转帮助文档链接，默认跳转到 GitHub 文档，可自行配置

```json
{
    "articleHelpDocUrl": "https://dtstack.github.io/doraemon/docsify/#/zh-cn/guide/文章订阅"
}
```

## skillsHelpDocUrl

- 类型：String
- 默认值：'https://dtstack.github.io/doraemon/docsify/#/zh-cn/guide/dt-skill'

Skills 首页右下角帮助文档入口跳转链接

```json
{
    "skillsHelpDocUrl": "https://dtstack.github.io/doraemon/docsify/#/zh-cn/guide/dt-skill"
}
```

## agentHelpDocUrl

- 类型：String
- 默认值：'https://dtstack.github.io/doraemon/docsify/#/zh-cn/guide/agent-market'

Agent 市场首页右下角帮助文档入口跳转链接

```json
{
    "agentHelpDocUrl": "https://dtstack.github.io/doraemon/docsify/#/zh-cn/guide/agent-market"
}
```

## gitlabToken

- 类型：String
- 默认值：''

用于 Agent 市场从私有 GitLab 仓库拉取和同步 Agent 插件代码的 Access Token。亦可直接配置环境变量 `GITLAB_TOKEN`。服务端在向白名单域名（默认包含 `gitlab.prod.dtstack.cn`）克隆时会自动注入认证信息。

```json
{
    "gitlabToken": "glpat-xxxxxxxxxxxxxxxxxxxx"
}
```

## mysql

- 类型：Object
- 默认值：无

数据库连接配置，目前仅提供 config.prod.js 生产下的数据库连接配置

```json
{
    "mysql": {
        "prod": {
            "database": "doraemon",
            "host": "127.0.0.1",
            "port": 3306,
            "username": "root",
            "password": "******"
        }
    }
}
```
