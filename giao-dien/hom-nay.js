// Trang điểm danh dùng chung tài khoản và ví xu với trang chủ.
(() => {
  const goc = document.getElementById("hom-nay"), E = (the, t = {}, ...con) => { const e = Object.assign(document.createElement(the), t); e.append(...con); return e; };
  const tk = document.getElementById("tai-khoan");
  const mo = E("a", { className:"button", id:"nut-diem-danh", href:"#diem-danh" }, "Điểm danh");
  tk.after(mo);
  document.getElementById("trang").before(goc);
  const dangMo = () => location.hash === "#diem-danh";
  const ten = () => window.PhienDiemDanh?.ten() || "";
  const quay = E("a", { href:"#", className:"hn-ve" }, "← Trang chủ");
  const tin = E("p", { role:"status" });
  let cho = false;
  async function nhan(e) {
    if (cho || !dangMo()) return;
    if (!ten()) { ve(); tk.click(); return; }
    cho = true;
    e.currentTarget.disabled = true;
    tin.textContent = "Đang kiểm tra tài khoản…";
    try {
      if (!await KhoDo.diemDanh()) {
        ve();
        if (dangMo()) tk.click();
        return;
      }
      ve();
    } catch {
      ve();
      tin.textContent = KhoDo.hom.xong ? "Đã nhận xu trên máy. Hãy kiểm tra đồng bộ trong Tài khoản." : "Chưa kiểm tra được tài khoản. Kiểm tra mạng rồi thử lại.";
    } finally { cho = false; }
  }
  function ve() {
    const moTrang = dangMo();
    document.body.classList.toggle("trang-dd", moTrang);
    goc.hidden = !moTrang;
    if (!moTrang || !ten()) hop.close();
    if (!moTrang) return;
    if (!ten()) {
      if (!window.PhienDiemDanh) { goc.replaceChildren(quay,E("h2",{id:"hn-ten"},"Điểm danh"),E("p",{},"Không thể đăng nhập. Hãy cho phép trình duyệt lưu dữ liệu rồi tải lại trang.")); return; }
      goc.replaceChildren(quay, E("h2",{id:"hn-ten"},"Điểm danh"),
        E("p",{},"Đăng nhập để nhận xu mỗi ngày và theo dõi chuỗi điểm danh."),
        E("button",{className:"button",type:"button",onclick:()=>tk.click()},"Đăng nhập"));
      return;
    }
    const h = KhoDo.hom, dau = Math.floor((h.thu - 1) / 7) * 7;
    tin.textContent = h.xong ? "Bạn đã điểm danh hôm nay. Hẹn gặp lại ngày mai!" : "Chọn ô màu vàng để nhận xu hôm nay.";
    goc.replaceChildren(quay,
      E("h2", { id: "hn-ten" }, "Điểm danh", E("button", { type: "button", className: "button", textContent: `Tiệm Ánh Kim · ${KhoDo.web} xu`, onclick: () => { veTiem(); hop.showModal(); hop.scrollTop = 0; /* trình duyệt tự cuộn tới nút Đóng ở cuối bảng */ } })),
      E("p",{},ten() + " · Ngày thứ " + h.thu + " trong chuỗi"), tin,
      E("ol", { className: "hn-ngay" }, ...KhoDo.DIEM_DANH.map((xu, i) => {
        const thu = dau + i + 1, con = [E("span", { textContent: "Ngày " + (i + 1) }), E("b", { textContent: xu })];
        if (thu === h.thu && !h.xong) { const n = E("button", { type: "button", onclick: nhan }, ...con); n.setAttribute("aria-label", `Điểm danh ngày ${i + 1}, nhận ${xu} xu`); return E("li", {}, n); }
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
  function chuyen() {
    ve();
    if (dangMo()) {
      scrollTo(0,0);
      if (!ten() && !document.querySelector("#hop-tk[open]")) tk.click();
    }
  }
  addEventListener("hashchange", chuyen);
  addEventListener("pageshow", e => { if (e.persisted) ve(); });
  addEventListener("storage", ve);
  document.getElementById("hop-tk")?.addEventListener("close", ve);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ve(); });
  chuyen();
})();
