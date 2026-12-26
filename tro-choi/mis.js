// Menu MIS: bảng lệnh gian lận nổi trên màn chơi. Bật bằng nút MIS ở trang chủ (khoá ngoc.mis), tắt thì mọi lệnh ở đây coi như không có. Nút "Đóng cheat" cuối bảng cũng tắt khoá này. Xu web không chỉnh được ở đây (người dùng dặn).
// Trò gọi MIS.menu({ ten, mang, muc }) một lần. Chơi trong phòng cũng dùng được (người dùng đặt 26/12/2026). mang() trả về false khi chơi một mình, "chu" khi là chủ phòng (dùng được hết), "khach" khi là khách hoặc khi máy chủ giữ ván: lúc đó chỉ dùng được mục có khach: 1, vì sửa mục khác thì bị ghi đè hoặc làm hai máy lệch nhau.
// Mỗi mục là một nút { ten, lam } (lam trả về lời báo nếu có) hoặc một công tắc { k, ten, moi }; moi chạy 20 lần mỗi giây khi công tắc đang bật.
// Ô sửa số: { ten, so, dat }, so() là số đang có, dat(n) ghi số mới. Ô chọn: { ten, chon, nut }, chon() trả về [[mã, tên]…], nut là [[chữ, (mã) => …]…] để thêm, bớt.
// Trong trò, hỏi MIS.bat("k") để biết công tắc k có đang bật không.
window.MIS = (() => {
  const nho = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
  let co = nho("ngoc.mis") === "1"; const dang = new Set();
  let mang = () => false;
  const khach = () => { try { const m = mang(); return !!m && m !== "chu"; } catch { return false; } };
  const cuaKhach = new Set(); // công tắc khách dùng được
  const khoa = (x) => !x.khach && khach();
  const M = { get co() { return co; }, bat: (k) => co && dang.has(k) && (cuaKhach.has(k) || !khach()), menu };
  function menu({ ten, mang: m = mang, muc }) {
    if (!co) return;
    const K = window.KhoDo;
    if (K) muc = [...muc, ...(K.coGia ? [{ khach: 1, ten: K.tien[0].toUpperCase() + K.tien.slice(1), so: () => K.xu, dat: K.datXu }, { khach: 1, ten: "Mở hết đồ của trò này", lam: () => { K.moHet(); return "Đã mở hết. Mở lại bảng chọn đồ để thấy."; } }] : [])];
    mang = m;
    const KHOA = "ngoc.mis." + ten, cu = (() => { try { return JSON.parse(nho(KHOA)) || {}; } catch { return {}; } })();
    for (const x of muc) if (x.k && x.khach) cuaKhach.add(x.k);
    for (const x of muc) if (x.k && Array.isArray(cu.bat) && cu.bat.includes(x.k)) dang.add(x.k);
    let mo = false, cho = [cu.x, cu.y].every(Number.isFinite) ? [cu.x, cu.y] : [0, 0.3]; // chỗ của bảng, tính theo phần màn hình
    const luu = () => nho(KHOA, JSON.stringify({ bat: [...dang], x: cho[0], y: cho[1] }));
    const kieu = document.createElement("style");
    kieu.textContent = `
#mis{position:fixed;z-index:99990;width:max-content;max-width:calc(100vw - 8px);font:600 13px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#eaf4ff;user-select:none;-webkit-user-select:none;touch-action:none}
#mis button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}
#mis button:focus-visible{outline:3px solid #ffd23f;outline-offset:1px}
#mis .mis-dau{position:relative;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#0b63c9;box-shadow:0 2px 8px rgb(0 0 0/.4);font-weight:800;font-size:15px;opacity:.72;touch-action:none}
#mis .mis-dau::before{content:"";position:absolute;inset:-6px}
#mis .mis-dau:is(:hover,:focus-visible){opacity:1}
#mis.mo{width:min(340px,calc(100vw - 8px))}
#mis.mo .mis-dau{display:flex;justify-content:space-between;width:100%;height:40px;padding:0 14px;border-radius:12px 12px 0 0;opacity:1}
#mis.mo .mis-dau::before{content:none}
#mis.mo .mis-dau::after{content:"–";font-size:20px;line-height:1}
#mis .mis-than{display:none;gap:5px;padding:8px;max-height:min(420px,calc(100dvh - 50px));overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;background:rgb(9 20 38/.94);border-radius:0 0 12px 12px;box-shadow:0 6px 18px rgb(0 0 0/.45)}
#mis.mo .mis-than{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
#mis .mis-than>:is(p,.mis-hang,.mis-dong){grid-column:1/-1}
#mis .mis-than button{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:40px;padding:5px 9px;border-radius:8px;background:#1c3354;font-size:12.5px;line-height:1.2}
#mis .mis-than button:active{background:#2a4a78}
#mis .mis-than button[role=switch]::after{content:"Tắt";flex:none;padding:2px 7px;border-radius:99px;background:#3a4a63;font-size:11px}
#mis .mis-than button[aria-checked=true]::after{content:"Bật";background:#2fb457;color:#04230d}
#mis .mis-than button:disabled{opacity:.42;cursor:default}
#mis .mis-hang{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px;min-height:40px;padding:5px 10px;border-radius:8px;background:#13243d}
#mis div.mis-hang>span{flex:1 1 100%}
#mis input,#mis select{all:revert;box-sizing:border-box;width:140px;min-height:32px;padding:3px 6px;border:1px solid #3d5b86;border-radius:6px;background:#fff;color:#10233d;font:600 16px/1.2 "Be Vietnam Pro",system-ui,sans-serif;user-select:text;-webkit-user-select:text;touch-action:manipulation}
#mis select{flex:1 1 100%;width:100%}
#mis .mis-hang button{flex:1;justify-content:center;min-height:34px;text-align:center}
#mis .mis-than .mis-dong{justify-content:center;background:#8f2230}
#mis p{margin:0;font-weight:500;font-size:12px;color:#ffe08a}
#mis p:empty{display:none}`;
    document.head.append(kieu);
    // lớp lop để cam-ung.js không nuốt cú chạm
    const goc = Object.assign(document.createElement("div"), { id: "mis", className: "lop" });
    const dau = Object.assign(document.createElement("button"), { type: "button", className: "mis-dau", textContent: "N" });
    const than = Object.assign(document.createElement("div"), { className: "mis-than" }), tin = document.createElement("p");
    tin.setAttribute("role", "status");
    than.append(tin);
    goc.append(dau, than);
    const bao = (chu) => { tin.textContent = chu || ""; than.scrollTop = 0; };
    const lam = (f) => { try { bao(f() || "Xong."); } catch (e) { console.error(e); bao("Chưa dùng được lúc này. Vào trận rồi bấm lại."); } };
    const tao = (the, t) => Object.assign(document.createElement(the), t);
    const dung = (x) => {
      if (x.so) {
        const h = tao("label", { className: "mis-hang", textContent: x.ten }), i = tao("input", { type: "number", min: 0, inputMode: "numeric" });
        i.onfocus = () => { try { i.value = Math.floor(x.so()); } catch { i.value = ""; } i.select(); };
        i.onchange = () => { const n = Math.floor(Number(i.value)); if (i.value !== "" && n >= 0) lam(() => x.dat(Math.min(n, 1e12))); };
        i.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") i.blur(); };
        x.o = i; h.append(i); than.append(h);
        return [i];
      }
      if (x.chon) {
        const h = tao("div", { className: "mis-hang" }), s = tao("select", {}), nap = () => { let ds = []; try { ds = x.chon(); } catch { /* chưa vào trận */ } const cu = s.value; s.replaceChildren(...ds.map(([v, t]) => new Option(t, v))); if (ds.some(([v]) => String(v) === cu)) s.value = cu; };
        s.setAttribute("aria-label", x.ten);
        s.onpointerdown = s.onfocus = nap; nap(); x.nap = nap;
        s.onkeydown = (e) => e.stopPropagation();
        h.append(tao("span", { textContent: x.ten }), s, ...x.nut.map(([chu, f]) => tao("button", { type: "button", textContent: chu, onclick: () => { if (!s.value) nap(); const v = s.value; if (!v) return bao("Chưa có gì để chọn."); lam(() => f(v)); nap(); } })));
        than.append(h);
        return [...h.querySelectorAll("select,button")];
      }
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: x.ten });
      if (x.k) { b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(dang.has(x.k))); }
      b.onclick = () => {
        if (x.k) {
          const bat = !dang.has(x.k);
          if (bat) dang.add(x.k); else dang.delete(x.k);
          b.setAttribute("aria-checked", String(bat));
          luu();
        }
        if (x.k) { try { bao(x.lam?.(dang.has(x.k))); } catch { bao(""); } } else lam(() => x.lam());
        b.blur(); // không thì phím cách trong trò lại bấm trúng nút
      };
      than.append(b);
      return [b];
    };
    for (const x of muc) x.nutBam = dung(x);
    than.append(tao("button", { type: "button", className: "mis-dong", textContent: "Đóng cheat", title: "Muốn mở lại thì bấm nút MIS ở trang chủ", onclick: () => { nho("ngoc.mis", "0"); co = false; clearInterval(nhip); goc.remove(); } }));
    const dat = () => {
      const w = goc.offsetWidth, h = goc.offsetHeight;
      goc.style.left = Math.max(4, Math.min(innerWidth - w - 4, cho[0] * innerWidth)) + "px";
      goc.style.top = Math.max(4, Math.min(innerHeight - h - 4, cho[1] * innerHeight)) + "px";
    };
    const ve = () => { goc.classList.toggle("mo", mo); dau.setAttribute("aria-expanded", String(mo)); dau.setAttribute("aria-label", mo ? "Thu nhỏ bảng cheat" : "Mở bảng cheat"); dat(); };
    const doiMo = () => { mo = !mo; ve(); luu(); };
    // Kéo nút N để dời bảng, chạm một cái để thu nhỏ hay mở ra.
    let keo = null, vuaKeo = false;
    dau.onpointerdown = (e) => { vuaKeo = false; keo = [e.clientX, e.clientY, goc.offsetLeft, goc.offsetTop]; dau.setPointerCapture(e.pointerId); };
    dau.onpointermove = (e) => {
      if (!keo || (!vuaKeo && Math.hypot(e.clientX - keo[0], e.clientY - keo[1]) < 7)) return;
      vuaKeo = true;
      cho = [(keo[2] + e.clientX - keo[0]) / innerWidth, (keo[3] + e.clientY - keo[1]) / innerHeight];
      dat();
    };
    dau.onpointerup = dau.onpointercancel = () => { keo = null; if (vuaKeo) luu(); };
    dau.onclick = () => { if (!vuaKeo) doiMo(); vuaKeo = false; dau.blur(); };
    // Trò không được nhận các cú bấm vào bảng này (bắn súng, quay máy…).
    for (const k of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "click", "dblclick", "wheel", "contextmenu"]) goc.addEventListener(k, (e) => e.stopPropagation(), { passive: true });
    // Máy tính: phím ` mở bảng cả khi chuột đang bị trò giữ.
    addEventListener("keydown", (e) => { if (!co || e.code !== "Backquote" || e.repeat || e.target.matches?.("input,textarea")) return; document.exitPointerLock?.(); doiMo(); });
    addEventListener("resize", dat);
    document.body.append(goc);
    ve();
    let cuKhoa = null;
    const nhip = setInterval(() => {
      const k = khach();
      if (k !== cuKhoa) { cuKhoa = k; for (const x of muc) for (const b of x.nutBam) b.disabled = khoa(x); bao(k ? "Bạn là khách trong phòng: mục mờ chỉ chủ phòng dùng được." : ""); dat(); }
      if (!goc.classList.contains("mo")) { /* đang thu nhỏ */ } else for (const x of muc) if (x.o && document.activeElement !== x.o) try { const n = String(Math.floor(x.so())); if (x.o.value !== n) x.o.value = n; } catch { x.o.value = ""; }
      for (const x of muc) if (x.moi && dang.has(x.k) && !khoa(x)) try { x.moi(); } catch { /* chưa vào trận */ }
    }, 50);
  }
  return M;
})();
