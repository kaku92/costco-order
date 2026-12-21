# 好市多代購訂購網頁

- `index.html`：給客人的訂購頁（選商品 → 自動算金額 → 產生訂單文字，用 LINE 傳給團主）
- `admin.html`：團主彙整頁（貼上客人傳的訂單 → 採購清單、每人應付、收款勾選、匯出 CSV）
- `config.js`：團主設定（代購費、取貨方式／運費、收單截止、注意事項）
- `items.js`：這期 DM 的商品資料（由 `items.txt` 產生）
- `img/`：每個商品從 DM 裁下的圖，檔名是 ITEM 編號

## 每期換 DM
1. 修改 `items.txt`（一行一個商品：`品牌|品名|規格|ITEM|原價|折扣|特價`，`@` 開頭是分區）
2. 執行 `python3 build_data.py items.txt items.js`
3. 改 `config.js` 的 `period`
4. 上傳到 GitHub，GitHub Pages 會自動更新

## 用 GitHub Pages 公開
Repo → Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main` / `(root)` → Save。
約一分鐘後網址是 `https://<帳號>.github.io/<repo名稱>/`，團主頁是後面加 `admin.html`。

## 線上收單（Supabase）
1. 在 Supabase 建專案，SQL Editor 執行 `supabase.sql`（先把裡面的 `你的Email` 換成團主帳號）
2. Authentication → Users 建立團主帳號；關閉 Allow new users to sign up
3. 把 Project URL 和 anon/publishable key 填進 `config.js`（不要填 service_role / secret key）
沒填的話網站會自動用「LINE 傳訂單文字」的方式。
