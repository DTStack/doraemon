# Doraemon Agent 详情页量化指标需求与设计

> 首个接入插件为 `bugfix-agent`。其他插件按[接入指南](./ai-integration-guide.md)接入。

## 1. 目标与范围

开发者打开 Agent 详情页后，能看到有多少人安装和使用、处理了多少任务，以及不同版本的业务表现。首次接入 Bugfix Agent，关注根因方案首次确认、独立审核和 MR 交付三个环节。

**Agent 自定义指标配置，Doraemon 负责通用统计与渲染。** 插件在自己的仓库声明指标并采集业务结果。Doraemon 读取定义、接收记录、去重聚合，按配置生成图例和表格列。同一计算类型下，新增指标、修改名称或调整展示顺序只需更新 Agent 仓库并同步。

| 负责方 | 本期工作 |
| --- | --- |
| Doraemon 服务端 | 在 Git 导入与同步时读取可选的 `metrics.json`，提供上报和查询接口，按 Agent 隔离数据 |
| Doraemon 安装脚本 | 在用户本机查询 GitLab 账号，新装登记、更新时补登记，并调用插件的安装后脚本 |
| Doraemon 详情页 | 为当前 Agent 提供时间范围、四项通用数据、版本趋势图和对比表 |
| Bugfix Agent | 声明三个专属指标，保留首次结果和返工记录，安装、更新及任务启动或恢复时补报历史 |

本期只在单个 Agent 详情页展示。人工触发与自动化触发共用统计口径。Bugfix 交付以创建关联 MR 为终点，后续合并、CI、部署和禅道状态均不影响结果。首次修改完整率、跨 Agent 总览、交付后轮询及其他插件的业务接入留在本期范围外。

## 2. 详情页交互

`/page/agents/:name` 默认打开「功能概览」，进入「量化指标」后再请求统计。地址栏保留 `tab=metrics` 和所选的 `range`，刷新后恢复。切换 Agent 或时间范围时忽略上一轮请求的响应。同一范围内手动刷新或同步 Git 后重查时保留已加载的数据。

1. **时间范围**提供「近 7 天」「近 30 天」「全部」，默认「全部」。近期按上海时区自然日计算，含今天。版本直接在趋势图和明细表中展示。
2. **使用情况**依次展示安装人数、使用人数、使用次数和使用任务数，右侧可刷新数据。
3. **版本趋势**用 ECharts 折线图展示各指标。横轴从早到晚排列已知版本，纵轴为 0% 到 100%。悬停或用左右方向键查看当前版本的指标，点击图例可隐藏或恢复折线。无有效样本时折线断开，单个有效点照常显示。
4. **版本明细**首行为「全部版本」，已知版本从新到旧，「未知版本」放在末尾。固定展示版本和任务数，专属指标按配置顺序生成列。有效比例下方展示分子 / 分母，指标名支持悬停或聚焦查看说明。

版本优先按市场首次同步时间排序。老版本缺少同步历史时，取该版本全历史安装及运行记录的最早发生时间，同一时间按数字版本顺序排列。切换时间范围沿用同一版本顺序，已知版本在所选范围内无记录时仍保留。全部版本、未知版本只在表格中展示。

### 2.1 页面示例与计算验收

以下为模拟数据。A、B、C、D 代表四个不同的 Bug。A 在两个版本各执行了一次，第一次未创建 MR，第二次创建成功。D 来自历史补报。

| 版本 | Bug | 首次方案确认 | Reviewer 首轮通过 | 已创建 MR |
| --- | --- | --- | --- | --- |
| 1.3.7 | A | 是 | 否 | 否 |
| 1.3.7 | B | 否 | 是 | 是 |
| 1.3.8 | A | 全自动 | 是 | 是 |
| 1.3.8 | C | 是 | 跳过 | 是 |
| 未知版本 | D | 无记录 | 无记录 | 是 |

页面应显示 **5 次使用、4 个任务**。假设前四次运行来自两个已识别的 GitLab 账号，D 的身份未知，使用人数为 2。安装人数单独从安装记录计算。

