// Bảng "Hôm nay" ở trang chủ: điểm danh bảy ngày và việc trong ngày. Luật thưởng ở tro-choi/kho-do.js.
(() => {
  const goc = document.getElementById("hom-nay"), E = (the, t = {}, ...con) => { const e = Object.assign(document.createElement(the), t); e.append(...con); return e; };
  const lam = (viec) => () => { viec(); ve(); };
  function ve() {
    const h = KhoDo.hom, dau = Math.floor((h.thu - 1) / 7) * 7;
    goc.replaceChildren(
      E("h2", { id: "hn-ten" }, "Hôm nay", KhoDo.vi()),
      E("ol", { className: "hn-ngay" }, ...KhoDo.DIEM_DANH.map((xu, i) => {
        const thu = dau + i + 1, con = [E("span", { textContent: "Ngày " + (i + 1) }), E("b", { textContent: xu })];
        if (thu === h.thu && !h.xong) { const n = E("button", { type: "button", onclick: lam(KhoDo.diemDanh) }, ...con); n.setAttribute("aria-label", `Điểm danh ngày ${i + 1}, nhận ${xu} xu`); return E("li", {}, n); }
        const xong = thu <= h.thu;
        if (xong) con[1].textContent = "✓";
        return E("li", {}, E("div", { className: xong ? "xong" : "" }, ...con));
      })),
      E("ul", { className: "hn-viec" }, ...h.viec.map((v) => {
        const thanh = E("progress", { max: v.can, value: v.nhan ? v.can : v.co }); thanh.setAttribute("aria-label", v.ten);
        return E("li", {}, E("span", { textContent: v.ten }), thanh,
          v.nhan ? E("small", { textContent: "Đã nhận" }) : v.co < v.can ? E("small", { textContent: `${v.co}/${v.can} · ${v.xu} xu` }) : E("button", { type: "button", className: "button", textContent: `Nhận ${v.xu} xu`, onclick: lam(() => KhoDo.nhanViec(v.k)) }));
      })));
    goc.hidden = false;
  }
  ve();
  addEventListener("pageshow", (e) => { if (e.persisted) ve(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ve(); }); // chơi ở thẻ khác xong, hoặc đã sang ngày mới
})();
