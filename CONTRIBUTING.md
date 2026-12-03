# Contributing · 參與貢獻

[English](#english) · [繁體中文](#繁體中文)

## English

This repository is the MCP layer. Calculation rules live in [bazi-engine](https://github.com/openfate-ai/bazi-engine); a wrong chart is usually an engine issue, so please open it there.

**Report a problem here** when a tool's input schema, output shape, error message or client setup is wrong. Include the client (Claude Code, Claude Desktop, Cursor, Cline), the package version, the exact tool arguments and what you expected.

**For a calculation discrepancy**, include the civil birth date and time, timezone or IANA name, longitude, True Solar Time on or off, day boundary (`MIDNIGHT_00` or `ZI_HOUR_23`) and Da Yun timing version.

**Before a pull request**

```sh
npm ci
npm run build
npm run smoke
```

Engine source changes can be tested with `npm run smoke:source` next to a `../bazi-engine` checkout. Keep one change per pull request and explain what changed and why. Contributions are released under [MIT](LICENSE) and follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## 繁體中文

這個倉庫是 MCP 介面層，排盤規則在 [bazi-engine](https://github.com/openfate-ai/bazi-engine)。盤排錯通常是引擎的問題，請到引擎倉庫回報。

**在這裡回報**：工具的輸入格式、回傳結構、錯誤訊息或客戶端設定有問題時。請附客戶端（Claude Code、Claude Desktop、Cursor、Cline）、套件版本、完整工具參數與預期結果。

**排盤差異**請附出生的民用日期時間、時區或 IANA 名稱、經度、是否開啟真太陽時、換日設定（`MIDNIGHT_00` 或 `ZI_HOUR_23`）與起運版本。

**送出 Pull Request 前**

```sh
npm ci
npm run build
npm run smoke
```

修改引擎原始碼時，可在相鄰的 `../bazi-engine` 目錄旁執行 `npm run smoke:source`。一個 Pull Request 只改一件事，寫清楚改了什麼、為什麼改。送出的程式碼採 [MIT](LICENSE)，並請遵守 [行為準則](CODE_OF_CONDUCT.md)。
