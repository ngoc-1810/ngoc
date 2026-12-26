// Tài khoản: đặt tên và mật khẩu thì bản lưu mọi trò tự đồng bộ lên mạng (may-chu-tai-khoan), đăng nhập ở máy nào cũng có. Chưa đăng nhập thì chơi như khách: bản lưu nằm tạm trên máy, đóng web là mất, lần sau chơi lại từ đầu.
// Bản lưu của người đang chơi nằm thẳng trong localStorage như trước, nên các trò không phải sửa gì. Đổi người thì cất cả bản lưu đó vào ngoc.tk.<mã> rồi lấy bản của người kia ra.
(function (root) {
  const DS = "ngoc.tk", DICH = "ngoc.tk.dich", O = (id) => "ngoc.tk." + id;
  const MANG = (id) => "ngoc.tk.mang." + id; // nối với tài khoản nào trên mạng: { ten, the, v, dau, luc }
  // Mức hình, FPS, ghế trong phòng là chuyện của từng máy, không mang sang máy khác.
  const CUA_MAY = /^(ngoc\.(hinh|tuy|fps|hz|hz-thap|hien-fps|do-hoa)|phoviet\.(dohoa|tam-may)|cc-(ghe|man)|webshare-phong-server|webshare\.ban\.phong)$/;
  // Dấu của một bản lưu, chỉ để biết đã đổi hay chưa.
  const dau = (chu) => { let a = 5381, b = 52711; for (let i = 0; i < chu.length; i++) { const c = chu.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + chu.length; };
  const NHAC = 15 * 60; // giây chơi giữa hai lần nhắc khách đăng nhập
  const cuaTk = (k) => k === DS || k.startsWith(DS + ".");
  const maMoi = () => { const b = new Uint32Array(2); crypto.getRandomValues(b); return [...b].map((n) => n.toString(36).padStart(7, "0")).join("").slice(0, 8).toUpperCase(); };
  const sachTen = (t) => String(t || "").trim().slice(0, 20) || "Người chơi";
  const KHACH = DS + ".khach"; // khách: { luc: lần cuối còn mở web, giay: đã chơi bao lâu }
  const KHACH_DI = 3 * 60000; // trình duyệt cho thẻ ẩn chạy ít nhất mỗi phút một lần, quá mức này là đã đóng hết web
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
    const tuMang = (luu) => {
      const ds = JSON.parse(luu || "[]"), da = new Set();
      if (!Array.isArray(ds) || !ds.every(e => Array.isArray(e) && e.length === 2 &&
        typeof e[0] === "string" && typeof e[1] === "string" && !da.has(e[0]) && (da.add(e[0]), true)))
        throw Error("Bản lưu trên mạng bị hỏng. Bản trên máy vẫn được giữ.");
      // Dữ liệu từ mạng không được thay phiên đăng nhập hoặc thiết lập riêng của máy.
      return JSON.stringify(Object.fromEntries([
        ...Object.entries(chup()).filter(([k]) => CUA_MAY.test(k)),
        ...ds.filter(([k]) => !cuaTk(k) && !CUA_MAY.test(k))
      ]));
    };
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
      let chu = chupMang();
      if (hoi) {
        const r = await goi(l.ten, "xem", { the: l.the, v: l.v });
        if (r.ma === 401) return het(id, l.the);
        if (r.ma !== 200) throw Error(r.loi);
        const hien = mang(id);
        if (doc().dang !== id || hien?.the !== l.the) return "cho";
        if (hien.v !== l.v) return "moi"; // thẻ khác đã lo
        // Có thể vừa kết thúc trận hoặc nhận thưởng trong lúc đợi mạng.
        chu = chupMang();
        if (r.v !== l.v) {
          const d = dau(r.luu || "[]");
          if (d === dau(chu) || l.gui?.includes(d)) { // chính máy này gửi lên, chỉ là đóng trang trước khi nghe trả lời
            ghiMang(id, { ...l, v: r.v, luc: r.luc, dau: d });
            return dongBo();
          }
          if (dau(chu) !== l.dau) return "lech";
          if (!duocLay()) return "cho";
          layVe(id, r);
          return "ve";
        }
      }
      return dau(chu) !== l.dau ? day(id, l, chu) : "moi";
    }
    const het = (id, the) => { const l = mang(id); if (l?.the === the) ghiMang(id, { ...l, the: null }); return "het"; };
    async function day(id, l, chu) {
      const truoc = mang(id);
      if (doc().dang !== id || truoc?.the !== l.the) return "cho";
      ghiMang(id, { ...truoc, gui: [dau(chu), ...(truoc.gui || [])].slice(0, 4) });
      const r = await goi(l.ten, "luu", { the: l.the, v: l.v, luu: chu });
      const hien = mang(id);
      if (doc().dang !== id || hien?.the !== l.the) return "cho";
      if (r.ma === 401) return het(id, l.the);
      if (r.ma === 409) return hien.v === r.v ? "moi" : dongBo(true, () => false); // bằng nhau là thẻ khác trên chính máy này vừa lưu
      if (r.ma !== 200) throw Error(r.loi);
      if (hien.v <= r.v) ghiMang(id, { ...hien, v: r.v, luc: r.luc, dau: dau(chu) });
      return "moi";
    }
    // Hai máy cùng đổi: người chơi chọn một bản, bản kia bị thay.
    async function chon(banMang) {
      const id = doc().dang, l = mang(id), r = await goi(l.ten, "xem", { the: l.the, v: -1 });
      if (r.ma === 401) return het(id, l.the);
      if (r.ma !== 200) throw Error(r.loi);
      const hien = mang(id);
      if (doc().dang !== id || hien?.the !== l.the || hien.v !== l.v)
        throw Error("Tài khoản hoặc bản lưu đã thay đổi. Hãy tải lại trang.");
      if (banMang) { layVe(id, r); return "ve"; }
      return day(id, { ...l, v: r.v }, chupMang());
    }
    // Đăng nhập: bản lưu của khách được cất riêng, đăng xuất thì trở lại.
    async function vaoMang(ten, khoa) {
      const r = await goi(ten, "vao", { khoa });
      if (r.ma !== 200) throw Error(r.loi);
      nhan(ten, r);
    }
    // Trình duyệt đã xoá sạch bản lưu của trang: hỏi máy chủ xem máy này đang đăng nhập ai (cookie), có thì vào lại luôn.
    async function nhoLai(duocLay) {
      const r = await goi("-", "nho", {});
      if (r.ma !== 200 || !r.the || mang() || !duocLay()) return false;
      nhan(r.ten, r);
      return true;
    }
    function nhan(ten, r) {
      const co = doc().ds.find((x) => mang(x.id)?.ten === ten);
      if (co) { ghiMang(co.id, { ...mang(co.id), the: r.the }); doi(co.id); return; }
      const id = themNguoi(ten, tuMang(r.luu));
      ghiMang(id, { ten, the: r.the, v: r.v, luc: r.luc, dau: dau(r.luu || "[]") });
      doi(id);
    }
    async function taoMang(ten, khoa) {
      const id = doc().dang, cu = mang(id);
      const r = await goi(ten, "tao", { khoa });
      if (r.ma !== 200) throw Error(r.loi);
      if (doc().dang !== id || mang(id)?.the !== cu?.the) throw Error("Tài khoản đã được tạo, hãy đăng nhập lại.");
      ghiMang(id, { ten, the: r.the, v: 0, dau: "" });
      return dongBo();
    }
    // Rời máy: chỉ gỡ khi bản mới nhất đã lên mạng.
    async function raMang() {
      const id = doc().dang, l = mang(id);
      if (l.the && (await dongBo(true)) !== "moi") throw Error("Bản mới nhất chưa lên mạng nên chưa đăng xuất. Tải lại trang rồi thử lại.");
      if (doc().dang !== id || mang(id)?.the !== l.the) throw Error("Tài khoản đã thay đổi. Hãy tải lại trang.");
      if (l.the) {
        const r = await goi(l.ten, "ra", { the: l.the });
        if (r.ma !== 200) throw Error(r.loi || "Chưa đăng xuất được. Hãy thử lại.");
        if (doc().dang !== id || mang(id)?.the !== l.the) return;
      }
      doi(doc().ds.find((x) => x.id !== id && !mang(x.id))?.id ?? themNguoi("Người chơi 1"));
      boNguoi(id);
    }
    const boNguoi = (id) => { const o = doc(); if (id === o.dang) return; o.ds = o.ds.filter((x) => x.id !== id); ghi(o); kho.removeItem(O(id)); kho.removeItem(MANG(id)); };
    async function doiMk(khoa, moi) {
      const id = doc().dang, l = mang(id), r = await goi(l.ten, "doimk", { khoa, moi });
      if (r.ma !== 200) throw Error(r.loi);
      if (mang(id)?.the === l.the) ghiMang(id, { ...mang(id), the: r.the });
    }
    async function xoaMang(khoa) {
      const id = doc().dang, l = mang(id), r = await goi(l.ten, "xoa", { khoa });
      if (r.ma !== 200) throw Error(r.loi);
      if (mang(id)?.the === l.the) kho.removeItem(MANG(id));
    }
    // Khách mở web. conPhien: vẫn thẻ cũ (tải lại, chuyển trang). Đã đóng hết web thì xoá tiến trình, giữ cài đặt của máy.
    const docKhach = () => { try { return JSON.parse(kho.getItem(KHACH)); } catch { return null; } };
    function khachVao(conPhien, luc) {
      if (mang()) return false;
      const k = docKhach(), xoa = !!k && !conPhien && !(luc - k.luc < KHACH_DI), tienTrinh = khoa().filter((x) => !cuaTk(x) && !CUA_MAY.test(x));
      if (xoa) for (const x of tienTrinh) kho.removeItem(x);
      // Khách cũ từ trước khi có luật này: chưa xoá gì, nhưng nhắc ngay sau một phút.
      kho.setItem(KHACH, JSON.stringify({ luc, giay: xoa ? 0 : k ? k.giay || 0 : tienTrinh.length ? NHAC - 60 : 0 }));
      return xoa;
    }
    // Khách còn đây. giay: vừa chơi thêm bao nhiêu. Trả về true khi tới lúc nhắc đăng nhập.
    function khachCon(luc, giay) {
      if (mang()) return false;
      const cu = docKhach()?.giay || 0, moi = cu + giay;
      kho.setItem(KHACH, JSON.stringify({ luc, giay: moi }));
      return Math.floor(moi / NHAC) > Math.floor(cu / NHAC);
    }
    return {
      khachVao, khachCon, doc, doi, mang, dongBo, chon, nhoLai, vaoMang, taoMang, raMang, doiMk, xoaMang,
      noi: () => { const id = kho.getItem(DICH); if (id) lay(id); }, // làm nốt lần đổi dở dang
      them: (ten) => themNguoi(ten),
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
  const trong = localStorage.getItem(DS) === null; // chưa từng mở web, hoặc trình duyệt đã xoá
  tk.noi();
  navigator.storage?.persist?.().catch(() => {}); // xin trình duyệt đừng tự xoá
  // Phải chạy trước mọi tệp của trò. Dấu trong sessionStorage còn khi tải lại hay chuyển trang, mất khi đóng thẻ.
  tk.khachVao(sessionStorage.getItem("ngoc.phien") === "1", Date.now());
  sessionStorage.setItem("ngoc.phien", "1");
  const TRANG_CHU = new URL("../", document.currentScript.src).href, trongTro = location.pathname.includes("/tro-choi/");
  setInterval(() => { if (tk.khachCon(Date.now(), trongTro && !document.hidden ? 15 : 0)) nhacKhach(); }, 15000);
  addEventListener("pagehide", () => tk.khachCon(Date.now(), 0));
  // Dải nhắc trên đầu màn, không chặn ván đang chơi. Đăng nhập mở ở thẻ mới nên trò vẫn còn nguyên.
  function nhacKhach() {
    document.getElementById("nhac-khach")?.remove();
    const d = document.createElement("div"), p = document.createElement("p"), a = document.createElement("a"), b = document.createElement("button");
    d.id = "nhac-khach"; d.className = "lop"; d.setAttribute("role", "alert");
    d.style.cssText = "position:fixed;z-index:2147483000;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);box-sizing:border-box;width:min(560px,calc(100vw - 16px));display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;border-radius:12px;background:#fff;color:#1c2430;box-shadow:0 6px 24px rgb(0 0 0/.35);font:500 14px/1.4 system-ui,sans-serif;text-align:left;touch-action:manipulation";
    p.style.cssText = "margin:0;flex:1 1 240px;color:inherit"; p.textContent = "Bạn chưa đăng nhập nên tiến trình không được lưu. Đóng web là mất, lần sau phải chơi lại từ đầu.";
    const nut = "box-sizing:border-box;min-height:42px;margin:0;padding:0 14px;display:inline-flex;align-items:center;border-radius:9px;font:700 14px system-ui,sans-serif;text-decoration:none;cursor:pointer;";
    a.style.cssText = nut + "border:0;background:#0b63ce;color:#fff"; a.href = TRANG_CHU + "#dang-nhap"; a.target = "_blank"; a.textContent = "Đăng nhập để lưu";
    b.style.cssText = nut + "border:1px solid #c3cad3;background:#fff;color:#1c2430"; b.type = "button"; b.textContent = "Để sau";
    a.onclick = b.onclick = () => d.remove();
    d.append(p, a, b); document.body.append(d);
    setTimeout(() => d.remove(), 30000);
  }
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
  if (trong) tk.nhoLai(() => nut || performance.now() < 6000).then((co) => { if (co) khoaLuu(); }).catch(() => {});
  setInterval(ngam, 60000);
  addEventListener("visibilitychange", () => { if (document.hidden) ngam(); });
  if (!nut) return;
  // Không đưa thẻ đăng nhập ra giao diện điểm danh.
  root.PhienDiemDanh = {
    ten: () => tk.mang()?.the ? tk.mang().ten : "",
    async kiemTra() {
      if (ban) await ban;
      if (!tk.mang()?.the || tt === "lech") return false;
      const id = tk.doc().dang, the = tk.mang().the;
      return await dong(true) === "moi" && id === tk.doc().dang && the === tk.mang()?.the;
    },
    luu: () => dong(false)
  };
  dau1.then(() => { if (tt === "lech") nut.click(); });
  const E = (the, t = {}, ...con) => { const e = Object.assign(document.createElement(the), t); e.append(...con); return e; };
  const hop = E("dialog", { id: "hop-tk" }), tin = E("p", { className: "tk-tin" });
  const GOC = new URL("../", document.currentScript.src).href, SVG = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const MAT = SVG('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'), MAT_DONG = SVG('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>');
  let tao1 = false, tranh = null; // tao1: đang ở thẻ Tạo tài khoản
  // Tranh bên cạnh: bìa của ba trò trong web. Chỉ tải khi mở hộp, dựng một lần.
  const veTranh = () => tranh ||= E("div", { className: "tk-tranh" }, ...["solo/bia/solo", "di-tich-rong/bia/di-tich-rong", "linh-thu/bia/linh-thu"].map((a) => E("img", { src: GOC + "tro-choi/" + a + ".jpg", alt: "", decoding: "async" })),
    E("div", {}, E("img", { src: GOC + "anh/logo/logo.svg", alt: "", width: 44, height: 44 }), E("strong", { textContent: "Chơi tiếp ở mọi máy" })));
  hop.setAttribute("aria-labelledby", "tk-ten"); tin.setAttribute("role", "status");
  hop.onclick = (e) => { if (e.target === hop) hop.close(); };
  const veNut = () => { nut.textContent = root.PhienDiemDanh.ten() || "Đăng nhập"; nut.hidden = false; };
  const sang = (id) => { try { tk.doi(id); location.reload(); } catch { bao("Máy hết chỗ lưu nên chưa đổi được.", "loi"); } };
  const n = (chu, lam, lop = "") => E("button", { type: "button", className: "button " + lop, textContent: chu, onclick: lam });
  const bao = (chu, kieu) => { tin.textContent = chu; tin.dataset.kieu = kieu; };
  const cho = (lam) => async (e) => {
    e?.preventDefault?.();
    const nutBam = [...hop.querySelectorAll("button:not(.tk-dong)")]; nutBam.forEach((b) => { b.disabled = true; }); bao("Đang nối máy chủ…", "cho");
    try { bao((await lam()) || "", "xong"); } catch (x) { bao(x.message, "loi"); }
    nutBam.forEach((b) => { b.disabled = false; });
  };
  // Băm chậm ngay trên máy: mật khẩu thật không rời khỏi trình duyệt, kho có lộ cũng rất khó dò ngược.
  async function khoaTu(ten, mk) {
    const goc = await crypto.subtle.importKey("raw", new TextEncoder().encode(mk.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
    return [...new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt: new TextEncoder().encode("ngoc:" + ten) }, goc, 256))].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  const oNhap = (type, nhan, autocomplete) => { const i = E("input", { type, placeholder: nhan, autocomplete, maxLength: type === "password" ? 100 : 20, autocapitalize: "none", spellcheck: false }); i.setAttribute("aria-label", nhan); return i; };
  // Ô nhập có nhãn nằm trên. Ô mật khẩu có thêm nút xem chữ đang gõ.
  function oNhan(i, ghi) {
    const nhan = i.placeholder, trong = E("span", { className: "tk-o" }, i);
    i.placeholder = "";
    if (i.type === "password") {
      const mat = E("button", { type: "button", className: "tk-mat", innerHTML: MAT });
      const dat = (hien) => { i.type = hien ? "text" : "password"; mat.innerHTML = hien ? MAT_DONG : MAT; mat.setAttribute("aria-label", hien ? "Ẩn mật khẩu" : "Hiện mật khẩu"); };
      dat(false);
      mat.onclick = () => dat(i.type === "password");
      trong.append(mat);
    }
    return E("div", { className: "tk-nhan" }, E("b", { textContent: nhan }), trong, ...(ghi ? [E("small", { textContent: ghi })] : []));
  }
  const canMk = (mk) => { if (mk.value.length < 6) { mk.focus(); throw Error("Mật khẩu cần ít nhất 6 ký tự."); } };
  function phanMang() {
    const l = tk.mang();
    if (l?.the && tt === "lech") return [E("p", {}, "Bạn đã chơi ở hai máy nên có hai bản lưu khác nhau. Chọn bản để chơi tiếp, bản kia sẽ bị xoá."), E("div", { className: "tk-hang" },
      n("Dùng bản trên mạng", cho(async () => { if (await tk.chon(true) === "ve") khoaLuu(); })), n("Dùng bản máy này", cho(async () => { tt = await tk.chon(false); ve(); return tt === "moi" ? "Đã lưu bản máy này lên mạng." : "Chưa lưu được, thử lại."; }), "light"))];
    if (l?.the) {
      const cu = oNhap("password", "Mật khẩu đang dùng", "current-password"), moiMk = oNhap("password", "Mật khẩu mới", "new-password");
      return [E("div", { className: "tk-nguoi" }, E("span", { textContent: l.ten[0].toUpperCase(), ariaHidden: "true" }), E("div", {}, E("b", { textContent: l.ten }), E("small", { textContent: l.luc ? "Lưu lên mạng lúc " + new Date(l.luc).toLocaleString("vi", { dateStyle: "short", timeStyle: "short" }) : "Chưa lưu lên mạng" }))),
        E("div", { className: "tk-hang tk-doi" }, n("Lưu ngay", cho(async () => { const x = await dong(true); ve(); return { moi: "Đã lưu lên mạng.", het: "Cần đăng nhập lại." }[x]; })), n("Đăng xuất", cho(async () => { await tk.raMang(); location.reload(); }), "light")),
        E("details", {}, E("summary", { textContent: "Đổi mật khẩu hoặc xoá tài khoản" }), E("form", { className: "tk-mau", onsubmit: cho(async () => { canMk(cu); canMk(moiMk); await tk.doiMk(await khoaTu(l.ten, cu.value), await khoaTu(l.ten, moiMk.value)); ve(); return "Đã đổi mật khẩu. Các máy khác phải đăng nhập lại."; }) }, oNhan(cu), oNhan(moiMk, "Ít nhất 6 ký tự."), E("button", { className: "button", textContent: "Đổi mật khẩu" }),
          n("Xoá tài khoản trên mạng", (e) => {
            if (!e.target.dataset.chac) { e.target.dataset.chac = 1; e.target.textContent = "Xoá hẳn trên mạng?"; return; }
            cho(async () => { canMk(cu); await tk.xoaMang(await khoaTu(l.ten, cu.value)); ve(); return "Đã xoá trên mạng. Bản lưu trên máy này chỉ còn tới khi bạn đóng web."; })();
          }, "light")))];
    }
    const dangTao = tao1 && !l;
    const ten = oNhap("text", "Tên đăng nhập", "username"), mk = oNhap("password", "Mật khẩu", dangTao ? "new-password" : "current-password");
    ten.value = l?.ten || hop.querySelector("input[autocomplete=username]")?.value || ""; // đổi thẻ thì giữ tên đã gõ
    if (matchMedia("(pointer: fine)").matches) (ten.value ? mk : ten).autofocus = true; // điện thoại: đừng tự bật bàn phím
    const lay = async () => {
      ten.value = ten.value.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(ten.value)) { ten.focus(); throw Error("Tên đăng nhập gồm 3 đến 20 chữ không dấu, số hoặc dấu _."); }
      canMk(mk);
      return [ten.value, await khoaTu(ten.value, mk.value)];
    };
    const the = (chu, la) => { const b = E("button", { type: "button", textContent: chu, onclick: () => { if (tao1 === la) return; tao1 = la; bao("", ""); ve(); hop.querySelector('.tk-the [aria-pressed="true"]').focus(); } }); b.setAttribute("aria-pressed", dangTao === la); return b; };
    return [l ? E("p", {}, "Cần đăng nhập lại để lưu tiếp lên mạng.") : E("div", { className: "tk-the", role: "group" }, the("Đăng nhập", false), the("Tạo tài khoản", true)),
      E("p", {}, dangTao ? "Quên mật khẩu thì không lấy lại được, bạn nhớ ghi lại. Đừng dùng mật khẩu của nơi khác." : "Đăng nhập thì xu, đồ và tiến độ mọi trò tự lưu, máy nào cũng chơi tiếp được. Không đăng nhập thì đóng web là mất, lần sau chơi lại từ đầu."),
      E("form", { className: "tk-mau", onsubmit: cho(dangTao
        ? async () => { tt = await tk.taoMang(...(await lay())); tao1 = false; ve(); return "Đã tạo. Sang máy khác thì đăng nhập bằng tên và mật khẩu này."; }
        : async () => { await tk.vaoMang(...(await lay())); location.reload(); }) },
      oNhan(ten, dangTao && "3 đến 20 chữ không dấu, số hoặc dấu _."), oNhan(mk, dangTao && "Ít nhất 6 ký tự."), tin, E("button", { className: "button tk-chinh", textContent: dangTao ? "Tạo tài khoản" : "Đăng nhập" }))];
  }
  function ve() {
    const o = tk.doc(), khac = tk.mang() ? [] : o.ds.filter((x) => x.id !== o.dang); // bản lưu tạo từ hồi một máy có nhiều người chơi
    veNut();
    const than = phanMang(), dong = E("button", { type: "button", className: "tk-dong", innerHTML: SVG('<path d="M6 6l12 12M18 6 6 18"/>'), onclick: () => hop.close() });
    dong.setAttribute("aria-label", "Đóng");
    const khung = E("div", { className: "tk-than" }, E("h2", { id: "tk-ten", textContent: tk.mang()?.the ? "Tài khoản" : tao1 && !tk.mang() ? "Tạo tài khoản" : "Đăng nhập" }), ...than);
    if (!khung.contains(tin)) khung.append(tin); // lúc nhập thì lời báo nằm ngay trên nút
    if (khac.length) khung.append(E("h3", { textContent: "Bản lưu khác trên máy này" }), E("ul", {}, ...khac.map((x) => E("li", {}, E("span", {}, E("b", { textContent: x.ten })), n("Chơi bản này", () => sang(x.id))))));
    hop.replaceChildren(veTranh(), khung, dong);
  }
  nut.onclick = () => { bao("", ""); tao1 = false; ve(); hop.showModal(); };
  document.body.append(hop);
  veNut();
  if (location.hash === "#dang-nhap") { history.replaceState(null, "", location.pathname + location.search); if (!tk.mang()?.the) { nut.click(); if (!tk.mang()) { tao1 = true; ve(); } } }
})(typeof window === "undefined" ? globalThis : window);
