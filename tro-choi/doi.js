// Chơi đội online cho Loạn chiến và Chiến sĩ: ra hiệu nhanh cho đồng đội (khi không dùng mic) và bảng điểm từng người.
// Mở bằng nút bong bóng trên điện thoại, phím Tab trên máy tính rồi bấm số 1–6.
(function (root) {
  // cho: "ngam" thì đánh dấu chỗ đang ngắm, "minh" thì đánh dấu chỗ người gửi đang đứng
  const HIEU = [
    { chu: "Nhìn chỗ này", cho: "ngam", mau: "#ffd34a" }, { chu: "Có địch ở đây", cho: "ngam", mau: "#ff5a4a" }, { chu: "Tấn công chỗ này", cho: "ngam", mau: "#ff9a3d" },
    { chu: "Cần giúp", cho: "minh", mau: "#7dd3ff" }, { chu: "Theo tôi", cho: "minh", mau: "#7dff9a" }, { chu: "Rút lui", mau: "#fff" },
  ];
  // Khách không gửi thẳng cho nhau được nên chủ phòng chuyển hộ, chỉ cho người cùng phe và tối đa mỗi giây một hiệu.
  // cungPhe(id): các đồng đội của người này (kể cả chủ phòng số 0). tin(m) trả true nếu m là tin ra hiệu.
  function quaHieu({ id, host, gui, cungPhe, nhan, gio = Date.now }) {
    const lanCuoi = new Map();
    const dung = (i, p) => Number.isInteger(i) && i >= 0 && i < HIEU.length && (HIEU[i].cho ? Array.isArray(p) && p.length === 3 && p.every(Number.isFinite) : true);
    function phat(tu, i, p) {
      if (!dung(i, p) || gio() - (lanCuoi.get(tu) ?? -1e9) < 1000) return;
      lanCuoi.set(tu, gio());
      const diem = HIEU[i].cho ? p : null;
      for (const den of new Set([tu, ...cungPhe(tu)])) if (den === id) nhan(tu, i, diem); else gui({ t: "hieu", to: den, tu, i, p: diem });
    }
    return {
      gui(i, p) { if (host) phat(id, i, p); else gui({ t: "hieu", i, p }); },
      tin(m) {
        if (host) { if (m.t !== "from" || m.d?.t !== "hieu") return false; phat(m.id, m.d.i, m.d.p); return true; }
        if (m.t !== "hieu") return false;
        if (dung(m.i, m.p)) nhan(m.tu, m.i, m.p);
        return true;
      },
    };
  }
  if (typeof module === "object") { module.exports = { quaHieu, HIEU }; return; }

  const $ = (id) => document.getElementById(id), khung = document.createElement("div"), nut = document.createElement("button"), bangKet = document.createElement("table");
  let phong = null, hieu = null, dau = [], cu = "";
  khung.id = "doi-bang"; khung.className = "lop"; khung.hidden = true;
  khung.innerHTML = '<div class="doi-hieu" role="group" aria-label="Ra hiệu cho đồng đội"></div><table class="doi-diem"></table>';
  HIEU.forEach((h, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.style.setProperty("--mau", h.mau); b.innerHTML = `<kbd>${i + 1}</kbd><span>${h.chu}</span>`;
    b.onclick = () => chon(i);
    khung.firstChild.append(b);
  });
  nut.id = "hieu"; nut.type = "button"; nut.className = "lop"; nut.hidden = true;
  nut.setAttribute("aria-label", "Ra hiệu và bảng điểm"); nut.title = "Ra hiệu và bảng điểm (Tab)";
  nut.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 10.500h.01M12 10.500h.01M16 10.500h.01" stroke-linecap="round" stroke-width="2.600"/></svg>';
  nut.onclick = () => { nut.blur(); mo(khung.hidden); };
  bangKet.className = "doi-diem"; bangKet.hidden = true;
  document.body.append(khung); $("hud").append(nut); $("ket-mo").after(bangKet);

  function mo(co) { khung.hidden = !co || !phong; nut.setAttribute("aria-expanded", String(!khung.hidden)); }
  function chon(i) { mo(false); const c = HIEU[i].cho, p = c === "ngam" ? phong.ngam(i === 1) : c ? phong.minh() : null; hieu.gui(i, p && p.toArray().map((n) => +n.toFixed(1))); }
  function nhan(tu, i, p) {
    const ten = tu === phong.id ? "Bạn" : phong.ten(tu);
    phong.say(`${ten}: ${HIEU[i].chu}`);
    if (tu !== phong.id) phong.keu();
    if (p) dau = [...dau.filter((d) => d.tu !== tu), { tu, ten, i, p, het: performance.now() + 10000 }]; // mỗi người giữ một dấu mới nhất
  }
  addEventListener("keydown", (e) => {
    if (!phong?.dang()) return;
    const so = khung.hidden ? -1 : /^(Digit|Numpad)[1-6]$/.test(e.code) ? +e.code.slice(-1) - 1 : -1;
    if (e.code !== "Tab" && so < 0) return;
    e.preventDefault(); e.stopPropagation(); // số lúc này là ra hiệu, không phải đổi súng
    if (e.repeat) return;
    if (so >= 0) chon(so); else mo(khung.hidden);
  }, true);

  root.Doi = {
    // p: { id, host, gui, cungPhe, ten, ngam(dich), minh(), say, keu, dang(), cot: tên các cột điểm }
    vao(p) { phong = p; hieu = quaHieu({ ...p, nhan }); nut.hidden = bangKet.hidden = false; return hieu.tin; },
    dong() { mo(false); },
    // hang: [id, phe, ...điểm], cột đầu quyết định thứ hạng, cột cuối càng ít càng tốt
    diem(hang) {
      const moi = JSON.stringify([hang, hang.map((h) => phong.ten(h[0]))]);
      if (moi === cu) return;
      cu = moi;
      const xep = [...hang].sort((a, b) => b[2] - a[2] || (a.length > 4 ? b[3] - a[3] : 0) || a.at(-1) - b.at(-1));
      for (const t of [khung.lastChild, bangKet]) {
        t.replaceChildren();
        const them = (loai, o, lop = "") => { const r = t.insertRow(); r.className = lop; for (const x of o) { const c = document.createElement(loai); c.textContent = x; r.append(c); } };
        them("th", ["Người chơi", ...phong.cot]);
        xep.forEach((h, i) => them("td", [(i === 0 && h[2] > 0 && xep.length > 1 ? "★ " : "") + phong.ten(h[0]) + (h[0] === phong.id ? " (bạn)" : ""), ...h.slice(2)], `phe${h[1]}${h[0] === phong.id ? " toi" : ""}`));
      }
    },
    // Vẽ dấu lên HUD. chieu(p): chiếu điểm ra màn hình { x, y, truoc }; xa(p): cách mình bao nhiêu mét.
    ve(hx, k, chieu, xa) {
      const W = hx.canvas.width, H = hx.canvas.height, luc = performance.now();
      dau = dau.filter((d) => d.het > luc);
      hx.save(); hx.textAlign = "center"; hx.shadowColor = "#000"; hx.shadowBlur = 4 * k;
      for (const d of dau) {
        const s = chieu(d.p), kep = (v, a, b) => Math.max(a, Math.min(b, v));
        const x = kep(s.truoc ? s.x : W - s.x, 60 * k, W - 60 * k), y = s.truoc ? kep(s.y, 96 * k, H - 110 * k) : H - 110 * k, c = 7 * k; // sau lưng thì ghim ở mép dưới
        hx.globalAlpha = Math.min(1, (d.het - luc) / 1000); hx.fillStyle = hx.strokeStyle = HIEU[d.i].mau;
        hx.beginPath(); hx.moveTo(x, y); hx.lineTo(x - c, y - c * 1.5); hx.lineTo(x + c, y - c * 1.5); hx.fill();
        hx.font = `700 ${12 * k}px system-ui`; hx.fillText(`${d.ten}: ${HIEU[d.i].chu}`, x, y - 28 * k);
        hx.font = `600 ${11 * k}px system-ui`; hx.fillText(Math.round(xa(d.p)) + " m", x, y - 15 * k);
      }
      hx.restore();
    },
  };
})(typeof window === "undefined" ? globalThis : window);
