// Điều khiển cảm ứng chung cho Chiến sĩ và Loạn chiến, xếp nút kiểu PUBG Mobile / War Thunder Mobile.
// Một bộ nghe duy nhất theo dõi từng ngón tay: vừa đi, vừa xoay, vừa bắn, vừa bấm nút khác cùng lúc đều được.
((root, make) => { const api = make(); if (typeof module === "object") module.exports = api; else root.CamUng = api; })(globalThis, () => {
  // Cần đi: ngón lệch (dx, dy) điểm ảnh khỏi tâm, vành bán kính R.
  // nhe: đẩy nhẹ (đi khẽ). chay: đẩy thẳng lên quá vành. khoa: đẩy lên tới hình người chạy, buông tay vẫn chạy.
  function tinhCan(dx, dy, R) {
    const l = Math.hypot(dx, dy), k = Math.min(1, l / R), chay = -dy > R * 1.2 && Math.abs(dx) < -dy * 0.75;
    if (k < 0.12) return { x: 0, y: 0, nhe: false, chay: false, khoa: false };
    return { x: (dx / l) * k, y: (dy / l) * k, nhe: k < 0.6, chay, khoa: chay && -dy > R * 1.9 };
  }

  const G = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const HINH = {
    ban: G('<g transform="rotate(45 12 12)"><path fill="currentColor" d="M9 13V9.5C9 6.5 10.4 4 12 2.2 13.6 4 15 6.5 15 9.5V13z"/><path d="M9 15.5h6V21H9z"/></g>'),
    ngam: G('<circle cx="12" cy="12" r="7.5"/><path d="M12 2v7M12 15v7M2 12h7M15 12h7"/>'),
    ngoi: G('<circle cx="14" cy="5" r="2.2" fill="currentColor"/><path stroke-width="2.6" d="M13 9l-3 5h6l-1.5 6M10 14l-1.5 3L5 19.5M13 9.5l3.5 2.5"/>'),
    nhay: G('<circle cx="13" cy="4" r="2.2" fill="currentColor"/><path stroke-width="2.5" d="M12 8l-1 5 4 2 1 4M11 13l-4 1.5L5 12M12 8.5l4 1.5 2-3M8 9.5l4-1.5"/><path d="M5 22h14"/>'),
    nam: G('<circle cx="19" cy="11" r="2.2" fill="currentColor"/><path stroke-width="2.6" d="M15.5 13L4 16.5M15.5 13.5l3 3"/><path d="M2 20h20"/>'),
    nap: G('<path d="M20 12a8 8 0 1 1-2.5-5.8M20.5 3v4h-4"/><path fill="currentColor" d="M10.5 15.5v-5c0-1.2.7-2.3 1.5-3 .8.7 1.5 1.8 1.5 3v5z"/>'),
    chay: G('<circle cx="15" cy="4.2" r="2.2" fill="currentColor"/><path stroke-width="2.4" d="M13.5 8l-3 5.5 4 2.5-1.5 5M10.5 13.5L8.5 17 4 17.5M13.5 8L9 8.5 7 12M14 9l2 3 3.5.5"/>'),
    no: G('<path fill="currentColor" d="M12 2l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z"/>'),
    dem: G('<circle cx="7" cy="13" r="4"/><circle cx="17" cy="13" r="4"/><path d="M11 13h2M4 9.5L6 6h12l2 3.5"/>'),
    cai: G('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>'),
    phao: G('<g transform="rotate(45 12 12)"><path fill="currentColor" d="M8.5 10.5C8.5 7 10 4 12 1.5c2 2.5 3.5 5.5 3.5 9z"/><path d="M8.5 13h7v9h-7zM8.5 19.5h7"/></g>'),
    ten: G('<g transform="rotate(45 12 12)"><path fill="currentColor" d="M10 8c0-2.5.8-4.5 2-6 1.2 1.5 2 3.5 2 6v9h-4z"/><path d="M10 13l-3 4v2h10v-2l-3-4M12 19v3"/></g>'),
    bom: G('<path fill="currentColor" d="M8 8h8c1.5 3 1.5 7-4 12-5.5-5-5.5-9-4-12z"/><path d="M8 8L6.5 3 12 5l5.5-2L16 8"/>'),
    bom: G('<path fill="currentColor" d="M12 1.8 14 7l7.5 4v2.2L14 11.6l-.6 4 2.6 1.9v1.4L12 18l-4 .9v-1.4l2.6-1.9-.6-4-7.5 1.6V11L10 7z"/><path d="M7 21.5v.1M12 21.5v.1M17 21.5v.1"/>'), khoi: G('<path fill="currentColor" d="M7 17a4 4 0 0 1-.6-7.95A5 5 0 0 1 16 7.6 4.7 4.7 0 0 1 17 17z"/><path d="M6 20.5h5M14 20.5h4"/>'), sua: G('<path fill="currentColor" d="M20.5 7.2a5 5 0 0 1-6.6 5.6l-6.6 6.7a2 2 0 0 1-2.8-2.8l6.7-6.6A5 5 0 0 1 16.8 3.5L13.9 6.4l.7 3 3 .7z"/>'),
    len: G('<path stroke-width="2.6" d="M5 15l7-7 7 7"/>'), xuong: G('<path stroke-width="2.6" d="M5 9l7 7 7-7"/>'),
  };

  // lop: khối chứa nút (#touch). can: cần đi, bên trong có <i> là núm. nhin(dx, dy): xoay góc nhìn, tính bằng điểm ảnh.
  function tao({ lop, can, nhin }) {
    const ngon = new Map(), nut = new Map(), num = can.querySelector("i"), c = { x: 0, y: 0, nhe: false, chay: false, khoa: false, ga: null };
    for (const el of document.querySelectorAll("[data-hinh]")) el.insertAdjacentHTML("afterbegin", HINH[el.dataset.hinh]);
    const dungCan = () => { Object.assign(c, { x: 0, y: 0, nhe: false, chay: false, khoa: false }); can.style.translate = num.style.translate = ""; can.className = ""; };
    const veGa = () => { can.style.setProperty("--ga", c.ga); };
    function xuong(t) {
      let el = t.target;
      while (el && !nut.has(el)) el = el.parentElement;
      if (el) { const n = nut.get(el); el.classList.add("giu"); n.xuong?.(); return { el, n, x: t.clientX, y: t.clientY, keo: false }; }
      const trai = t.clientX < innerWidth * 0.4 && t.clientY > innerHeight * 0.2;
      if (!trai || [...ngon.values()].some((g) => g.can)) return { keo: true, x: t.clientX, y: t.clientY };
      // cần nổi: tâm cần nhảy tới chỗ ngón vừa đặt xuống
      dungCan();
      const r = can.getBoundingClientRect(), R = r.width / 2, g = { can: true, R, x: t.clientX, y: t.clientY, ga: c.ga };
      if (c.ga === null) {
        g.x = Math.max(R * 0.8, t.clientX); g.y = Math.min(innerHeight - R * 0.8, t.clientY);
        can.style.translate = `${g.x - r.left - R}px ${g.y - r.top - R}px`;
      }
      can.classList.add("giu");
      return g;
    }
    function di(g, t) {
      const dx = t.clientX - g.x, dy = t.clientY - g.y;
      if (g.can && c.ga !== null) { c.ga = Math.max(0, Math.min(1, g.ga - dy / (g.R * 2.4))); return veGa(); }
      if (g.can) {
        Object.assign(c, tinhCan(dx, dy, g.R));
        num.style.translate = `calc(-50% + ${c.x * g.R * 0.62}px) calc(-50% + ${c.y * g.R * 0.62}px)`;
        can.classList.toggle("chay", c.chay); can.classList.toggle("khoa", c.khoa);
        return;
      }
      if (!g.keo && Math.hypot(dx, dy) < 7) return; // ngón rung nhẹ trên nút thì chưa xoay
      g.keo = true; g.x = t.clientX; g.y = t.clientY;
      nhin(dx, dy);
    }
    function len(id) {
      const g = ngon.get(id);
      if (!g) return;
      ngon.delete(id);
      if (g.el) { g.el.classList.remove("giu"); g.n.len?.(); }
      if (g.can && !c.khoa) dungCan();
      else if (g.can) { Object.assign(c, { x: 0, y: -1, nhe: false }); can.classList.remove("giu"); }
    }
    const cua = (t) => !lop.hidden && !t.target.closest?.(".lop, [data-mic]");
    // preventDefault: trình duyệt khỏi sinh thêm sự kiện chuột sau mỗi lần chạm (trước đây chạm màn hình là súng nổ), khỏi phóng to, cuộn trang
    addEventListener("touchstart", (e) => { let co = false; for (const t of e.changedTouches) if (cua(t)) { ngon.set(t.identifier, xuong(t)); co = true; } if (co) e.preventDefault(); }, { passive: false });
    addEventListener("touchmove", (e) => { let co = false; for (const t of e.changedTouches) { const g = ngon.get(t.identifier); if (g) { di(g, t); co = true; } } if (co) e.preventDefault(); }, { passive: false });
    for (const k of ["touchend", "touchcancel"]) addEventListener(k, (e) => { for (const t of e.changedTouches) len(t.identifier); });
    return Object.assign(c, {
      nut(el, xuong, len) { nut.set(el, { xuong, len }); },
      tha() { c.khoa = false; for (const id of [...ngon.keys()]) len(id); dungCan(); }, // tạm dừng: coi như mọi ngón đã nhấc
      dungChay() { if (c.khoa) dungCan(); },
      kieuGa(v) { c.ga = v; lop.classList.toggle("ga", v !== null); if (v !== null) veGa(); }, // máy bay: cần đi thành cần ga dọc
    });
  }
  return { tinhCan, tao, HINH };
});
