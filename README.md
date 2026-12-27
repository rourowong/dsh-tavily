# Tavily for DeepSeek Harness 0.4

English · [简体中文](README.zh-CN.md) · [Release notes](https://github.com/rourowong/dsh-tavily/releases/tag/v0.3.9-dsh04.1) · [Changes](CHANGELOG.md) · [Upstream](https://github.com/moguiyu/dsh-tavily)

Search the web, read pages and request cited research reports from a DeepSeek Harness (DSH) conversation. This plugin adds six Tavily tools **without replacing `web_search`**. It supports a single API key or a pool of keys with failover and per-account concurrency limits.

**DSH 0.3 is still supported.** Use the default branch [`compat/dsh-0.4`](https://github.com/rourowong/dsh-tavily/tree/compat/dsh-0.4) for both versions. `main` contains the original upstream code.

Community prerelease `0.3.9-dsh04.1` is based on [moguiyu/dsh-tavily v0.3.9](https://github.com/moguiyu/dsh-tavily/tree/v0.3.9). Supported DSH ranges: <!-- compat:lines -->`^0.3.0-rc.1`, `^0.4.0-rc.1`<!-- /compat:lines -->. Tested with DSH `0.3.0-rc.1` and `0.4.0-rc.1` without a version exemption.

## Install

1. Disable any other Tavily bundle in **Plugins** first. The tools, routes, credentials and settings are shared; do not enable two editions at once.
2. Download [the plugin package](https://github.com/rourowong/dsh-tavily/releases/download/v0.3.9-dsh04.1/rourowong-dsh-tavily-0.3.9-dsh04.1.tgz) ([SHA-256 checksum](https://github.com/rourowong/dsh-tavily/releases/download/v0.3.9-dsh04.1/rourowong-dsh-tavily-0.3.9-dsh04.1.tgz.sha256)). Extract it to a permanent location. Use the inner **`package` directory** containing `package.json` and `cordis.patch.yml`, not the archive's parent folder.
3. In **Plugins → Add plugin**, enter the absolute path to that directory. Install and enable **Tavily search**. A directory installation links to the folder, so keep it in place.
4. Existing Tavily credentials are reused. If you need a key, open the plugin as the **host owner**, select **+ Add key**, paste your key and select the check mark (**Save key**). Never send your key in chat or commit it to Git.

**Upgrading a linked installation?** Disable the plugin, update the files in the same linked directory and re-enable it. Your credentials and settings are preserved.

**Installing from source instead?** Check out `compat/dsh-0.4` and select [packages/dsh-tavily](packages/dsh-tavily) in step 3. It includes a prebuilt client. Do not select the workspace root or use the upstream npm name. `@rourowong/dsh-tavily` is the bundle ID, not a registry installation instruction.

Start a **Standard** session. The built-in Chat preset on DSH 0.4 only exposes `web_search` and `web_fetch`. Try asking: *“Use Tavily to find three recent articles on battery recycling. Link each source.”* This sends a real query to Tavily and may spend credits.

## Choose a tool

| If you want to… | Ask for | Example input |
| --- | --- | --- |
| Search by topic, date or domain | `tavily_search` | `query`, `topic`, `days`, `include_domains` |
| Read one or more known pages | `tavily_extract` | `urls` |
| Discover a site's links | `tavily_map` | `url` |
| Read related pages on a site | `tavily_crawl` | `url`, `max_depth`, `limit` |
| Commission a multi-source report | `tavily_research` | `input`, `model`, `timeout_seconds` |
| Retrieve a pending report | `tavily_get_research` | `request_id` |

Research can cost substantially more than a normal search. `timeout_seconds: 0` queues the job without waiting; it does **not** cancel the job. Pass its returned `requestId` as `request_id` to retrieve the result rather than starting another job.

## Keys, limits and privacy

- `TAVILY_API_KEYS` is a comma-separated list. The plugin trims it and removes duplicates. Only an empty or absent list falls back to `TAVILY_API_KEY`. A store error is not treated as an empty list.
- **Rotate** tries each key at most once per request on HTTP 401, 429, 432 or 433. **Lowest/Highest usage first** sorts the keys by usage on save. **Load balance** limits concurrent requests per account (default: one); adjust inferred groups in the **Account** column.
- Only the host owner can manage keys and view usage. Environment-provided values are read-only. Change them in the launch environment, then restart DSH. The card masks existing keys unless the owner explicitly selects **Show key**.
- If you use only an environment-provided `TAVILY_API_KEY`, adding another key in the card saves **both** values to the writable key list. To keep all keys exclusively in the environment, set `TAVILY_API_KEYS` there instead.
- Opening the card requests usage from Tavily. Tool calls send the provided query, URLs or research instructions to Tavily. The credential store holds keys; `tavily-manager.json` in the DSH home holds strategy, key timestamps and account groups. The browser caches a usage snapshot with masked identifiers.
- **Rollback:** disable this fork first. The toggle removes its tools, not the shared credentials or settings. Enable another edition only if it supports your host.

## Develop and verify

From the repository root with Node.js 22+ and npm:

```sh
npm ci --ignore-scripts
npm run build
node packages/dsh-tavily/scripts/sync-compatibility.mjs --check
npm test
npm pack ./packages/dsh-tavily --ignore-scripts
```

The tests mount the actual DSH tool registry and prompt service, use fake credentials and stub Tavily HTTP responses. No Tavily account is required. They cover dispatch, failover, owner checks, UI states and unloading/reloading; they do not validate live billing or browser layout. When updating [compatibility.json](compatibility.json), run the sync script with `--write` before the check. Only add a verified release after testing it.

## License

[MIT](LICENSE). Original work © 2026 moguiyu. This is an independent compatibility fork, not an official release by the upstream author, Tavily or DeepSeek.
