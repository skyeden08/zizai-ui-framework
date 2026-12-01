# 第一階段第 10 項測試環境（歷史測試）

> **歷史測試標示：** 本測試對應 38efad0 時期的入口，已與現行 `src/main.js` 不相容，僅供追溯，不再執行。

原始測試檔 `tests/test-runner.js` 與本測試頁均予以保留，供追溯當時的測試設計及歷史紀錄；不修改原測試邏輯，也不將舊入口函式加回現行程式。

## 現行入口測試

現行 `src/main.js` 的整體啟動檢查已另設獨立測試頁：

- 測試頁：`tests/current-entrypoint/`
- GitHub Pages：`https://skyeden08.github.io/zizai-ui-framework/tests/current-entrypoint/`

該測試頁使用瀏覽器原生 ES Modules，不引入前端框架或第三方測試套件。檢查現行入口載入、容器與四區 Shadow DOM、容器介面連接狀態，以及以不同模組網址參數重複執行入口後的節點數量。

## 歷史測試原始啟動方式（僅供追溯）

原測試曾使用瀏覽器原生 ES Modules，不引入前端框架或第三方測試套件。

在儲存庫根目錄啟動靜態 HTTP 伺服器：

```bash
python -m http.server 4173
```

原測試頁網址：

```text
http://localhost:4173/tests/
```

**注意：** 上述舊測試入口已不相容，不應再執行或將其結果視為現行入口的驗證結果。現行入口請使用上方獨立測試頁。

測試伺服器的正式採用方式尚未由規劃書明定，標示為待使用者確認。
