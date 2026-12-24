// Bảng "Điểm danh" ở trang chủ: mỗi ngày nhận xu web, và tiệm tiêu xu web. Luật và danh sách món ở tro-choi/kho-do.js.
(() => {
  const goc = document.getElementById("hom-nay"), E = (the, t = {}, ...con) => { const e = Object.assign(document.createElement(the), t); e.append(...con); return e; };
  const lam = (viec) => () => { viec(); ve(); };
  function ve() {
    const h = KhoDo.hom, dau = Math.floor((h.thu - 1) / 7) * 7;
    goc.replaceChildren(
      E("h2", { id: "hn-ten" }, "Điểm danh", E("button", { type: "button", className: "button", textContent: `Tiệm Ánh Kim · ${KhoDo.web} xu`, onclick: () => { veTiem(); hop.showModal(); } })),
      E("ol", { className: "hn-ngay" }, ...KhoDo.DIEM_DANH.map((xu, i) => {
        const thu = dau + i + 1, con = [E("span", { textContent: "Ngày " + (i + 1) }), E("b", { textContent: xu })];
        if (thu === h.thu && !h.xong) { const n = E("button", { type: "button", onclick: lam(KhoDo.diemDanh) }, ...con); n.setAttribute("aria-label", `Điểm danh ngày ${i + 1}, nhận ${xu} xu`); return E("li", {}, n); }
        const xong = thu <= h.thu;
        if (xong) con[1].textContent = "✓";
        return E("li", {}, E("div", { className: xong ? "xong" : "" }, ...con));
      })));
    goc.hidden = false;
  }
  const hop = E("dialog", { id: "hop-tiem", onclick: (e) => { if (e.target === hop) hop.close(); } });
  hop.setAttribute("aria-labelledby", "tiem-ten");
  const doiXu = (tro) => {
    const b = E("button", { type: "button", className: "button light", textContent: `Đổi ${KhoDo.DOI_WEB} xu`, disabled: KhoDo.web < KhoDo.DOI_WEB, onclick: () => { KhoDo.doiXu(tro); veTiem(); ve(); } });
    return E("li", {}, E("span", { textContent: KhoDo.doiRa(tro) }, E("small", { textContent: `Đang có ${KhoDo.viCua(tro)}` })), b);
  };
  function veTiem() {
    hop.replaceChildren(E("h2", { id: "tiem-ten" }, "Tiệm Ánh Kim", E("b", { textContent: KhoDo.web + " xu" })),
      E("p", { textContent: `Bản Ánh Kim hơn bản thường ${Math.round((KhoDo.KIM - 1) * 100)}%, mua là có luôn món đó trong trò. Chơi với người khác thì hai bên bằng nhau. Xu chỉ có từ điểm danh, cũng đổi được ra tiền của từng trò.` }),
      ...KhoDo.TIEM.map(([tro, tenTro, them, ds]) => E("section", {}, E("h3", { textContent: tenTro }), E("small", { textContent: "Thêm " + them }), E("ul", {}, ...ds.map(([l, k, ten, gia]) => {
        if (KhoDo.coKim(tro, l, k)) return E("li", {}, E("span", { textContent: ten }), E("em", { textContent: "Đã có" }));
        const b = E("button", { type: "button", className: "button", textContent: gia + " xu", disabled: KhoDo.web < gia });
        b.setAttribute("aria-label", `Mua ${ten}, ${gia} xu`);
        b.onclick = () => { if (!b.dataset.chac) { b.dataset.chac = 1; b.textContent = "Mua?"; return; } if (KhoDo.muaKim(tro, l, k)) KhoDo.bao("Đã có " + ten + " Ánh Kim"); veTiem(); ve(); };
        return E("li", {}, E("span", { textContent: ten }), b);
      }), doiXu(tro)))), E("button", { type: "button", className: "button light", textContent: "Đóng", onclick: () => hop.close() }));
  }
  document.body.append(hop);
  ve();
  addEventListener("pageshow", (e) => { if (e.persisted) ve(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ve(); }); // đã sang ngày mới
})();
