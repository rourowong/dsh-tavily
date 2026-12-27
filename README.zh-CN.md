# Tavily 搜索 · DeepSeek Harness 0.4 适配版

[English](README.md) · 简体中文 · [版本发布页](https://github.com/rourowong/dsh-tavily/releases/tag/v0.3.9-dsh04.1) · [更新记录](CHANGELOG.md) · [上游项目](https://github.com/moguiyu/dsh-tavily)

在 DeepSeek Harness（DSH）对话中搜索网页、提取正文、抓取站点，或生成带引用的调研报告。插件新增六个 Tavily 工具，**不替换内置的 `web_search`**。既可使用单个密钥，也支持多密钥轮换、故障切换和按账号限制并发。

**仍然支持 DSH 0.3。** 两个版本都请使用默认分支 [`compat/dsh-0.4`](https://github.com/rourowong/dsh-tavily/tree/compat/dsh-0.4)。`main` 保留的是上游原版代码。

社区预发布版 `0.3.9-dsh04.1` 基于 [moguiyu/dsh-tavily v0.3.9](https://github.com/moguiyu/dsh-tavily/tree/v0.3.9)，支持的宿主范围是 <!-- compat:lines -->`^0.3.0-rc.1`、`^0.4.0-rc.1`<!-- /compat:lines -->。已在 DSH `0.3.0-rc.1` 和 `0.4.0-rc.1` 验证，无需版本豁免。

## 安装与首次使用

1. 在「插件」中**先停用其他 Tavily 版本**。各版本注册同名工具和路由，且共用凭据与设置，请勿同时启用。
2. 下载[插件安装包](https://github.com/rourowong/dsh-tavily/releases/download/v0.3.9-dsh04.1/rourowong-dsh-tavily-0.3.9-dsh04.1.tgz)（[SHA-256 校验文件](https://github.com/rourowong/dsh-tavily/releases/download/v0.3.9-dsh04.1/rourowong-dsh-tavily-0.3.9-dsh04.1.tgz.sha256)），解压到一个长期保留的位置。找到内含 `package.json` 和 `cordis.patch.yml` 的 **`package` 子目录**。
3. 打开「插件 → 添加插件」，填入该子目录的绝对路径，安装并启用「**Tavily 搜索**」。本地目录安装采用链接方式，安装后请不要移动或删除该目录。
4. 已配置过 Tavily 的用户通常不需要重新填密钥。首次使用时，由**宿主所有者**打开插件详情，点 **+ Add key**，输入密钥后点击对勾 **Save key**。不要把密钥发到对话框或提交到 Git。

**升级已链接的本地插件**：先停用插件，再将新版文件更新到原来链接的目录，最后重新启用。原有密钥和设置会保留。

**从源码安装**：使用 `compat/dsh-0.4` 分支，第 3 步选择 [packages/dsh-tavily](packages/dsh-tavily) 子目录，里面已包含构建好的客户端。不选仓库根目录，也不填上游的 npm 包名。`@rourowong/dsh-tavily` 是插件标识，不是 npm 安装指令。

请用**标准模式**新建会话。DSH 0.4 内置的聊天模式只提供 `web_search` 和 `web_fetch`。试用示例：**“用 Tavily 搜索过去一周关于电池回收的三篇报道，每条附上来源链接。”** 这会向 Tavily 发送真实请求，可能消耗额度。

## 六个工具怎么选

| 目标 | 工具 | 常用参数 |
| --- | --- | --- |
| 按主题、日期或域名搜索 | `tavily_search` | `query`、`topic`、`days`、`include_domains` |
| 读取已知网址的正文 | `tavily_extract` | `urls` |
| 列出网站内的链接 | `tavily_map` | `url` |
| 抓取站点中多个页面的内容 | `tavily_crawl` | `url`、`max_depth`、`limit` |
| 生成多来源调研报告 | `tavily_research` | `input`、`model`、`timeout_seconds` |
| 取回已提交的调研报告 | `tavily_get_research` | `request_id` |

调研通常比普通搜索消耗更多额度。`timeout_seconds: 0` 只表示提交后不等待，**不代表取消任务**。收到 `requestId` 后，把它作为 `request_id` 取回原报告，避免重复提交。

## 密钥、用量与隐私

- **读取顺序**：优先读取逗号分隔的 `TAVILY_API_KEYS`，去空、去重后没有有效值才使用 `TAVILY_API_KEY`。凭据存储读取异常不会被当成空列表。
- **使用策略**：轮换模式在 HTTP 401、429、432 或 433 时切换密钥，单次请求中每把密钥最多尝试一次。用量排序模式在保存时按用量重排。负载均衡模式默认每个账号同时处理一个请求，可在 **Account** 列手动修正归组。
- **管理权限**：只有宿主所有者能管理密钥和查看用量。来自启动环境的只读密钥需在原环境修改后重启 DSH。已有密钥默认脱敏，所有者主动选择 **Show key** 后才显示明文。
- **从单密钥切换到多密钥**：如果只在环境变量中设置了 `TAVILY_API_KEY`，通过配置卡再添加一把密钥，会把新旧两把密钥都写入可写的凭据列表。若希望密钥只存在于环境变量中，请直接在启动环境里设置 `TAVILY_API_KEYS`。
- **外部请求**：打开配置卡会向 Tavily 查询用量。调用工具会把查询、网址或调研内容发送给 Tavily。密钥由宿主管理；DSH 主目录中的 `tavily-manager.json` 保存策略、密钥保存时间和分组等信息。浏览器会缓存带脱敏标识的用量快照。
- **回退**：先停用这个分支的插件，再启用与宿主兼容的其他版本。停用会移除工具，不会删除共用的密钥和设置。

## 开发与验证

使用 Node.js 22 或更高版本，在仓库根目录执行：

```sh
npm ci --ignore-scripts
npm run build
node packages/dsh-tavily/scripts/sync-compatibility.mjs --check
npm test
npm pack ./packages/dsh-tavily --ignore-scripts
```

测试使用真实的 DSH 工具注册器和提示词服务，凭据及 Tavily 响应使用测试数据，不需要真实密钥。覆盖工具调度、限流换钥、管理权限、界面状态和卸载重载，不等同于验证真实账号计费或浏览器布局。修改 [兼容矩阵](compatibility.json) 后，先用 `--write` 同步清单与文档，再运行检查。只将实际验证过的版本填入 `verifiedReleases`。

## 许可与致谢

采用 [MIT 许可](LICENSE)，保留原作者 moguiyu 的版权声明。此版本由社区独立维护，不是原作者、Tavily 或 DeepSeek 的官方发行版。
