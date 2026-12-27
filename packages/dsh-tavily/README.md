# Tavily search · DSH 0.4 / 0.3

Community prerelease `@rourowong/dsh-tavily@0.3.9-dsh04.1`, based on [moguiyu/dsh-tavily v0.3.9](https://github.com/moguiyu/dsh-tavily/tree/v0.3.9). Tested with DeepSeek Harness `0.3.0-rc.1` and `0.4.0-rc.1`. Only enable **one** Tavily bundle at a time.

## 快速使用

1. 先停用其他 Tavily 版本。此版本不替换内置 `web_search`。
2. 插件沿用已有密钥。需要添加时，请由宿主所有者打开「Tavily 搜索」的配置卡，点击 **+ Add key**，填入密钥后点对勾 **Save key**。不要在聊天中发送密钥。
3. 用**标准模式**新建会话，例如“用 Tavily 搜索最近的开源数据库新闻，并附上来源”。打开配置卡会向 Tavily 查询用量；实际检索或调研可能消耗额度。

优先使用密钥列表 `TAVILY_API_KEYS`，为空时回退到 `TAVILY_API_KEY`。启动环境提供的值是只读的。停用不会删除密钥或策略。

## Quick start

Disable other Tavily bundles first. The host owner can add a key under **Plugins → Tavily search → + Add key → Save key**. Existing credentials are reused. `TAVILY_API_KEYS` takes priority over `TAVILY_API_KEY`. Environment values are read-only. Start a **Standard** session to use the tools.

- `tavily_search` searches the web; `tavily_extract` reads known pages.
- `tavily_map` finds links; `tavily_crawl` extracts pages from a site.
- `tavily_research` requests a report; `tavily_get_research` retrieves it by `request_id`.

The card checks usage with Tavily. Tool calls send requests to Tavily and may consume credits; research can cost considerably more than search. Disabling the bundle preserves your credentials and settings. The built-in `web_search` is unchanged.

[English guide](https://github.com/rourowong/dsh-tavily/blob/compat/dsh-0.4/README.md) · [中文说明](https://github.com/rourowong/dsh-tavily/blob/compat/dsh-0.4/README.zh-CN.md) · MIT © 2026 moguiyu
