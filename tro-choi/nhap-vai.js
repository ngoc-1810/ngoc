// Giao diện chung cho game nhập vai: phím và cần đi, hộp thoại, bảng, dòng báo, màn chuyển cảnh, phòng nhiều người cùng đi trong một thế giới.
// Trang cần có: #touch, #joy, #nv-thoai, #nv-bang, #nv-bao, #nv-man (xem linh-thu/index.html).
window.NhapVai = (() => {
  const $ = (id) => document.getElementById(id), an = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const doc = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return !window.KHO_TAM; } catch { return false; } };

  // ---------- Đi lại: phím mũi tên hoặc WASD, cần cảm ứng, chuột cuộn để phóng ----------
  function dieuKhien(tg, { lam }) {
    const giu = new Set(), cu = CamUng.tao({ lop: $("touch"), can: $("joy"), nhin: tg.xoayCam }), go = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    addEventListener("keydown", (e) => { if (go(e) || e.ctrlKey || e.metaKey) return; giu.add(e.code); if (/^Arrow|^Space$/.test(e.code) && !$("nv-bang").open) e.preventDefault(); if (!e.repeat) lam(e.code); });
    addEventListener("keyup", (e) => giu.delete(e.code)); addEventListener("blur", () => giu.clear());
    let keo = null; const cv = tg.ren.domElement; cv.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") keo = [e.clientX, e.clientY]; }); addEventListener("pointermove", (e) => { if (keo && e.buttons) { tg.xoayCam(e.clientX - keo[0], e.clientY - keo[1]); keo = [e.clientX, e.clientY]; } else keo = null; }); // máy tính: giữ chuột kéo để xoay
    cv.addEventListener("wheel", (e) => tg.thu(e.deltaY > 0 ? 1.08 : 0.93), { passive: true });
    const c = (...m) => m.some((x) => giu.has(x));
    return {
      cu, tha() { giu.clear(); cu.tha(); },
      doc() { const x = (c("KeyD", "ArrowRight") ? 1 : 0) - (c("KeyA", "ArrowLeft") ? 1 : 0), y = (c("KeyS", "ArrowDown") ? 1 : 0) - (c("KeyW", "ArrowUp") ? 1 : 0); return x || y ? { x, y, chay: !c("ShiftLeft", "ShiftRight") } : { x: cu.x, y: cu.y, chay: !cu.nhe }; },
    };
  }

  // ---------- Hộp thoại ----------
  let dongThoai = null;
  // cau: các câu nói lần lượt. chon: các lựa chọn hiện ở câu cuối; trả về số thứ tự (không có lựa chọn thì 0).
  function thoai(ten, cau, { chon = null, anh = "" } = {}) {
    dongThoai?.(-1); cau = [].concat(cau);
    return new Promise((xong) => {
      const h = $("nv-thoai"); let i = -1, chay = 0, day = "";
      h.innerHTML = `${anh ? `<img src="${an(anh)}" alt="">` : ""}<div><b></b><p aria-live="polite"></p><div class="chon"></div></div>`;
      const [p, ds] = [h.querySelector("p"), h.querySelector(".chon")]; h.querySelector("b").textContent = ten; h.hidden = false; document.body.classList.add("dang-thoai");
      const het = (k) => { clearInterval(chay); dongThoai = null; h.hidden = true; h.onclick = null; document.body.classList.remove("dang-thoai"); xong(k); };
      const hien = () => { clearInterval(chay); chay = 0; p.textContent = day; if (i === cau.length - 1 && chon && !ds.children.length) chon.forEach((c, k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = c; b.onclick = (e) => { e.stopPropagation(); Nhac.phat("bam"); het(k); }; ds.append(b); }); };
      const toi = () => { if (chay) return hien(); if (i === cau.length - 1) { if (!chon) het(0); return; } day = cau[++i]; let n = 0; Nhac.phat("bam"); p.textContent = ""; chay = setInterval(() => { n += 2; p.textContent = day.slice(0, n); if (n >= day.length) hien(); }, 22); };
      h.onclick = toi; dongThoai = het; h.tiep = toi; toi();
    });
  }
  const huyThoai = () => dongThoai?.(-1), dangThoai = () => !$("nv-thoai").hidden, tiep = () => $("nv-thoai").tiep?.();

  // ---------- Bảng: một hộp dùng cho mọi màn hình phụ. the: [[mã, tên]], ve(hộp, mã thẻ) đổ nội dung ----------
  let bangVe = null;
  function bang(ten, ve, { the = null, dang = the?.[0][0], dong = null } = {}) {
    const h = $("nv-bang"), than = h.querySelector(".s-than"), nav = h.querySelector("nav"); h.querySelector("h2").textContent = ten; h.dataset.ten = ten;
    const lai = (giu) => { const y = than.scrollTop; than.innerHTML = ""; than.onclick = than.onchange = than.oninput = null; /* hàm của bảng trước, không gỡ thì bấm ở bảng này lại chạy việc của bảng kia */ nav.hidden = !the; nav.innerHTML = ""; for (const [k, t] of the || []) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-pressed", k === dang); b.onclick = () => { dang = k; Nhac.phat("bam"); lai(); }; nav.append(b); } nav.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" }); ve(than, dang, lai); than.scrollTop = giu ? y : 0; };
    bangVe = lai; if (!h.open) { h.showModal(); Nhac.phat("mo"); } h.khiDong = dong; lai(); return lai;
  }
  // Sự kiện close tới trễ một nhịp: gọi khiDong ngay lúc đóng, nếu không bảng mở liền sau đó sẽ bị đóng nhầm.
  const daDong = () => { const h = $("nv-bang"), f = h.khiDong; h.khiDong = null; f?.(); };
  const dongBang = () => { if ($("nv-bang").open) { $("nv-bang").close(); daDong(); } };
  $("nv-bang").addEventListener("close", () => { Nhac.phat("dong"); if (!$("nv-bang").open) daDong(); });
  $("nv-bang").addEventListener("click", (e) => { if (e.target === $("nv-bang") || e.target.closest("[data-dong]")) dongBang(); });

  function bao(chu, lop = "") { const d = document.createElement("div"); d.className = lop; d.textContent = chu; const o = $("nv-bao"); o.append(d); while (o.children.length > 4) o.firstChild.remove(); setTimeout(() => d.remove(), 3600); }
  // Tối màn, làm việc, sáng lại.
  async function man(viec, chu = "") { const m = $("nv-man"); m.textContent = chu; m.classList.add("toi"); await new Promise((r) => setTimeout(r, 260)); try { return await viec(); } finally { m.classList.remove("toi"); } }

  // ---------- Cùng chơi: chủ phòng nhận vị trí mọi người rồi phát lại một lượt ----------
  // g: mã game. toi(): dữ liệu của mình gửi đều đặn. moi(id, o) có người mới hoặc đổi chỗ, di(id) có người rời, rieng(id, d) tin gửi riêng, chat(ten, chu)
  function phong({ g, tenGame, toiDa = 8, toi, moi, di, rieng, chat, doi, nhip = 0.15 }) { // nhip: mấy giây gửi một lần
    const info = $("nv-phong"), nguoi = new Map(); let kenh = null, net = null, dem = 0;
    const ra = (chu) => { const k = kenh; kenh = net = null; k?.dong(); for (const id of nguoi.keys()) di(id); nguoi.clear(); if (chu) { info.textContent = chu; bao(chu); } doi(); };
    const sach = (o) => o && typeof o === "object" && Number.isFinite(o.x) && Number.isFinite(o.z) && typeof o.vg === "string" ? o : null;
    const thay = (id, o) => { if (!net || id === net.id || !sach(o)) return; o.ten = String(o.ten || "Bạn").slice(0, 14); const la = !nguoi.has(id); nguoi.set(id, o); moi(id, o); if (la) { bao(`${o.ten} vào chơi cùng`); doi(); } };
    const bo = (id) => { const o = nguoi.get(id); if (!o) return; nguoi.delete(id); di(id); bao(`${o.ten} đã rời phòng`); doi(); };
    const chuyen = (tu, d) => { // chủ phòng: tin của khách `tu`
      if (d.t === "hi") return d.g === g ? kenh.gui({ t: "ok", g, to: tu }) : undefined;
      if (d.t === "p") return thay(tu, d.o);
      if (d.t === "c" && typeof d.chu === "string") { const chu = d.chu.slice(0, 80); chat(nguoi.get(tu)?.ten || "Bạn", chu); kenh.gui({ t: "c", id: tu, ten: nguoi.get(tu)?.ten || "Bạn", chu }); return; }
      if (d.t === "r") { if (d.den === net.id) rieng(tu, d.d || {}); else kenh.gui({ t: "r", tu, d: d.d, to: d.den }); }
    };
    const nhan = (m) => {
      if (!net) return;
      if (net.host) { if (m.t === "from" && m.d) chuyen(m.id, m.d); if (m.t === "left") bo(m.id); return; }
      if (m.t === "ok" && m.g === g) { net.ok = true; return; }
      if (m.t === "b") { net.ok = true; for (const [id, o] of m.ds) thay(id, o); for (const id of [...nguoi.keys()]) if (!m.ds.some(([i]) => i === id)) bo(id); }
      if (m.t === "c" && m.id !== net.id) chat(String(m.ten), String(m.chu)); if (m.t === "r" && m.d) rieng(m.tu, m.d);
    };
    function vao(ma) {
      if (kenh) return; if (!window.NGOC_ROOM_SERVER) { info.textContent = "Chưa có máy chủ phòng."; return; } info.textContent = "Đang kết nối máy chủ phòng…";
      kenh = Phong.noi({
        url: window.NGOC_ROOM_SERVER + "/loan-chien/ws", dau: ma ? { t: "join", code: ma } : { t: "create" }, cho: (c) => { info.textContent = c; }, nhan,
        hong(chu, da) { kenh = null; if (da) ra(chu); else info.textContent = chu; },
        vao(m) {
          net = { id: m.id, host: m.host, ma: m.code, ok: m.host }; doi();
          if (!m.host) { let lan = 0; const chao = () => { if (!net || net.ok) return; if (++lan > 3) return ra(`Mã này không phải phòng ${tenGame}, hoặc phòng đã đủ người.`); kenh.gui({ t: "hi", g }); setTimeout(chao, 4000); }; chao(); }
        },
      });
    }
    return {
      nguoi, vao, ra, get net() { return net; }, get dong() { return nguoi.size + 1; }, toiDa,
      buoc(dt) { if (!net || (dem += dt) < nhip) return; dem = 0; const o = { ...toi(), ten: ($("ten-toi").value.trim() || "Bạn").slice(0, 14) }; if (net.host) kenh.gui({ t: "b", ds: [[net.id, o], ...nguoi] }); else if (net.ok) kenh.gui({ t: "p", o }); },
      noi(chu) { chu = chu.trim().slice(0, 80); if (!chu || !net) return; const ten = $("ten-toi").value.trim() || "Bạn"; chat(ten, chu); kenh.gui(net.host ? { t: "c", id: net.id, ten, chu } : { t: "c", chu }); },
      gui(id, d) { if (net) kenh.gui(net.host ? { t: "r", tu: net.id, d, to: id } : { t: "r", den: id, d }); },
      moi: (o) => Phong.moi(o, tenGame, net.ma),
    };
  }

  // ---------- Bản đồ nhỏ ở góc (#ban-nho): chấm đỏ là mình, chấm vàng là nơi cần tới ----------
  function banNho(tg) {
    const nho = $("ban-nho"), cv = document.createElement("canvas"), cham = document.createElement("i"), chamDich = document.createElement("i"); let noi = null; chamDich.className = "dich"; chamDich.hidden = true; nho.append(cv, chamDich, cham);
    return {
      ve: () => tg.banDo(cv), dich(d) { noi = d; chamDich.hidden = !d; tg.dich(d); $("muc").classList.toggle("co-dich", !!d); },
      tuDi() { if (noi) tg.tuDi = !tg.tuDi; return !!noi; }, // bật tắt tự đi; false là không có đích
      buoc() { $("muc").classList.toggle("tu-di", tg.tuDi); const k = 3.4, r = 43, tx = tg.ta.x * k, tz = tg.ta.z * k, dat = (e, x, z) => { const a = x * k - tx, b = z * k - tz, m = Math.max(1, Math.hypot(a, b) / 36); e.style.left = r + a / m + "px"; e.style.top = r + b / m + "px"; }; cv.style.width = tg.L.W * k + "px"; cv.style.left = r - tx + "px"; cv.style.top = r - tz + "px"; dat(cham, tg.ta.x, tg.ta.z); cham.style.setProperty("--g", -tg.goc + "rad"); if (noi) dat(chamDich, ...noi); },
    };
  }

  // ---------- Hộp Chơi cùng bạn (#choi-mang) cho game đi chung một thế giới ----------
  function chat(t, chu) { const p = document.createElement("div"); p.innerHTML = `<b>${an(t)}:</b> ${an(chu)}`; $("ban-chat").append(p); while ($("ban-chat").children.length > 4) $("ban-chat").firstChild.remove(); setTimeout(() => p.remove(), 14000); if ($("tb-chat")) $("tb-chat").append(p.cloneNode(true)); }
  // V: bảng vùng đất. toiCho({ vg, x, z }): dịch chuyển tới chỗ một người bạn.
  function vePhong(phong, V, toiCho) {
    const n = phong.net, h = $("trong-phong"); $("tao").hidden = $("ma").parentElement.hidden = !!n; h.hidden = !n; if (!n) { h.innerHTML = ""; return; } $("nv-phong").textContent = n.host ? "Phòng đã mở. Gửi link cho bạn bè, ai vào lúc nào cũng được." : "Đã vào phòng của bạn bè.";
    h.innerHTML = `<p>Mã phòng <b></b> · ${phong.dong}/${phong.toiDa} người</p><div class="hang m"></div><ul></ul><div id="tb-chat"></div><div class="hang"><input id="chu-chat" maxlength="80" placeholder="Nhắn cả phòng" aria-label="Nhắn cả phòng"><button type="button" id="gui-chat">Gửi</button></div><button type="button" id="roi-phong">Rời phòng</button>`; h.querySelector("b").textContent = n.ma; phong.moi(h.querySelector(".m"));
    for (const [id, o] of phong.nguoi) { const l = document.createElement("li"); l.textContent = `${o.ten} · ${Object.hasOwn(V, o.vg) ? V[o.vg].ten : ""} `; const b = document.createElement("button"); b.type = "button"; b.textContent = "Tới chỗ bạn ấy"; b.onclick = () => { const m = phong.nguoi.get(id); if (!m || !Object.hasOwn(V, m.vg)) return; $("choi-mang").close(); toiCho(m); }; l.append(b); h.querySelector("ul").append(l); }
    const gui = () => { phong.noi($("chu-chat").value); $("chu-chat").value = ""; }; $("gui-chat").onclick = gui; $("chu-chat").onkeydown = (e) => { if (e.key === "Enter") gui(); }; $("roi-phong").onclick = () => phong.ra("Bạn đã rời phòng.");
  }
  // Nối các nút có sẵn trong hộp: tạo phòng, vào phòng bằng mã, mở, đóng.
  function nutPhong(phong) {
    $("tao").onclick = () => { Nhac.mo(); phong.vao(""); }; $("vao-phong").onclick = () => { const m = $("ma").value.trim(); Nhac.mo(); if (/^\d{6}$/.test(m)) phong.vao(m); else $("nv-phong").textContent = "Mã phòng gồm 6 chữ số."; };
    $("choi-mang").querySelector(".s-dong").onclick = () => $("choi-mang").close(); $("mo-mang").onclick = () => $("choi-mang").showModal();
  }
  const homNay = () => Math.floor(Date.now() / 864e5 - new Date().getTimezoneOffset() / 1440); // số thứ tự của ngày theo giờ máy
  return { $, an, homNay, doc, ghi, dieuKhien, thoai, huyThoai, dangThoai, tiep, bang, veLai: () => bangVe?.(true), dongBang, bao, man, phong, banNho, chat, vePhong, nutPhong };
})();
