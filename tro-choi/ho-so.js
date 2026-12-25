// Hồ sơ người chơi dùng chung 5 game: điểm kinh nghiệm, cấp bậc, 3 nhiệm vụ mỗi ngày, huy hiệu. Nhớ trên máy này.
// Game gọi HoSo.ghi({ game, thang, ha, dau, ... }) một lần khi hết trận.
(function (root) {
  const KHOA = "ngoc.ho-so";
  const GAME = { ban: "Bàn chơi", "loan-chien": "Loạn chiến", "chien-si": "Chiến sĩ", "co-chien": "Cổ Chiến", "dua-xe": "Đua xe" };
  const BAC = ["Tân binh", "Binh nhì", "Binh nhất", "Hạ sĩ", "Trung sĩ", "Thượng sĩ", "Thiếu uý", "Trung uý", "Thượng uý", "Đại uý", "Thiếu tá", "Trung tá", "Thượng tá", "Đại tá", "Thiếu tướng", "Trung tướng", "Thượng tướng", "Đại tướng"];
  // Nhiệm vụ ngày. dem(t): trận vừa xong cộng thêm mấy điểm.
  const NV = {
    "choi-3": { ten: "Chơi hết 3 trận bất kỳ", can: 3, dem: () => 1 },
    "thang-2": { ten: "Thắng 2 trận bất kỳ", can: 2, dem: (t) => +!!t.thang },
    "thang-ban": { ten: "Thắng 1 ván ở Bàn chơi", can: 1, dem: (t) => +(t.game === "ban" && !!t.thang) },
    "ha-lc": { ten: "Hạ 10 mục tiêu trong Loạn chiến", can: 10, dem: (t) => (t.game === "loan-chien" ? t.ha || 0 : 0) },
    "ha-cs": { ten: "Hạ 8 lính trong Chiến sĩ", can: 8, dem: (t) => (t.game === "chien-si" ? t.ha || 0 : 0) },
    "dau-3": { ten: "Bắn trúng đầu 3 lính trong Chiến sĩ", can: 3, dem: (t) => t.dau || 0 },
    "dua-2": { ten: "Chạy hết 2 cuộc đua", can: 2, dem: (t) => +(t.game === "dua-xe") },
    "dua-nhat": { ten: "Về nhất 1 cuộc đua", can: 1, dem: (t) => +(t.game === "dua-xe" && !!t.thang) },
    "cc-1": { ten: "Chơi hết 1 trận Cổ Chiến", can: 1, dem: (t) => +(t.game === "co-chien") },
  };
  const HH = [ // huy hiệu: [mã, hình, tên, điều kiện, khoá đếm, cần]
    ["khoi-dau", "🎖️", "Khởi đầu", "Chơi hết 1 trận", "tran", 1],
    ["ben-bi", "🔥", "Bền bỉ", "Chơi hết 50 trận", "tran", 50],
    ["chien-thang", "🏆", "Quen chiến thắng", "Thắng 10 trận", "thang", 10],
    ["bat-bai", "👑", "Bất bại", "Thắng 50 trận", "thang", 50],
    ["ky-thu", "♟️", "Kỳ thủ", "Thắng 10 ván ở Bàn chơi", "thang.ban", 10],
    ["xe-thep", "💥", "Cỗ máy thép", "Hạ 100 mục tiêu trong Loạn chiến", "ha.loan-chien", 100],
    ["khong-kich", "✈️", "Mưa bom", "Gọi 10 lượt không kích", "kk", 10],
    ["sat-thu", "🎯", "Sát thủ", "Bắn trúng đầu 25 lính", "dau", 25],
    ["bong-ma", "👻", "Bóng ma", "Thắng Chiến sĩ mà không bị phát hiện", "ma", 1],
    ["toc-do", "🏁", "Vua tốc độ", "Về nhất 10 cuộc đua", "thang.dua-xe", 10],
    ["vuot-minh", "⏱️", "Vượt chính mình", "Phá kỷ lục đua của mình 3 lần", "kl", 3],
    ["hoang-de", "🏛️", "Hoàng đế", "Thắng 5 trận Cổ Chiến", "thang.co-chien", 5],
    ["danh-tuong", "⭐", "Danh tướng", "Được 30 sao chiến dịch", "sao", 30],
    ["da-tai", "🌟", "Đa tài", "Chơi đủ cả 5 game", "da", 5],
  ];
  // Màu sơn (giá ở gia.js của Loạn chiến và Chiến sĩ), dùng cho xe trong Loạn chiến và súng trong Chiến sĩ: [mã, tên, màu, màu đậm, ánh kim]
  const SON = [
    ["goc", "Nguyên bản", 0x68716f, 0x3e4648], ["cat", "Cát vàng", 0xb8995f, 0x7d6338], ["rung", "Rừng rậm", 0x4f6638, 0x2c3a20], ["tuyet", "Tuyết trắng", 0xdfe5ea, 0x98a5b0],
    ["dem", "Bóng đêm", 0x26292e, 0x121417], ["bien", "Biển sâu", 0x2f6b82, 0x173a4a], ["ho", "Vằn hổ", 0xc9742c, 0x2a1a10], ["vang", "Vàng kim", 0xe0ae3c, 0x9a6d16, 1],
  ].map(([ma, ten, mau, mau2, kim]) => ({ ma, ten, mau, mau2, kim }));
  const XP_NV = 60;
  const so = (n) => (Number.isFinite(n) && n > 0 ? n : 0);
  const can = (cap) => 50 * cap * (cap + 1) - 100; // tổng điểm để lên cấp cap: cấp 1 = 0, cấp 2 = 200, cấp 3 = 500…
  function cap(xp) { let c = 1; while (xp >= can(c + 1)) c++; return { cap: c, tu: xp - can(c), den: can(c + 1) - can(c), bac: BAC[Math.min(BAC.length - 1, c - 1)] }; }
  const ngayCua = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
  function nhiemVu(ngay) { // cùng một ngày thì luôn ra cùng ba việc
    let h = 7; for (const c of ngay) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const con = Object.keys(NV), ra = [];
    while (ra.length < 3) { h = (h * 1103515245 + 12345) >>> 0; ra.push(con.splice((h >>> 8) % con.length, 1)[0]); }
    return ra;
  }
  // Dọn dữ liệu đọc từ máy: thiếu hay hỏng thì về mặc định, sang ngày mới thì đổi nhiệm vụ.
  function chuan(o, ngay) {
    const h = { xp: 0, dem: {}, hh: {}, ngay, nv: {}, khoa: "", sao: {}, tb: {} }; // sao: màn chiến dịch → bit sao đã có, tb: game → trang bị đang lắp (chien-dich.js)
    if (o && typeof o === "object") {
      h.xp = Math.min(1e9, Math.floor(so(o.xp))); // số quá lớn trong mã hồ sơ tự chế làm cap() lặp mãi, treo trang
      for (const k of Object.keys(o.dem || {})) h.dem[k] = so(o.dem[k]);
      for (const [k] of HH) if (o.hh?.[k]) h.hh[k] = 1;
      if (SON.some((s) => s.ma === o.son)) h.son = o.son;
      for (const k of Object.keys(o.sao || {})) if (Number.isInteger(o.sao[k]) && o.sao[k] > 0 && o.sao[k] < 8) h.sao[k] = o.sao[k];
      for (const k of Object.keys(o.tb || {})) if (GAME[k] && Array.isArray(o.tb[k])) h.tb[k] = o.tb[k].slice(0, 6);
      if (typeof o.khoa === "string") h.khoa = o.khoa;
      if (o.ngay === ngay) for (const k of Object.keys(o.nv || {})) h.nv[k] = so(o.nv[k]);
    }
    return h;
  }
  // Cộng một trận vào hồ sơ h (sửa tại chỗ). Trả về những gì vừa đạt, hoặc null nếu trận này đã tính rồi.
  function cong(h, t) {
    if (t.khoa) { if (h.khoa === t.khoa) return null; h.khoa = t.khoa; }
    const truoc = cap(h.xp), them = (k, n) => { if (so(n)) h.dem[k] = (h.dem[k] || 0) + n; };
    let xp = 20 + (t.thang ? 40 : 0) + Math.min(60, so(t.ha) * 3) + Math.min(30, so(t.dau) * 5) + so(t.sao) * 25;
    if (!h.dem["tran." + t.game]) them("da", 1);
    them("tran", 1); them("tran." + t.game, 1);
    if (t.thang) { them("thang", 1); them("thang." + t.game, 1); }
    them("ha." + t.game, t.ha); them("dau", t.dau); them("kk", t.kk); them("ma", +!!t.ma); them("kl", +!!t.kl); them("sao", t.sao);
    const nv = [];
    for (const k of nhiemVu(h.ngay)) {
      const cu = h.nv[k] || 0; if (cu >= NV[k].can) continue;
      h.nv[k] = Math.min(NV[k].can, cu + NV[k].dem(t));
      if (h.nv[k] >= NV[k].can) { nv.push(NV[k].ten); xp += XP_NV; }
    }
    const hh = HH.filter(([k, , , , dem, c]) => !h.hh[k] && (h.dem[dem] || 0) >= c); for (const [k] of hh) h.hh[k] = 1;
    h.xp += xp;
    const sau = cap(h.xp);
    return { xp, nv, hh, len: sau.cap > truoc.cap ? sau : null };
  }
  // Mã chuyển hồ sơ sang máy khác: chữ base64 của hồ sơ. Đọc sai thì trả null.
  const raMa = (h) => btoa(JSON.stringify(h));
  function tuMa(chu, ngay) { try { const o = JSON.parse(atob(chu.trim())); return o && typeof o === "object" && so(o.xp) ? chuan(o, ngay) : null; } catch { return null; } }
  const api = { GAME, NV, HH, SON, XP_NV, can, cap, nhiemVu, chuan, cong, raMa, tuMa };
  if (typeof module !== "undefined") { module.exports = api; return; }

  // ---------- Phần hiện trên trang ----------
  let nho = null; // chế độ riêng tư không ghi được thì giữ tạm trong trang
  const doc = () => { let o = nho; try { o = JSON.parse(localStorage.getItem(KHOA)) || nho; } catch {} return chuan(o, ngayCua(new Date())); };
  const ghiLai = (h) => { nho = h; try { localStorage.setItem(KHOA, JSON.stringify(h)); } catch {} };
  const E = (the, lop, chu) => { const e = document.createElement(the); if (lop) e.className = lop; if (chu !== undefined) e.textContent = chu; return e; };
  const thanh = (k) => { const i = E("i", "hs-thanh"), u = E("u"); u.style.width = Math.round(k * 100) + "%"; i.append(u); return i; };

  const nut = E("button", "hs-nut"); nut.type = "button"; nut.title = "Hồ sơ, nhiệm vụ hôm nay";
  const hop = E("dialog", "hs-hop"); hop.setAttribute("aria-label", "Hồ sơ người chơi");
  hop.onclick = (e) => { if (e.target === hop || e.target.closest(".hs-dong")) hop.close(); };
  nut.onclick = () => { veHop(); hop.showModal(); };
  function veNut() {
    const h = doc(), c = cap(h.xp), ds = nhiemVu(h.ngay), xong = ds.filter((k) => (h.nv[k] || 0) >= NV[k].can).length;
    nut.replaceChildren(E("b", "", String(c.cap)), E("span", "", c.bac), thanh(c.tu / c.den), E("small", "", `Nhiệm vụ ${xong}/3`));
    nut.setAttribute("aria-label", `Hồ sơ: cấp ${c.cap}, ${c.bac}. Nhiệm vụ hôm nay ${xong}/3`);
  }
  const sonMa = (m) => (m && m !== "goc" && SON.find((s) => s.ma === m)) || null; // cũng dùng cho mã sơn người chơi khác gửi qua phòng, mã lạ thì về màu gốc
  const son = () => sonMa(doc().son); // null: màu gốc của game
  const hex = (n) => "#" + n.toString(16).padStart(6, "0");
  function khoSon(h) {
    const ul = E("ul", "hs-son");
    for (const s of SON) {
      const li = E("li"), b = E("button"), o = E("i"); b.type = "button";
      b.setAttribute("aria-pressed", String((h.son || "goc") === s.ma)); o.style.background = `repeating-linear-gradient(120deg, ${hex(s.mau)} 0 11px, ${hex(s.mau2)} 11px 17px)`;
      b.append(o, E("b", "", s.ten));
      b.onclick = () => { const m = doc(); m.son = s.ma; ghiLai(m); for (const x of ul.querySelectorAll("button")) x.setAttribute("aria-pressed", String(x === b)); dispatchEvent(new Event("hs-son")); };
      li.append(window.KhoDo.gan(b, "son", s.ma, "màu " + s.ten)); ul.append(li);
    }
    return ul;
  }
  function chuyenMay() {
    const p = E("div", "hs-chuyen"), o = E("textarea"), chep = E("button", "", "Lấy mã hồ sơ"), nhap = E("button", "", "Nhập mã"), tin = E("p", "hs-chu"); tin.setAttribute("role", "status");
    o.rows = 2; o.placeholder = "Dán mã từ máy kia vào đây"; o.setAttribute("aria-label", "Mã hồ sơ"); o.spellcheck = false; chep.type = nhap.type = "button";
    chep.onclick = async () => { o.value = raMa(doc()); o.select(); try { await navigator.clipboard.writeText(o.value); tin.textContent = "Đã chép. Sang máy kia mở Hồ sơ, dán mã rồi bấm Nhập mã."; } catch { tin.textContent = "Chép mã trong ô trên rồi dán sang máy kia."; } };
    nhap.onclick = () => {
      const m = tuMa(o.value, ngayCua(new Date())); if (!m) { tin.textContent = "Mã không đúng. Kiểm tra xem đã chép đủ chưa."; return; }
      const a = cap(m.xp), b = cap(doc().xp); if (!confirm(`Thay hồ sơ trên máy này (cấp ${b.cap}, ${b.bac}) bằng hồ sơ trong mã (cấp ${a.cap}, ${a.bac})? Hồ sơ cũ trên máy này sẽ mất.`)) return;
      ghiLai(m); veNut(); veHop(); dispatchEvent(new Event("hs-son"));
    };
    p.append(o, chep, nhap, tin); return p;
  }
  function veHop() {
    const h = doc(), c = cap(h.xp), than = E("div", "hs-than"), dau = E("header"), dong = E("button", "hs-dong", "✕");
    dong.type = "button"; dong.setAttribute("aria-label", "Đóng");
    const ten = E("div"); ten.append(E("h2", "", c.bac), E("p", "", `Cấp ${c.cap} · còn ${c.den - c.tu} điểm nữa lên cấp`), thanh(c.tu / c.den));
    dau.append(E("b", "hs-cap", String(c.cap)), ten, dong);
    const nv = E("ul", "hs-nv");
    for (const k of nhiemVu(h.ngay)) {
      const co = h.nv[k] || 0, li = E("li", co >= NV[k].can ? "xong" : ""); li.append(E("span", "", NV[k].ten), E("b", "", co >= NV[k].can ? "✓ Xong" : `${co}/${NV[k].can}`), thanh(co / NV[k].can)); nv.append(li);
    }
    const hh = E("ul", "hs-hh");
    for (const [k, hinh, ten, mo, dem, can] of HH) { const li = E("li", h.hh[k] ? "co" : ""); li.append(E("i", "", hinh), E("b", "", ten), E("small", "", h.hh[k] ? mo : `${mo} (${Math.min(can, h.dem[dem] || 0)}/${can})`)); hh.append(li); }
    const tk = E("table"), hang = (o, the) => { const tr = E("tr"); for (const x of o) tr.append(E(the, "", String(x))); return tr; };
    tk.append(hang(["Game", "Trận", "Thắng"], "th"), ...Object.keys(GAME).map((g) => hang([GAME[g], h.dem["tran." + g] || 0, h.dem["thang." + g] || 0], "td")));
    than.append(E("h3", "", `Nhiệm vụ hôm nay · mỗi việc +${XP_NV} điểm`), nv, ...(window.KhoDo?.gia("son", "vang") ? [E("h3", "", "Màu sơn · xe Loạn chiến và súng Chiến sĩ"), khoSon(h)] : []), // chỉ hiện ở hai trò bán sơn
      E("h3", "", `Huy hiệu ${Object.keys(h.hh).length}/${HH.length}`), hh, E("h3", "", "Thành tích"), tk, E("h3", "", "Chuyển sang máy khác"), chuyenMay(), E("p", "hs-chu", "Hồ sơ lưu trên máy này. Xoá dữ liệu trình duyệt là mất, nên giữ lại mã hồ sơ."));
    hop.replaceChildren(dau, than);
  }
  // Thẻ báo nhận điểm. popover nằm trên cả hộp thoại kết quả đang mở.
  let bao, baoT;
  function hienBao(r) {
    bao?.remove(); clearTimeout(baoT);
    bao = E("div", "hs-bao"); bao.setAttribute("role", "status");
    bao.append(E("b", "", `+${r.xp} điểm`));
    if (r.len) bao.append(E("strong", "", `⬆ Lên cấp ${r.len.cap}: ${r.len.bac}`));
    for (const n of r.nv) bao.append(E("span", "", `✓ Nhiệm vụ: ${n}`));
    for (const [, hinh, ten] of r.hh) bao.append(E("span", "", `${hinh} Huy hiệu: ${ten}`));
    document.body.append(bao);
    if (bao.showPopover) { bao.popover = "manual"; bao.showPopover(); }
    baoT = setTimeout(() => bao.remove(), 4200 + 1200 * (r.nv.length + r.hh.length));
  }
  function ghi(t, cho = 0) { // cho: đợi bao nhiêu mili giây rồi mới báo, để hoạt cảnh cuối trận diễn xong
    const h = doc(), r = cong(h, t); if (!r) return;
    ghiLai(h); veNut(); setTimeout(hienBao, cho, r); setTimeout(() => root.KhoDo?.tran(!!t.thang, 1 + Math.min(1, r.xp / 200)), cho);
  }
  const cho = document.querySelector("[data-ho-so]") || document.querySelector(".s-thong");
  if (cho) { cho.prepend(nut); document.body.append(hop); veNut(); addEventListener("pageshow", veNut); }
  root.HoSo = { ...api, ghi, sua: (viec) => { const h = doc(); viec(h); ghiLai(h); }, doc, son, sonMa };
})(typeof window === "undefined" ? globalThis : window);
