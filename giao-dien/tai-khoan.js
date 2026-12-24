// Tài khoản trên máy này: mỗi người một mã riêng, một bản lưu riêng cho mọi trò. Chưa có máy chủ tài khoản nên sang máy khác phải mang theo tệp lưu.
// Bản lưu của người đang chơi nằm thẳng trong localStorage như trước, nên các trò không phải sửa gì. Đổi người thì cất cả bản lưu đó vào ngoc.tk.<mã> rồi lấy bản của người kia ra.
(function (root) {
  const DS = "ngoc.tk", DICH = "ngoc.tk.dich", O = (id) => "ngoc.tk." + id;
  const cuaTk = (k) => k === DS || k.startsWith(DS + ".");
  const maMoi = () => { const b = new Uint32Array(2); crypto.getRandomValues(b); return [...b].map((n) => n.toString(36).padStart(7, "0")).join("").slice(0, 8).toUpperCase(); };
  const sachTen = (t) => String(t || "").trim().slice(0, 20) || "Người chơi";
  function tao(kho) {
    const khoa = () => Array.from({ length: kho.length }, (_, i) => kho.key(i));
    const chup = () => Object.fromEntries(khoa().filter((k) => !cuaTk(k)).map((k) => [k, kho.getItem(k)]));
    const ghi = (o) => kho.setItem(DS, JSON.stringify(o));
    function doc() {
      let o = null;
      try { o = JSON.parse(kho.getItem(DS)); } catch { /* hỏng thì lập lại danh sách */ }
      const ds = (Array.isArray(o?.ds) ? o.ds : []).filter((x) => x && /^[A-Z0-9]{8}$/.test(x.id)).map((x) => ({ id: x.id, ten: sachTen(x.ten) }));
      if (ds.length && ds.some((x) => x.id === o.dang)) return { dang: o.dang, ds };
      const moi = { id: maMoi(), ten: "Người chơi 1" }, ra = { dang: moi.id, ds: [moi, ...ds] };
      ghi(ra);
      return ra;
    }
    // Lấy bản lưu của id ra dùng. Tắt trang giữa chừng thì lần mở sau làm lại từ đầu, vì bản cất chỉ xoá ở bước cuối.
    function lay(id) {
      const luu = JSON.parse(kho.getItem(O(id)) || "{}");
      for (const k of khoa()) if (!cuaTk(k)) kho.removeItem(k);
      for (const [k, v] of Object.entries(luu)) if (!cuaTk(k) && typeof v === "string") kho.setItem(k, v);
      ghi({ ...doc(), dang: id });
      kho.removeItem(DICH);
      kho.removeItem(O(id));
    }
    const doi = (id) => {
      const o = doc();
      if (id === o.dang || !o.ds.some((x) => x.id === id)) return;
      kho.setItem(O(o.dang), JSON.stringify(chup())); // hết chỗ thì văng lỗi ngay ở đây, chưa mất gì
      kho.setItem(DICH, id);
      lay(id);
    };
    return {
      doc, doi,
      noi: () => { const id = kho.getItem(DICH); if (id) lay(id); }, // làm nốt lần đổi dở dang
      them: (ten) => { const o = doc(), x = { id: maMoi(), ten: sachTen(ten) }; o.ds.push(x); ghi(o); return x.id; },
      datTen: (ten) => { const o = doc(); o.ds.find((x) => x.id === o.dang).ten = sachTen(ten); ghi(o); },
      xoa: (id) => { const o = doc(); if (id === o.dang) return; o.ds = o.ds.filter((x) => x.id !== id); ghi(o); kho.removeItem(O(id)); },
      raTep: () => { const o = doc(); return JSON.stringify({ web: "ngoc", ten: o.ds.find((x) => x.id === o.dang).ten, luu: chup() }); },
      // Tệp lưu thành một tài khoản mới, không đè lên ai. Trả về mã, hoặc null nếu tệp không đúng.
      vaoTep: (chu) => {
        let t; try { t = JSON.parse(chu); } catch { return null; }
        if (t?.web !== "ngoc" || !t.luu || typeof t.luu !== "object") return null;
        const o = doc(), x = { id: maMoi(), ten: sachTen(t.ten) };
        kho.setItem(O(x.id), JSON.stringify(t.luu));
        o.ds.push(x); ghi(o);
        return x.id;
      },
    };
  }
  if (typeof module !== "undefined") { module.exports = { tao }; return; }
  if (root.KHO_TAM) return; // trình duyệt không cho lưu thì tài khoản cũng vô nghĩa
  const tk = tao(localStorage);
  tk.noi();
  // Trò đang mở ở thẻ khác khi đổi người: khoá việc lưu rồi nạp lại, kẻo nó ghi bản của người cũ đè lên người mới.
  addEventListener("storage", (e) => { if (e.key !== DICH || !e.newValue) return; Storage.prototype.setItem = () => {}; setTimeout(() => location.reload(), 600); });
  const luc = tk.doc().dang;
  addEventListener("pageshow", (e) => { if (e.persisted && tk.doc().dang !== luc) location.reload(); }); // bấm Lui về trang mở từ lúc còn là người khác
  const nut = document.getElementById("tai-khoan"); // chỉ có ở trang chủ
  if (!nut) return;
  const E = (the, t = {}, ...con) => { const e = Object.assign(document.createElement(the), t); e.append(...con); return e; };
  const hop = E("dialog", { id: "hop-tk" }), tin = E("p", { className: "tk-tin" });
  hop.setAttribute("aria-labelledby", "tk-ten"); tin.setAttribute("role", "status");
  hop.onclick = (e) => { if (e.target === hop) hop.close(); };
  const veNut = () => { const o = tk.doc(); nut.textContent = o.ds.find((x) => x.id === o.dang).ten; nut.hidden = false; };
  const sang = (id) => { try { tk.doi(id); location.reload(); } catch { tin.textContent = "Máy hết chỗ lưu nên chưa đổi được. Xoá bớt một tài khoản rồi thử lại."; } };
  const n = (chu, lam, lop = "") => E("button", { type: "button", className: "button " + lop, textContent: chu, onclick: lam });
  function ve() {
    const o = tk.doc(), ten = E("input", { maxLength: 20, value: o.ds.find((x) => x.id === o.dang).ten }), moi = E("input", { maxLength: 20, placeholder: "Tên người mới" }), tep = E("input", { type: "file", accept: ".json", hidden: true });
    ten.setAttribute("aria-label", "Tên của bạn"); moi.setAttribute("aria-label", "Tên người mới");
    ten.onchange = () => { tk.datTen(ten.value); veNut(); ve(); tin.textContent = "Đã đổi tên."; };
    tep.onchange = async () => { const id = tk.vaoTep(await tep.files[0].text()); ve(); tin.textContent = id ? "Đã thêm tài khoản từ tệp. Bấm Vào để dùng." : "Tệp này không phải tệp lưu của web."; };
    hop.replaceChildren(
      E("h2", { id: "tk-ten", textContent: "Tài khoản" }),
      E("p", {}, "Mỗi người một tài khoản: xu, đồ, tiến độ mọi trò đều riêng. Tài khoản nằm trên máy này, không có mật khẩu."),
      E("div", { className: "tk-hang" }, ten, E("small", {}, "Mã " + o.dang)),
      E("ul", {}, ...o.ds.map((x) => E("li", {}, E("span", {}, E("b", { textContent: x.ten }), E("small", { textContent: x.id })), ...(x.id === o.dang ? [E("em", { textContent: "Đang dùng" })] : [n("Vào", () => sang(x.id)), n("Xoá", (e) => {
        if (!e.target.dataset.chac) { e.target.dataset.chac = 1; e.target.textContent = "Xoá hẳn?"; return; }
        tk.xoa(x.id); ve();
      }, "light")])))),
      E("form", { className: "tk-hang", onsubmit: (e) => { e.preventDefault(); if (!moi.value.trim()) return moi.focus(); sang(tk.them(moi.value)); } }, moi, E("button", { className: "button", textContent: "Thêm người" })),
      E("div", { className: "tk-hang" }, n("Lưu ra tệp", () => {
        const a = E("a", { href: URL.createObjectURL(new Blob([tk.raTep()], { type: "application/json" })), download: "ngoc-luu.json" });
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); tin.textContent = "Sang máy khác, mở Tài khoản rồi bấm Nhập tệp.";
      }, "light"), n("Nhập tệp", () => tep.click(), "light"), tep),
      tin, n("Đóng", () => hop.close()));
  }
  nut.onclick = () => { tin.textContent = ""; ve(); hop.showModal(); };
  document.body.append(hop);
  veNut();
})(typeof window === "undefined" ? globalThis : window);