| 版本 | 任务数 | 根因方案一次确认率 | Reviewer 一次通过率 | 修复交付率 |
| --- | ---: | ---: | ---: | ---: |
| **全部版本** | **4** | **66.7%（2/3）** | **66.7%（2/3）** | **100%（4/4）** |
| 1.3.8 | 2 | 100%（1/1） | 100%（1/1） | 100%（2/2） |
| 1.3.7 | 2 | 50%（1/2） | 50%（1/2） | 50%（1/2） |
| 未知版本 | 1 | — | — | 100%（1/1） |

全部版本从时间范围内的原始记录重新聚合。A 在各版本内各计一个任务，全局只计一个，成功归属创建 MR 的版本。每项比例都从有效分子、分母重新计算，直接平均各行百分比会产生偏差。

### 2.2 空状态与异常

- 尚无记录时，通用数据为 0，显示「当前时间范围暂无统计数据」。查询失败时显示失败提示和重试入口。
- 缺少 `metrics.json` 的插件仍可展示已采集的通用数据。没有专属指标时隐藏趋势图，明细保留版本和任务数。
- 有效分母为 0 时显示「—」，分母大于 0 且分子为 0 时显示「0%」。比例最多展示一位小数。
- 查询结果没有任何已知版本时保留明细，趋势区提示「暂无可对比的已知版本」。已知版本缺少有效样本时保留版本位置，比例显示「—」。

## 3. 数据口径

### 3.1 通用指标

| 指标 | 统计对象 | 计算方式 |
| --- | --- | --- |
| 安装人数 | 所选期间内有安装记录的账号，含首次补登的存量用户 | 按 `gitlabUserId` 去重，同一账号多设备或双宿主只计一人 |
| 使用人数 | 所选期间内发起过有效运行的账号 | 运行记录按 `gitlabUserId` 去重，共用账号计一人 |
| 使用次数 | 独立执行 | 按 `runId` 去重，恢复、阶段切换、返工、重传均沿用原 ID |
| 使用任务数 | 业务任务 | 按 `taskId` 去重，Bugfix 使用禅道 Bug ID，同一 Bug 跨人员、工作目录和版本全局计一次 |

所有去重均限定在当前 Agent 内。新装按实际时间归属，存量账号第一次补登按登记时间计入，已有安装记录的账号更新时保留原记录及时间。运行按首次启动时间归属，后续结果、补报和重试沿用原时间。早已安装的用户可在期间活跃，因此使用人数可能高于安装人数。

### 3.2 Bugfix 专属指标

| 指标 | 分子 | 分母 | 排除项 |
| --- | --- | --- | --- |
| 根因方案一次确认率 | 首次人工决策为「继续」或「继续并跳过 Review」的运行数 | 有明确首次人工方案决策的运行数 | 全自动、免确认放行、等待确认、历史首轮未知 |
| Reviewer 一次通过率 | 首轮独立 Reviewer 直接给出「通过」的运行数 | 获得首轮明确审核结论的运行数 | 用户跳过、超时无输出、尚无结论、历史首轮未知 |
| 修复交付率 | 至少一次成功创建关联 MR 的去重 Bug 数 | Agent 参与修复的去重 Bug 总数 | 测试数据、纯查询等非修复任务 |

- 方案首次要求调整或重新分析记为 `false`。首轮 Reviewer 结论为「需要修复」或「需要确认」记为 `false`。之后通过仍保留第一次结果。Reviewer 指插件内独立审核角色。
- 全自动仅影响方案确认率的样本资格。只要实际执行了独立审核，其结论仍进入 Reviewer 一次通过率。
- 有效修复任务启动即进入交付率分母。尚未创建 MR 记为 `false`，创建后改为 `true`，包含 Draft。进行中和失败的任务会影响当前交付率，后续成功可更新原期间的结果。
- 委托其他智能体代建 MR 时，原插件用原任务、仓库及修复提交核实 MR 归属，向同一个 `runId` 补报成功。仅发出委托、仅关联同一 Bug 或由其他智能体独立重做，都不足以归入本次修复。Doraemon 只接收核实后的结果。

## 4. Agent 自定义指标协议

### 4.1 指标声明

