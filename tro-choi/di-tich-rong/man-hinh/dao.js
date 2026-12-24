// Di Tích Rồng: hòn đảo. Rồng đi dạo, chạm để thu vàng hay mở bảng, kéo ngang để nhìn hai bên.

const cv = $("c"),
  g2 = cv.getContext("2d"),
  di = new Map(); // chỗ đứng của từng rồng: id → { x, y, dx, dy, phai, nghi }
let ti = 1,
  lech = 0,
  dich = 0,
  tamY = 0,
  dpr = 1,
  bayDo = false, // đang xếp đồ trang trí
  hatBay = []; // vàng, tim bay lên
const daoDang = () => (xem ? xem.m.dao : v.dao),
  doBay = () => (xem ? xem.m.bay : v.bay[v.dao] || {}),
  rongDao = () => (xem ? xem.m.rong : v.rong.filter((r) => r.dao === v.dao));
function coMan() {
  dpr = MucHinh.net();
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  const doc = innerHeight > innerWidth;
  // Màn ngang: đảo vừa khít. Màn dọc: phóng to hơn bề ngang để thấy rõ rồng, kéo để xem hết đảo.
  ti = doc ? Math.max(innerWidth / 880, innerHeight / 1900) : Math.max(innerWidth / 1600, innerHeight / 900);
  dich = Math.max(0, (1240 * ti - innerWidth) / 2 + 10);
  lech = Math.max(-dich, Math.min(dich, lech));
  tamY = doc ? innerHeight * 0.47 : innerHeight / 2 - 20 * ti;
}
const raMan = (x, y) => [(x - 800) * ti + innerWidth / 2 + lech, (y - 480) * ti + tamY],
  vaoDao = (x, y) => [(x - innerWidth / 2 - lech) / ti + 800, (y - tamY) / ti + 480];
