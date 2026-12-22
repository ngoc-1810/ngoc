// Bảng cài đặt chung cho game 3D: đồ hoạ, độ nhạy, nút bấm. Nhớ trên máy, đổi là thấy ngay; riêng mức đồ hoạ phải tải lại trang.
// Cần Sanh (sanh.js) nạp trước. Cần muc (mức đồ hoạ đang chạy), doi() gọi sau mỗi lần đổi, dangChoi() cho biết đang giữa trận.
// them: công tắc riêng của từng game, dạng [khoá, tên, giải thích, mặc định].
window.CaiDat = (el, { muc, doi, dangChoi, them = [] }) => {
  const touch = matchMedia("(pointer: coarse)").matches;
  const v = { net: 100, bong: true, co: true, tia: true, sang: 100, fps: false, nhay: 100, nhayNgam: 100, giuNgam: false, nut: 100, am: 80, amNen: 70, rung: true, hat: true, fps30: false, banTrai: true, ...Object.fromEntries(them.map(([k, , , m]) => [k, m])) };
  const doc = (k) => { try { return localStorage.getItem(k); } catch { return null; } }; // chế độ riêng tư có thể chặn
  const ghi = (k, x) => { try { localStorage.setItem(k, x); } catch { /* không nhớ được thì thôi */ } };
  v.nhay = 100 * (Number(doc("ngoc.do-nhay")) || 1);
  try { const cu = JSON.parse(doc("ngoc.cai-dat")) || {}; for (const k in v) if (typeof cu[k] === typeof v[k]) v[k] = cu[k]; } catch { /* dữ liệu cũ hỏng: dùng mặc định */ }

  const hang = (ten, mo = "") => { const l = document.createElement("label"), s = document.createElement("span"); s.textContent = ten; if (mo) { const m = document.createElement("small"); m.textContent = mo; s.append(m); } l.append(s); hop.append(l); return l; };
  // Mỗi nhóm là một thẻ, chỉ hiện một nhóm một lúc.
  const the = document.createElement("nav"), than = Object.assign(document.createElement("div"), { className: "s-than" }); let hop = than;
  el.append(the, than);
  const nhom = (ten) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: ten }), s = document.createElement("section");
    b.onclick = () => { for (const x of than.children) x.hidden = x !== s; for (const x of the.children) x.setAttribute("aria-pressed", String(x === b)); than.scrollTop = 0; };
    the.append(b); than.append(s); hop = s; if (the.children.length === 1) b.onclick(); else { s.hidden = true; b.setAttribute("aria-pressed", "false"); }
  };
  const xong = () => { ghi("ngoc.cai-dat", JSON.stringify(v)); ap(); doi(); };
  function keo(k, ten, min, max, mo) {
    const l = hang(ten, mo), i = Object.assign(document.createElement("input"), { type: "range", min, max, step: 5, value: v[k] }), o = document.createElement("output");
    o.textContent = v[k] + "%"; l.append(i, o);
    i.oninput = () => { v[k] = Number(i.value); o.textContent = v[k] + "%"; xong(); };
  }
  function bat(k, ten, mo) {
    const l = hang(ten, mo), i = Object.assign(document.createElement("input"), { type: "checkbox", checked: v[k] });
    i.setAttribute("role", "switch"); l.append(i);
    i.onchange = () => { v[k] = i.checked; xong(); };
  }
  function ap() { document.documentElement.style.setProperty("--k", v.nut / 100); bang.hidden = !v.fps; document.body.classList.toggle("khong-trai", !v.banTrai); window.Tieng?.amLuong(v.am / 100, v.amNen / 100); }

  nhom("Đồ hoạ");
  { const l = hang("Mức đồ hoạ", { cao: "Đang chạy: Siêu đẹp", vua: "Đang chạy: Đẹp", nhe: "Đang chạy: Nhẹ" }[muc.ten]), s = document.createElement("select"); l.className = "rong"; let cu = doc("ngoc.do-hoa") || "auto";
    for (const [k, t] of [["auto", "Tự động"], ["cao", "Siêu đẹp"], ["vua", "Đẹp"], ["nhe", "Nhẹ, mượt"]]) s.append(new Option(t, k));
    s.id = "do-hoa"; s.value = cu; l.append(s);
    s.onchange = () => { if (dangChoi() && !confirm("Đổi mức đồ hoạ phải tải lại trang, trận đang chơi sẽ mất. Đổi luôn?")) { s.value = cu; s.veNut(); return; } ghi("ngoc.do-hoa", (cu = s.value)); location.reload(); }; Sanh.nut(s); }
  keo("net", "Độ nét", 50, 100, "Giảm xuống thì mượt hơn");
  keo("sang", "Độ sáng", 60, 200, "Tăng lên nếu ban đêm khó nhìn");
  if (muc.bong) bat("bong", "Bóng đổ");
  bat("co", "Cỏ");
  if (muc.ao || muc.tia) bat("tia", "Tia nắng, bóng khe");
  bat("hat", "Hạt mưa, tuyết, bụi bay");
  bat("fps30", "Giới hạn 30 khung hình", "Đỡ nóng máy, đỡ tốn pin");
  bat("fps", "Hiện số khung hình (FPS)");
  nhom("Âm thanh");
  keo("am", "Âm lượng", 0, 100);
  keo("amNen", "Tiếng gió, mưa, chim", 0, 100);
  if (them.length) nhom("Lối chơi");
  for (const [k, ten, mo] of them) bat(k, ten, mo);
  nhom("Điều khiển");
  keo("nhay", "Độ nhạy nhìn", 30, 250);
  keo("nhayNgam", "Độ nhạy khi ngắm", 30, 250);
  if (touch) { bat("giuNgam", "Giữ nút để ngắm", "Tắt: chạm một lần để ngắm, chạm lần nữa để thôi"); keo("nut", "Cỡ nút", 75, 120); bat("banTrai", "Nút bắn bên trái"); if (navigator.vibrate) bat("rung", "Rung khi bắn, trúng đạn"); }

  const bang = Object.assign(document.createElement("div"), { id: "fps", hidden: true });
  document.body.append(bang);
  ap();
  v.lac = (ms) => { if (touch && v.rung) navigator.vibrate?.(ms); };
  // Bỏ bớt khung khi giới hạn 30 FPS: trả về true thì khung này không vẽ. t: giờ của requestAnimationFrame.
  let cho = 0;
  v.bo = (t) => { if (!v.fps30) return false; if (t < cho - 3) return true; cho = Math.max(cho + 1000 / 30, t); return false; };
  let t = 0, n = 0;
  v.khung = (dt) => { t += dt; n++; if (t >= 0.5) { bang.textContent = Math.round(n / t) + " FPS"; t = n = 0; } }; // gọi mỗi khung hình
  return v;
};
