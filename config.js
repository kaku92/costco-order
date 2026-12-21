// ===== 團主設定：改這裡就好 =====
window.SHOP_CONFIG = {
  title: "好市多代購",                 // 網頁標題
  period: "2026/12/21 – 2027/02/14",   // 這期 DM 期間
  orderDeadline: "",                   // 收單截止，例如 "12/25(五) 晚上10點"，留空不顯示
  lineId: "",                          // 你的 LINE ID（留空就不顯示）

  // Supabase（填了就改成線上收單；留空則用 LINE 傳訂單）
  // 只能填 Project URL 和 anon / publishable key，絕對不要填 service_role / secret key
  supabaseUrl: "https://uivbosweavtdteazvgzw.supabase.co",
  supabaseKey: "sb_publishable_Os12tgUIFlhccsLD9k7p7g_tv2MfdS4",

  // 代購費（兩種可同時用，不收就填 0）
  feePerItem: 0,       // 每件加收多少元，例如 10
  feePercent: 0,       // 依商品金額加收幾 %，例如 5

  // 取貨方式與運費（第一個是預設）
  pickup: [
    { name: "面交自取", fee: 0 },
    // { name: "宅配", fee: 150 },
  ],

  // 給客人看的注意事項
  notes: [
    "DM 價格以好市多現場為準，賣場沒貨或漲價會再通知你。",
    "依好市多規定，每張會員卡每項優惠商品限購 1 件，同品項多件可能買不到優惠價。",
    "秤重商品（每公斤價）的金額是估計，會依實際重量算。",
  ],
};
