// Sảnh trước trận dùng chung cho Loạn chiến, Chiến sĩ và Cổ Chiến: thẻ chọn, nút thay ô xổ xuống, bảng thông số, hộp thoại, máy ảnh ngắm mô hình trưng bày.
window.Sanh = (() => {
  const $ = (id) => document.getElementById(id);
  const ve = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const MAY = "M7 17.5h9.5a3.6 3.6 0 0 0 .4-7.2A5.2 5.2 0 0 0 7 10.6a3.5 3.5 0 0 0 0 6.9z";
  const HINH = {
    ngay: ve('<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/>'),
    chieu: ve('<path d="M6.5 16a5.5 5.5 0 0 1 11 0z" fill="currentColor"/><path d="M2.5 16h19M7 20h10M12 4.5V7M4.6 8.6l1.8 1.7M19.4 8.6l-1.8 1.7"/>'),
    dem: ve('<path d="M20 14.6A8.4 8.4 0 1 1 9.4 4a6.8 6.8 0 0 0 10.6 10.6z" fill="currentColor"/>'),
    quang: ve(`<path d="M9.4 6.2a3.6 3.6 0 0 1 6.2-.6M12.4 1.6v1.2M18.4 3.9l-.9.9M7 3.9l.9.9"/><path d="${MAY}" transform="translate(0 2)" fill="currentColor"/>`),
    mua: ve(`<path d="${MAY}" transform="translate(0 -4)" fill="currentColor"/><path d="M8 17l-1.4 4M12.4 17 11 21M16.8 17l-1.4 4"/>`),
    suong: ve('<path d="M4 7h12M8 11h13M3 15h13M8 19h11" stroke-width="2.2"/>'),
    pha: ve('<circle cx="10.5" cy="14" r="7" fill="currentColor"/><path d="m15.4 9 2.3-2.3M17.7 6.7c1-1.4 2.3-1.6 3.3-.6M21 2.6v1M22.8 8.4l-1-.3"/>'),
    "am-sat": ve('<circle cx="12" cy="12" r="7.4"/><path d="M12 2v5.5M12 16.5V22M2 12h5.5M16.5 12H22"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>'),
    cuu: ve('<rect x="4.5" y="11" width="15" height="10" rx="2" fill="currentColor"/><path d="M8 11V7.2A4 4 0 0 1 15.6 5.6"/>'),
    "tai-lieu": ve('<path d="M6 2.8h8.5L19 7.4v13.8H6z" fill="currentColor" fill-opacity=".28"/><path d="M14 3v5h5M9 12.5h7M9 16.5h7"/>'),
    dau: ve('<path d="M3 5h11l1 3h-5l-1 3H6.500L5 16H2l2-8H3z" fill="currentColor"/><path d="M21 12.500H12.500l-.8 2.500h4l.8 2.300h2L19.600 21H22l-1.500-6H21z" fill="currentColor" fill-opacity=".4"/>'),
    thu: ve('<path d="M12 2.6 4.4 5.4v6c0 4.8 3.1 8.2 7.6 10 4.5-1.8 7.6-5.2 7.6-10v-6z" fill="currentColor" fill-opacity=".28"/><path d="m8.6 11.8 2.5 2.5 4.5-4.8"/>'),
    cay: ve('<circle cx="12" cy="5" r="2.6" fill="currentColor"/><circle cx="5.5" cy="19" r="2.6" fill="currentColor"/><circle cx="18.5" cy="19" r="2.6" fill="currentColor"/><path d="M12 7.6V12M5.5 16.4V12h13v4.4"/>'),
    ve: ve('<path d="m14.5 5-7 7 7 7" stroke-width="2.2"/>'),
    dong: ve('<path d="m6 6 12 12M18 6 6 18" stroke-width="2.2"/>'),
    ban: ve('<circle cx="9" cy="8" r="3.6" fill="currentColor"/><path d="M2.5 20c.3-4 2.8-6.3 6.5-6.3s6.2 2.3 6.5 6.3" /><path d="M15.6 4.7a3.5 3.5 0 0 1 0 6.6M18.2 14.4c2 .9 3.1 2.8 3.3 5.6"/>'),
    cai: ve('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.3" fill="currentColor"/><circle cx="9" cy="17" r="2.3" fill="currentColor"/>'),
    hoi: ve('<path d="M9 9a3.1 3.1 0 1 1 4.6 2.7c-1.1.6-1.6 1.3-1.6 2.5M12 18v.1" stroke-width="2.3"/>'),
    ghim: ve('<path d="M12 21.5s7-6.2 7-11.5a7 7 0 0 0-14 0c0 5.3 7 11.5 7 11.5z" fill="currentColor" fill-opacity=".28"/><circle cx="12" cy="10" r="2.5" fill="currentColor"/>'),
    ghep: ve('<path d="M4 9.2V5.4C4 4.6 4.6 4 5.4 4h3.4a2.2 2.2 0 1 1 4.2 0h3.6c.8 0 1.4.6 1.4 1.4V9a2.2 2.2 0 1 1 0 4.2v5.4c0 .8-.6 1.4-1.4 1.4H13a2.2 2.2 0 1 0-4.2 0H5.4c-.8 0-1.4-.6-1.4-1.4v-5.2a2.2 2.2 0 1 0 0-4.2z" fill="currentColor" fill-opacity=".32"/>'),
    cup: ve('<path d="M7 3.5h10v5a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 5H3.8c0 3 1.2 4.8 3.6 5.3M17 5h3.2c0 3-1.2 4.8-3.6 5.3M12 13.5V18M8 20.5h8"/>'),
    kho: ve('<path d="M3.500 9.500 12 5l8.500 4.500v8.700L12 22.500l-8.500-4.300z" fill="currentColor" fill-opacity=".3"/><path d="M3.500 9.500 12 14l8.500-4.500M12 14v8.500"/>'),
    do: ve('<path d="M14.6 6.2a4.6 4.6 0 0 1 5.9-1.7l-3 3 2 2 3-3a4.6 4.6 0 0 1-6.3 5.5L8 20.2a2.3 2.3 0 0 1-3.3-3.3l8.2-8.2a4.6 4.6 0 0 1 1.7-2.5z" fill="currentColor" fill-opacity=".3"/>'),
    xoay: ve('<path d="M3 12c0-2.2 4-4 9-4s9 1.8 9 4-4 4-9 4c-1 0-2-.1-2.9-.2M11.5 13l-2.7 2.7L11.5 18.4"/>'),
  };
  for (const el of document.querySelectorAll("[data-s]")) el.insertAdjacentHTML("afterbegin", HINH[el.dataset.s]);

  // Hàng nút thay cho ô xổ xuống. <select> vẫn giữ giá trị và onchange, chỉ ẩn đi.
  function nut(sel) {
    const g = Object.assign(document.createElement("div"), { className: "s-doan" }), dau = sel.closest(".s-muc")?.querySelector("b");
    g.setAttribute("role", "group"); g.setAttribute("aria-label", sel.getAttribute("aria-label") || "");
    for (const o of sel.options) {
      const b = document.createElement("button"), s = document.createElement("span");
      b.type = "button"; if (HINH[o.value]) { b.innerHTML = HINH[o.value]; b.className = "co-hinh"; } b.append(s);
      b.onclick = () => { if (sel.value === o.value) return; sel.value = o.value; sel.dispatchEvent(new Event("change", { bubbles: true })); };
      g.append(b);
    }
    sel.veNut = () => {
      [...g.children].forEach((b, i) => { const t = sel.options[i].text; b.setAttribute("aria-pressed", String(i === sel.selectedIndex)); b.lastChild.textContent = t; b.title = t; });
      if (dau) dau.textContent = sel.selectedOptions[0]?.text || "";
    };
    sel.hidden = true; sel.after(g); sel.addEventListener("change", sel.veNut); sel.veNut();
  }

  // Dãy thẻ chọn. ds: [{ id, ten, phu, anh | hinh | nen, nhan, khoa }], chon(id) gọi khi bấm, khoa thì không bấm được.
  function the(el, ds, dang, chon) {
    el.replaceChildren(...ds.map((o) => {
      const b = document.createElement("button"), a = document.createElement("span"), t = document.createElement("b");
      b.type = "button"; b.disabled = !!o.khoa; b.dataset.type = o.id; a.className = "s-anh";
      if (o.nen) { b.className = "s-nen"; a.style.backgroundImage = `url(${o.nen})`; } else a.innerHTML = o.anh ? `<img src="${o.anh}" alt="">` : o.hinh || "";
      t.textContent = o.ten; b.append(a, t);
      if (o.phu) { const s = document.createElement("small"); s.textContent = o.phu; b.append(s); }
      if (o.nhan) { const n = document.createElement("i"); n.textContent = o.nhan; b.append(n); }
      b.setAttribute("aria-pressed", String(o.id === dang));
      b.onclick = () => { for (const x of el.children) x.setAttribute("aria-pressed", String(x === b)); gan(b); chon(o.id); };
      return o.kho ? window.KhoDo.gan(b, o.kho, o.id, o.ten) : b;
    }));
    const b = el.querySelector('[aria-pressed="true"]'); if (b) gan(b, "instant");
  }
  // Cuộn cho thẻ đang chọn nằm giữa dãy.
  function gan(b, kieu = "smooth") { const o = b.parentElement; o.scrollTo({ left: b.offsetLeft - (o.clientWidth - b.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : kieu }); }

  // Thẻ đầu trang: bấm thì đổi dãy thẻ bên dưới. doi(ma) vẽ lại nội dung.
  function dau(nav, doi) {
    const ds = [...nav.children], chon = (ma) => { for (const b of ds) b.setAttribute("aria-pressed", String(b.dataset.loai === ma)); doi(ma); };
    for (const b of ds) b.onclick = () => chon(b.dataset.loai);
    return chon;
  }

  // Bảng bên trái: tên, mô tả và các thanh số của món đang chọn. so: [[tên, 0..1, chữ]], số để null thì không vẽ thanh. Giữ nguyên thanh cũ để độ dài chạy mượt.
  function tin({ nhan, ten, mo, so = [], ky = "", anh = "" }) {
    $("s-nhan").textContent = nhan; $("s-ten").textContent = ten; $("s-mo").textContent = mo;
    $("s-ky").hidden = !ky; $("s-ky").lastChild.textContent = ky;
    $("s-hinh").hidden = !anh; if (anh) $("s-hinh").src = anh;
    const el = $("s-so");
    while (el.children.length < so.length) { const li = document.createElement("li"); li.innerHTML = "<span></span><b></b><i><u></u></i>"; el.append(li); }
    [...el.children].forEach((li, i) => {
      li.hidden = !so[i]; if (!so[i]) return;
      li.children[0].textContent = so[i][0]; li.children[1].textContent = so[i][2]; li.children[2].hidden = so[i][1] == null; li.querySelector("u").style.width = Math.round(Math.max(0.04, Math.min(1, so[i][1])) * 100) + "%";
    });
  }

  // Hộp thoại: nút [data-mo="id"] mở, nút .s-dong hoặc bấm ra ngoài thì đóng.
  for (const b of document.querySelectorAll("[data-mo]")) b.addEventListener("click", () => $(b.dataset.mo).showModal());
  for (const h of document.querySelectorAll("dialog.s-hop")) {
    h.addEventListener("click", (e) => { if (e.target === h || e.target.closest(".s-dong")) h.close(); });
  }

  // ---------- Máy ảnh ngắm mô hình trưng bày ----------
  // Mô hình luôn nằm giữa ô trống #s-giua, dù màn ngang hay dọc. Kéo trong ô đó để xoay.
  const giua = $("s-giua"); let goc = 0, da = 0, lac = 0, keo = null, lucKeo = -1e9;
  giua.addEventListener("pointerdown", (e) => { keo = e.clientX; giua.setPointerCapture(e.pointerId); });
  giua.addEventListener("pointermove", (e) => { if (keo === null) return; const d = (e.clientX - keo) * -0.009; keo = e.clientX; goc += d; da = d; lucKeo = performance.now(); });
  for (const k of ["pointerup", "pointercancel"]) giua.addEventListener(k, () => { keo = null; });
  // o: { x, y, z: tâm mô hình, r: nửa bề ngang, cao, huong: góc nhìn ban đầu, nang: góc ngẩng, dat(x, z): độ cao mặt đất }
  function may(camera, o, dt) {
    if (keo === null) { goc += da; da *= Math.pow(0.02, dt); }
    const W = innerWidth, H = innerHeight, b = giua.getBoundingClientRect(), w = Math.max(80, b.width), h = Math.max(80, b.height), fov = 34, tan = Math.tan((fov * Math.PI) / 360);
    const d = Math.max((o.r * H) / (tan * w), (o.cao * 0.56 * H) / (tan * h)), nghi = performance.now() - lucKeo > 2500 ? Math.sin(performance.now() / 5200) * 0.16 : 0, a = o.huong + goc + (lac += (nghi - lac) * Math.min(1, dt)), n = o.nang ?? 0.16;
    camera.position.set(o.x + Math.sin(a) * Math.cos(n) * d, o.y + Math.sin(n) * d, o.z + Math.cos(a) * Math.cos(n) * d);
    if (o.dat) camera.position.y = Math.max(camera.position.y, o.dat(camera.position.x, camera.position.z) + 0.5);
    camera.fov = fov; camera.near = 0.2; camera.lookAt(o.x, o.y, o.z);
    camera.setViewOffset(W, H, W / 2 - (b.left + b.width / 2), H / 2 - (b.top + b.height / 2), W, H); // tự tính lại ma trận chiếu
  }
  const thoiMay = (camera) => { if (camera.view?.enabled) camera.clearViewOffset(); };

  // Dựng lại cảnh nặng: màn tối đi, dựng, rồi sáng lên.
  let cho = 0;
  function chuyen(viec) {
    clearTimeout(cho); document.body.classList.add("s-toi");
    cho = setTimeout(() => { viec(); requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("s-toi"))); }, 230);
  }
  // t: 0 tới 1, trả độ lệch nảy nhẹ rồi về 0. Dùng khi món mới hiện ra.
  const nay = (t) => (t >= 1 ? 0 : Math.exp(-5 * t) * Math.cos(9 * t));
  return { HINH, nut, the, dau, tin, may, thoiMay, chuyen, nay, veGoc: () => { goc = da = 0; } };
})();