Agent 仓库根目录可以提供 `metrics.json`。Doraemon 在首次导入、单个同步和全量同步时，从与插件 manifest 相同的 Git 提交读取配置。以下是 Bugfix Agent 的完整示例。

```json
{
  "metrics": [
    {
      "key": "firstPlanConfirmed",
      "name": "根因方案一次确认率",
      "description": "首次人工确认直接通过的运行占比，全自动和免确认放行除外",
      "type": "rate",
      "groupBy": "runId",
      "aggregation": "first"
    },
    {
      "key": "firstReviewPassed",
      "name": "Reviewer 一次通过率",
      "description": "首轮独立审核直接通过的运行占比，跳过和超时无输出除外",
      "type": "rate",
      "groupBy": "runId",
      "aggregation": "first"
    },
    {
      "key": "mrCreated",
      "name": "修复交付率",
      "description": "参与修复的任务中已创建关联 MR 的比例，含 Draft",
      "type": "rate",
      "groupBy": "taskId",
      "aggregation": "anyTrue"
    }
  ]
}
```

| 字段 | 约定 |
| --- | --- |
| `metrics` | 最多 50 项，数组顺序决定图例和表格列顺序 |
| `key` | Agent 内唯一，匹配 `^[a-zA-Z][a-zA-Z0-9_-]{0,63}$`。改名、调序沿用原键，统计语义变更时换新键 |
| `name`、`description` | 必填，分别最多 100 和 500 个字符，按纯文本展示 |
| `type` | 首期支持 `rate`，取值为 `true`、`false`、`null`。缺失或 `null` 表示无有效样本 |
| `groupBy` | `runId` 以独立执行为单位，`taskId` 以业务任务为单位 |
| `aggregation` | 首期支持 `runId + first` 和 `taskId + anyTrue` 两种组合 |

**通用计算规则**

1. 按当前 Agent 和时间范围筛选运行。分别在全量范围及每个版本内部计算。
2. `first` 保留每次运行首次有效决策。`false` 是有效结果，后续返工不能更改。插件负责在决策发生时先保存首次值，之后每次上报都携带同一个首次值。
3. `anyTrue` 在同一任务内只要有一个 `true` 就记成功。仅有 `false` 或同时有 `false` 和空值记未成功。全部为空时排除。
4. 返回成功组数和有效组数，由页面统一格式化。通用逻辑只读取配置字段，禁止依赖特定 Agent 名称、指标键或来自插件的可执行表达式。

市场从同步的 Git 提交读取普通文件。缺少文件视为无专属配置。解析失败、键重复或计算组合无效时返回 `metricsWarning`，保留上次有效定义。已移除的键保留历史数据，页面按当前配置展示。上报键尚未同步时会被忽略，记录仍可能出现在 `accepted` 中。同步后用原 ID 重发并核对 `definitions` 及分子、分母。

## 5. 安装、运行与历史补报

### 5.1 统一身份与版本

安装脚本和插件都在本机通过已登录的 `glab` 查询公司 GitLab 当前账号。以下命令已在本机验证，脚本也可用已有 JSON 解析能力提取两个字段。

```bash
glab api --hostname gitlab.prod.dtstack.cn user | jq '{id, username}'
```

使用 `id` 去重，`username` 用于识别账号。查询失败时，安装事件留在本机等待补齐身份，运行可以匿名上报。匿名运行计入次数、任务和质量统计。Bugfix 迁移旧状态时保留空身份，避免把历史任务记到当前登录人。

安装记录使用实际安装的 manifest 版本。运行版本取启动该次执行的插件版本，并随 `runId` 固定。业务产品版本、状态文件版本和市场最新版本均不能代替实际插件版本。

### 5.2 新装、更新和安装后补报

| 操作 | Doraemon 安装登记 | Agent 历史补报 |
| --- | --- | --- |
| 首次安装成功 | 以实际时间和宿主 manifest 版本生成安装事件 | 执行 `post-install.sh` |
| 更新或强制重装已有插件 | 缺少本机确认时提交 `registration: true`，服务端已有记录则确认并保留原时间，否则新增一次登记 | 执行 `post-install.sh` |
| 插件已是最新 | 同样检查并补登记 | 执行 `post-install.sh` |
| 无宿主，仅下载源码 | 无安装事件 | 无 |

