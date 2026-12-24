// Thông tin và nút trên màn chơi.
const HINH_NUT = {
  an: '<path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 3c-2 2-2.5 5-2.5 8H17zM17 11v10"/>',
  uong: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  hoi: '<path d="M4 8c3-3 6 3 9 0s4-2 7-1M4 13c3-3 6 3 9 0s4-2 7-1M4 18c3-3 6 3 9 0s4-2 7-1"/>',
  nghi: '<path d="M4 7h6l-6 7h6M13 11h7l-7 8h7"/>',
  nap: '<path d="M3 20c1-7 4-11 9-16 1 5-1 7-1 7s4-3 9-2c-2 5-6 5-6 5s3 1 4 6z"/>',
  nhay: '<path d="M12 14V3M7 8l5-5 5 5M4 20c3-3 13-3 16 0"/>',
  lan: '<path d="M12 3v11M7 10l5 5 5-5M3 19c3-2 6 2 9 0s6 2 9 0"/>',
  bay: '<path d="M2 9c5-1 8 1 10 5 2-4 5-6 10-5-4 2-6 4-7 8l-3-2-3 2C8 13 6 11 2 9z"/>',
  don: '<path d="M4 5c5-1 11-1 16 0l-2 6-2-3-2 4-2-4-2 4-2-4-2 3zM5 19c4 1.600 10 1.600 14 0l-2-4-2 2-1.500-3L12 17l-1.500-3L9 17l-2-2z"/>',
  lao: '<path d="M3 12h11M10 6l8 6-8 6M3 7h4M3 17h4"/>',
  gam: '<path d="M4 9v6h4l6 5V4L8 9zM17 9c1.500 2 1.500 4 0 6M20 6c3 4 3 8 0 12"/>',
  phun: '<path d="M4 12c4-4 7-4 9-1M13 11l7-4M14 13l7 0M13 15l6 5"/><circle cx="6" cy="16" r="2"/>',
  quan: '<path d="M12 12a2 2 0 1 1 2 2c-4 1-6-1-6-4a5 5 0 0 1 10-1c1 6-4 10-10 9-3-1-5-3-5-6"/>',
  the: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
  keu: '<path d="M3 13c3-6 7-8 11-8l-1 4 3 1-4 2 3 3c-3 2-8 1-12-2zM18 8c1.500 2 1.500 5 0 7M21 6c2.500 3.500 2.500 8 0 11"/>',
  vong: '<path d="M20 12a8 8 0 1 1-3-6M17 2v5h-5"/>',
};
const svg = (k) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HINH_NUT[k]}</svg>`;
let canDi = null;
const nutBay = { len: false };

let hetBao;
function bao(chu, giay = 3) {
  const e = $("bao");
  e.textContent = chu;
  e.classList.add("hien");
  clearTimeout(hetBao);
  hetBao = setTimeout(() => e.classList.remove("hien"), giay * 1000);
}
let doT = 0;
function matDo(k, tu) {
  // viền đỏ, đậm về phía con vừa đánh
  doT = Math.max(doT, k);
  const a = goc_(Math.atan2(tu.x - tg.toi.x, tu.z - tg.toi.z) - (mq.ngang + Math.PI));
  $("mat-do").style.setProperty("--x", 50 - Math.sin(a) * 45 + "%");
  $("mat-do").style.setProperty("--y", 50 - Math.cos(a) * 45 + "%");
}

const nutKy = [0, 1, 2].map((i) => $("k" + (i + 1)));
function capNhatNut() {
  const c = tg.toi;
  c.L.ky.forEach((k, i) => {
    nutKy[i].innerHTML = svg(k.vong ? "vong" : k.kieu) + `<small>${k.ten}</small><kbd>${i + 1}</kbd>`;
    nutKy[i].setAttribute("aria-label", k.ten);
  });
  const b = $("bay"),
    t = c.L.bay ? "Bay" : "Nhảy";
  b.innerHTML = svg(c.L.bay ? "bay" : "nhay") + `<small>${t}</small><kbd>Cách</kbd>`;
  b.setAttribute("aria-label", t);
  $("ten-con").textContent = c.L.ten;
}
const dai = (id, v) => {
  const e = $(id),
    n = Math.round(kep(v, 0, 1) * 100);
  if (e._n !== n) {
    e._n = n;
    e.style.setProperty("--n", n + "%");
    e.classList.toggle("thap", n < 25);
  }
};
const chu = (id, v) => {
  const e = $(id);
  if (e._c !== v) {
    e._c = v;
    e.textContent = v;
  }
};
let hudT = 0;
function veHud(dt) {
  const c = tg.toi;
  doT = Math.max(0, doT - dt * 1.4);
  $("mat-do").style.opacity = Math.max(doT, c.mau < c.cs.mau * 0.25 ? 0.35 + 0.15 * Math.sin(tg.luc * 5) : 0);
  veMui();
  if ((hudT -= dt) > 0) return;
  hudT = 0.1;
  const g = Luat.giaiDoan(c.lon),
    G = Luat.GIAI_DOAN,
    tu = G[g].tu,
    toi = G[g + 1]?.tu ?? 1;
  dai("b-mau", c.mau / c.cs.mau);
  dai("b-suc", c.suc / c.cs.suc);
  dai("b-doi", c.doi / 100);
  dai("b-khat", c.khat / 100);
  dai("b-lon", g > 2 ? c.gia : (c.lon - tu) / (toi - tu));
  chu("doan", g > 2 ? (c.gia >= 1 ? "Lão làng" : `Đầu đàn ${Math.floor(c.gia * 100)}%`) : `${G[g].ten} ${Math.floor(c.lon * 100)}%`);
  chu(
    "nang",
    c.cs.nang >= 1000
      ? `${(c.cs.nang / 1000).toFixed(1)} tấn`
      : c.cs.nang >= 10
        ? `${Math.round(c.cs.nang)} kg`
        : `${c.cs.nang.toFixed(1)} kg`,
  );
  const ts = [
    c.chay > 0 && "Chảy máu",
    c.doc > 0 && "Trúng độc",
    c.gay > 0 ? `Gãy chân ${Math.ceil(c.gay)} giây` : c.cham > 0 && "Què chân",
    (c.lan || c.tho < 99) && `Hơi thở ${Math.ceil(c.tho)}%`,
    trongDiCu(c) && "Vùng di cư: lớn nhanh gấp rưỡi",
    c.choang > 0 && "Choáng",
    doiSong.san && "Đang bị săn",
    duocTru(c) && "Chỗ trú: thú dữ không thấy",
    c.bun > 0 && `Phủ bùn ${Math.ceil(c.bun)} giây`,
    tg.tuChay && "Tự chạy",
    c.bu?.an && "Tàng hình",
    c.trongLa && "Nấp trong lá",
    c.cho > 0 && "Chọn đột biến",
  ]
    .filter(Boolean)
    .join(" · ");
  chu("tinh-trang", ts);
  chu("ban-nang", c.bn ? chuBN(c.bn) : "");
  $("n-dem").hidden = !laDem();
  const mon = L_mon(c);
  if ($("mon")._c !== mon) {
    $("mon")._c = mon;
    $("mon").innerHTML = mon;
  }
  // nút ăn uống đổi theo thứ trước mặt
  const a = $("an"),
    gan = c.an ? { chu: "Thôi", k: c.anGi?.k } : monGan,
    ma = gan ? gan.k + gan.chu : "";
  if (a._c !== ma) {
    a._c = ma;
    a.innerHTML = svg(gan?.k === "uong" ? "uong" : "an") + `<small>${gan ? gan.chu : "Ăn uống"}</small><kbd>E</kbd>`;
    a.setAttribute("aria-label", gan ? gan.chu : "Ăn uống");
  }
  a.classList.toggle("sang", !!monGan && !c.an);
  a.classList.toggle("bat", !!c.an);
  c.L.ky.forEach((k, i) => {
    const n = nutKy[i],
      khoa = g < i;
    n.classList.toggle("khoa", khoa);
    n.classList.toggle("mo", !khoa && c.suc < k.suc);
    if (c.hoi[i] > 0) n.style.setProperty("--nap", 1 - c.hoi[i] / k.hoi);
    else n.style.removeProperty("--nap");
  });
  $("nghi").classList.toggle("bat", c.nghi);
  $("nap").classList.toggle("bat", c.ngoi || c.lan);
  const lan = c.boi && !!c.L.lan,
    nap = $("nap");
  if (nap._lan !== lan) {
    nap._lan = lan;
    nap.innerHTML = svg(lan ? "lan" : "nap") + `<small>${lan ? "Lặn" : "Rình"}</small><kbd>C</kbd>`;
    nap.setAttribute("aria-label", lan ? "Lặn" : "Rình");
  }
  $("hoi").classList.toggle("bat", hoiT > 0);
  $("bay").classList.toggle("bat", c.bay);
  const d = tg.dich;
  $("dich").hidden = !(tg.dichT > 0 && d);
  if (tg.dichT > 0 && d) {
    chu("dich-ten", d.chet ? `${tenCon(d)} đã gục` : `${tenCon(d)}, ${Luat.GIAI_DOAN[Luat.giaiDoan(d.lon)].ten.toLowerCase()}`);
    dai("b-dich", d.mau / d.cs.mau);
  }
  const gio = Math.floor(tg.gio);
  chu("gio", `${String(gio).padStart(2, "0")}:${String(Math.floor((tg.gio % 1) * 60)).padStart(2, "0")}${tg.mua > 0 ? " · mưa" : ""}`);
  chu("vung", DH.TEN_VUNG[DH.vung(c.x, c.z, caoDat(c.x, c.z))]);
  veNho();
}
// Ba món cần ăn: chấm đầy là còn tác dụng.
const L_mon = (c) =>
  c.L.mon
    .map((m) => {
      const n = Math.ceil(((c.mon[m] || 0) / Luat.NHO_MON) * 4);
      return `<li${n ? ' class="co"' : ""}>${MON[m]}<i style="--n:${n * 25}%"></i></li>`;
    })
    .join("");

// ---------- Mùi: nhãn nổi trên màn hình ----------
const nhanMui = Array.from({ length: 14 }, () => {
  const e = document.createElement("div");
  e.hidden = true;
  e.innerHTML = "<b></b><span></span>";
  $("mui").append(e);
  return e;
});
const vNhan = new T.Vector3();
function veMui() {
  const W = innerWidth,
    H = innerHeight,
    c = tg.toi,
    daCo = [];
  nhanMui.forEach((e, i) => {
    const m = hoiT > 0 && !tg.dung ? muiDs[i] : null;
    e.hidden = !m;
    if (!m) return;
    const o = m.o,
      xa = Math.hypot(o.x - c.x, o.z - c.z);
    vNhan
      .set(o.x, (o.L ? o.y + o.L.kt[4] * o.cs.co : Math.max(0, caoDat(o.x, o.z)) + 1.2) + 0.4, o.z)
      .applyMatrix4(camera.matrixWorldInverse);
    const sau = vNhan.z > -0.2;
    vNhan.applyMatrix4(camera.projectionMatrix);
    let x = vNhan.x,
      y = vNhan.y;
    if (sau) {
      x = -x;
      y = -1;
    }
    if (sau || Math.abs(x) > 0.86) {
      const q = 0.86 / Math.max(Math.abs(x), 0.01);
      if (sau || q < 1) {
        x *= q;
        y = kep(y * q, -0.5, 0.5);
      }
    }
    e.className = m.loai;
    let px = kep(((x + 1) / 2) * W, 40, W - 40);
    const dem = !$("n-dem").hidden,
      tran = px < 290 ? (W > H ? Math.min(250, H * 0.62) : 270) : px > W - 170 ? (W > H ? Math.min(dem ? 290 : 210, H * 0.5) : 230) : 60, // chừa thẻ máu và bản đồ nhỏ ở hai góc trên
      trai = cham && W > H && px < 230, // chỗ hẹp giữa thẻ máu và cần đi: xếp sang phải
      phai = cham && W > H && px > W - 250; // điện thoại nằm ngang: góc phải dưới là cụm nút đánh
    if (phai && dem) px = Math.min(px, W - 140); // chừa nút Nhìn đêm
    let py = phai
      ? kep(((1 - y) / 2) * H, H * 0.4, Math.max(H * 0.4, H - 215))
      : trai
        ? tran
        : kep(((1 - y) / 2) * H, tran, H * (cham ? 0.62 : 0.72));
    // hai nhãn chồng nhau: xếp xuống dưới, ở góc phải của điện thoại thì xếp sang trái
    for (let lan = 0; lan < 4; lan++)
      for (const [a, b] of daCo)
        if (Math.abs(a - px) < 80 && Math.abs(b - py) < 38) phai ? (px = a - 80) : trai ? (px = a + 80) : (py = b + 38);
    daCo.push([px, py]);
    e.style.transform = `translate(${px}px, ${py}px) translate(-50%, -100%)`;
    e.style.opacity = Math.min(1, hoiT);
    chuCon(e, m.chu, Math.round(xa) + " m");
  });
}
const chuCon = (e, a, b) => {
  if (e._a !== a) {
    e._a = a;
    e.firstChild.textContent = a;
  }
  if (e._b !== b) {
    e._b = b;
    e.lastChild.textContent = b;
  }
};

// ---------- Bản đồ ----------
let anhDao = null;
function veAnhDao() {
  const n = 360,
    c = document.createElement("canvas"),
    x = ((c.width = c.height = n), c.getContext("2d")),
    d = x.createImageData(n, n),
    M = {
      bai: [226, 209, 155],
      dam: [96, 104, 66],
      song: [112, 150, 82],
      nui: [142, 137, 128],
      dong: [152, 184, 88],
      rung: [62, 108, 58],
      bien: [40, 92, 120],
    };
  const H = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H[j * n + i] = caoDat((i / n - 0.5) * DH.CO, (j / n - 0.5) * DH.CO);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * n + i,
        h = H[k],
        X = (i / n - 0.5) * DH.CO,
        Z = (j / n - 0.5) * DH.CO,
        w = DH.nuoc(X, Z, h);
      const m = w === "ngot" ? [82, 158, 206] : w ? [34 + h, 86 + h * 3, 118 + h * 3] : M[DH.vung(X, Z, h)],
        s = w ? 1 : 1 + kep((h - (H[k + 1] ?? h)) * 0.09 + (h - (H[k + n] ?? h)) * 0.09, -0.4, 0.4);
      for (let q = 0; q < 3; q++) d.data[k * 4 + q] = m[q] * s;
      d.data[k * 4 + 3] = 255;
    }
  x.putImageData(d, 0, 0);
  return c;
}
const MAU_MUI = { nuoc: "#8fd8ff", moi: "#ffb08a", du: "#ff5b4a", ban: "#fff3a8", la: "#b8ee8a", tru: "#7dffb0" };
function veBanDo(cv, tam) {
  // tam: số mét từ giữa ra mép, bỏ trống là cả đảo
  anhDao ||= veAnhDao();
  const r = cv.getBoundingClientRect(),
    p = Math.min(devicePixelRatio, 2),
    W = Math.round(r.width * p),
    x = cv.getContext("2d"),
    c = tg.toi;
  if (!W) return;
  if (cv.width !== W) cv.width = cv.height = W;
  const cx = tam ? c.x : 0,
    cz = tam ? c.z : 0,
    R = tam || DH.CO / 2,
    k = W / (R * 2),
    X = (v) => (v - cx + R) * k,
    Z = (v) => (v - cz + R) * k;
  x.fillStyle = "#1f4f66";
  x.fillRect(0, 0, W, W);
  x.imageSmoothingQuality = "high";
  x.drawImage(anhDao, X(-DH.CO / 2), Z(-DH.CO / 2), DH.CO * k, DH.CO * k);
  const cham_ = (a, b, m, t) => {
    x.beginPath();
    x.arc(X(a), Z(b), t * p, 0, 7);
    x.fillStyle = m;
    x.fill();
    x.lineWidth = p;
    x.strokeStyle = "rgb(0 0 0 / .5)";
    x.stroke();
  };
  if (tg.diCu) {
    x.beginPath();
    x.arc(X(tg.diCu.x), Z(tg.diCu.z), DI_CU.r * k, 0, 7);
    x.fillStyle = "rgb(242 169 59 / .16)";
    x.fill();
    x.lineWidth = 2 * p;
    x.strokeStyle = "#f2a93b";
    x.stroke();
  }
  for (const [a, b] of DH.TRU) {
    x.beginPath();
    x.arc(X(a), Z(b), Math.max(DH.TRU_R * k, 4 * p), 0, 7);
    x.fillStyle = "rgb(125 255 176 / .3)";
    x.fill();
    x.lineWidth = 1.5 * p;
    x.strokeStyle = "#7dffb0";
    x.stroke();
  }
  if (hoiT > 0) for (const m of muiDs) cham_(m.o.x, m.o.z, MAU_MUI[m.loai], 3.5);
  for (const b of tg.con) if (b.theo === c && !b.chet) cham_(b.x, b.z, "#fff3a8", 2.5);
  x.font = `600 ${11 * p}px "Be Vietnam Pro", sans-serif`;
  for (const [id, t] of Mang.ten) {
    const b = Mang.bong.get("p" + id);
    if (!b || b.chet) continue;
    // bạn ở ngoài khung thì chấm nằm ở mép, chỉ hướng
    const g = tam ? Math.min(1, (R * 0.86) / Math.max(1, Math.hypot(b.x - cx, b.z - cz))) : 1,
      u = cx + (b.x - cx) * g,
      v = cz + (b.z - cz) * g;
    cham_(u, v, "#ff8ad8", 4);
    if (tam) continue;
    x.fillStyle = "#fff";
    x.fillText(t, X(u) + 7 * p, Z(v) + 4 * p);
  }
  x.save();
  x.translate(X(c.x), Z(c.z));
  x.rotate(-c.goc + Math.PI);
  x.beginPath();
  x.moveTo(0, -7 * p);
  x.lineTo(5 * p, 6 * p);
  x.lineTo(0, 3 * p);
  x.lineTo(-5 * p, 6 * p);
  x.closePath();
  x.fillStyle = "#fff";
  x.fill();
  x.lineWidth = 1.4 * p;
  x.strokeStyle = "#16241c";
  x.stroke();
  x.restore();
}
const veNho = () => veBanDo($("nho-ve"), 95);
