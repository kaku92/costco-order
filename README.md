# 好市多代購訂購網頁

- 客人訂購頁：https://kaku92.github.io/costco-order/
- 團主彙整頁：https://kaku92.github.io/costco-order/admin.html
- Supabase 後台：https://supabase.com/dashboard/project/uivbosweavtdteazvgzw

- `index.html`：給客人的訂購頁（選商品 → 自動算金額 → 直接送出訂單到 Supabase）
- `admin.html`：團主彙整頁（登入後看採購清單、每人應付、已買到／已收款、匯出 CSV）
- `config.js`：團主設定（代購費、取貨方式／運費、收單截止、注意事項）
- `items.js`：這期 DM 的商品資料（由 `items.txt` 產生）
- `img/`：每個商品從 DM 裁下的圖，檔名是 ITEM 編號

## 固定規則（每期換 DM 都要套用）
- 舒潔 三層抽取式衛生紙（24包，ITEM 283928）：只要 DM 有優惠，整團限量 3 包（Supabase `item_caps` 設 cap = 3）；64包線上版目前不限

## 每期換 DM
1. 修改 `items.txt`（一行一個商品：`品牌|品名|規格|ITEM|原價|折扣|特價`，`@` 開頭是分區；規格後可加 `;opt=A,B` 選項、`;kg` 秤重、`;limit=1` DM 標示限購）
2. 執行 `python3 build_data.py items.txt items.js`
3. 改 `config.js` 的 `period`
4. 套用上面的「固定規則」，在 Supabase `item_caps` 設好這期的限量
5. 上傳到 GitHub，GitHub Pages 會自動更新

## 用 GitHub Pages 公開
Repo → Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main` / `(root)` → Save。
約一分鐘後網址是 `https://<帳號>.github.io/<repo名稱>/`，團主頁是後面加 `admin.html`。

## 線上收單（Supabase）
- 專案：costco-order（東京），網址與公開金鑰已填在 `config.js`
- 資料表結構見 `supabase.sql`：客人只能新增訂單；只有 `admins` 名單裡的帳號能在彙整頁看到訂單
- 新增團主：Authentication → Users 建帳號後，SQL Editor 執行 `supabase.sql` 最後一行
- 免費方案一週沒有活動會被暫停，到 Supabase 後台按 Restore 即可恢復，資料不會不見

## 防止 Supabase 被暫停
`.github/workflows/keep-supabase-awake.yml` 每 3 天自動查詢一次資料庫（GitHub Actions）。
GitHub 會在 repo 連續 60 天沒有任何更新時停用排程，每期換 DM 都會更新，所以通常不會發生；如果被停用，到 Actions → Keep Supabase awake 按 Enable 即可。