同一命令安装两个宿主只登记一次，有宿主首次安装时优先记录实际新装。若一个宿主成功、另一个失败导致提前退出，退出处理仍保存成功宿主的安装结果。该次可能未执行安装后脚本，下一次安装命令或任务启动、恢复时会再尝试补报。

安装器先保存和发送安装事件，再用 `bash "$AGENT_TARGET_DIR/post-install.sh" "$DORAEMON_URL"` 调用插件根目录的安装后脚本。Bugfix 执行 `bugfix_run.py --quiet sync-metrics --market-url <地址>`，只扫描本机历史，无需启动业务任务。依赖预检仍通过 `setup.sh`。安装器只在安装后脚本返回非零时告警，网络失败留待重试，核对是否送达以服务端回执为准。

安装器和插件共用 `~/.agents/agent-market/metrics/<agentName>/installs/`。未知身份的事件使用 `.pending-install` 暂存，补齐 GitLab 身份后沿用原 `eventId` 和 `installedAt`。两端共用 `.registration.lock`，发送前释放锁，收到响应后只确认仍与发送时一致的记录。成功事件留下按市场、插件、账号区分的 `.accepted` 回执，明确拒绝保留为 `.rejected`。

### 5.3 Bugfix 运行与重试

工作流按仓库路径摘要和 Bug ID 找到状态。在独立执行开始时保存统计 `runId`、`taskId`、时间、插件版本和市场地址，暂停、恢复和返工沿用原值。明确新开一轮时，`init --new-run` 先把旧执行及待发记录归档到 `metrics-history/`，再生成新 ID。

- 首次方案决策、独立审核和 MR 交付触发当前运行的上报。首轮「需要修复」可随 `retry-phase` 在同一个状态锁内记录，再重置失效的验证、审核和批准状态。
- 发送在状态落盘且释放锁后执行。收到回执时对比报文摘要，避免旧回执确认了发送期间才写入的新结果。
- 只上报统计字段。返工快照、对话、源码、令牌和本机路径留在本机。

### 5.4 历史数据

Bugfix 扫描 `~/.codex/state/bugfix-workflow/` 中的当前及归档状态。根据业务标识、实际仓库或有效 MR 凭据识别真实任务。已移除工作树的旧记录可按已保存的 MR 凭据补报，旧格式的链接按需向 GitLab 核对。单个状态损坏时继续处理其余文件。

安装器在更新 `source.json` 前，把旧地址一次性保存在 `legacy-source.json`。新运行取当前市场并随运行持久化，旧状态只使用已保存的原市场。安装后扫描只向本次市场补报该市场的记录。原市场未知的旧状态留在本机。任务启动和恢复时重新扫描，按各记录原市场分别发送，并补发待确认的安装事件。

| 数据 | 补报规则 |
| --- | --- |
| 安装人数 | 安装器新装登记及存量补登记。历史任务补报只处理运行数据 |
| 使用人数、次数、任务数 | 有效旧状态计入次数，按 Bug ID 计入任务数。Bugfix 旧状态身份留空，人数只计已识别账号 |
| 首次方案确认、Reviewer 首次通过 | 迁移的旧记录始终为空，恢复执行也不把新结论当成首轮结论 |
| 修复交付 | 已有 MR 成功记录或可靠关联凭据记成功，其余有效修复任务按尚未交付处理 |
| 时间和版本 | 保留原始 `createdAt`，版本未知为 `null`。时间未知传 `legacy: true` 和 `startedAt: null`，只进入全部时间范围 |

Bugfix 用工作流名、旧运行标识和创建时间派生稳定的 UUIDv5，并保存到原状态。安装、更新、启动和恢复时可重复扫描，收到确认且内容未变的记录跳过。

## 6. Doraemon 接口设计

两个接口沿用 `/api/agents` 路由和 `app.utils.response` 返回格式。示例中的账号和任务均为模拟数据。

### 6.1 上报安装和执行记录

`POST /api/agents/metrics/report`

