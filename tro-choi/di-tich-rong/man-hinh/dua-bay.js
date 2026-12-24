// Di Tích Rồng: đua bay. Giữ màn hình cho rồng bay lên, thả ra thì lượn xuống. Luật ở DR.taoBay, DR.buocBay.

const cb = $("cb"),
  gB = cb.getContext("2d");
let chuyen = null; // chuyến đang bay
const bangBay = () =>
  [
    { ten: "Mình", d: v.ngay.diemBay, ta: true },
    ...[...phong.nguoi.values()].map((o) => ({ ten: o.ten || "Bạn", d: DR.bayBan(o.a, ngay()) })),
  ]
    .filter((x) => x.d > 0)
    .sort((a, b) => b.d - a.d);
let rongBay = 0; // số hiệu con rồng đem đi đua
function moBay() {
  bang("Đua bay", (h, _, lai) => {
    const ds = [...new Set([...DR.doiCua(v), ...xepManh(v.rong)])].slice(0, 8),
      r = ds.find((x) => x.id === rongBay) || ds[0],
      con = D.BAY.luot - v.ngay.luotBay,
      top = bangBay();
    rongBay = r.id;
    h.innerHTML = `<p class="ghi-chu">Hôm nay cao nhất <b>${v.ngay.diemBay}</b> · Kỷ lục <b>${v.klBay}</b> · ${con > 0 ? `Còn <b>${con}</b> chuyến có quà` : "Hết chuyến có quà, vẫn bay tiếp để lấy điểm được"}</p>
      <div class="hang"><button type="button" class="chinh" data-bay>Bay thôi</button></div>
      ${phong.nguoi.size && top.length ? `<h3>Cả phòng hôm nay</h3><ol class="top-bay">${top.map((x) => `<li class="${x.ta ? "ta" : ""}"><span>${an(x.ten)}</span><b>${x.d}</b></li>`).join("")}</ol>` : ""}
      <h3>Chọn rồng đem bay</h3><div class="luoi">${ds.map((x) => theRong(x).replace("<button", `<button aria-pressed="${x === r}"`)).join("")}</div>
      <p class="ghi-chu"><b>Giữ</b> <span class="chi-cham">màn hình</span><span class="chi-may">phím cách hoặc chuột</span> để bay lên, <b>thả</b> ra để lượn xuống. Qua vòng gió liên tiếp thì mỗi vòng thêm nhiều điểm hơn, vòng vàng gấp đôi. Tránh mây giông, chạm ba lần là phải về. Rồng nào cũng bay nhanh như nhau, cả ngày hôm nay ai cũng bay cùng một đường. Đạt ${D.BAY.qua.join(", ")} điểm thì thêm ngọc, kim cương, trứng.</p>`;
    h.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if ("bay" in b.dataset) return batBay(r);
      if (!b.dataset.id) return;
      rongBay = +b.dataset.id;
      Nhac.phat("bam");
      lai(true);
    };
  });
}
function batBay(r) {
  dongBang();
  chuyen = {
    s: DR.taoBay(ngay()),
    loai: r.loai,
    doan: r.doan,
    mac: r.mac,
    giu: false,
    du: 0,
    t: 0,
    cho: 3,
    hat: [],
    chu: [],
    lac: 0,
    xong: 0,
  };
  $("man-bay").hidden = false;
  document.body.classList.add("trong-tran");
  coBay();
  Nhac.nen("dau");
}
function dongBay() {
  chuyen = null;
  $("man-bay").hidden = true;
  document.body.classList.remove("trong-tran");
  Nhac.nen("dong");
}
let hinhBay = null;
// Mây, mây giông, đảo nổi vẽ sẵn một lần cho nhẹ máy.
function veSan(q) {
  const ve = (w, h, f) => {
    const c = DRNet.khung(w * q, h * q),
      g = c.getContext("2d");
    g.scale(q, q);
    f(g);
    return Object.assign(c, { rong: w, cao: h });
  };
  return {
    may: ve(240, 110, (g) => DRDao.may(g, 120, 62, 1.1, "#ffffff", 0.9)),
    giong: ve(200, 170, (g) => {
      g.fillStyle = "#ffe14d";
      g.strokeStyle = "#5a3a08";
      g.lineWidth = 4;
      g.lineJoin = "round";
      g.beginPath();
      for (const [x, y] of [
        [104, 84],
        [80, 128],
        [98, 126],
        [84, 164],
        [128, 114],
        [108, 116],
        [126, 84],
      ])
        g.lineTo(x, y);
      g.closePath();
      g.stroke();
      g.fill();
      for (const [m, l, r] of [
        ["#231c3d", 0, 5],
        ["#5b5386", 0, 0],
        ["#7f78ad", -9, -9],
      ]) {
        g.fillStyle = m;
        g.beginPath();
        for (const [x, y, b] of [
          [52, 74, 32],
          [92, 50, 42],
          [138, 62, 36],
          [100, 82, 36],
          [158, 82, 24],
        ]) {
          g.moveTo(x + b + r, y + l);
          g.arc(x, y + l, b + r, 0, 7);
        }
        g.fill();
      }
      // mặt cau có cho dễ nhận là phải tránh
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(82, 66, 10, 0, 7);
      g.arc(118, 66, 10, 0, 7);
      g.fill();
      g.fillStyle = "#231c3d";
      g.beginPath();
      g.arc(79, 68, 5, 0, 7);
      g.arc(115, 68, 5, 0, 7);
      g.fill();
      g.strokeStyle = "#231c3d";
      g.lineWidth = 6;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(68, 52);
      g.lineTo(90, 60);
      g.moveTo(132, 52);
      g.lineTo(110, 60);
      g.stroke();
    }),
    dao: ve(260, 170, (g) => {
      g.fillStyle = "#8a6a4c";
      g.beginPath();
      g.moveTo(24, 66);
      g.quadraticCurveTo(70, 104, 118, 160);
      g.quadraticCurveTo(176, 118, 236, 66);
      g.fill();
      g.fillStyle = "#6dbb4a";
      g.beginPath();
      g.ellipse(130, 64, 110, 22, 0, 0, 7);
      g.fill();
      DRDao.than(g, 96, 62, 0.8, 28);
      DRDao.tan(g, 96, 30, 0.7, "#4f9e3c");
      DRDao.than(g, 160, 64, 0.6, 22);
      DRDao.tan(g, 160, 40, 0.5, "#6db83f");
    }),
  };
}
function coBay() {
  if (!chuyen) return;
  const q = MucHinh.net(),
    w = innerWidth,
    h = innerHeight,
    H = Math.min(h * 0.86, w / 1.2); // màn dọc phải thấy đủ xa phía trước nên đường bay thấp lại
  cb.width = w * q;
  cb.height = h * q;
  Object.assign(chuyen, { q, w, h, H, y0: (h - H) * (h > w ? 0.5 : 0.62), xr: Math.min(0.22 * w, 0.42 * H) });
  hinhBay = veSan(Math.min(2, q * (H / 420)));
}
const hatB = (C, x, y, n, mau, l = 1) => {
  for (let i = 0; i < n * MucHinh.hat; i++) {
    const a = Math.random() * 6.283,
      k = (0.1 + Math.random() * 0.4) * l;
    C.hat.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, mau, s: 0.006 + Math.random() * 0.012, t: 0 });
  }
};
function suKienBay(C, e) {
  const s = C.s;
  if (e.l === "vong") {
    Nhac.phat(e.vang ? "tien" : "bam");
    hatB(C, e.x, e.y, e.vang ? 22 : 12, e.vang ? "#ffd23f" : "#bff6ff");
    C.chu.push({ x: e.x, y: e.y - 0.12, chu: "+" + e.n, mau: e.vang ? "#ffe14d" : "#ffffff", t: 0 });
    if (s.lien % 10 === 0) {
      Nhac.phat("tang");
      C.chu.push({ x: s.x + 0.1, y: s.y - 0.24, chu: `Liền ${s.lien} vòng!`, mau: "#8df0a8", t: 0 });
    }
  } else if (e.l === "truot") C.chu.push({ x: e.x, y: e.y, chu: "Hụt", mau: "#c9d3ea", t: 0.3 });
  else if (e.l === "vang") {
    Nhac.phat("tien");
    hatB(C, e.x, e.y, 6, "#ffd23f", 0.7);
  } else if (e.l === "set") {
    Nhac.phat("dien");
    C.lac = 1;
    hatB(C, s.x, s.y, 24, "#ffe14d", 1.4);
  }
}
function veVong(g, x, y, r, vang, qua, truoc_) {
  // vòng nhìn nghiêng: nửa sau vẽ trước rồng, nửa trước vẽ đè lên rồng
  const [a, b] = truoc_ ? [-Math.PI / 2, Math.PI / 2] : [Math.PI / 2, Math.PI * 1.5],
    m = qua ? (vang ? "#fff3b0" : "#e9fdff") : vang ? "#ffc21f" : "#4fd8ff";
  for (const [d, c] of [
    [0.17, "#17345a"],
    [0.115, m],
    [0.035, "#ffffff"],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = r * d;
    g.beginPath();
    g.ellipse(x, y, r * 0.38, r, 0, a, b);
    g.stroke();
  }
}
function veBay(dt) {
  const C = chuyen,
    s = C.s,
    { w, h, H, y0, xr } = C,
    g = gB;
  C.t += dt;
  if (C.cho > 0) {
    const cu = Math.ceil(C.cho);
    C.cho -= dt * 1.4;
    if (Math.ceil(C.cho) !== cu) Nhac.phat("bam");
  } else if (!s.xong) {
    // bước đều 1/60 giây để máy nhanh máy chậm bay như nhau
    C.du = Math.min(0.2, C.du + dt);
    while (C.du >= 1 / 60 && !s.xong) {
      C.du -= 1 / 60;
      C.cu = MucHinh.nhoCho([s], ["x", "y"]);
      for (const e of DR.buocBay(s, C.giu)) suKienBay(C, e);
    }
  } else if ((C.xong += dt) > 1.1) return hetBay();
  const tra = C.cu && !s.xong ? MucHinh.chenGiua([s], C.cu, C.du * 60, ["x", "y"]) : () => {};
  const px = (x) => xr + (x - s.x) * H,
    py = (y) => y0 + y * H,
    toi = Math.min(1, s.x / s.dai);
  g.setTransform(C.q, 0, 0, C.q, 0, 0);
  // trời đổi dần từ sáng sang chiều theo quãng đường
  const M = (a, b) => DRNet.tron(a, b, toi);
  g.fillStyle = DRNet.dai(g, 0, 0, 0, h, M("#3f9be6", "#6a4fb8"), M("#a9e2ff", "#ff9d7a"), M("#e8fbff", "#ffe0a8"));
  g.fillRect(0, 0, w, h);
  C.lac = Math.max(0, C.lac - dt * 2.5);
  if (C.lac) g.translate(Math.sin(C.t * 80) * 8 * C.lac, Math.cos(C.t * 70) * 6 * C.lac);
  const lop = (c, xa, cach, k, f) => {
    const cw = (c.rong * k * H) / 420,
      ch = (c.cao * k * H) / 420,
      b = cach * H,
      x0 = (s.x * xa * H) % b,
      i0 = Math.floor((s.x * xa * H) / b);
    for (let i = -1; i * b - x0 < w + cw; i++) g.drawImage(c, i * b - x0, f(i + i0) * h - ch / 2, cw, ch);
  };
  g.globalAlpha = 0.75;
  lop(hinhBay.may, 0.12, 0.8, 0.6, (i) => 0.14 + ((i * 37) % 11) / 16);
  g.globalAlpha = 1;
  lop(hinhBay.dao, 0.35, 1.5, 0.75, (i) => 0.2 + ((((i * 53) % 13) + 13) % 13) / 20);
  // mép trên và mép dưới là biển mây: rồng không ra khỏi được
  lop(hinhBay.may, 1, 0.42, 1, () => (y0 - H * 0.05) / h);
  lop(hinhBay.may, 1, 0.42, 1, (i) => (y0 + H * 1.07) / h + (i & 1 ? 0.01 : 0));
  // màn dọc còn trống phía dưới: xếp thêm lớp mây, lớp gần trôi nhanh hơn
  for (let i = 1, y = y0 + H * 1.12; y < h; y += H * 0.2, i++) {
    g.fillStyle = M(i & 1 ? "#d6eefb" : "#f3fbff", i & 1 ? "#ffd9bd" : "#fff0dc");
    g.fillRect(-10, y, w + 20, h);
    lop(hinhBay.may, 1 + i * 0.18, 0.42, 1, () => (y + H * 0.17) / h);
  }
  const thay = s.vat.filter((o) => px(o.x) > -H * 0.3 && px(o.x) < w + H * 0.3);
  for (const o of thay) if (o.l === "vong") veVong(g, px(o.x), py(o.y), D.BAY.r * H, o.vang, o.qua, false);
  for (const o of thay)
    if (o.l === "vang" && !o.qua) {
      const k = Math.abs(Math.cos(C.t * 4 + o.x * 5));
      g.fillStyle = "#8a5a08";
      g.beginPath();
      g.ellipse(px(o.x), py(o.y), H * 0.027 * Math.max(0.25, k), H * 0.027, 0, 0, 7);
      g.fill();
      g.fillStyle = "#ffd23f";
      g.beginPath();
      g.ellipse(px(o.x), py(o.y), H * 0.02 * Math.max(0.2, k), H * 0.02, 0, 0, 7);
      g.fill();
    }
  // rồng: chạm mây giông thì nhấp nháy một lúc
  const k = (H / 420) * [0.72, 0.46, 0.36][C.doan];
  R.dan(g, C.loai, C.doan, xr, py(s.y) + H * 0.085, k, C.t * (C.giu ? 2.1 : 1.1), true, {
    lop: s.mien > 0 && C.t * 12 - Math.floor(C.t * 12) < 0.5 ? 0.35 : 1,
    nghieng: Math.max(-0.45, Math.min(0.5, s.vy * 0.5)),
    mac: C.mac,
  });
  for (const o of thay) if (o.l === "vong") veVong(g, px(o.x), py(o.y), D.BAY.r * H, o.vang, o.qua, true);
  for (const o of thay)
    if (o.l === "giong") {
      const c = hinhBay.giong,
        cw = (c.rong * H * 0.24) / 170;
      g.drawImage(c, px(o.x) - cw / 2, py(o.y + Math.sin(C.t * 3 + o.x) * 0.006) - H * 0.105, cw, H * 0.24);
    }
  C.hat = C.hat.filter((p) => (p.t += dt) < 0.6);
  for (const p of C.hat) {
    g.globalAlpha = 1 - p.t / 0.6;
    g.fillStyle = p.mau;
    g.beginPath();
    g.arc(px(p.x + p.vx * p.t), py(p.y + p.vy * p.t), p.s * H, 0, 7);
    g.fill();
  }
  C.chu = C.chu.filter((c) => (c.t += dt) < 1);
  g.textAlign = "center";
  g.lineJoin = "round";
  const chu = (t, x, y, co_, m) => {
    g.font = `700 ${co_}px "Saira Condensed", system-ui, sans-serif`;
    g.lineWidth = co_ / 5;
    g.strokeStyle = "#17243f";
    g.fillStyle = m;
    g.strokeText(t, x, y);
    g.fillText(t, x, y);
  };
  for (const c of C.chu) {
    g.globalAlpha = Math.min(1, (1 - c.t) * 3);
    chu(c.chu, px(c.x), py(c.y - c.t * 0.1), Math.max(18, H * 0.06), c.mau);
  }
  g.globalAlpha = 1;
  if (C.cho > 0) {
    chu(String(Math.ceil(C.cho)), w / 2, y0 + H * 0.42, H * 0.3, "#ffe14d");
    chu("Giữ để bay lên, thả để lượn xuống", w / 2, y0 + H * 0.62, Math.min(26, w / 15), "#ffffff");
  } else if (s.xong) chu(s.tim ? "Về đích!" : "Rồng mệt rồi!", w / 2, y0 + H * 0.5, H * 0.16, s.tim ? "#8df0a8" : "#ffb52e");
  MucHinh.hau(g);
  tra();
  const tin = `${s.diem}|${s.tim}|${s.lien}`;
  if (C.tin !== tin) {
    C.tin = tin;
    $("bay-diem").innerHTML =
      `<b>${s.diem}</b><span aria-label="còn ${s.tim} tim">${"♥".repeat(s.tim)}<i>${"♥".repeat(D.BAY.tim - s.tim)}</i></span><small>${s.lien > 1 ? `Liền ${s.lien}` : ""}</small>`;
  }
  $("bay-duong").style.setProperty("--k", toi * 100 + "%");
}
function hetBay() {
  const s = chuyen.s,
    q = DR.xongBay(v, s);
  dongBay();
  Nhac.phat(s.tim ? "thang" : "thua");
  doi();
  bang(q.kl ? "Kỷ lục mới!" : s.tim ? "Về đích!" : "Rồng mệt rồi", (h) => {
    h.innerHTML = `<div class="ket-qua"><p class="diem-bay">${s.diem} điểm</p><p>Qua ${s.trung}/${D.BAY.vong} vòng, dài nhất ${s.nhat} vòng liền.</p><p>${q.qua.length ? "Nhận được: " + q.qua.map((x) => `<b>${an(x)}</b>`).join(", ") : "Hôm nay hết chuyến có quà."}</p><div class="hang giua"><button type="button" class="chinh">Bay lại</button><button type="button" class="phu">Xong</button></div></div>`;
    h.querySelector(".chinh").onclick = () => batBay(DR.rongCua(v, rongBay));
    h.querySelector(".phu").onclick = dongBang;
  });
}
$("man-bay").addEventListener("pointerdown", (e) => {
  if (!chuyen || e.target.closest("button")) return;
  e.preventDefault();
  chuyen.giu = true;
});
for (const k of ["pointerup", "pointercancel", "blur"]) addEventListener(k, () => chuyen && (chuyen.giu = false));
for (const [k, g] of [
  ["keydown", true],
  ["keyup", false],
])
  addEventListener(k, (e) => {
    if (!chuyen || !["Space", "ArrowUp", "KeyW"].includes(e.code)) return;
    e.preventDefault();
    chuyen.giu = g;
  });
$("bay-ve").innerHTML = BI("thoat");
$("bay-ve").onclick = dongBay;
