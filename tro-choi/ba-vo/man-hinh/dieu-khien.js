// Bá Vô: điều khiển.

const phim = new Set(),
  cu_ = CamUng.tao({ lop: $("touch"), can: $("joy"), nhin() {} }),
  dangBan = () => !!s && !demo && s.win === null;
function ganNhat(tam) {
  let g = null,
    m = tam + 1.5;
  for (const v of s.u)
    if (minh && v.phe !== minh.phe && BV.song(v) && !BV.batTu(s, v) && BV.pheThay(s, minh.phe, v)) {
      const d = BV.kc(minh, v) - v.r + (BV.thong(s, minh, v) ? 0 : 3);
      if (d < m) {
        m = d;
        g = v;
      }
    }
  return g;
}
function tungKy(i, n = null, xa = 1) {
  if (!dangBan() || !minh || !BV.song(minh) || minh.cd[i] > s.t) return;
  const K = BV.kyCua(minh, i),
    g = n === null && K.kieu !== "luot" ? ganNhat(K.xa || K.tam || 6) : null;
  if (n !== null) lenh.n = n;
  else if (g) {
    lenh.n = Math.atan2(g.y - minh.y, g.x - minh.x);
    xa = Math.min(1, BV.kc(minh, g) / (K.xa || 1));
  } else if (K.kieu === "luot" && Math.hypot(lenh.x, lenh.y) > 0.2 && !K.cong) lenh.n = Math.atan2(lenh.y, lenh.x);
  soKy++;
  bam = [soKy, i + 1, lenh.n, xa];
}
for (let i = 1; i <= 4; i++) {
  const b = $("n-" + i);
  let g0 = null;
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    g0 = [e.clientX, e.clientY, false];
    b.classList.add("ngam");
  };
  b.onpointermove = (e) => {
    if (!g0) return;
    const x = e.clientX - g0[0],
      y = e.clientY - g0[1],
      d = Math.hypot(x, y);
    if (d > 16) g0[2] = true;
    b.classList.toggle("huy", g0[2] && d < 14);
    ngam = g0[2] && d >= 14 ? { n: Math.atan2(y, x), xa: Math.min(1, d / 84), k: i } : null;
  };
  const tha = (e) => {
    if (!g0) return;
    if (e.type === "pointerup") {
      if (!g0[2]) tungKy(i - 1);
      else if (ngam) tungKy(i - 1, ngam.n, ngam.xa);
    }
    g0 = ngam = null;
    b.classList.remove("ngam", "huy");
  };
  b.onpointerup = b.onpointercancel = tha;
  b.onclick = (e) => {
    if (e.detail === 0) tungKy(i - 1);
  };
}
{
  const b = $("n-ban"),
    i = b.firstChild;
  let g0 = null;
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    const r = b.getBoundingClientRect();
    g0 = [r.left + r.width / 2, r.top + r.height / 2];
    dungTay = true;
    lenh.keo = false;
    b.onpointermove(e);
  };
  b.onpointermove = (e) => {
    if (!g0) return;
    const x = e.clientX - g0[0],
      y = e.clientY - g0[1],
      d = Math.hypot(x, y),
      m = Math.min(1, d / 40) / (d || 1);
    i.style.setProperty("--x", x * m);
    i.style.setProperty("--y", y * m);
    if (d > 20) {
      lenh.keo = true;
      lenh.n = Math.atan2(y, x);
    }
  };
  b.onpointerup = b.onpointercancel = () => {
    g0 = null;
    dungTay = false;
    lenh.keo = false;
    i.style.removeProperty("--x");
    i.style.removeProperty("--y");
  };
}
$("c").addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  chuot = [e.clientX, e.clientY];
  chuotGiu = !!(e.buttons & 1); // đang giữ chuột phải thì chuột trái chỉ báo qua pointermove
});
$("c").addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button === 0) {
    chuot = [e.clientX, e.clientY];
    chuotGiu = true;
  }
});
addEventListener("pointerup", (e) => {
  if (e.pointerType === "mouse") chuotGiu = false;
});
addEventListener("blur", () => {
  phim.clear();
  chuotGiu = xemDiem = false;
});
// Tay cầm: đọc mỗi khung. Trả về true nếu tay cầm đang được dùng.
const tayCu = [];
let tayDung = false;
function docTayCam() {
  const p = [...(navigator.getGamepads?.() || [])].find((g) => g?.connected && g.axes.length >= 4);
  if (!p) return (tayDung = false);
  const nho = (a, b) => (Math.hypot(a, b) > 0.22 ? [a, b] : [0, 0]),
    [x, y] = nho(p.axes[0], p.axes[1]),
    [a, b] = nho(p.axes[2], p.axes[3]),
    nut = (i) => !!p.buttons[i]?.pressed;
  if (x || y || a || b || p.buttons.some((n) => n.pressed)) {
    tayDung = true;
    chuot = null;
  }
  if (!tayDung) return false;
  if (x || y) Object.assign(lenh, { x, y });
  const g = a || b ? null : ganNhat(minh.tam);
  if (a || b) lenh.n = Math.atan2(b, a);
  else if (g) lenh.n = Math.atan2(g.y - minh.y, g.x - minh.x);
  else if (x || y) lenh.n = Math.atan2(y, x);
  lenh.ban = nut(7) || nut(0);
  for (const [i, k] of [
    [5, 0],
    [4, 1],
    [3, 2],
    [2, 3],
  ]) {
    if (nut(i) && !tayCu[i]) tungKy(k, a || b ? Math.atan2(b, a) : null);
    tayCu[i] = nut(i);
  }
  return true;
}
const KY = { Digit1: 0, Digit2: 1, Digit3: 2, KeyQ: 0, KeyE: 1, KeyR: 2, Digit4: 3, KeyF: 3 };
addEventListener("keydown", (e) => {
  if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || document.querySelector("dialog[open]") || !dangBan()) return;
  phim.add(e.code);
  if (e.code === "Tab") {
    e.preventDefault();
    xemDiem = true;
  }
  if (/^Arrow|^Space$/.test(e.code)) e.preventDefault();
  if (!e.repeat && e.code in KY && minh) {
    const K = BV.kyCua(minh, KY[e.code]);
    if (chuot) {
      const [x, y] = ve.veO(...chuot);
      tungKy(KY[e.code], Math.atan2(y - minh.y, x - minh.x), Math.min(1, Math.hypot(x - minh.x, y - minh.y) / (K.xa || 1)));
    } else tungKy(KY[e.code]);
  }
});
addEventListener("keyup", (e) => {
  phim.delete(e.code);
  if (e.code === "Tab") xemDiem = false;
});
let tuLuc = 0;
function tuDanh() {
  // menu MIS: máy cầm lái hộ, chủ phòng hay khách đều dùng được vì chỉ thay lệnh gửi đi
  const nay = performance.now(),
    l = BV.nghi(s, minh, Math.min(0.1, (nay - tuLuc) / 1000), "acmong");
  tuLuc = nay;
  Object.assign(lenh, { x: l.x, y: l.y, n: l.n, ban: l.ban, xa: l.xa });
  if (l.ky) bam = [++soKy, l.ky, l.n, l.xa];
  if (lenh.ban) soBan++;
}
function docLenh() {
  const c = (...m) => m.some((k) => phim.has(k)),
    x = (c("KeyD", "ArrowRight") ? 1 : 0) - (c("KeyA", "ArrowLeft") ? 1 : 0),
    y = (c("KeyS", "ArrowDown") ? 1 : 0) - (c("KeyW", "ArrowUp") ? 1 : 0);
  if (x || y) Object.assign(lenh, { x, y });
  else Object.assign(lenh, { x: cu_.x, y: cu_.y });
  lenh.ban = false;
  if (!minh || !BV.song(minh)) return;
  if (MIS.bat("tuDanh") && s.win === null) return tuDanh();
  if (dungTay) {
    lenh.ban = true;
    if (!lenh.keo) {
      const g = ganNhat(minh.tam);
      if (g) lenh.n = Math.atan2(g.y - minh.y, g.x - minh.x);
      else if (Math.hypot(lenh.x, lenh.y) > 0.2) lenh.n = Math.atan2(lenh.y, lenh.x);
    }
  } else if (chuot) {
    const [a, b] = ve.veO(...chuot);
    lenh.n = Math.atan2(b - minh.y, a - minh.x);
    lenh.ban = chuotGiu;
  } else if (Math.hypot(lenh.x, lenh.y) > 0.2) lenh.n = Math.atan2(lenh.y, lenh.x);
  if (c("Space")) {
    lenh.ban = true;
    if (!chuot) {
      const g = ganNhat(minh.tam);
      if (g) lenh.n = Math.atan2(g.y - minh.y, g.x - minh.x);
    }
  }
  docTayCam();
  if (hs.tay.tuBan && MucHinh.cham && !dungTay && !lenh.ban && !(minh.tt.an > s.t)) {
    const g = ganNhat(minh.tam - 1.6); // ganNhat nới thêm 1,5 ô, ở đây chỉ bắn khi chắc chắn tới
    if (g && BV.thong(s, minh, g)) {
      lenh.n = Math.atan2(g.y - minh.y, g.x - minh.x);
      lenh.ban = true;
    }
  }
  if (lenh.ban) soBan++;
}
