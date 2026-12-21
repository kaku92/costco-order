// 共用：訂單編碼、金額計算
(function () {
  const C = window.SHOP_CONFIG, D = window.DM_ITEMS;
  const byId = {};
  D.items.forEach(it => { byId[it.id] = it; });

  const money = n => "$" + Math.round(n).toLocaleString("zh-TW");

  // 計算一張訂單：lines = [[id, optIndex, qty]]
  function calc(lines, pickupIdx) {
    let goods = 0, count = 0, unknown = 0, rows = [];
    lines.forEach(([id, oi, q]) => {
      const it = byId[id];
      if (!it || q <= 0) return;
      const sub = it.price * q;
      goods += sub; count += q;
      if (!it.price) unknown++;
      rows.push({ it, opt: oi >= 0 ? it.opts[oi] : "", qty: q, sub });
    });
    const fee = Math.round(count * (C.feePerItem || 0) + goods * (C.feePercent || 0) / 100);
    const pk = C.pickup[pickupIdx] || C.pickup[0] || { name: "", fee: 0 };
    const ship = count ? pk.fee : 0;
    return { rows, goods, count, fee, ship, pickup: pk.name, total: goods + fee + ship, unknown };
  }

  // UTF-8 安全的 base64
  const enc = obj => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let s = ""; bytes.forEach(b => s += String.fromCharCode(b));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const dec = str => {
    str = str.replace(/-/g, "+").replace(/_/g, "/");
    while (str.length % 4) str += "=";
    const s = atob(str), bytes = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  };

  function itemLabel(it, opt) {
    return (it.brand ? it.brand + " " : "") + it.name + (opt ? "（" + opt + "）" : "");
  }

  // 產生要傳給團主的文字
  function orderText(o) {
    const r = calc(o.i, o.k);
    const L = [];
    L.push("【" + C.title + " 訂單】");
    L.push("姓名：" + o.n);
    if (o.c) L.push("聯絡：" + o.c);
    L.push("取貨：" + r.pickup);
    L.push("────────");
    r.rows.forEach((x, i) => {
      L.push((i + 1) + ". " + itemLabel(x.it, x.opt) + (x.it.kg ? "（秤重/公斤估）" : ""));
      L.push("   " + (x.it.price ? money(x.it.price) : "價格待確認") + " × " + x.qty + " = " + money(x.sub));
    });
    L.push("────────");
    L.push("商品 " + r.count + " 件：" + money(r.goods));
    if (r.fee) L.push("代購費：" + money(r.fee));
    if (r.ship) L.push("運費：" + money(r.ship));
    L.push("應付合計：" + money(r.total) + (r.unknown ? "（另有 " + r.unknown + " 項價格待確認）" : ""));
    if (o.m) L.push("備註：" + o.m);
    L.push("");
    L.push("#訂單碼:" + enc(o) + "#");
    return L.join("\n");
  }

  function parseOrders(text) {
    const out = [], re = /#訂單碼:([A-Za-z0-9_-]+)#/g;
    let m;
    while ((m = re.exec(text))) {
      try { const o = dec(m[1]); if (o && Array.isArray(o.i)) { o._code = m[1]; out.push(o); } } catch (e) {}
    }
    return out;
  }

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let _db = null;
  function db() {
    if (_db) return _db;
    if (!C.supabaseUrl || !C.supabaseKey || !window.supabase) return null;
    _db = window.supabase.createClient(C.supabaseUrl, C.supabaseKey);
    return _db;
  }

  window.Shop = { C, D, byId, db, money, calc, orderText, parseOrders, itemLabel, store, esc,
    storeKey: "costco_" + C.period.replace(/\D/g, "") };
})();