const TREN = [800, 485, 400, 150]; // vùng rồng đi lại: tâm và hai bán trục
function choDi() {
  const a = Math.random() * 6.283,
    q = Math.sqrt(Math.random());
  return [TREN[0] + Math.cos(a) * TREN[2] * q, TREN[1] + Math.sin(a) * TREN[3] * q];
}
function choCua(r, i) {
  const k = xem ? "b" + i : r.id;
  let c = di.get(k);
  if (!c) {
    const [x, y] = choDi();
    di.set(k, (c = { x, y, dx: x, dy: y, phai: Math.random() < 0.5, nghi: Math.random() * 6, pha: Math.random() * 9 }));
  }
  return c;
}
// 0 là ban ngày, 1 là đêm; sáng sớm và chiều tối ở giữa. Cài đặt có nút giữ trời luôn sáng.
const KHOA_TROI = "ngoc.di-tich-rong.troi-sang";
function buoiTroi() {
  if (NhapVai.doc(KHOA_TROI)) return 0;
  const d = new Date(),
    h = d.getHours() + d.getMinutes() / 60;
  return h < 5 || h >= 19 ? 1 : h < 7 ? (7 - h) / 2 : h >= 17 ? (h - 17) / 2 : 0;
}
const CO_VE = 0.78;
function veDao(t, dt) {
  const s = ti * dpr;
  g2.setTransform(1, 0, 0, 1, 0, 0);
  const n = DRDao.nen(daoDang(), ti * dpr),
    [x0, y0] = raMan(0, 0);
  // trời và biển kéo dài ra ngoài khung cho màn dọc
  const kieu = DRDao.KIEU[daoDang()];
  g2.fillStyle = kieu.troi[0];
  g2.fillRect(0, 0, cv.width, y0 * dpr + 2);
  g2.fillStyle = kieu.bien[1];
  g2.fillRect(0, (y0 + 880 * ti) * dpr, cv.width, cv.height);
  g2.drawImage(n, x0 * dpr, y0 * dpr, 1600 * s, 900 * s);
  // Mép dưới ảnh nền tan dần vào màu biển, màn dọc không thấy đường cắt.
  const day = (y0 + 900 * ti) * dpr,
    mem = g2.createLinearGradient(0, day - 150 * s, 0, day - 20 * s);
  mem.addColorStop(0, kieu.bien[1] + "00");
  mem.addColorStop(1, kieu.bien[1]);
  g2.fillStyle = mem;
  g2.fillRect(0, day - 150 * s, cv.width, 150 * s + 2);
  g2.setTransform(s, 0, 0, s, x0 * dpr, y0 * dpr);
  DRDao.song(g2, t);
  const ds = [];
  D.CHO.forEach(([x, y], i) => {
    const k = doBay()[i];
    if (k) ds.push([y, () => DRDao.doTrang(g2, k, x, y, t)]);
    else if (bayDo) ds.push([y, () => DRDao.bien(g2, x, y)]);
  });
  if (!bayDo && !xem) {
    const i = D.CHO.findIndex((_, j) => !doBay()[j]);
    if (i >= 0) ds.push([D.CHO[i][1], () => DRDao.bien(g2, ...D.CHO[i])]);
  }
  rongDao().forEach((r, i) => {
    const c = choCua(r, i);
    if ((c.nghi -= dt) < 0) {
      const a = c.dx - c.x,
        b = c.dy - c.y,
        l = Math.hypot(a, b),
        b1 = 38 * dt;
      if (l < 4) {
        c.nghi = 2 + Math.random() * 7;
        [c.dx, c.dy] = choDi();
      } else {
        c.x += (a / l) * b1;
        c.y += (b / l) * b1 * 0.7;
        c.phai = a > 0;
      }
    }
    ds.push([c.y, () => veRong(r, c, t)]);
  });
  ds.sort((a, b) => a[0] - b[0]);
  for (const [, f] of ds) f();
  DRDao.dem(
    g2,
    D.CHO.map((c, i) => [...c, doBay()[i]]),
    t,
    buoiTroi(),
  );
  DRKhi.ve(g2, "dao-" + daoDang(), 1600, 900, t);
  hatBay = hatBay.filter((h) => (h.t += dt) < 1.1);
  for (const h of hatBay) {
    g2.globalAlpha = Math.min(1, 2.2 - h.t * 2);
    if (h.chu) {
      g2.font = "700 34px " + getComputedStyle(document.body).getPropertyValue("--tieu");
      g2.textAlign = "center";
      g2.lineWidth = 7;
      g2.lineJoin = "round";
      g2.strokeStyle = "#4a2508";
      g2.fillStyle = h.mau;
      g2.strokeText(h.chu, h.x, h.y - h.t * 90);
      g2.fillText(h.chu, h.x, h.y - h.t * 90);
    } else xu(g2, h.x + h.vx * h.t, h.y + h.vy * h.t + 320 * h.t * h.t, 9);
    g2.globalAlpha = 1;
  }
  MucHinh.hau(g2);
}
function xu(g, x, y, q) {
  g.fillStyle = "#a8620c";
  g.beginPath();
  g.arc(x, y, q + 2, 0, 7);
  g.fill();
  g.fillStyle = "#ffc72e";
  g.beginPath();
  g.arc(x, y, q, 0, 7);
  g.fill();
  g.fillStyle = "#fff3ac";
  g.beginPath();
  g.arc(x - q * 0.25, y - q * 0.25, q * 0.45, 0, 7);
  g.fill();
}
const lon = (r) => [92, 175, 235][r.doan] * CO_VE; // chiều cao trên màn đảo
function veRong(r, c, t) {
  g2.fillStyle = "rgb(20 30 40 / .22)";
  g2.beginPath();
  g2.ellipse(c.x, c.y, [44, 64, 78][r.doan], 11, 0, 0, 7);
  g2.fill();
  const buoc = c.nghi < 0 ? Math.abs(Math.sin((t + c.pha) * 7)) * 5 : 0;
  R.dan(g2, r.loai, r.doan, c.x, c.y - buoc, CO_VE, t + c.pha, c.phai, { mac: r.mac });
  const y = c.y - lon(r) - 16;
  if (r.tuong) {
    g2.font = "26px serif";
    g2.textAlign = "center";
    g2.fillText("👑", c.x + (c.phai ? 34 : -34), y + 12);
  }
  if (xem) return;
  const doiBung = DR.doNo(r, gio()) < 30,
    vang = DR.vangCua(r, gio()) > 30 && gio() - r.thuT > 240;
  if (!doiBung && !vang) return;
  // bong bóng nhu cầu
  const yy = y - 26 + Math.sin(t * 3 + c.pha) * 4;
  g2.fillStyle = "#fff";
  g2.strokeStyle = "#3a6ea5";
  g2.lineWidth = 3;
  g2.beginPath();
  g2.ellipse(c.x, yy, 27, 23, 0, 0, 7);
  g2.stroke();
  g2.fill();
  g2.beginPath();
  g2.moveTo(c.x - 7, yy + 20);
  g2.lineTo(c.x + 1, yy + 33);
  g2.lineTo(c.x + 8, yy + 19);
  g2.fill();
  if (vang) xu(g2, c.x, yy, 13);
  else mon(g2, c.x, yy + 2, Object.values(D.AN).find((a) => a.thich === D.LOAI[r.loai].toc).mau, 12);
}
function mon(g, x, y, mau, q) {
  DRNet.to(g, DRNet.tron2(x, y, q, q * 0.92), mau, { net: 2.4 });
  g.fillStyle = "rgb(255 255 255 / .7)";
  g.beginPath();
  g.ellipse(x - q * 0.35, y - q * 0.4, q * 0.28, q * 0.2, -0.5, 0, 7);
  g.fill();
  DRNet.to(g, DRNet.tron2(x + q * 0.3, y - q * 1.05, q * 0.5, q * 0.24, -0.5), "#6fc03f", { net: 1.8 });
}
function vuiVang(c, n, r) {
  hatBay.push({ t: 0, x: c.x, y: c.y - lon(r) * 0.8, chu: "+" + n, mau: "#ffe14d" });
  for (let i = 0; i < 9; i++)
    hatBay.push({ t: Math.random() * 0.2, x: c.x, y: c.y - 60, vx: (Math.random() - 0.5) * 260, vy: -150 - Math.random() * 150 });
}
function thuCua(r) {
  const n = DR.thu(v, r, gio());
  if (!n) return 0;
  vuiVang(choCua(r), n, r);
  return n;
}
function chamDao(px, py) {
  const [x, y] = vaoDao(px, py),
    ds = rongDao()
      .map((r, i) => [r, choCua(r, i)])
      .filter(([r, c]) => Math.abs(x - c.x) < Math.max(40, [48, 74, 92][r.doan]) && y < c.y + 14 && y > c.y - Math.max(70, lon(r)))
      .sort((a, b) => b[1].y - a[1].y);
  if (!bayDo && ds.length) {
    const [r, c] = ds[0];
    if (xem) return choBanAn(r, c);
    if (thuCua(r)) {
      Nhac.phat("tien");
      return doi();
    }
    return moRong(r.id);
  }
  const i = D.CHO.findIndex(([a, b]) => Math.abs(x - a) < 62 && y < b + 18 && y > b - 120);
  if (i < 0 || xem) return;
  if (bayDo || !doBay()[i]) return moBayDo(i);
  if (doBay()[i] === "chuong") Nhac.phat("batDuoc");
}
let keo = null;
cv.addEventListener("pointerdown", (e) => {
  keo = { x: e.clientX, y: e.clientY, l: lech, di: 0 };
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener("pointermove", (e) => {
  if (!keo) return;
  keo.di = Math.max(keo.di, Math.hypot(e.clientX - keo.x, e.clientY - keo.y));
  if (keo.di > 9) lech = Math.max(-dich, Math.min(dich, keo.l + e.clientX - keo.x));
});
cv.addEventListener("pointerup", (e) => {
  if (keo && keo.di <= 9) chamDao(e.clientX, e.clientY);
  keo = null;
});
cv.addEventListener("pointercancel", () => (keo = null));
function sangDao(b) {
  const ds = Object.keys(D.DAO);
  if (xem) return;
  v.dao = ds[(ds.indexOf(v.dao) + b + ds.length) % ds.length];
  Nhac.phat("mo");
  hienTenDao();
  doi();
}
let hen = 0;
function hienTenDao(chu = D.DAO[v.dao].ten) {
  $("ten-dao").textContent = chu;
  $("ten-dao").classList.add("hien");
  clearTimeout(hen);
  hen = setTimeout(() => $("ten-dao").classList.remove("hien"), 1800);
}
function moBayDo(i) {
  bang("Trang trí đảo", (h) => {
    const dang = doBay()[i];
    h.innerHTML = `<p class="ghi-chu">Mỗi món đang bày làm rồng trên đảo này nhả thêm 3% vàng. Mua một lần, bày bao nhiêu chỗ cũng được.</p>${viChu()}<div class="luoi">${dang ? '<button type="button" class="o" data-k="">Dọn chỗ này</button>' : ""}${Object.entries(
      D.TRANG_TRI,
    )
      .map(
        ([k, t]) =>
          `<button type="button" class="o" data-k="${k}" aria-pressed="${k === dang}"><img src="${DRDao.anhDo(k)}" alt="">${t}${giaMon("tri", k)}</button>`,
      )
      .join("")}</div>`;
    h.onclick = (e) => {
      const b = e.target.closest("[data-k]");
      if (!b || (b.dataset.k && !moKhoa(b, "tri", b.dataset.k, D.TRANG_TRI[b.dataset.k]))) return;
      DR.bay(v, v.dao, i, b.dataset.k);
      Nhac.phat("batDuoc");
      dongBang();
      doi();
    };
  });
}
