// Kho đồ và ví tiền. Mỗi trò một ví và một tên tiền riêng (TIEN), kiếm ở trò nào tiêu ở trò đó. Xu web thì dùng chung mọi trò, chỉ có từ điểm danh ở trang chủ, đổi được ra xu của trò.
// Xu web mua bản Ánh Kim (TIEM) của món có sẵn trong trò: hơn bản thường đúng 4% (KIM) để trận đấu vẫn cân. Chơi với người khác thì không tính.
// Trò khai giá bằng KhoDo.khai(trò, { loại: { mã: giá } }); món không có giá là cho sẵn. Lần đầu mở, món đang dùng trong bản lưu cũ được giữ (giuCu; sau này khoá thêm loại món mới thì gọi lần nữa với tên đợt khác).
//   KhoDo.gan(nút, loại, mã, tên): món chưa có thì nút hiện giá, bấm vào là hỏi mua, mua xong tự bấm tiếp.
//   KhoDo.tra(n): trừ xu, thiếu thì báo và trả về false. KhoDo.tran(thắng, hệ số): thưởng sau một trận, trò không khai giá thì không có xu.
//   KhoDo.kim(loại, mã): 1.04 nếu có bản Ánh Kim, không thì 1. Trò tự nhân vào chỉ số của người chơi, chơi mạng thì đừng nhân.
(function (root) {
  const KHOA = "ngoc.kho-do", THUA = 10, THANG = 40, THANG_DAU = 60, QUA = 50; // thắng trận đầu mỗi ngày được thêm THANG_DAU; QUA: vốn cho người mới ở từng trò
  const so = (n) => (Number.isFinite(n) && n > 0 ? Math.min(1e12, Math.floor(n)) : 0);
  const TIEN = { solo: "sao", "ba-vo": "kim cương", "phao-may": "hồng ngọc", "dua-xe": "cúp", "loan-chien": "huân chương", "chien-si": "quân huy", "ky-hiep": "KNB", "linh-thu": "vàng", "dao-sinh-ton": "hổ phách", ban: "ngọc trai", "co-chien": "đồng cổ" }; // riêng web gọi là xu
  const bang = (o) => (o && typeof o === "object" && !Array.isArray(o) ? o : {});
  // xuCu: ví chung hồi trước. Trò nào chưa có ví riêng thì bắt đầu bằng số đó, để không ai mất xu đã kiếm.
  // du: tài khoản có sẵn mọi món, mọi bản Ánh Kim, mua gì cũng không trừ tiền. Cờ nằm trong bản lưu của tài khoản đó.
  const chuan = (o) => ({ ...(o?.du === 1 && { du: 1 }), vi: Object.fromEntries(Object.entries(bang(o?.vi)).map(([k, n]) => [k, so(n)])), xuCu: so(o?.xuCu ?? o?.xu), co: bang(o?.co), cu: bang(o?.cu), ngay: bang(o?.ngay), web: so(o?.web), kim: bang(o?.kim), dd: { ngay: String(o?.dd?.ngay || ""), chuoi: so(o?.dd?.chuoi) } });
  const vi = (h, tro) => h.vi[tro] ?? (h.xuCu || QUA);
  const thuongTran = (h, thang, he, ngay, tro) => {
    let n = Math.round((thang ? THANG : THUA) * he);
    if (thang && h.ngay[tro] !== ngay) { h.ngay[tro] = ngay; n += THANG_DAU; }
    h.vi[tro] = vi(h, tro) + n;
    return n;
  };
  // Bảy ngày liền thì thưởng tăng dần rồi quay lại từ đầu; bỏ một ngày là về ngày thứ nhất.
  const DIEM_DANH = [20, 25, 30, 35, 40, 50, 100];
  const homQua = (ngay) => { const d = new Date(ngay + "T12:00:00"); d.setDate(d.getDate() - 1); return d.toLocaleDateString("sv"); };
  const ngayThu = (h, ngay) => (h.dd.ngay === ngay ? h.dd.chuoi : h.dd.ngay === homQua(ngay) ? h.dd.chuoi + 1 : 1); // hôm nay là ngày thứ mấy của chuỗi
  const diemDanh = (h, ngay) => { if (h.dd.ngay === ngay) return 0; h.dd = { chuoi: ngayThu(h, ngay), ngay }; const n = DIEM_DANH[(h.dd.chuoi - 1) % 7]; h.web += n; return n; };
  // [trò, tên trò, điều được thêm, [[loại, mã, tên, giá xu web]]]. Mua ở đây thì có luôn món đó trong trò.
  // Giá tính theo ngày điểm danh: tuần đầu được 300 xu web, nên món rẻ nhất cũng cần đủ một tuần.
  const DOI_WEB = 20, DOI_XU = 80; // đổi xu web lấy xu của một trò
  const KIM = 1.04, TIEM = [
    ["solo", "Solo", "máu và sát thương", [["vs", "lan", "Lân Đỏ", 300], ["vs", "ong", "Đá Ong", 600], ["vs", "anh", "Ảnh Đăng", 1000]]],
    ["ba-vo", "Bá Vô Chiến Xa", "máu và sức công", [["xe", "rua", "Rùa Mây", 300], ["xe", "nhong", "Kỳ Nhông", 600], ["xe", "sao", "Sao Chổi", 1000]]],
    ["phao-may", "Pháo Mây", "sát thương", [["sung", "tenlua", "Tên Lửa", 300], ["sung", "phale", "Pha Lê Băng", 600], ["sung", "thienthach", "Sao Băng", 1000]]],
    ["dua-xe", "Phố Việt", "lực máy", [["xe", "exciter", "Exciter 155", 300], ["xe", "r15", "YZF-R15", 600], ["xe", "v4", "Panigale V4", 1000]]],
    ["loan-chien", "Loạn chiến", "giáp và sát thương", [["xe", "tank_nang", "Xe tăng hạng nặng", 300], ["xe", "tank_tg", "Xe thiết giáp", 600], ["xe", "plane_no", "Oanh tạc cơ", 1000]]],
    ["chien-si", "Chiến sĩ", "tốc độ nạp đạn và độ chụm", [["sung", "ak", "AKM", 300], ["sung", "dmr", "SVD", 600], ["sung", "lmg", "PKM", 1000]]],
    ["ky-hiep", "Bắc Nam Truyền Kỳ", "máu và công, khi cầm vũ khí của bộ", [["bo", "huyenvu", "Bộ Huyền Vũ", 300], ["bo", "phuonghoang", "Bộ Phượng Hoàng", 600], ["bo", "loithan", "Bộ Lôi Thần", 1000]]],
    ["linh-thu", "Linh Thú Phiêu Lưu", "sức công cho con đang giữ", [["giu", "giay", "Giày Gió", 300], ["giu", "com", "Cơm Nắm", 600], ["giu", "nanh", "Nanh Hút", 1000]]],
    ["dao-sinh-ton", "Hòn Đảo Sinh Tồn", "máu và sức cắn", [["loai", "bao", "Báo", 300], ["loai", "ho", "Hổ", 600], ["loai", "bao-chua", "Bạo Chúa", 1000]]],
  ];
  // Trả về giá đã trừ, 0 nếu thiếu xu, đã có hay không bán.
  const muaKim = (h, tro, l, k) => {
    const gia = TIEM.find((t) => t[0] === tro)?.[3].find((m) => m[0] === l && m[1] === k)?.[3], ma = `${tro}/${l}/${k}`;
    if (!gia || h.du === 1 || h.kim[ma] || h.web < gia) return 0;
    h.web -= gia; h.kim[ma] = h.co[ma] = 1;
    return gia;
  };
  const doiXu = (h, tro) => { if (h.web < DOI_WEB || !TIEM.some((t) => t[0] === tro)) return 0; h.web -= DOI_WEB; h.vi[tro] = vi(h, tro) + DOI_XU; return DOI_XU; };
  const coKim = (h, tro, l, k) => !!h.kim[`${tro}/${l}/${k}`] || (h.du === 1 && !!TIEM.find((t) => t[0] === tro)?.[3].some((m) => m[0] === l && m[1] === k));
  // Món rẻ nhất chưa mở: còn thiếu bao nhiêu (0 là đủ tiền), null nếu đã mở hết.
  const conThieu = (h, tro, gia) => {
    const ds = Object.entries(gia).flatMap(([l, o]) => Object.entries(o).filter(([k, g]) => g && !h.co[`${tro}/${l}/${k}`]).map(([, g]) => g));
    return h.du || !ds.length ? null : Math.max(0, Math.min(...ds) - vi(h, tro));
  };
  if (typeof module !== "undefined") { module.exports = { QUA, chuan, thuongTran, diemDanh, muaKim, doiXu, vi, coKim, conThieu, TIEM, KIM }; return; }
  const nay = () => new Date().toLocaleDateString("sv");
  let nho = null, tro = "", gia = {};
  const noi = location.pathname.match(/tro-choi\/([\w-]+)/)?.[1] || "";
  const doc = () => { try { return chuan(JSON.parse(localStorage.getItem(KHOA)) || nho); } catch { return chuan(nho); } };
  const ghi = (h) => { nho = h; try { localStorage.setItem(KHOA, JSON.stringify(h)); } catch { /* giữ tạm trong trang */ } for (const e of document.querySelectorAll(".vi-xu")) e.textContent = chu(vi(h, noi)); };
  const chu = (n, t = noi) => n.toLocaleString("vi") + " " + (TIEN[t] || "xu"), ma = (l, k) => `${tro}/${l}/${k}`;
  const E = (the, lop, t) => { const e = document.createElement(the); if (lop) e.className = lop; if (t !== undefined) e.textContent = t; return e; };
  document.head.append(E("style", "", `
.kd-khoa{position:relative}
.kd-khoa>:not(.kd-gia){opacity:.5;filter:grayscale(.55)}
.kd-gia{position:absolute;z-index:2;inset:4px 4px auto auto;display:inline-flex;align-items:center;gap:4px;width:auto;padding:2px 7px;border-radius:99px;background:#1d2a3f;color:#ffe08a;font:700 12px/1.4 "Be Vietnam Pro",system-ui,sans-serif;pointer-events:none;white-space:nowrap}
.kd-kim{position:absolute;z-index:2;inset:4px 4px auto auto;padding:2px 7px;border-radius:99px;background:linear-gradient(100deg,#ffe9a3,#ffc93c 45%,#fff3c9 55%,#f0a91f);color:#4a2c00;font:700 11px/1.4 "Be Vietnam Pro",system-ui,sans-serif;pointer-events:none;white-space:nowrap}
.kd-gia::before{content:"";width:8px;height:7px;border-radius:2px;background:#ffc93c;box-shadow:0 -4px 0 -2px #1d2a3f,0 -4px 0 -.5px #ffc93c}
#kd-hop{margin:auto;width:min(340px,calc(100vw - 32px));padding:18px;border:0;border-radius:16px;background:#fff;color:#10233d;font:500 15px/1.5 "Be Vietnam Pro",system-ui,sans-serif;text-align:center}
#kd-hop::backdrop{background:rgb(4 14 28/.65)}
#kd-hop h2{margin:0 0 6px;font-size:20px}
#kd-hop p{margin:0 0 14px}
#kd-hop div{display:flex;gap:8px}
#kd-hop button{flex:1;min-height:44px;border:0;border-radius:10px;background:#e4ebf4;color:#10233d;font-size:15px;font-weight:700;line-height:1.2;font-family:inherit;cursor:pointer}
#kd-hop button.mua{background:#ffc93c;color:#10233d}
@media (prefers-color-scheme:dark){#kd-hop{background:#12263b;color:#e6f1fb}#kd-hop button:not(.mua){background:#24405c;color:#e6f1fb}}
#kd-hop button:disabled{opacity:.5;cursor:default}
#kd-hop button:focus-visible{outline:3px solid #1478d8;outline-offset:2px}
#kd-tin{position:fixed;width:max-content;max-width:calc(100vw - 24px);text-align:center;box-sizing:border-box;z-index:99980;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);padding:8px 16px;border-radius:99px;background:#1d2a3f;color:#ffe08a;font:700 15px/1.3 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 4px 16px rgb(0 0 0/.35);pointer-events:none;transition:opacity .3s}
#kd-tin[hidden]{display:none}`));
  const hop = E("dialog"), tin = E("div"); hop.id = "kd-hop"; tin.id = "kd-tin"; tin.hidden = true; tin.setAttribute("role", "status");
  document.addEventListener("DOMContentLoaded", () => document.body.append(hop, tin));
  let hen;
  const bao = (t) => { tin.textContent = t; tin.hidden = false; (document.querySelector("dialog[open]:last-of-type") || document.body).append(tin); clearTimeout(hen); hen = setTimeout(() => { tin.hidden = true; }, 2600); };
  // Ghi ví ngay để không mất thưởng khi rời trang, chỉ hẹn giờ phần thông báo.
  const baoThuong = (n, lyDo, cho) => {
    const tin = "+" + chu(n) + lyDo + ke();
    if (cho > 0) setTimeout(() => bao(tin), cho);
    else bao(tin);
  };
  const ke = () => { const n = conThieu(doc(), tro, gia); return n === null ? "" : n ? `. Còn ${n.toLocaleString("vi")} nữa là mở được món mới` : ". Đủ tiền mở món mới rồi"; };
  const co = (l, k) => !gia[l]?.[k] || !!doc().du || !!doc().co[ma(l, k)];
  const nhan = (l, k) => { const h = doc(); h.co[ma(l, k)] = 1; ghi(h); };
  const tra = (n) => {
    const h = doc();
    if (h.du) return true;
    if (vi(h, noi) < n) { bao(`Cần ${chu(n)}, bạn có ${chu(vi(h, noi))}`); return false; }
    h.vi[noi] = vi(h, noi) - n; ghi(h); return true;
  };
  function mua(l, k, ten, xong) {
    const n = gia[l][k], xu = vi(doc(), noi), du = xu >= n, thoi = E("button", "", du ? "Để sau" : "Đã hiểu"), nut = E("button", "mua", "Mở khoá"), hang = E("div");
    thoi.type = nut.type = "button"; hang.append(thoi, ...(du ? [nut] : []));
    hop.replaceChildren(E("h2", "", ten), E("p", "", du ? `Giá ${chu(n)}. Bạn đang có ${chu(xu)}.` : `Giá ${chu(n)}, bạn mới có ${chu(xu)}. Thắng một trận được khoảng ${chu(THANG)}, trận thắng đầu trong ngày thêm ${chu(THANG_DAU)}.`), hang);
    thoi.onclick = () => hop.close();
    nut.onclick = () => { hop.close(); if (co(l, k) || tra(n)) { nhan(l, k); bao(`Đã mở ${ten}`); xong?.(); } };
    if (!hop.open) hop.showModal();
  }
  root.KhoDo = {
    co, tra, mua, bao, chu, gia: (l, k) => gia[l]?.[k] || 0,
    get xu() { return vi(doc(), noi); },
    datXu(n) { const h = doc(); h.vi[noi] = so(n); ghi(h); },
    get web() { return doc().web; },
    kim: (l, k) => (coKim(doc(), tro, l, k) ? KIM : 1),
    KIM, TIEM, coKim: (t, l, k) => coKim(doc(), t, l, k),
    DOI_WEB, doiRa: (t) => chu(DOI_XU, t), viCua: (t) => chu(vi(doc(), t), t), get tien() { return TIEN[noi]; },
    doiXu(t) { const h = doc(), n = doiXu(h, t); if (n) ghi(h); return n; },
    muaKim(...x) { const h = doc(), n = muaKim(h, ...x); if (n) ghi(h); return n; },
    khai(t, g) {
      tro = t; gia = g;
      const h = doc(); if (h.vi[t] !== undefined) return;
      const moi = !h.xuCu && !h.du; h.vi[t] = vi(h, t); ghi(h);
      if (moi) addEventListener("load", () => bao(`Quà người mới: ${chu(QUA, t)}`));
    },
    giuCu(ds, dot = "") { const h = doc(), k = tro + dot; if (h.cu[k]) return; h.cu[k] = 1; for (const [l, k] of ds) if (gia[l]?.[k]) h.co[ma(l, k)] = 1; ghi(h); },
    moHet() { const h = doc(); for (const l in gia) for (const k in gia[l]) h.co[ma(l, k)] = 1; ghi(h); },
    get coGia() { return !!tro; },
    gan(nut, l, k, ten) {
      if (coKim(doc(), tro, l, k)) { if (getComputedStyle(nut).position === "static") nut.style.position = "relative"; nut.append(E("span", "kd-kim", "Ánh Kim")); return nut; }
      if (co(l, k)) return nut;
      const g = E("span", "kd-gia", gia[l][k].toLocaleString("vi")), chan = (e) => {
        if (co(l, k)) return;
        e.preventDefault(); e.stopImmediatePropagation();
        mua(l, k, ten, () => { nut.classList.remove("kd-khoa"); g.remove(); if (nut.isConnected) nut.click(); });
      };
      nut.classList.add("kd-khoa"); nut.append(g); nut.addEventListener("click", chan, true);
      return nut;
    },
    vi() { return E("b", "vi-xu", chu(vi(doc(), noi))); },
    cong(n, t = "", cho = 0) { const h = doc(); h.vi[noi] = vi(h, noi) + so(n); ghi(h); baoThuong(so(n), t, cho); },
    DIEM_DANH,
    get hom() { const h = doc(), ngay = nay(); return { thu: ngayThu(h, ngay), xong: h.dd.ngay === ngay }; },
    async diemDanh() {
      const phien = root.PhienDiemDanh;
      if (!phien?.ten() || !(await phien.kiemTra()) || !phien.ten()) return false;
      const h = doc(), n = diemDanh(h, nay());
      if (n) {
        ghi(h);
        bao(`+${chu(n, "")}`);
        await phien.luu();
      }
      return true;
    },
    tran(thang, he = 1, cho = 0) { if (!tro) return 0; const h = doc(), n = thuongTran(h, thang, he, nay(), noi); ghi(h); baoThuong(n, "", cho); return n; },
  };
})(typeof window === "undefined" ? globalThis : window);
