// Kho đồ và ví xu dùng chung mọi trò. Chơi trận nào cũng được xu, trò nào cũng tiêu được. Đồ xịn phải mở bằng xu.
// Trò khai giá bằng KhoDo.khai(trò, { loại: { mã: giá } }); món không có giá là cho sẵn. Lần đầu mở, món đang dùng trong bản lưu cũ được giữ (giuCu).
//   KhoDo.gan(nút, loại, mã, tên): món chưa có thì nút hiện giá, bấm vào là hỏi mua, mua xong tự bấm tiếp.
//   KhoDo.tra(n): trừ xu, thiếu thì báo và trả về false. KhoDo.tran(thắng, hệ số): thưởng sau một trận.
//   Điểm danh và việc trong ngày (diemDanh, VIEC): bảng ở trang chủ (giao-dien/hom-nay.js). Trò không gọi tran() thì gọi KhoDo.dem(thắng) để trận đó được tính.
(function (root) {
  const KHOA = "ngoc.kho-do", THUA = 30, THANG = 90, THANG_DAU = 150; // thắng trận đầu mỗi ngày được thêm THANG_DAU
  const so = (n) => (Number.isFinite(n) && n > 0 ? Math.min(1e12, Math.floor(n)) : 0);
  const chuan = (o) => ({ xu: so(o?.xu), co: o?.co && typeof o.co === "object" ? o.co : {}, cu: o?.cu && typeof o.cu === "object" ? o.cu : {}, ngay: String(o?.ngay || ""), hom: { ngay: String(o?.hom?.ngay || ""), tran: so(o?.hom?.tran), thang: so(o?.hom?.thang), tro: Array.isArray(o?.hom?.tro) ? o.hom.tro.map(String).slice(0, 30) : [], nhan: Array.isArray(o?.hom?.nhan) ? o.hom.nhan.map(String).slice(0, 9) : [] }, dd: { ngay: String(o?.dd?.ngay || ""), chuoi: so(o?.dd?.chuoi) } });
  const thuongTran = (h, thang, he, ngay) => {
    let n = Math.round((thang ? THANG : THUA) * he);
    if (thang && h.ngay !== ngay) { h.ngay = ngay; n += THANG_DAU; }
    h.xu += n;
    return n;
  };
  // Bảy ngày liền thì thưởng tăng dần rồi quay lại từ đầu; bỏ một ngày là về ngày thứ nhất.
  const DIEM_DANH = [60, 80, 100, 130, 160, 200, 400];
  const homQua = (ngay) => { const d = new Date(ngay + "T12:00:00"); d.setDate(d.getDate() - 1); return d.toLocaleDateString("sv"); };
  const ngayThu = (h, ngay) => (h.dd.ngay === ngay ? h.dd.chuoi : h.dd.ngay === homQua(ngay) ? h.dd.chuoi + 1 : 1); // hôm nay là ngày thứ mấy của chuỗi
  const diemDanh = (h, ngay) => { if (h.dd.ngay === ngay) return 0; h.dd = { chuoi: ngayThu(h, ngay), ngay }; const n = DIEM_DANH[(h.dd.chuoi - 1) % 7]; h.xu += n; return n; };
  const VIEC = {
    choi: { ten: "Chơi 3 trận", can: 3, dem: (m) => m.tran, xu: 120 },
    thang: { ten: "Thắng 2 trận", can: 2, dem: (m) => m.thang, xu: 150 },
    tro: { ten: "Chơi 2 trò khác nhau", can: 2, dem: (m) => m.tro.length, xu: 150 },
    het: { ten: "Xong cả ba việc", can: 3, dem: (m) => m.nhan.filter((k) => k !== "het").length, xu: 300 },
  };
  const homNay = (h, ngay) => { if (h.hom.ngay !== ngay) h.hom = { ngay, tran: 0, thang: 0, tro: [], nhan: [] }; return h.hom; };
  const demTran = (h, thang, tro, ngay) => { const m = homNay(h, ngay); m.tran++; if (thang) m.thang++; if (tro && !m.tro.includes(tro)) m.tro.push(tro); };
  const nhanViec = (h, k, ngay) => { const m = homNay(h, ngay), v = VIEC[k]; if (m.nhan.includes(k) || v.dem(m) < v.can) return 0; m.nhan.push(k); h.xu += v.xu; return v.xu; };
  if (typeof module !== "undefined") { module.exports = { chuan, thuongTran, diemDanh, ngayThu, demTran, nhanViec }; return; }
  const nay = () => new Date().toLocaleDateString("sv");
  let nho = null, tro = "", gia = {};
  const noi = location.pathname.match(/tro-choi\/([\w-]+)/)?.[1] || "";
  const doc = () => { try { return chuan(JSON.parse(localStorage.getItem(KHOA)) || nho); } catch { return chuan(nho); } };
  const ghi = (h) => { nho = h; try { localStorage.setItem(KHOA, JSON.stringify(h)); } catch { /* giữ tạm trong trang */ } for (const e of document.querySelectorAll(".vi-xu")) e.textContent = chu(h.xu); };
  const chu = (n) => n.toLocaleString("vi") + " xu", ma = (l, k) => `${tro}/${l}/${k}`;
  const E = (the, lop, t) => { const e = document.createElement(the); if (lop) e.className = lop; if (t !== undefined) e.textContent = t; return e; };
  document.head.append(E("style", "", `
.kd-khoa{position:relative}
.kd-khoa>:not(.kd-gia){opacity:.5;filter:grayscale(.55)}
.kd-gia{position:absolute;z-index:2;inset:4px 4px auto auto;display:inline-flex;align-items:center;gap:4px;width:auto;padding:2px 7px;border-radius:99px;background:#1d2a3f;color:#ffe08a;font:700 12px/1.4 "Be Vietnam Pro",system-ui,sans-serif;pointer-events:none;white-space:nowrap}
.kd-gia::before{content:"";width:8px;height:7px;border-radius:2px;background:#ffc93c;box-shadow:0 -4px 0 -2px #1d2a3f,0 -4px 0 -.5px #ffc93c}
#kd-hop{margin:auto;width:min(340px,calc(100vw - 32px));padding:18px;border:0;border-radius:16px;background:#fff;color:#10233d;font:500 15px/1.5 "Be Vietnam Pro",system-ui,sans-serif;text-align:center}
#kd-hop::backdrop{background:rgb(4 14 28/.65)}
#kd-hop h2{margin:0 0 6px;font-size:20px}
#kd-hop p{margin:0 0 14px}
#kd-hop div{display:flex;gap:8px}
#kd-hop button{flex:1;min-height:44px;border:0;border-radius:10px;background:#e4ebf4;color:#10233d;font:700 15px/1.2 inherit;font-family:inherit;cursor:pointer}
#kd-hop button.mua{background:#ffc93c}
#kd-hop button:disabled{opacity:.5;cursor:default}
#kd-hop button:focus-visible{outline:3px solid #1478d8;outline-offset:2px}
#kd-tin{position:fixed;z-index:99980;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);padding:8px 16px;border-radius:99px;background:#1d2a3f;color:#ffe08a;font:700 15px/1.3 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 4px 16px rgb(0 0 0/.35);pointer-events:none;transition:opacity .3s}
#kd-tin[hidden]{display:none}`));
  const hop = E("dialog"), tin = E("div"); hop.id = "kd-hop"; tin.id = "kd-tin"; tin.hidden = true; tin.setAttribute("role", "status");
  document.addEventListener("DOMContentLoaded", () => document.body.append(hop, tin));
  let hen;
  const bao = (t) => { tin.textContent = t; tin.hidden = false; (document.querySelector("dialog[open]:last-of-type") || document.body).append(tin); clearTimeout(hen); hen = setTimeout(() => { tin.hidden = true; }, 2600); };
  const co = (l, k) => !gia[l]?.[k] || !!doc().co[ma(l, k)];
  const nhan = (l, k) => { const h = doc(); h.co[ma(l, k)] = 1; ghi(h); };
  const tra = (n) => {
    const h = doc();
    if (h.xu < n) { bao(`Cần ${chu(n)}, bạn có ${chu(h.xu)}`); return false; }
    h.xu -= n; ghi(h); return true;
  };
  function mua(l, k, ten, xong) {
    const n = gia[l][k], h = doc(), du = h.xu >= n, thoi = E("button", "", du ? "Để sau" : "Đã hiểu"), nut = E("button", "mua", "Mở khoá"), hang = E("div");
    thoi.type = nut.type = "button"; hang.append(thoi, ...(du ? [nut] : []));
    hop.replaceChildren(E("h2", "", ten), E("p", "", du ? `Giá ${chu(n)}. Bạn đang có ${chu(h.xu)}.` : `Giá ${chu(n)}, bạn mới có ${chu(h.xu)}. Thắng một trận được khoảng ${THANG} xu, trận thắng đầu trong ngày thêm ${THANG_DAU} xu. Trò nào cũng kiếm được.`), hang);
    thoi.onclick = () => hop.close();
    nut.onclick = () => { hop.close(); if (co(l, k) || tra(n)) { nhan(l, k); bao(`Đã mở ${ten}`); xong?.(); } };
    if (!hop.open) hop.showModal();
  }
  root.KhoDo = {
    co, tra, mua, bao, chu, gia: (l, k) => gia[l]?.[k] || 0,
    get xu() { return doc().xu; },
    datXu(n) { const h = doc(); h.xu = so(n); ghi(h); },
    khai(t, g) { tro = t; gia = g; },
    giuCu(ds) { const h = doc(); if (h.cu[tro]) return; h.cu[tro] = 1; for (const [l, k] of ds) if (gia[l]?.[k]) h.co[ma(l, k)] = 1; ghi(h); },
    moHet() { const h = doc(); for (const l in gia) for (const k in gia[l]) h.co[ma(l, k)] = 1; ghi(h); },
    get coGia() { return !!tro; },
    gan(nut, l, k, ten) {
      if (co(l, k)) return nut;
      const g = E("span", "kd-gia", chu(gia[l][k])), chan = (e) => {
        if (co(l, k)) return;
        e.preventDefault(); e.stopImmediatePropagation();
        mua(l, k, ten, () => { nut.classList.remove("kd-khoa"); g.remove(); if (nut.isConnected) nut.click(); });
      };
      nut.classList.add("kd-khoa"); nut.append(g); nut.addEventListener("click", chan, true);
      return nut;
    },
    vi() { return E("b", "vi-xu", chu(doc().xu)); },
    cong(n, t = "") { const h = doc(); h.xu += so(n); ghi(h); bao(`+${chu(so(n))}${t}`); },
    dem(thang) { const h = doc(); demTran(h, thang, noi, nay()); ghi(h); },
    DIEM_DANH, VIEC,
    get hom() { const h = doc(), ngay = nay(), m = homNay(h, ngay); return { thu: ngayThu(h, ngay), xong: h.dd.ngay === ngay, viec: Object.entries(VIEC).map(([k, v]) => ({ k, ...v, co: Math.min(v.can, v.dem(m)), nhan: m.nhan.includes(k) })) }; },
    diemDanh() { const h = doc(), n = diemDanh(h, nay()); if (n) { ghi(h); bao(`+${chu(n)}`); } },
    nhanViec(k) { const h = doc(), n = nhanViec(h, k, nay()); if (n) { ghi(h); bao(`+${chu(n)}`); } },
    tran(thang, he = 1) { const h = doc(), n = thuongTran(h, thang, he, nay()); demTran(h, thang, noi, nay()); ghi(h); bao(`+${chu(n)}`); return n; },
  };
})(typeof window === "undefined" ? globalThis : window);
