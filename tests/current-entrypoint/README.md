# 現行入口整體啟動測試

## 測試頁

GitHub Pages：

`https://skyeden08.github.io/zizai-ui-framework/tests/current-entrypoint/`

本測試頁專門檢查目前 `src/main.js` 的整體啟動行為，不使用已移除的 `mountBasicTestUnit`，也不修改 `src/` 現行程式。

## 檢查項目

1. 測試頁的 `#app` 掛載位置存在。
2. 以動態匯入載入現行 `../../src/main.js?run=1`，確認入口可載入。
3. `#app` 已掛載一個 `zizai-layout-container`。
4. 版面容器及上方、左側、中間、右側四個區域都存在。
5. 版面容器及四個區域各自已建立 Shadow DOM。
6. 上方區沒有自身的 `containerInterface` 屬性。
7. 左、中、右區都有自身的 `containerInterface` 屬性。判斷方式使用 `Object.prototype.hasOwnProperty.call(region, "containerInterface")`，以符合該屬性不可列舉的實作。
8. 以不同網址參數再次動態匯入 `../../src/main.js?run=2`，確認 `#app` 下仍只有一個版面容器。
9. 確認容器下的上方、左側、中間、右側區域各只有一個。

第二次匯入使用不同模組 URL，使入口模組程式再次執行；不呼叫未匯出的區域掛載函式，也不修改現行 `src/`。

## 執行方式

可直接開啟上方 GitHub Pages 測試頁。若在本機測試，請於儲存庫根目錄啟動靜態 HTTP 伺服器：

```bash
python -m http.server 4173
```

再開啟：

```text
http://localhost:4173/tests/current-entrypoint/
```

## 驗證界線

本測試頁提供瀏覽器端自動檢查。程式撰寫者的靜態檢查或程式層檢查，不等同於使用者瀏覽器實測，也不代表獨立 AI 驗證完成。使用者應另行開啟測試頁檢查實際結果。
