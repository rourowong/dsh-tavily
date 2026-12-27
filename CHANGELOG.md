# Changes · 更新记录

## 0.3.9-dsh04.1 · Prerelease / 预发布

- Support DSH `0.4.0-rc.1` alongside `0.3.0-rc.1` without a version exemption. The bundle ID, credentials and settings are unchanged. Use a Standard session on DSH 0.4.
- Tested all six tools, failover, owner checks, configuration card registration and unloading with simulated Tavily responses. No live API or billing tests.

新增 DSH `0.4.0-rc.1` 支持，保留 `0.3.0-rc.1` 兼容性，无需版本豁免。插件标识、密钥和配置不变。请在 DSH 0.4 的标准模式下使用。离线测试覆盖六个工具、故障切换、权限、配置卡注册及卸载，不涉及真实请求和计费。

## 0.3.9-dsh03.1 · Prerelease / 预发布

Based on [moguiyu/dsh-tavily v0.3.9](https://github.com/moguiyu/dsh-tavily/tree/v0.3.9) (`74d3958`). This is a community build for **DSH Web 0.3.0-rc.1**. Older DSH users should stay on upstream.

- Register six tools with scope-aware guidance owned by the DSH 0.3 tool registry. Unloading removes both the tools and their guidance. The native `web_search` stays in place.
- Require host-owner access to key management and usage. Show loading, permission and read-only states in the card.
- Resolve the same keys in tools and settings. An empty `TAVILY_API_KEYS` falls back to `TAVILY_API_KEY`; a storage error does not. Keep read-only credentials intact when changing settings.
- Ship an independent bundle ID (`@rourowong/dsh-tavily`), icon, English and Chinese metadata, prebuilt client and offline regression tests. The compatibility branch does not publish to npm.

**Upgrade:** disable the previous Tavily bundle before enabling this one. No credential export or import is needed. To roll back, disable this fork and select a version compatible with your host. See the [installation guide](README.md).

### 中文摘要

这是基于原版 `0.3.9` 的社区预发布版，已在 DSH Web `0.3.0-rc.1` 验证。旧版宿主请继续使用上游版本。

- 六个工具按当前可用范围提供使用说明，卸载时一并移除，不影响内置搜索。
- 密钥管理和用量查询限宿主所有者，配置卡补充加载、权限及只读提示。
- 工具与配置卡统一使用密钥列表，列表为空时才回退到单密钥，凭据读取失败不会被当成空列表。
- 使用独立插件标识，内含图标、中英文元数据、预构建客户端和离线测试。兼容分支不自动发布到 npm。

**切换前先停用其他 Tavily 版本。** 无需导出或重新填写已有密钥。回退时先停用此版，再启用与宿主兼容的版本。详见[中文安装说明](README.zh-CN.md)。
