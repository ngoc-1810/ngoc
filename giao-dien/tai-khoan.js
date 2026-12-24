// Tài khoản: mỗi người một mã riêng, một bản lưu riêng cho mọi trò, nằm trên máy. Ai đặt tên và mật khẩu thì bản lưu còn được đồng bộ lên mạng (may-chu-tai-khoan), đăng nhập ở máy nào cũng có.
// Bản lưu của người đang chơi nằm thẳng trong localStorage như trước, nên các trò không phải sửa gì. Đổi người thì cất cả bản lưu đó vào ngoc.tk.<mã> rồi lấy bản của người kia ra.
(function (root) {
  const DS = "ngoc.tk", DICH = "ngoc.tk.dich", O = (id) => "ngoc.tk." + id;
  const MANG = (id) => "ngoc.tk.mang." + id; // nối với tài khoản nào trên mạng: { ten, the, v, dau, luc }
  // Mức hình, FPS, ghế trong phòng là chuyện của từng máy, không mang sang máy khác.
  const CUA_MAY = /^(ngoc\.(hinh|fps|hz|hz-thap|hien-fps|do-hoa)|phoviet\.(dohoa|tam-may)|cc-(ghe|man)|webshare-phong-server|webshare\.ban\.phong)$/;
  // Dấu của một bản lưu, chỉ để biết đã đổi hay chưa.
  const dau = (chu) => { let a = 5381, b = 52711; for (let i = 0; i < chu.length; i++) { const c = chu.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + chu.length; };
  const cuaTk = (k) => k === DS || k.startsWith(DS + ".");
  const maMoi = () => { const b = new Uint32Array(2); crypto.getRandomValues(b); return [...b].map((n) => n.toString(36).padStart(7, "0")).join("").slice(0, 8).toUpperCase(); };
  const sachTen = (t) => String(t || "").trim().slice(0, 20) || "Người chơi";
  function tao(kho, goi) {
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
    const mang = (id = doc().dang) => { try { return JSON.parse(kho.getItem(MANG(id))); } catch { return null; } };
    const ghiMang = (id, o) => kho.setItem(MANG(id), JSON.stringify(o));
    const chupMang = () => JSON.stringify(Object.entries(chup()).filter(([k]) => !CUA_MAY.test(k)).sort(([a], [b]) => (a < b ? -1 : 1)));
    const tuMang = (luu) => JSON.stringify({ ...Object.fromEntries(Object.entries(chup()).filter(([k]) => CUA_MAY.test(k))), ...Object.fromEntries(JSON.parse(luu || "[]")) });
    const themNguoi = (ten, luu) => { const o = doc(), x = { id: maMoi(), ten: sachTen(ten) }; if (luu) kho.setItem(O(x.id), luu); o.ds.push(x); ghi(o); return x.id; };
    // Thay bản trên máy bằng bản trên mạng. Ghi số bản sau cùng: đứt giữa chừng thì lần sau bị hỏi lại, chứ không đè bản cũ lên mạng.
    function layVe(id, r) {
      kho.setItem(O(id), tuMang(r.luu));
      kho.setItem(DICH, id);
      lay(id);
      ghiMang(id, { ...mang(id), v: r.v, luc: r.luc, dau: dau(r.luu || "[]") });
    }
    // Trả về: null chưa nối mạng, "moi" đã khớp, "ve" vừa lấy bản mới về (phải nạp lại trang), "het" cần đăng nhập lại, "lech" hai máy cùng đổi, phải hỏi.
    async function dongBo(hoi, duocLay = () => true) {
      const id = doc().dang, l = mang(id);
      if (!l) return null;
      if (!l.the) return "het";
      const chu = chupMang(), ban = dau(chu) !== l.dau;
      if (hoi) {
        const r = await goi(l.ten, "xem", { the: l.the, v: l.v });
        if (r.ma === 401) return het(id, l.the);
        if (r.ma !== 200) throw Error(r.loi);
        if (r.v !== l.v) {
          if (doc().dang !== id || mang(id)?.v !== l.v) return "moi"; // thẻ khác đã lo
          const d = dau(r.luu || "[]");
          if (d === dau(chu) || l.gui?.includes(d)) { // chính máy này gửi lên, chỉ là đóng trang trước khi nghe trả lời
            ghiMang(id, { ...l, v: r.v, luc: r.luc, dau: d });
            return dongBo();
          }
          if (ban) return "lech";
          if (!duocLay()) return "cho";
          layVe(id, r);
          return "ve";
        }
      }
      return ban ? day(id, l, chu) : "moi";
    }
    const het = (id, the) => { const l = mang(id); if (l?.the === the) ghiMang(id, { ...l, the: null }); return "het"; };
    async function day(id, l, chu) {
      if (mang(id)) ghiMang(id, { ...mang(id), gui: [dau(chu), ...(mang(id).gui || [])].slice(0, 4) });
      const r = await goi(l.ten, "luu", { the: l.the, v: l.v, luu: chu });
      if (r.ma === 401) return het(id, l.the);
      if (r.ma === 409) return mang(id)?.v === r.v ? "moi" : dongBo(true, () => false); // bằng nhau là thẻ khác trên chính máy này vừa lưu
      if (r.ma !== 200) throw Error(r.loi);
      if (mang(id)) ghiMang(id, { ...mang(id), v: r.v, luc: r.luc, dau: dau(chu) });
      return "moi";
    }
    // Hai máy cùng đổi: người chơi chọn một bản, bản kia thành một người riêng trên máy này nên không mất.
    async function chon(banMang) {
      const id = doc().dang, l = mang(id), r = await goi(l.ten, "xem", { the: l.the, v: -1 });
      if (r.ma === 401) return het(id, l.the);
      if (r.ma !== 200) throw Error(r.loi);
      if (banMang) { themNguoi(l.ten + " máy này", JSON.stringify(chup())); layVe(id, r); return "ve"; }
      themNguoi(l.ten + " trên mạng", tuMang(r.luu));
      return day(id, { ...l, v: r.v }, chupMang());
    }
    // Đăng nhập: người đang chơi trên máy giữ nguyên, tài khoản mạng vào thành một người riêng.
    async function vaoMang(ten, khoa) {
      const r = await goi(ten, "vao", { khoa });
      if (r.ma !== 200) throw Error(r.loi);
      const co = doc().ds.find((x) => mang(x.id)?.ten === ten);
      if (co) { ghiMang(co.id, { ...mang(co.id), the: r.the }); doi(co.id); return; }
      const id = themNguoi(ten, tuMang(r.luu));
      ghiMang(id, { ten, the: r.the, v: r.v, luc: r.luc, dau: dau(r.luu || "[]") });
      doi(id);
    }
    async function taoMang(ten, khoa) {
      const r = await goi(ten, "tao", { khoa });
      if (r.ma !== 200) throw Error(r.loi);
      ghiMang(doc().dang, { ten, the: r.the, v: 0, dau: "" });
      return dongBo();
    }
    // Rời máy: chỉ gỡ khi bản mới nhất đã lên mạng.
    async function raMang() {
      const id = doc().dang, l = mang(id);
      if (l.the && (await dongBo(true)) !== "moi") throw Error("Bản mới nhất chưa lên mạng nên chưa đăng xuất. Tải lại trang rồi thử lại.");
      if (l.the) await goi(l.ten, "ra", { the: l.the });
      doi(doc().ds.find((x) => x.id !== id)?.id ?? themNguoi("Người chơi 1"));
      boNguoi(id);
    }
    const boNguoi = (id) => { const o = doc(); if (id === o.dang) return; o.ds = o.ds.filter((x) => x.id !== id); ghi(o); kho.removeItem(O(id)); kho.removeItem(MANG(id)); };
    async function doiMk(khoa, moi) {
      const id = doc().dang, r = await goi(mang(id).ten, "doimk", { khoa, moi });
      if (r.ma !== 200) throw Error(r.loi);
      ghiMang(id, { ...mang(id), the: r.the });
    }
    async function xoaMang(khoa) {
      const id = doc().dang, r = await goi(mang(id).ten, "xoa", { khoa });
      if (r.ma !== 200) throw Error(r.loi);
      kho.removeItem(MANG(id));
    }
    return {
      doc, doi, mang, dongBo, chon, vaoMang, taoMang, raMang, doiMk, xoaMang,
      noi: () => { const id = kho.getItem(DICH); if (id) lay(id); }, // làm nốt lần đổi dở dang
      them: (ten) => themNguoi(ten),
      datTen: (ten) => { const o = doc(); o.ds.find((x) => x.id === o.dang).ten = sachTen(ten); ghi(o); },
      xoa: boNguoi,
      raTep: () => { const o = doc(); return JSON.stringify({ web: "ngoc", ten: o.ds.find((x) => x.id === o.dang).ten, luu: chup() }); },
      // Tệp lưu thành một tài khoản mới, không đè lên ai. Trả về mã, hoặc null nếu tệp không đúng.
      vaoTep: (chu) => {
        let t; try { t = JSON.parse(chu); } catch { return null; }
        if (t?.web !== "ngoc" || !t.luu || typeof t.luu !== "object") return null;
        return themNguoi(t.ten, JSON.stringify(t.luu));
      },
    };
  }
  if (typeof module !== "undefined") { module.exports = { tao }; return; }
  if (root.KHO_TAM) return; // trình duyệt không cho lưu thì tài khoản cũng vô nghĩa
  const API = new URL("../api/tk/", document.currentScript.src).href, KHONG_NOI = "Không nối được máy chủ tài khoản. Xem lại mạng rồi thử lại.";
  async function goi(ten, viec, o) {
    const body = JSON.stringify(o);
    let res, r;
    // keepalive để kịp gửi lúc đóng trang; trình duyệt chỉ cho tối đa 64 KB.
    try { res = await fetch(API + ten + "/" + viec, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: new Blob([body]).size < 60000, signal: AbortSignal.timeout(20000) }); r = await res.json(); } catch { throw Error(KHONG_NOI); }
    return { loi: KHONG_NOI, ...r, ma: res.status };
  }
  const tk = tao(localStorage, goi);
  tk.noi();
  // Trò đang mở ở thẻ khác khi đổi người: khoá việc lưu rồi nạp lại, kẻo nó ghi bản của người cũ đè lên người mới.
  addEventListener("storage", (e) => { if (e.key !== DICH || !e.newValue) return; Storage.prototype.setItem = () => {}; setTimeout(() => location.reload(), 600); });
  const luc = tk.doc().dang;
  addEventListener("pageshow", (e) => { if (e.persisted && tk.doc().dang !== luc) location.reload(); }); // bấm Lui về trang mở từ lúc còn là người khác
  const nut = document.getElementById("tai-khoan"); // chỉ có ở trang chủ
  const khoaLuu = () => { Storage.prototype.setItem = () => {}; location.reload(); }; // trò đang mở không được ghi bản cũ đè lên bản vừa lấy về
  let ban = null, tt = null;
  const dong = (hoi) => ban ||= tk.dongBo(hoi, () => nut || performance.now() < 6000).then((x) => { tt = x; if (x === "ve") khoaLuu(); return x; }).finally(() => { ban = null; });
  const ngam = (hoi) => { if (tt !== "lech" && tt !== "cho") dong(hoi).catch(() => {}); }; // mất mạng thì lần sau gửi bù
  // Phải chạy ngay lúc nạp trang, trước các tệp của trò: trò mở lên là ghi cài đặt, để sau thì tưởng máy này có bản mới.
  const dau1 = dong(true).catch(() => {});
  setInterval(ngam, 60000);
  addEventListener("visibilitychange", () => { if (document.hidden) ngam(); });
  if (!nut) return;
  dau1.then(() => { if (tt === "lech") nut.click(); });
  const E = (the, t = {}, ...con) => { const e = Object.assign(document.createElement(the), t); e.append(...con); return e; };
  const hop = E("dialog", { id: "hop-tk" }), tin = E("p", { className: "tk-tin" });
  hop.setAttribute("aria-labelledby", "tk-ten"); tin.setAttribute("role", "status");
  hop.onclick = (e) => { if (e.target === hop) hop.close(); };
  const veNut = () => { const o = tk.doc(); nut.textContent = o.ds.find((x) => x.id === o.dang).ten; nut.hidden = false; };
  const sang = (id) => { try { tk.doi(id); location.reload(); } catch { tin.textContent = "Máy hết chỗ lưu nên chưa đổi được. Xoá bớt một tài khoản rồi thử lại."; } };
  const n = (chu, lam, lop = "") => E("button", { type: "button", className: "button " + lop, textContent: chu, onclick: lam });
  const cho = (lam) => async (e) => {
    e?.preventDefault?.();
    const nutBam = [...hop.querySelectorAll("button")]; nutBam.forEach((b) => { b.disabled = true; }); tin.textContent = "Đang nối máy chủ…";
    try { tin.textContent = (await lam()) || ""; } catch (x) { tin.textContent = x.message; }
    nutBam.forEach((b) => { b.disabled = false; });
  };
  // Băm chậm ngay trên máy: mật khẩu thật không rời khỏi trình duyệt, kho có lộ cũng rất khó dò ngược.
  async function khoaTu(ten, mk) {
    const goc = await crypto.subtle.importKey("raw", new TextEncoder().encode(mk.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
    return [...new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt: new TextEncoder().encode("ngoc:" + ten) }, goc, 256))].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  const oNhap = (type, nhan, autocomplete) => { const i = E("input", { type, placeholder: nhan, autocomplete, maxLength: type === "password" ? 100 : 20, autocapitalize: "none", spellcheck: false }); i.setAttribute("aria-label", nhan); return i; };
  const canMk = (mk) => { if (mk.value.length < 8) { mk.focus(); throw Error("Mật khẩu cần ít nhất 8 ký tự."); } };
  function phanMang() {
    const l = tk.mang(), h = E("h3", { textContent: "Chơi tiếp trên máy khác" });
    if (l?.the && tt === "lech") return [h, E("p", {}, "Bạn đã chơi ở hai máy nên có hai bản lưu khác nhau. Chọn bản để chơi tiếp, bản kia được giữ thành một người riêng bên dưới."), E("div", { className: "tk-hang" },
      n("Dùng bản trên mạng", cho(async () => { if (await tk.chon(true) === "ve") khoaLuu(); })), n("Dùng bản máy này", cho(async () => { tt = await tk.chon(false); ve(); return tt === "moi" ? "Đã lưu bản máy này lên mạng." : "Chưa lưu được, thử lại."; }), "light"))];
    if (l?.the) {
      const cu = oNhap("password", "Mật khẩu đang dùng", "current-password"), moiMk = oNhap("password", "Mật khẩu mới", "new-password");
      return [h, E("p", {}, "Đang đăng nhập ", E("b", { textContent: l.ten }), l.luc ? ". Lưu lên mạng lúc " + new Date(l.luc).toLocaleString("vi") + "." : "."),
        E("div", { className: "tk-hang" }, n("Lưu ngay", cho(async () => { const x = await dong(true); ve(); return { moi: "Đã lưu lên mạng.", het: "Cần đăng nhập lại." }[x]; }), "light"), n("Đăng xuất", cho(async () => { await tk.raMang(); location.reload(); }), "light")),
        E("details", {}, E("summary", { textContent: "Đổi mật khẩu hoặc xoá tài khoản" }), E("form", { className: "tk-hang", onsubmit: cho(async () => { canMk(cu); canMk(moiMk); await tk.doiMk(await khoaTu(l.ten, cu.value), await khoaTu(l.ten, moiMk.value)); ve(); return "Đã đổi mật khẩu. Các máy khác phải đăng nhập lại."; }) }, cu, moiMk, E("button", { className: "button", textContent: "Đổi mật khẩu" }),
          n("Xoá tài khoản trên mạng", (e) => {
            if (!e.target.dataset.chac) { e.target.dataset.chac = 1; e.target.textContent = "Xoá hẳn trên mạng?"; return; }
            cho(async () => { canMk(cu); await tk.xoaMang(await khoaTu(l.ten, cu.value)); ve(); return "Đã xoá trên mạng. Bản lưu trên máy này vẫn còn."; })();
          }, "light")))];
    }
    const ten = oNhap("text", "Tên đăng nhập", "username"), mk = oNhap("password", "Mật khẩu", "current-password");
    if (l) ten.value = l.ten;
    const lay = async () => {
      ten.value = ten.value.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(ten.value)) { ten.focus(); throw Error("Tên đăng nhập gồm 3 đến 20 chữ không dấu, số hoặc dấu _."); }
      canMk(mk);
      return [ten.value, await khoaTu(ten.value, mk.value)];
    };
    return [h, E("p", {}, l ? "Cần đăng nhập lại để lưu tiếp lên mạng." : "Đặt tên và mật khẩu, tiến độ sẽ tự lưu lên mạng. Đừng dùng lại mật khẩu của nơi khác. Quên mật khẩu thì không lấy lại được."),
      E("form", { className: "tk-hang", onsubmit: cho(async () => { await tk.vaoMang(...(await lay())); location.reload(); }) }, ten, mk, E("button", { className: "button", textContent: "Đăng nhập" }),
        ...(l ? [] : [n("Tạo tài khoản", cho(async () => { tt = await tk.taoMang(...(await lay())); ve(); return "Đã tạo. Sang máy khác thì đăng nhập bằng tên và mật khẩu này."; }), "light")]))];
  }
  function ve() {
    const o = tk.doc(), ten = E("input", { maxLength: 20, value: o.ds.find((x) => x.id === o.dang).ten }), moi = E("input", { maxLength: 20, placeholder: "Tên người mới" }), tep = E("input", { type: "file", accept: ".json", hidden: true });
    ten.setAttribute("aria-label", "Tên của bạn"); moi.setAttribute("aria-label", "Tên người mới");
    ten.onchange = () => { tk.datTen(ten.value); veNut(); ve(); tin.textContent = "Đã đổi tên."; };
    tep.onchange = async () => { const id = tk.vaoTep(await tep.files[0].text()); ve(); tin.textContent = id ? "Đã thêm tài khoản từ tệp. Bấm Vào để dùng." : "Tệp này không phải tệp lưu của web."; };
    hop.replaceChildren(
      E("h2", { id: "tk-ten", textContent: "Tài khoản" }),
      E("p", {}, "Mỗi người một tài khoản: xu, đồ, tiến độ mọi trò đều riêng."),
      ...phanMang(), tin,
      E("h3", { textContent: "Người chơi trên máy này" }),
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
      n("Đóng", () => hop.close()));
  }
  nut.onclick = () => { tin.textContent = ""; ve(); hop.showModal(); };
  document.body.append(hop);
  veNut();
})(typeof window === "undefined" ? globalThis : window);
