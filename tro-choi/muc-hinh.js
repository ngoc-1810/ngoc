// Cài đặt hình dùng chung cho mọi trò: mức đồ hoạ (Thấp, Trung, Cao, Cực cao, riêng máy tính có thêm Siêu cao) và số khung hình mỗi giây (30, 60, 120). Nhớ trên máy, chỉnh ở trò nào thì trò kia theo.
// Nạp ngay sau giao-dien/app.js, trước mọi tệp của trò, vì tệp này bọc requestAnimationFrame để giới hạn khung hình.
// Trò dùng: MucHinh.muc ("thap" | "trung" | "cao" | "cuc" | "sieu"), MucHinh.cao (đúng từ Cao trở lên), MucHinh.cuc (đúng từ Cực cao trở lên), MucHinh.hau(ct) (hậu kỳ từ mức Cực cao, gọi khi vẽ xong khung 2D), MucHinh.net() (độ nét canvas), MucHinh.hat (hệ số hạt hiệu ứng), MucHinh.hang(chỗ, {dangChoi}).
// Người chơi chỉnh riêng từng mục (khử răng cưa, bóng đổ, cỏ…): MucHinh.tuy giữ những mục đã chỉnh, mục không có trong đó thì theo mức. Máy đuối thì MucHinh.nac tăng 1..4, MucHinh.giam là hệ số độ nét; mỗi lần đổi có sự kiện resize.
// Trò vẽ lại được ngay thì gán MucHinh.khiDoi = () => …; không gán thì đổi mức sẽ tải lại trang.
((root) => {
  const CHUAN = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 240, 300, 360, 480],
    MUC = { thap: "Thấp", trung: "Trung", cao: "Cao", cuc: "Cực cao", sieu: "Siêu cao" },
    TA = { thap: "Hình đơn giản, vẫn nét, nhẹ và mát máy nhất", trung: "Cân bằng giữa đẹp và mượt", cao: "Rất nét, đủ bóng đổ và hiệu ứng. Máy mạnh hãy chọn", cuc: "Thêm quầng sáng, chiều sâu, cỏ cây dày và xa hơn mức Cao. Nặng, cần máy đời mới", sieu: "Đẹp nhất, chỉ có trên máy tính: vẽ dư điểm ảnh, cỏ cây dày và xa nhất. Cần card đồ hoạ rời mạnh" },
    FPS = [30, 60, 120];
  // Tần số quét của màn hình, tính từ khoảng cách (mili giây) giữa các khung. Lúc máy bận thì khung bị bỏ, nên chỉ tin nhóm khung nhanh nhất.
  function doHz(ds) {
    const d = ds.filter((x) => x > 1.5).sort((a, b) => a - b);
    if (d.length < 12) return 0;
    const m = d[Math.floor(d.length * 0.2)],
      gan = d.filter((x) => Math.abs(x - m) < m * 0.25),
      hz = 1000 / (gan.reduce((a, b) => a + b, 0) / gan.length),
      c = CHUAN.reduce((a, b) => (Math.abs(b - hz) < Math.abs(a - hz) ? b : a));
    return Math.abs(c - hz) < c * 0.08 ? c : Math.round(hz);
  }
  // Máy bận lúc đang nạp hay đo ra thấp hơn thật. Số thấp hơn chỉ được tin khi hai lần đo liền nhau cùng ra; dưới 60 thì không tin.
  const nhanHz = (cu, h, truoc) => (h >= cu || (h >= 60 && h === truoc) ? Math.max(60, h) : cu);
  // Máy đuối: trong 60 khung có quá 45% khung dài hơn 1,35 lần mức đã chọn, hai lượt liền nhau thì trả về độ dài trung bình một khung (ms), không thì 0. Đếm khung chứ không lấy trung bình, để vài cú khựng lúc nạp không bị tính.
  function doDuoi() {
    let n = 0, cham = 0, luot = 0, tong = 0;
    return (ms, chuan) => {
      if (ms > 250) { n = cham = luot = tong = 0; return 0; } // vừa đổi thẻ hay đang nạp
      n++; tong += ms; if (ms > chuan * 1.35) cham++;
      if (n < 60) return 0;
      const tb = tong / n;
      luot = cham > 27 ? luot + 1 : 0; n = cham = tong = 0;
      if (luot < 2) return 0;
      luot = 0; return tb;
    };
  }
  // Các mục chỉnh riêng. [khoá, tên, [[giá trị, chữ]…], đổi là thấy ngay]
  const BT = [[0, "Tắt"], [1, "Bật"]];
  const TUY = [
    ["net", "Độ nét khung hình", [[50, "50%"], [70, "70%"], [85, "85%"], [100, "100%"], [125, "125%"], [150, "150%"]], 1],
    ["rang", "Khử răng cưa", [[0, "Tắt"], [2, "2x"], [4, "4x"], [8, "8x"]]],
    ["bong", "Bóng đổ", [[0, "Tắt"], [1024, "Thấp"], [2048, "Vừa"], [4096, "Cao"], [8192, "Rất cao"]]],
    ["ao", "Bóng ở khe, góc khuất", BT],
    ["tia", "Tia nắng", BT],
    ["quang", "Quầng sáng", [[0, "Tắt"], [50, "Nhẹ"], [100, "Vừa"], [170, "Mạnh"]], 1],
    ["co", "Cỏ và lá rụng", [[0, "Tắt"], [35, "Thưa"], [65, "Vừa"], [100, "Dày"], [140, "Rất dày"]]],
    ["xa", "Tầm thấy cây chi tiết", [[40, "Gần"], [70, "Vừa"], [100, "Xa"], [150, "Rất xa"]]],
    ["hat", "Hạt, khói, tia lửa", [[40, "Ít"], [100, "Vừa"], [180, "Nhiều"], [280, "Rất nhiều"]]],
    ["lam", "Làm sắc cạnh", [[0, "Tắt"], [28, "Vừa"], [60, "Mạnh"]], 1],
    ["sang", "Độ sáng", [[75, "Tối"], [100, "Vừa"], [125, "Sáng"], [155, "Rất sáng"]], 1],
    ["mau", "Màu sắc", [[0, "Đen trắng"], [80, "Nhạt"], [100, "Thường"], [125, "Rực"]], 1],
    ["vien", "Góc màn tối dần", BT, 1],
    ["tu", "Tự giảm nét khi máy đuối", BT, 1],
  ];
  const locTuy = (o) => Object.fromEntries(TUY.filter(([k, , ds]) => o && ds.some(([v]) => v === o[k])).map(([k]) => [k, o[k]]));
  // Bản cũ cho chọn 90, 144, 165, 240 và 0 (hết sức màn hình): đưa về mức gần nhất trong ba mức bây giờ.
  const mucFps = (f) => (f === 0 || f > 90 ? 120 : f > 45 ? 60 : 30);
  // Luật chạy nhịp cứng (30 hay 60 lần một giây) mà màn hình nhanh hơn: nhớ chỗ cũ trước mỗi nhịp, lúc vẽ thì đặt vật vào giữa chỗ cũ và chỗ mới.
  // khoa: các số cần chèn, hai số đầu là toạ độ. goc: khoá nào là góc (radian). ma: nhận ra cùng một vật khi mỗi nhịp là đối tượng mới.
  const nhoCho = (ds, khoa, ma = (o) => o) => new Map(ds.map((o) => [ma(o), khoa.map((k) => o[k])]));
  function chenGiua(ds, cu, k, khoa, { xa = Infinity, goc = [], ma = (o) => o } = {}) {
    const that = [];
    for (const o of ds) {
      const c = cu.get(ma(o)), moi = khoa.map((m) => o[m]);
      if (!c || Math.abs(moi[0] - c[0]) + Math.abs(moi[1] - c[1]) > xa) continue; // vật mới ra hay vừa dịch chuyển thì vẽ đúng chỗ mới
      that.push([o, moi]);
      khoa.forEach((m, i) => { let d = moi[i] - c[i]; if (goc.includes(m)) d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2; o[m] = moi[i] - d * (1 - k); });
    }
    return () => { for (const [o, v] of that) khoa.forEach((m, i) => { o[m] = v[i]; }); }; // vẽ xong gọi để trả số thật cho luật
  }
  // Cổng khung hình: cho(t) đúng thì khung này được vẽ. Cộng dồn nên 60 trên màn 144 vẫn ra trung bình 60.
  function cong() {
    let ke = 0;
    return (t, fps) => {
      if (!fps) return true;
      if (t < ke - 1.5) return false;
      ke = Math.max(ke + 1000 / fps, t - 1000 / fps);
      return true;
    };
  }
  if (typeof module === "object") return void (module.exports = { doHz, nhanHz, mucFps, cong, nhoCho, chenGiua, doDuoi, locTuy });

  const doc = (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    ghi = (k, v) => { try { localStorage.setItem(k, v); } catch { /* không nhớ được thì thôi */ } },
    cham = matchMedia("(pointer: coarse)").matches;
  if (cham) delete MUC.sieu;
  function tuChon() {
    const cu = { nhe: "thap", vua: "trung", cao: "cao" }[doc("ngoc.do-hoa")] || { thap: "thap", nhe: "thap", dep: "cao" }[doc("phoviet.dohoa")]; // lựa chọn cũ của từng trò
    if (cu) return cu;
    // Máy Android rẻ cũng có 8 nhân nên phải xét cả RAM (iPhone không khai RAM).
    if (cham) return (navigator.hardwareConcurrency || 4) >= 6 && (navigator.deviceMemory ?? 8) >= 6 ? "trung" : "thap";
    const gl = document.createElement("canvas").getContext("webgl2"), info = gl?.getExtension("WEBGL_debug_renderer_info"), card = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !gl || /SwiftShader|llvmpipe|Basic Render/i.test(card) ? "thap" : /Intel(?!.*Arc)/i.test(card) ? "trung" : "cao";
  }
  let muc = doc("ngoc.hinh"), hz = +doc("ngoc.hz") || 60, fps = doc("ngoc.fps"), hien = doc("ngoc.hien-fps") === "1";
  if (cham && muc === "sieu") muc = "cuc"; // điện thoại từng chọn Siêu cao thì về mức cao nhất của điện thoại
  if (!co(muc)) muc = tuChon();
  fps = fps === null || !(+fps >= 0) ? (cham ? 60 : 120) : mucFps(+fps); // chưa chọn: điện thoại 60 cho mát máy, máy tính tới 120
  let tuy = {}, nac = 0;
  try { tuy = locTuy(JSON.parse(doc("ngoc.tuy"))); } catch { /* bản lưu hỏng thì theo mức */ }
  function co(m) { return m !== null && Object.hasOwn(MUC, m); }
  const M = {
    get muc() { return muc; }, get cao() { return muc === "cao" || M.cuc; }, get cuc() { return muc === "cuc" || muc === "sieu"; }, get cham() { return cham; }, get hz() { return hz; },
    get fps() { return fps && fps < hz * 0.97 ? fps : 0; }, // 0: không giới hạn
    get chuKy() { return 1 / (M.fps || hz); }, // một khung đúng ra dài bao nhiêu giây
    get tuy() { return tuy; }, get nac() { return nac; }, get giam() { return [1, 0.85, 0.7, 0.6, 0.5][nac]; },
    get hat() { return tuy.hat ? tuy.hat / 100 : { thap: 0.4, trung: 1, cao: 1.8, cuc: cham ? 2.2 : 2.8, sieu: 3.4 }[muc]; },
    // Độ nét canvas. Mức thấp vẫn giữ 1,5 điểm ảnh trên màn điện thoại để không nhoè.
    // Trên máy tính, Cực cao và Siêu cao vẽ dư điểm ảnh rồi thu lại cho mép mịn, cả màn không quá 8,5 và 12 triệu điểm. Điện thoại màn đã dày điểm nên không vẽ dư. Máy đuối thì hạ dần, nhưng không dưới 1 điểm ảnh trên màn.
    net: () => {
      const d = root.devicePixelRatio || 1, tran = Math.sqrt((muc === "sieu" ? 12e6 : 8.5e6) / (innerWidth * innerHeight)), t = (tuy.net ?? 100) / 100;
      const n = (M.cuc && !cham ? Math.max(Math.min(d, 1.5), Math.min(muc === "sieu" ? Math.max(2, d * 1.4) : Math.max(1.5, d * 1.25), 4, tran)) : Math.min(d, { thap: 1.5, trung: 2, cao: cham ? 2.5 : 3, cuc: 3 }[muc])) * t;
      return Math.max(Math.min(n, 1), n * M.giam);
    },
    khiDoi: null, hang, hau, nhoCho, chenGiua,
  };
  const danh = () => { document.documentElement.dataset.hinh = muc; };
  danh();

  // ---------- Bọc requestAnimationFrame ----------
  const duoi = doDuoi(), NHO_NAC = "ngoc.nac." + location.pathname; let veTruoc = 0, thoiHa = false, tbDau = 0;
  try { const [m, n] = (sessionStorage.getItem(NHO_NAC) || "").split(":"); if (m === muc && muc !== "thap" && tuy.tu !== 0 && n >= 0 && n <= 4) nac = +n; } catch { /* không nhớ được thì đo lại */ } // mở lại trò thì khỏi giật lại từ đầu
  const datNac = (n) => { nac = n; try { sessionStorage.setItem(NHO_NAC, muc + ":" + nac); } catch { /* như trên */ } };
  function haNet(tb) {
    if (!tb) return;
    // Hạ hết nấc mà không nhanh hơn thì chậm không phải vì vẽ (iPhone bật tiết kiệm pin chỉ cho 30 khung): trả lại độ nét.
    if (nac === 4) { if (tbDau && tb > tbDau * 0.9) datNac(0); thoiHa = true; }
    else { tbDau ||= tb; datNac(Math.min(4, nac + (tb > M.chuKy * 1900 ? 2 : 1))); }
    dispatchEvent(new Event("resize"));
  }
  const doNacLai = () => { datNac(0); thoiHa = false; tbDau = 0; };
  const goc = root.requestAnimationFrame.bind(root), mo = cong();
  let cho = new Map(), so = 0, dat = false, truoc = 0, mau = [], dem = 0, moc = 0, o = null;
  root.requestAnimationFrame = (f) => { cho.set(++so, f); if (!dat) { dat = true; goc(nhip); } return so; };
  root.cancelAnimationFrame = (id) => { cho.delete(id); };
  function nhip(t) {
    dat = false;
    if (truoc && mau) { mau.push(t - truoc); if (mau.length >= 90) xongDo(); }
    truoc = t;
    if (cho.size && mo(t, M.fps)) {
      const ds = cho; cho = new Map(); dem++;
      if (veTruoc && muc !== "thap" && tuy.tu !== 0 && !thoiHa && !document.hidden) haNet(duoi(t - veTruoc, M.chuKy * 1000)); 
      veTruoc = t;
      for (const f of ds.values()) try { f(t); } catch (e) { reportError(e); } // một hàm hỏng không làm chết các hàm khác, như trình duyệt vẫn làm
      if (o && t - moc > 500) { o.textContent = Math.round((dem * 1000) / (t - moc)) + " FPS"; dem = 0; moc = t; }
    }
    if ((cho.size || mau) && !dat) { dat = true; goc(nhip); }
  }
  let xong = null;
  function xongDo() { const h = doHz(mau); mau = null; hz = nhanHz(hz, h, +doc("ngoc.hz-thap")); ghi("ngoc.hz", hz); ghi("ngoc.hz-thap", h); xong?.(); }
  function doLai() { mau = []; truoc = 0; if (!dat) { dat = true; goc(nhip); } }
  document.addEventListener("visibilitychange", () => { truoc = 0; });
  doLai();
  function bangFps() {
    if (!hien) { o?.remove(); o = null; return; }
    if (o) return;
    o = document.createElement("div"); o.id = "mh-fps"; o.setAttribute("aria-hidden", "true"); dem = 0; moc = performance.now(); document.body.append(o);
  }

  // ---------- Hậu kỳ mức Cực cao, Siêu cao cho trò vẽ canvas 2D ----------
  // Quầng sáng quanh chỗ sáng, tương phản sâu hơn, góc màn tối dần. Làm trên ảnh thu nhỏ nên nhẹ. vien: độ tối của góc.
  let anhHau = null;
  function hau(ct, { quang = 0.34, sau = 0.3, vien = 0.3 } = {}) {
    if (nac > 1 || !(M.cuc || tuy.quang) || tuy.quang === 0) return;
    quang *= (tuy.quang ?? 100) / 100; if (tuy.vien === 0) vien = 0;
    anhHau ??= [0, 1, 2].map(() => document.createElement("canvas").getContext("2d"));
    const { width: W, height: H } = ct.canvas, [a, b, v] = anhHau, w = Math.ceil(W / 8), h = Math.ceil(H / 8), w2 = Math.ceil(w / 4), h2 = Math.ceil(h / 4);
    const chep = (g, anh, gw, gh) => { if (g.canvas.width !== gw || g.canvas.height !== gh) Object.assign(g.canvas, { width: gw, height: gh }); g.globalCompositeOperation = "copy"; g.drawImage(anh, 0, 0, gw, gh); };
    chep(a, ct.canvas, w, h);
    ct.save(); ct.setTransform(1, 0, 0, 1, 0, 0); ct.imageSmoothingQuality = "high";
    ct.globalCompositeOperation = "soft-light"; ct.globalAlpha = sau; ct.drawImage(a.canvas, 0, 0, W, H);
    // nhân ảnh với chính nó hai lần: chỉ chỗ thật sáng còn lại
    a.globalCompositeOperation = "multiply"; a.drawImage(a.canvas, 0, 0); a.drawImage(a.canvas, 0, 0);
    chep(b, a.canvas, w2, h2);
    ct.globalCompositeOperation = "screen"; ct.globalAlpha = quang * 0.6; ct.drawImage(a.canvas, 0, 0, W, H); ct.globalAlpha = quang; ct.drawImage(b.canvas, 0, 0, W, H);
    if (vien) {
      if (v.canvas.width !== w2 || v.canvas.height !== h2) {
        Object.assign(v.canvas, { width: w2, height: h2 });
        const g = v.createRadialGradient(0, 0, 0.55, 0, 0, 1); g.addColorStop(0, "rgb(8 6 18 / 0)"); g.addColorStop(1, "rgb(8 6 18 / 1)");
        v.setTransform(w2 * 0.72, 0, 0, h2 * 0.72, w2 / 2, h2 / 2); v.fillStyle = g; v.fillRect(-1, -1, 2, 2);
      }
      ct.globalCompositeOperation = "source-over"; ct.globalAlpha = vien; ct.drawImage(v.canvas, 0, 0, W, H);
    }
    ct.restore();
  }

  // ---------- Hàng cài đặt ----------
  // khung: false cho trò vẽ bằng trang web, không có vòng khung hình để giới hạn.
  function hang(el, { dangChoi = () => false, khung = true, muc3D = ["net", "rang", "bong", "hat", "tu", ...(M.cao ? ["ao", "quang", "lam", "sang", "mau", "vien"] : [])] } = {}) {
    const h = document.createElement("div"); h.className = "muc-hinh"; el.append(h);
    let mo = false, choNap = false;
    const co3D = !!root.DoHoa, dung = () => TUY.filter(([k]) => (co3D ? muc3D : ["net", "hat", "quang", ...(M.cuc || tuy.quang ? ["vien"] : []), "tu"]).includes(k) && (muc !== "thap" || ["net", "rang", "hat"].includes(k)));
    // muc3D: các mục mà trò 3D này thật sự dùng; trò vẽ phẳng thì có danh sách riêng.
    const bangTuy = () => `<details ${mo ? "open" : ""}><summary>Tuỳ chỉnh từng mục${Object.keys(tuy).length ? ` (${Object.keys(tuy).length} mục đã chỉnh)` : ""}</summary><section>${dung().map(([k, t, ds]) => `<label><span>${t}</span><select data-tuy="${k}"><option value="">Theo mức</option>${ds.filter(([v]) => !(cham && v > 4096)).map(([v, c]) => `<option value="${v}" ${tuy[k] === v ? "selected" : ""}>${c}</option>`).join("")}</select></label>`).join("")}</section>
        <span>${choNap ? '<button type="button" data-nap>Tải lại trang để áp dụng</button>' : ""}${Object.keys(tuy).length ? '<button type="button" data-goc>Bỏ hết tuỳ chỉnh</button>' : ""}</span><small>Bấm lại một mức ở trên cũng bỏ hết tuỳ chỉnh.${muc === "thap" && co3D ? " Muốn chỉnh bóng, cỏ, ánh sáng thì chọn từ Trung trở lên." : ""}</small></details>`;
    const ghiTuy = (o) => { tuy = o; doNacLai(); ghi("ngoc.tuy", JSON.stringify(o)); if (M.khiDoi) M.khiDoi(); else dispatchEvent(new Event("resize")); };
    const nap = () => { if (!dangChoi() || confirm("Phải tải lại trang, trận hoặc phòng đang chơi sẽ mất. Tải lại luôn?")) location.reload(); };
    const ve = () => {
      h.innerHTML = `<div role="group" aria-label="Đồ hoạ"><b>Đồ hoạ</b><span>${Object.entries(MUC).map(([k, t]) => `<button type="button" data-muc="${k}" aria-pressed="${k === muc}">${t}</button>`).join("")}</span><small>${TA[muc]}</small></div>
        ${khung ? `${bangTuy()}<div role="group" aria-label="Khung hình mỗi giây"><b>Khung hình (FPS)</b><span>${FPS.map((f) => `<button type="button" data-fps="${f}" aria-pressed="${f === fps}">${f}</button>`).join("")}</span><small>Màn hình này quét ${hz} lần mỗi giây${fps > hz * 1.03 ? `, nên chọn ${fps} thì chạy hết sức là ${hz}` : ""}. Số thấp thì mát máy, đỡ hao pin.</small></div>
        ${root.XoayNgang || document.fullscreenEnabled ? `<div role="group" aria-label="Màn hình"><b>Màn hình</b><span>${document.fullscreenEnabled && !root.XoayNgang?.trong ? '<button type="button" data-full>Toàn màn hình</button>' : ""}${root.XoayNgang?.canNgang ? `<button type="button" data-ngang>${root.XoayNgang.trong ? "Chơi dọc lại" : "Xoay ngang"}</button>` : ""}</span></div>` : ""}
        <label><input type="checkbox" ${hien ? "checked" : ""}> Hiện số FPS trong lúc chơi</label>` : `<small>Trò này tự chạy theo màn hình: ${hz} FPS.</small>`}`;
    };
    ve();
    xong = () => { if (h.isConnected && !h.contains(document.activeElement)) ve(); };
    if (!mau) doLai(); // có thể vừa kéo cửa sổ sang màn hình khác
    h.onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.fps) { fps = +b.dataset.fps; doNacLai(); ghi("ngoc.fps", fps); dispatchEvent(new Event("resize")); return ve(); }
      if ("nap" in b.dataset) return nap();
      if ("full" in b.dataset) return void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {}));
      if ("ngang" in b.dataset) return void ((document.fullscreenEnabled || confirm("Trang sẽ tải lại, trận hoặc phòng đang chơi sẽ mất. Đổi luôn?")) && (root.XoayNgang.trong ? root.XoayNgang.doc() : root.XoayNgang.ngang()));
      const coTuy = Object.keys(tuy).length > 0;
      if ("goc" in b.dataset) { choNap ||= !M.khiDoi && co3D; ghiTuy({}); return ve(); }
      const m = b.dataset.muc; if (m === muc && !coTuy) return;
      if (!M.khiDoi && dangChoi() && !confirm("Đổi đồ hoạ phải tải lại trang, trận hoặc phòng đang chơi sẽ mất. Đổi luôn?")) return;
      ghi("ngoc.hinh", m); ghi("ngoc.tuy", "{}"); muc = m; tuy = {}; doNacLai();
      if (!M.khiDoi) return location.reload();
      danh(); ve(); M.khiDoi();
    };
    h.addEventListener("toggle", (e) => { mo = e.target.open; }, true);
    h.onchange = (e) => {
      const k = e.target.dataset.tuy;
      if (k) { const o = { ...tuy }; if (e.target.value === "") delete o[k]; else o[k] = +e.target.value; choNap ||= !TUY.find((x) => x[0] === k)[3] && !M.khiDoi; ghiTuy(o); ve(); h.querySelector(`[data-tuy="${k}"]`)?.focus(); return; }
      if (e.target.type === "checkbox") { hien = e.target.checked; ghi("ngoc.hien-fps", hien ? "1" : "0"); bangFps(); }
    };
    return h;
  }
  const kieu = document.createElement("style");
  kieu.textContent = `.muc-hinh { display: grid; gap: 12px; margin: 4px 0 12px; text-align: left; } .muc-hinh div { display: grid; gap: 5px; } .muc-hinh span { display: flex; flex-wrap: wrap; gap: 6px; } .muc-hinh small { opacity: .8; font-size: .78rem; font-weight: 400; }
    .muc-hinh button { flex: 1 0 auto; width: auto; min-width: 56px; min-height: 42px; margin: 0; padding: 0 12px; border: 2px solid rgb(128 128 128 / .45); border-radius: 11px; background: rgb(128 128 128 / .18); color: inherit; font: inherit; font-size: .88rem; font-weight: 700; cursor: pointer; }
    .muc-hinh button[aria-pressed="true"] { border-color: #ffb52e; background: linear-gradient(180deg, #ffd760, #f7a52a); color: #3a1c00; }
    .muc-hinh label { display: flex !important; align-items: center; justify-content: flex-start !important; gap: 9px; min-height: 40px; font-size: .88rem; } .muc-hinh input { width: 20px; height: 20px; flex: none; }
    .muc-hinh summary { min-height: 40px; padding: 9px 2px; font-size: .9rem; font-weight: 700; cursor: pointer; } .muc-hinh section { display: grid !important; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 2px 18px; margin: 0; padding: 0; }
    .muc-hinh section label { justify-content: space-between !important; } .muc-hinh section span { display: block; flex: 1 1 0; } .muc-hinh select { flex: none !important; width: 118px !important; margin: 0; min-height: 38px; padding: 0 8px; border: 2px solid rgb(128 128 128 / .45); border-radius: 9px; background: #fff; color: #1c2430; font: inherit; font-size: 16px; } .muc-hinh details > span { margin: 8px 0; }
    #mh-fps { position: fixed; z-index: 99; left: 0; top: 50%; padding: 2px 8px; border-radius: 0 8px 8px 0; background: rgb(0 0 0 / .62); color: #7dff8a; font: 700 12px/1.4 ui-monospace, monospace; pointer-events: none; }
    @media (pointer: coarse) { *, *::before, *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; } } /* làm mờ nền đè lên khung game là phải làm lại mỗi khung hình, điện thoại rất nặng */
    [data-hinh="thap"] *, [data-hinh="thap"] *::before, [data-hinh="thap"] *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }`;
  document.head.append(kieu);
  if (document.body) bangFps(); else addEventListener("DOMContentLoaded", bangFps);
  root.MucHinh = M;
})(globalThis);