请求使用 `Content-Type: application/json`。每批发送同一市场、同一 Agent 的 1 至 50 条记录，单条也放入 `records`。服务端以 Agent、记录类型和记录标识作为唯一键。

```json
{
  "agentName": "bugfix-agent",
  "records": [
    {
      "kind": "install",
      "eventId": "install-example-01",
      "agentVersion": "1.3.8",
      "gitlabUserId": 123,
      "gitlabUsername": "example",
      "installedAt": "2026-12-11T09:00:00+08:00"
    },
    {
      "kind": "run",
      "runId": "run-example-01",
      "taskId": "163627",
      "agentVersion": "1.3.8",
      "gitlabUserId": 123,
      "gitlabUsername": "example",
      "startedAt": "2026-12-11T10:00:00+08:00",
      "metrics": {
        "firstPlanConfirmed": null,
        "firstReviewPassed": false,
        "mrCreated": true
      }
    }
  ]
}
```

- 安装以 `eventId`、执行以 `runId` 标识。运行携带 `taskId`、带时区的 `startedAt` 和可空的版本及身份。历史时间未知时可用 `legacy: true` 和 `startedAt: null`。字段格式见[接入指南](./ai-integration-guide.md#5-上报和重试)。
- 更新已有插件时，安装器可以发送 `kind: "install"`、`registration: true`。服务端按当前 Agent 和 `gitlabUserId` 检查已有安装记录。已有记录时将补登记事件放入 `accepted`，保留旧时间和版本。
- 重复安装事件幂等写入。运行更新按键原子合并，缺失和空值不能抹掉已知值。`first` 只接受首次有效值，`anyTrue` 允许从 `false` 更新为 `true`，迟到的旧包不能冲掉成功结果。
- 同一记录可补齐缺失身份和版本，已知的任务、账号、时间及版本冲突时返回明确错误。并发重试依靠唯一索引与事务处理。
- 响应的 `data.accepted` 返回已确认的 ID，`data.rejected` 按项返回 `id` 和 `reason`。同一批次可以部分成功。逐条确认并保留未收到结果的记录，明确拒绝保留原因和原报文供修正。

### 6.2 查询单个 Agent 的量化数据

`GET /api/agents/metrics/detail?name=bugfix-agent&range=all`

`name` 必填，`range` 可选 `7d`、`30d`、`all`，默认 `all`。示例使用上面一条安装记录和一条运行记录，展示响应中 `data` 的结构。

```json
{
  "summary": {
    "installUsers": 1,
    "activeUsers": 1,
    "runCount": 1,
    "taskCount": 1
  },
  "hasRecords": true,
  "definitions": [
    { "key": "firstPlanConfirmed", "name": "根因方案一次确认率", "type": "rate", "description": "首次人工确认直接通过的运行占比，全自动和免确认放行除外" },
    { "key": "firstReviewPassed", "name": "Reviewer 一次通过率", "type": "rate", "description": "首轮独立审核直接通过的运行占比，跳过和超时无输出除外" },
    { "key": "mrCreated", "name": "修复交付率", "type": "rate", "description": "参与修复的任务中已创建关联 MR 的比例，含 Draft" }
  ],
  "overall": {
    "taskCount": 1,
    "metrics": {
      "firstPlanConfirmed": { "numerator": 0, "denominator": 0 },
      "firstReviewPassed": { "numerator": 0, "denominator": 1 },
      "mrCreated": { "numerator": 1, "denominator": 1 }
    }
  },
  "versions": [
    {
      "version": "1.3.8",
      "taskCount": 1,
      "metrics": {
        "firstPlanConfirmed": { "numerator": 0, "denominator": 0 },
        "firstReviewPassed": { "numerator": 0, "denominator": 1 },
        "mrCreated": { "numerator": 1, "denominator": 1 }
      }
    }
  ]
}
```

服务端按配置顺序返回 `definitions`，按版本从新到旧返回 `versions`，未知版本使用 `version: null` 并排在最后。`hasRecords` 表示时间范围内有安装或运行记录。前端取 `overall` 作为首行，从已知版本行逆序构造图表。图表和表格共享同一组分子、分母。

## 7. 存储与代码改动位置

MySQL 的 `agents.metrics_config` 保存当前有效配置，`version_first_seen` 保存版本号与首次同步时间的映射。每次同步只补入新版本，已知版本沿用原时间。`agent_metric_records` 保存安装及运行记录，每个运行存一份可合并的结果。

| 字段 | 用途 |
| --- | --- |
| `agent_id`、`kind`、`record_id` | 对应 `agents.id`、安装或运行类型、事件或运行标识，建立联合唯一索引 |
| `agent_version`、`task_id` | 版本分组及任务去重，版本可空，安装记录无任务 |
| `gitlab_user_id`、`gitlab_username` | 账号去重和识别，可空 |
| `occurred_at` | 安装时间或运行开始时间，按 `agent_id + kind + occurred_at` 建查询索引 |
| `metrics_json` | 业务指标键值，按配置校验，使用 JSON 文本保存 |
| `created_at`、`updated_at` | 服务端首次写入及最后更新时间 |

| 仓库位置 | 改动内容 |
| --- | --- |
| `app/service/agents.js`、`app/model/agent.js` | 复用 `importAgentFromGit` 和同步事务解析、保存配置，覆盖现有库的字段兼容逻辑 |
| `app/model/`、`sql/doraemon.sql` | 增加记录模型、唯一索引和初始化 SQL，同时支持存量库升级 |
| `app/router.js`、`app/controller/agents.js` | 注册上报与查询接口 |
| `app/service/agentMetrics.js`、`app/utils/agent-metrics.js` | 校验和合并上报，处理安装补登记、时间范围、版本分组及通用聚合 |
| `app/public/install.sh` | 保存市场来源，登记新装和存量用户，维护安装队列并调用安装后脚本 |
| `app/web/api/url.ts`、`app/web/pages/agents/types.ts` | 接入查询接口和通用指标类型 |
| `app/web/pages/agents/detail/` | `AgentDetailContent.tsx` 管理页签和 URL，`AgentMetrics.tsx` 展示使用数据和明细，`AgentVersionTrend.tsx` 渲染趋势 |
| Bugfix 仓库的 `metrics.json`、`post-install.sh`、`skills/bugfix-workflow/` | 声明指标，接入安装后补报、运行采集、归档、迁移及重试 |

## 8. 验收清单

- [ ] 分别执行新装、更新和已是最新的安装命令。三种情况均在业务任务启动前尝试补报。双宿主只登记一次，仅下载时无记录，一个宿主成功后另一个出错时保留成功宿主的安装事件。
- [ ] 验证已有安装记录的账号更新后保留原时间，未登记的账号更新后补计一次。断网或 GitLab 身份缺失时保留待发事件，恢复后按原 ID 和时间补报。
- [ ] 通过市场 Git 同步读取三个指标。仅修改示例插件的配置及上报值，新增同类型指标、改名、调序后，详情页自动更新图例和列，Doraemon 无须发版。
- [ ] 无配置插件可正常导入和安装。配置重复键、类型错误或解析失败时能定位原因，上次有效配置仍可用。
- [ ] 用第 2.1 节样本验算总行、版本行和趋势图。切换时间范围后按原始发生时间重新去重，按上海时区覆盖今天零点及跨日边界。
- [ ] 首轮方案调整后再确认、首轮审核要求修复后再通过，两个首次值仍为 `false`。全自动直达实施、跳过审核和审核超时均按各自口径排除。
- [ ] 验证正常创建 Draft MR、委托代建回传、无关 MR、重复回传及乱序上报。已交付任务的结果保持成功，其他任务不被错误关联。
- [ ] 连续触发两次历史扫描，再恢复一个旧任务。已确认记录不重复，未知版本不进入折线图，旧记录不影响两项首次比例。离线时同一任务重新执行，恢复后上报两轮运行，任务数仍为 1。
- [ ] 模拟市场 A 切到 B，确认安装 B 时只补报 B 的记录。未知来源的旧记录保留在本机。
- [ ] 通过实际详情页验证无样本、0% 和失败重试，刷新后恢复页签和时间范围，切换 Agent 后不残留前一个 Agent 的数据。
