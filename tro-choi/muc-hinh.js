// Cài đặt hình dùng chung cho mọi trò: mức đồ hoạ (Thấp, Trung, Cao, Siêu cao) và số khung hình mỗi giây (30, 60, 120). Nhớ trên máy, chỉnh ở trò nào thì trò kia theo.
// Nạp ngay sau giao-dien/app.js, trước mọi tệp của trò, vì tệp này bọc requestAnimationFrame để giới hạn khung hình.
// Trò dùng: MucHinh.muc ("thap" | "trung" | "cao" | "sieu"), MucHinh.cao (đúng cho cả Cao và Siêu cao), MucHinh.hau(ct) (hậu kỳ mức Siêu cao, gọi khi vẽ xong khung 2D), MucHinh.net() (độ nét canvas), MucHinh.hat (hệ số hạt hiệu ứng), MucHinh.hang(chỗ, {dangChoi}).
// Trò vẽ lại được ngay thì gán MucHinh.khiDoi = () => …; không gán thì đổi mức sẽ tải lại trang.
((root) => {
  const CHUAN = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 240, 300, 360, 480],
    MUC = { thap: "Thấp", trung: "Trung", cao: "Cao", sieu: "Siêu cao" },
    TA = { thap: "Hình đơn giản, vẫn nét, nhẹ và mát máy nhất", trung: "Cân bằng giữa đẹp và mượt", cao: "Rất nét, đủ bóng đổ và hiệu ứng. Máy mạnh hãy chọn", sieu: "Mức cao nhất: vẽ dư điểm ảnh, thêm quầng sáng, chiều sâu, bóng và hạt. Rất nặng, cần card đồ hoạ rời hay điện thoại đời mới" },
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
  if (typeof module === "object") return void (module.exports = { doHz, nhanHz, mucFps, cong, nhoCho, chenGiua });

  const doc = (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    ghi = (k, v) => { try { localStorage.setItem(k, v); } catch { /* không nhớ được thì thôi */ } },
    cham = matchMedia("(pointer: coarse)").matches;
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
  if (!co(muc)) muc = tuChon();
  fps = fps === null || !(+fps >= 0) ? (cham ? 60 : 120) : mucFps(+fps); // chưa chọn: điện thoại 60 cho mát máy, máy tính tới 120
  function co(m) { return m !== null && Object.hasOwn(MUC, m); }
  const M = {
    get muc() { return muc; }, get cao() { return muc === "cao" || muc === "sieu"; }, get hz() { return hz; },
    get fps() { return fps && fps < hz * 0.97 ? fps : 0; }, // 0: không giới hạn
    get chuKy() { return 1 / (M.fps || hz); }, // một khung đúng ra dài bao nhiêu giây
    get hat() { return { thap: 0.4, trung: 1, cao: 1.8, sieu: 2.8 }[muc]; },
    // Độ nét canvas. Mức thấp vẫn giữ 1,5 điểm ảnh trên màn điện thoại để không nhoè.
    // Siêu cao vẽ dư điểm ảnh rồi thu lại cho mép mịn, nhưng cả màn không quá 14 triệu điểm.
    net: () => { const d = root.devicePixelRatio || 1; return muc === "sieu" ? Math.max(Math.min(d, 3), Math.min(Math.max(2, d * 1.25), 4, Math.sqrt(14e6 / (innerWidth * innerHeight)))) : Math.min(d, { thap: 1.5, trung: 2, cao: 3 }[muc]); },
    khiDoi: null, hang, hau, nhoCho, chenGiua,
  };
  const danh = () => { document.documentElement.dataset.hinh = muc; };
  danh();

  // ---------- Bọc requestAnimationFrame ----------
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

  // ---------- Hậu kỳ mức Siêu cao cho trò vẽ canvas 2D ----------
  // Quầng sáng quanh chỗ sáng, tương phản sâu hơn, góc màn tối dần. Làm trên ảnh thu nhỏ nên nhẹ. vien: độ tối của góc.
  let anhHau = null;
  function hau(ct, { quang = 0.34, sau = 0.3, vien = 0.3 } = {}) {
    if (muc !== "sieu") return;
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
  function hang(el, { dangChoi = () => false, khung = true } = {}) {
    const h = document.createElement("div"); h.className = "muc-hinh"; el.append(h);
    const ve = () => {
      h.innerHTML = `<div role="group" aria-label="Đồ hoạ"><b>Đồ hoạ</b><span>${Object.entries(MUC).map(([k, t]) => `<button type="button" data-muc="${k}" aria-pressed="${k === muc}">${t}</button>`).join("")}</span><small>${TA[muc]}</small></div>
        ${khung ? `<div role="group" aria-label="Khung hình mỗi giây"><b>Khung hình (FPS)</b><span>${FPS.map((f) => `<button type="button" data-fps="${f}" aria-pressed="${f === fps}">${f}</button>`).join("")}</span><small>Màn hình này quét ${hz} lần mỗi giây${fps > hz * 1.03 ? `, nên chọn ${fps} thì chạy hết sức là ${hz}` : ""}. Số thấp thì mát máy, đỡ hao pin.</small></div>
        <label><input type="checkbox" ${hien ? "checked" : ""}> Hiện số FPS trong lúc chơi</label>` : `<small>Trò này tự chạy theo màn hình: ${hz} FPS.</small>`}`;
    };
    ve();
    xong = () => { if (h.isConnected && !h.contains(document.activeElement)) ve(); };
    if (!mau) doLai(); // có thể vừa kéo cửa sổ sang màn hình khác
    h.onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.fps) { fps = +b.dataset.fps; ghi("ngoc.fps", fps); return ve(); }
      const m = b.dataset.muc; if (m === muc) return;
      if (!M.khiDoi && dangChoi() && !confirm("Đổi đồ hoạ phải tải lại trang, trận hoặc phòng đang chơi sẽ mất. Đổi luôn?")) return;
      ghi("ngoc.hinh", m); muc = m;
      if (!M.khiDoi) return location.reload();
      danh(); ve(); M.khiDoi();
    };
    h.onchange = (e) => { if (e.target.type === "checkbox") { hien = e.target.checked; ghi("ngoc.hien-fps", hien ? "1" : "0"); bangFps(); } };
    return h;
  }
  const kieu = document.createElement("style");
  kieu.textContent = `.muc-hinh { display: grid; gap: 12px; margin: 4px 0 12px; text-align: left; } .muc-hinh div { display: grid; gap: 5px; } .muc-hinh span { display: flex; flex-wrap: wrap; gap: 6px; } .muc-hinh small { opacity: .8; font-size: .78rem; font-weight: 400; }
    .muc-hinh button { flex: 1 0 auto; width: auto; min-width: 56px; min-height: 42px; margin: 0; padding: 0 12px; border: 2px solid rgb(128 128 128 / .45); border-radius: 11px; background: rgb(128 128 128 / .18); color: inherit; font: inherit; font-size: .88rem; font-weight: 700; cursor: pointer; }
    .muc-hinh button[aria-pressed="true"] { border-color: #ffb52e; background: linear-gradient(180deg, #ffd760, #f7a52a); color: #3a1c00; }
    .muc-hinh label { display: flex !important; align-items: center; justify-content: flex-start !important; gap: 9px; min-height: 40px; font-size: .88rem; } .muc-hinh input { width: 20px; height: 20px; flex: none; }
    #mh-fps { position: fixed; z-index: 99; left: 0; top: 50%; padding: 2px 8px; border-radius: 0 8px 8px 0; background: rgb(0 0 0 / .62); color: #7dff8a; font: 700 12px/1.4 ui-monospace, monospace; pointer-events: none; }
    [data-hinh="thap"] *, [data-hinh="thap"] *::before, [data-hinh="thap"] *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }`;
  document.head.append(kieu);
  if (document.body) bangFps(); else addEventListener("DOMContentLoaded", bangFps);
  root.MucHinh = M;
})(globalThis);
