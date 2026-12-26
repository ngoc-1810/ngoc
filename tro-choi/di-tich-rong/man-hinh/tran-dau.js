// Di Tích Rồng: diễn lại trận đấu. Luật tính trọn trận trước (DR.danh), ở đây chỉ chiếu từng việc.

const ct = $("ct"),
  g3 = ct.getContext("2d");
let tran = null,
  tocDo = v.toc_;
// ta, dich: hai đội. hat: hạt số. xong(kq): gọi khi trận hết. lat: mình là bên thứ hai trong danh sách (đấu với bạn).
function dauTran({ ten, nen, ta, dich, hat = (Math.random() * 1e9) | 0, he = 1, lat = false, banBe = false, xong }) {
  if (!lat && !banBe && MIS.bat("yeu")) he *= 0.1;
  const kq = lat ? DR.danh(dich, ta, hat) : DR.danh(ta, dich, hat, he),
    doi2 = lat ? [dich, ta] : [ta, dich],
    ds = doi2.flatMap((d, p) => d.slice(0, 5).map((x, i) => ({ x, ben: lat ? 1 - p : p, cho: i })));
  ds.forEach((u, i) =>
    Object.assign(u, { i, mau: kq.dau[i], max: kq.max[i], hien: kq.dau[i], ox: 0, oy: 0, rung: 0, chop: 0, bang: 0, mat: 1, no: 0 }),
  );
  dongBang();
  const T = (tran = {
    ds,
    kq,
    ta,
    dich,
    hat0: hat,
    he,
    choLenh: !lat && !banBe,
    lenh: [],
    nham: null,
    nen,
    t: 0,
    dt: 0,
    hat: [],
    chu: [],
    tia: null,
    phep: null, // cảnh tuyệt chiêu đang diễn, xem ve/chieu.js
    tho: [], // hơi thở đang bay
    toi: 0,
    luot: 0,
    cho: [],
    boQua: false,
    xong: false,
    lac: 0,
  });
  $("man-tran").hidden = false;
  document.body.classList.add("trong-tran");
  $("tran-ten").innerHTML = `<b>${an(ten)}</b><span>Lượt 1</span>`;
  $("tran-chieu").textContent = "";
  coTran();
  veLenh();
  Nhac.nen(dich.some((x) => x.trum) || nen === "toi" ? "trum" : "dau");
  chieuTran(T).then(() => {
    if (tran !== T) return;
    T.xong = true;
    const thang = T.kq.thang === (lat ? 1 : 0);
    $("tran-lenh").hidden = true;
    Nhac.phat(thang ? "thang" : "thua");
    xong(T.kq, thang);
  });
}
function dongTran() {
  tran = null;
  $("man-tran").hidden = true;
  document.body.classList.remove("trong-tran");
  Nhac.nen("dong");
}
// ---------- Ra lệnh ----------
// Lệnh có hiệu lực từ lượt kế tiếp. Tính lại cả trận với lệnh mới; phần đã diễn giữ nguyên vì cùng hạt số.
function raLenh(k, b) {
  const T = tran;
  if (!T?.choLenh || T.xong || T.boQua) return;
  const n = T.luot + 1,
    cu = k === "nham" ? T.lenh.filter((l) => l.n !== n || l.k !== "nham") : T.lenh;
  if (T.lenh.some((l) => l.n === n && l.k === k && k !== "nham")) return bao("Đã ra lệnh này cho lượt kế tiếp.");
  if (DR.khiCon(cu, n) < D.LENH[k].gia) return loi(`Cần ${D.LENH[k].gia} long khí. Mỗi lượt thêm một.`);
  const lenh = [...cu, { n, k, b }],
    kq = DR.danh(T.ta, T.dich, T.hat0, T.he, lenh);
  if (!kq.viec.some((e) => e.l === "luot" && e.n === n)) return bao("Trận sắp xong rồi, không cần ra lệnh nữa.");
  T.lenh = lenh;
  T.kq = kq;
  if (k === "nham") T.nham = T.ds[b];
  Nhac.phat("bam");
  NhapVai.ghi("ngoc.di-tich-rong.lenh", 1);
  veLenh();
}
for (const [k, L] of Object.entries(D.LENH))
  if (L.gia) {
    const b = el(
      `<button type="button" class="tron-vang" data-k="${k}" title="${L.ta}" aria-label="${L.ten}: ${L.ta}, tốn ${L.gia} long khí">${BI(L.bt)}<em>${L.gia}</em><kbd class="chi-may">${$("tran-lenh").lastChild.children.length + 1}</kbd><small>${L.ten}</small></button>`,
    );
    b.onclick = () => raLenh(k);
    $("tran-lenh").lastChild.append(b);
  }
// Menu MIS "Tự đánh": thử từng lệnh trên trận tính sẵn, lệnh nào làm trận có lợi hơn thì ra.
function tuRaLenh() {
  const T = tran,
    n = T.luot + 1;
  if (!T.choLenh || T.xong || T.boQua || T.luotHo === n) return;
  T.luotHo = n;
  const diem = (k) =>
      (k.thang ? 0 : 100) + k.con.reduce((s, m, i) => s + (Math.max(0, m) / k.max[i]) * (i < T.ta.length ? 1 : -1), 0) - k.luot * 0.01,
    khi = DR.khiCon(T.lenh, n),
    thu = [["gam"], ["che"], ["hoi"], ...T.ds.filter((u) => u.ben && u.mau > 0).map((u) => ["nham", u.i])].filter(
      ([k]) => D.LENH[k].gia <= khi,
    );
  let hay = null,
    nhat = diem(T.kq) + 0.05;
  for (const [k, b] of thu) {
    const x = diem(DR.danh(T.ta, T.dich, T.hat0, T.he, [...T.lenh.filter((l) => k !== "nham" || l.n !== n || l.k !== k), { n, k, b }]));
    if (x > nhat) [nhat, hay] = [x, [k, b]];
  }
  if (hay) raLenh(...hay);
}
function veLenh() {
  const T = tran,
    h = $("tran-lenh");
  h.hidden = !T.choLenh;
  if (!T.choLenh) return;
  const n = T.luot + 1,
    khi = DR.khiCon(T.lenh, n);
  for (const b of h.querySelectorAll("button")) {
    const cho = T.lenh.some((l) => l.n === n && l.k === b.dataset.k);
    b.classList.toggle("cho", cho);
    b.classList.toggle("thieu", !cho && khi < D.LENH[b.dataset.k].gia);
  }
  $("tran-khi").innerHTML =
    `<span aria-label="${khi} long khí">${"◆".repeat(khi)}<i>${"◇".repeat(D.KHI_MAX - khi)}</i></span>${NhapVai.doc("ngoc.di-tich-rong.lenh") ? "" : "<small>Chạm một địch để cả đội nhắm. Bấm nút để ra lệnh.</small>"}`;
}
ct.addEventListener("pointerdown", (e) => {
  if (!tran?.choLenh) return;
  const xa = (u) => Math.hypot(e.clientX - u.x0, (e.clientY - (u.y0 - caoRong(u) * 0.5)) * 0.8),
    u = tran.ds.filter((x) => x.ben && x.mau > 0).sort((a, b) => xa(a) - xa(b))[0];
  if (u && xa(u) < Math.max(46, caoRong(u) * 0.7)) raLenh("nham", u.i);
});
let nenTran = null;
function coTran() {
  if (!tran) return;
  const q = MucHinh.net(),
    w = innerWidth,
    h = innerHeight,
    doc = h > w;
  ct.width = w * q;
  ct.height = h * q;
  tran.q = q;
  nenTran = DRTran.nen(tran.nen, w * Math.min(q, 1.4), h * Math.min(q, 1.4));
  // Hai con hàng trước, ba con hàng sau. Màn dọc thì giãn theo chiều cao, màn ngang thì giãn theo chiều rộng.
  tran.k = doc ? Math.min(w / 780, h / 1250) : Math.min(w / 1500, h / 760);
  const tren = doc ? 0.48 : 0.6,
    duoi = doc ? 0.84 : 0.93;
  for (const u of tran.ds) {
    const dau = u.cho < 2,
      so = Math.min(5, tran.ds.filter((z) => z.ben === u.ben).length),
      n = dau ? Math.min(2, so) : so - 2,
      i = dau ? u.cho : u.cho - 2,
      f = n === 1 ? 0.5 : i / (n - 1),
      xa = dau ? (doc ? 0.17 : 0.14) : doc ? 0.37 : 0.35;
    // màn ngang: xếp chéo để rồng và tên không đè lên nhau
    u.x0 = w * (0.5 + (u.ben ? 1 : -1) * (xa + (f - 0.5) * (doc ? 0.02 : n > 1 ? (dau ? 0.13 : 0.12) : 0)));
    u.y0 = h * (tren + (duoi - tren) * (dau ? 0.22 + f * 0.56 : f));
  }
}
const nghiTran = (T, s) => new Promise((r) => (T.boQua || tran !== T ? r() : T.cho.push([T.t + s, r])));
const caoRong = (u) => [115, 185, 245][u.x.doan] * tran.k * (u.x.trum ? 1.35 : 1);
function chuBay(T, u, chu, mau, to_ = 1) {
  T.chu.push({ x: u.x0 + u.ox + (Math.random() - 0.5) * 30, y: u.y0 - caoRong(u) * 0.75, chu, mau, to: to_, t: 0 });
}
function phunHat(T, u, toc, n, manh = 1) {
  for (let i = 0; i < n * MucHinh.hat; i++) {
    const a = Math.random() * 6.283,
      l = (60 + Math.random() * 190) * tran.k * manh;
    T.hat.push({
      x: u.x0 + u.ox,
      y: u.y0 - caoRong(u) * 0.45,
      vx: Math.cos(a) * l,
      vy: Math.sin(a) * l - 60 * tran.k,
      toc,
      s: (16 + Math.random() * 26) * tran.k * manh,
      n: Math.random() * 6,
      t: 0,
      dai: 0.5 + Math.random() * 0.45,
    });
  }
}
// Kéo một giá trị từ a tới b trong s giây.
function truot(T, s, f) {
  if (T.boQua) return (f(1), Promise.resolve());
  return new Promise((r) => (T.keo ||= []).push({ t0: T.t, s, f, r }));
}
const KEU = { cay: "co", dat: "dat", sam: "dien", lua: "lua", bang: "bang", sang: "hoi", toi: "ma" };
async function chieuTran(T) {
  await nghiTran(T, 0.6);
  for (let i = 0; i < T.kq.viec.length; i++) {
    if (tran !== T) return;
    const V = T.kq.viec, // ra lệnh giữa chừng thì phần sau đổi, nên đọc lại mỗi việc
      e = V[i],
      a = T.ds[e.a],
      b = T.ds[e.b],
      nhanh = T.boQua;
    if (e.l === "luot") {
      T.luot = e.n;
      $("tran-ten").lastChild.textContent = "Lượt " + e.n;
      if (T.choLenh) veLenh();
    } else if (e.l === "lenh") {
      if (nhanh) continue;
      $("tran-chieu").textContent = D.LENH[e.k].ten + "!";
      $("tran-chieu").style.setProperty("--m", "#ffb52e");
      $("tran-chieu").classList.remove("hien");
      void $("tran-chieu").offsetWidth;
      $("tran-chieu").classList.add("hien");
      Nhac.phat(e.k === "gam" ? "rong" : e.k === "hoi" ? "hoi" : "tang");
      if (e.k === "gam") T.lac = 1;
      await nghiTran(T, 0.6);
    } else if (e.l === "no") a.no = e.no;
    else if (e.l === "giai") {
      for (const j of e.bs) T.ds[j].bang = 0;
    } else if (e.l === "chieu") {
      a.no = 0;
      if (nhanh) continue;
      const mau = D.TOC[e.toc].mau;
      T.tia = { u: a, mau, t: 0 };
      $("tran-chieu").textContent = D.TOC[e.toc].chieu;
      $("tran-chieu").style.setProperty("--m", mau);
      $("tran-chieu").classList.remove("hien");
      void $("tran-chieu").offsetWidth;
      $("tran-chieu").classList.add("hien");
      Nhac.phat("rong");
      await truot(T, 0.34, (k) => (a.oy = -46 * tran.k * k));
      await nghiTran(T, 0.4);
      await truot(T, 0.12, (k) => (a.oy = -46 * tran.k * (1 - k)));
      a.vuaChieu = true;
      const trung = [];
      for (let j = i + 1; V[j] && !["luot", "no", "chieu"].includes(V[j].l); j++)
        if (V[j].l === "trung" && V[j].a === e.a) trung.push(T.ds[V[j].b]);
      T.phep = { toc: e.toc, t: 0, a, trung };
      await nghiTran(T, DRChieu.TRUNG);
      T.lac = 1;
    } else if (e.l === "trung" || e.l === "ne") {
      const lien = V[i - 1]?.l === "trung" && V[i - 1].a === e.a && a.vuaChieu;
      if (!nhanh && !lien && !a.vuaChieu) {
        if (a.cho > 1) {
          // hàng sau phun hơi thở từ xa
          const h = { a, b, toc: D.LOAI[a.x.loai].toc, p: 0 };
          T.tho.push(h);
          Nhac.phat("truot");
          await truot(T, 0.26, (k) => (h.p = k));
          T.tho.splice(T.tho.indexOf(h), 1);
        } else {
          // hàng trước lao tới cắn một phát
          const x = b.x0 - a.x0 - (a.ben ? -1 : 1) * 95 * tran.k,
            y = b.y0 - a.y0;
          await truot(T, 0.17, (k) => ((a.ox = x * k * k), (a.oy = y * k * k)));
        }
      }
      if (e.l === "ne") {
        if (!nhanh) {
          chuBay(T, b, "Né", "#8df0a8");
          Nhac.phat("truot");
          await truot(T, 0.12, (k) => (b.ox = (b.ben ? 1 : -1) * 40 * tran.k * Math.sin(k * 3.14)));
        }
      } else {
        b.mau = e.con;
        b.khien = e.kh > 0;
        b.no = e.no;
        if (!nhanh) {
          b.chop = 1;
          b.rung = 1;
          phunHat(T, b, e.toc, a.vuaChieu ? 15 : 7, a.vuaChieu ? 1.35 : 1);
          chuBay(T, b, (e.chi ? "Chí mạng! " : "") + "-" + e.n, e.chi ? "#ff4a3d" : e.khac ? "#ffb52e" : "#ffffff", e.chi ? 1.35 : 1);
          if (e.khac && !e.chi) chuBay(T, b, "Khắc hệ", "#ffe14d", 0.7);
          if (e.e === "khuat") chuBay(T, b, "Bất Khuất!", "#8df0ff");
          Nhac.phat(a.vuaChieu ? KEU[e.toc] : e.chi ? "manh" : "trung");
          if (e.chi) T.lac = 1;
        }
      }
      if (nhanh) continue;
      const nua = V[i + 1]?.a === e.a && V[i + 1]?.l === "trung";
      await nghiTran(T, a.vuaChieu ? 0.13 : 0.1);
      if (!nua) {
        const [x, y] = [a.ox, a.oy];
        if (x || y) await truot(T, 0.17, (k) => ((a.ox = x * (1 - k)), (a.oy = y * (1 - k))));
        if (a.vuaChieu) await nghiTran(T, 0.32);
        a.vuaChieu = false;
      }
    } else if (e.l === "hoi" || e.l === "chay" || e.l === "phan") {
      b.mau = e.con;
      if (nhanh) continue;
      chuBay(T, b, (e.l === "hoi" ? "+" : "-") + e.n, e.l === "hoi" ? "#7dff7a" : "#ff9a3c", 0.85);
      if (e.l === "chay") {
        phunHat(T, b, "lua", 5, 0.8);
        await nghiTran(T, 0.25);
      }
    } else if (e.l === "khien") {
      for (const j of e.bs) T.ds[j].khien = true;
      if (!nhanh) Nhac.phat("tang");
    } else if (e.l === "bang") b.bang = 1;
    else if (e.l === "tan") {
      if (!nhanh) {
        chuBay(T, a, "Đóng băng", "#a8ecff", 0.8);
        await nghiTran(T, 0.3);
      }
      a.bang = 0;
    }
  }
  for (const u of T.ds) u.ox = u.oy = 0;
  await nghiTran(T, 0.7);
}
function veTran(dt) {
  const T = tran;
  dt *= tocDo;
  T.t += dt;
  for (const [i, [t, r]] of [...T.cho.entries()].reverse())
    if (T.t >= t || T.boQua) {
      T.cho.splice(i, 1);
      r();
    }
  for (const k of T.keo || []) {
    k.p = T.boQua ? 1 : Math.min(1, (T.t - k.t0) / k.s);
    k.f(k.p);
    if (k.p >= 1) k.r();
  }
  T.keo = (T.keo || []).filter((k) => k.p < 1);
  const w = innerWidth,
    h = innerHeight;
  g3.setTransform(T.q, 0, 0, T.q, 0, 0);
  T.lac = Math.max(0, T.lac - dt * 3);
  g3.drawImage(nenTran, 0, 0, w, h);
  DRKhi.ve(g3, T.nen, w, h, T.t, Math.max(0.7, T.k * 1.2));
  if (T.lac) g3.translate(Math.sin(T.t * 70) * 7 * T.lac * T.k, Math.cos(T.t * 60) * 5 * T.lac * T.k);
  if (T.tia) {
    T.tia.t += dt;
    g3.fillStyle = `rgb(10 4 24 / ${0.5 * Math.min(1, T.tia.t * 5, Math.max(0, (1 - T.tia.t) * 4))})`;
    g3.fillRect(-20, -20, w + 40, h + 40);
  }
  for (const u of [...T.ds].sort((a, b) => a.y0 + a.oy * 0 - b.y0)) {
    if (T.tia && T.tia.u === u)
      DRTran.tia(
        g3,
        u.x0 + u.ox,
        u.y0 + u.oy - caoRong(u) * 0.5,
        270 * T.k,
        T.tia.mau,
        T.t,
        Math.min(1, T.tia.t * 4, Math.max(0, (1.05 - T.tia.t) * 3)),
      );
    u.hien += (u.mau - u.hien) * Math.min(1, dt * 9);
    if (u.mau <= 0) u.mat = Math.max(0, u.mat - dt * 1.9);
    if (!u.mat) continue;
    u.chop = Math.max(0, u.chop - dt * 6);
    u.rung = Math.max(0, u.rung - dt * 4);
    const x = u.x0 + u.ox + Math.sin(T.t * 80) * u.rung * 6 * T.k,
      y = u.y0 + u.oy,
      k = T.k * (u.x.trum ? 1.35 : 1),
      cao = caoRong(u);
    g3.fillStyle = "rgb(20 10 30 / .28)";
    g3.beginPath();
    g3.ellipse(x, u.y0 + (u.ox ? u.oy : 0), [48, 68, 84][u.x.doan] * k, 12 * k, 0, 0, 7);
    g3.fill();
    R.dan(g3, u.x.loai, u.x.doan, x, y, k, T.t + u.i * 0.7, !u.ben, {
      lop: u.mat * (1 - u.chop * 0.55),
      nghieng: u.mau <= 0 ? (1 - u.mat) * (u.ben ? 0.8 : -0.8) : 0,
      mac: u.x.mac,
    });
    if (u.bang) {
      g3.fillStyle = "rgb(150 225 255 / .45)";
      g3.strokeStyle = "#e8fbff";
      g3.lineWidth = 3 * T.k;
      g3.beginPath();
      g3.roundRect(x - 62 * k, y - cao, 124 * k, cao + 6, 16 * k);
      g3.fill();
      g3.stroke();
    }
    if (u.mau <= 0) continue;
    if (u.khien) {
      g3.strokeStyle = "rgb(140 225 255 / .85)";
      g3.fillStyle = "rgb(120 210 255 / .16)";
      g3.lineWidth = 3 * T.k;
      g3.beginPath();
      g3.ellipse(x, y - cao * 0.46, 78 * k, cao * 0.62, 0, 0, 7);
      g3.fill();
      g3.stroke();
    }
    if (T.nham === u) {
      // vòng ngắm dưới chân con đang bị cả đội nhắm
      g3.strokeStyle = "#ff3b2e";
      g3.lineWidth = 5 * Math.max(T.k, 0.5);
      g3.setLineDash([14 * k, 9 * k]);
      g3.lineDashOffset = -T.t * 30;
      g3.beginPath();
      g3.ellipse(x, u.y0, 74 * k, 22 * k, 0, 0, 7);
      g3.stroke();
      g3.setLineDash([]);
    }
    // tên, cấp, thanh máu
    const r = 58 * Math.max(T.k, 0.48),
      yy = y - cao - 16 * T.k;
    g3.fillStyle = "#1b1020";
    g3.fillRect(x - r - 2, yy - 2, r * 2 + 4, 11);
    g3.fillStyle = u.ben ? "#ff5a4a" : "#6fe04a";
    g3.fillRect(x - r, yy, r * 2 * (u.hien / u.max), 7);
    g3.fillStyle = "rgb(255 255 255 / .4)";
    g3.fillRect(x - r, yy, r * 2 * (u.hien / u.max), 2.5);
    if (!u.ben || u.no >= 100) {
      // nộ: đầy thì lượt tới ra chiêu
      g3.fillStyle = "#1b1020";
      g3.fillRect(x - r - 2, yy + 8, r * 2 + 4, 6);
      g3.fillStyle = u.no >= 100 && T.t % 0.4 < 0.2 ? "#fff3b0" : "#ffb52e";
      g3.fillRect(x - r, yy + 9, r * 2 * (u.no / 100), 3);
    }
    g3.font = `600 ${Math.max(10, 15 * T.k)}px "Be Vietnam Pro", system-ui, sans-serif`;
    g3.textAlign = "center";
    g3.lineWidth = 3;
    g3.lineJoin = "round";
    g3.strokeStyle = "#1b1020";
    g3.fillStyle = "#fff";
    const chu = T.k < 0.6 ? "Cấp " + u.x.cap : `${u.x.ten || D.LOAI[u.x.loai].ten} · ${u.x.cap}`;
    g3.strokeText(chu, x, yy - 6);
    g3.fillText(chu, x, yy - 6);
  }
  const oDau = (u) => [u.x0 + u.ox, u.y0 + u.oy, caoRong(u)];
  if (T.phep) {
    const p = T.phep,
      song = T.ds.filter((u) => u.ben === p.a.ben && u.mau > 0);
    p.t += dt;
    if (!DRChieu.ve(g3, { toc: p.toc, t: p.t, k: T.k, w, h, a: oDau(p.a), dich: p.trung.map(oDau), ta: song.map(oDau) })) T.phep = null;
  }
  for (const { a, b, toc, p } of T.tho) {
    const [x0, y0, c0] = oDau(a),
      [x1, y1, c1] = oDau(b);
    DRChieu.tho(g3, toc, D.TOC[toc].mau, x0 + (a.ben ? -40 : 40) * T.k, y0 - c0 * 0.8, x1, y1 - c1 * 0.45, p, T.k, T.t);
  }
  if (T.tia && T.tia.t < 0.9) veDai(T, w, h);
  if (T.tia?.t > 1.05) T.tia = null;
  T.hat = T.hat.filter((p) => (p.t += dt) < p.dai);
  for (const p of T.hat) {
    g3.save();
    g3.globalAlpha = Math.min(1, (1 - p.t / p.dai) * 2);
    g3.translate(p.x + p.vx * p.t, p.y + p.vy * p.t + 210 * T.k * p.t * p.t);
    g3.rotate(p.n + p.t * 4);
    DRTran.HAT[p.toc](g3, p.s);
    g3.restore();
  }
  T.chu = T.chu.filter((c) => (c.t += dt) < 1);
  g3.textAlign = "center";
  for (const c of T.chu) {
    const phong = c.t < 0.12 ? 0.5 + c.t * 6 : 1.2 - Math.min(0.2, (c.t - 0.12) * 1.2);
    g3.globalAlpha = Math.min(1, (1 - c.t) * 3);
    g3.font = `700 ${Math.max(17, 36 * T.k) * c.to * phong}px "Saira Condensed", system-ui, sans-serif`;
    g3.lineWidth = Math.max(4, 7 * T.k);
    g3.lineJoin = "round";
    g3.strokeStyle = "#35101c";
    g3.fillStyle = c.mau;
    const r = g3.measureText(c.chu).width / 2 + 6,
      x = Math.max(r, Math.min(w - r, c.x)),
      y = c.y - c.t * 62 * T.k;
    g3.strokeText(c.chu, x, y);
    g3.fillText(c.chu, x, y);
  }
  g3.globalAlpha = 1;
  MucHinh.hau(g3);
}
// Dải chân dung lướt ngang màn lúc một con tung tuyệt chiêu
function veDai(T, w, h) {
  const { u, mau, t } = T.tia,
    ra = Math.min(1, t * 7),
    tan = Math.min(1, (0.9 - t) * 7),
    cao = Math.min(h * 0.25, 210),
    y = h * 0.13,
    s = u.ben ? -1 : 1,
    k = (cao / 150) * [1.5, 1, 0.8][u.x.doan],
    x = w / 2 - s * (w * 0.5 + 120) + s * ra * (Math.min(w * 0.3, 330) + 120) + s * t * 26;
  g3.save();
  g3.globalAlpha = tan;
  g3.beginPath();
  g3.moveTo(0, y + 16);
  g3.lineTo(w, y - 16);
  g3.lineTo(w, y + cao - 16);
  g3.lineTo(0, y + cao + 16);
  g3.closePath();
  const d = g3.createLinearGradient(s > 0 ? 0 : w, 0, s > 0 ? w : 0, 0);
  d.addColorStop(0, DRNet.toi(mau, 0.35));
  d.addColorStop(0.45, mau);
  d.addColorStop(1, DRNet.mo(DRNet.toi(mau, 0.6), 0.25));
  g3.fillStyle = d;
  g3.fill();
  g3.lineWidth = 4;
  g3.strokeStyle = "#fff6d0";
  g3.stroke();
  g3.clip();
  g3.fillStyle = "rgb(255 255 255 / .28)";
  for (let i = 0; i < 12; i++)
    g3.fillRect(((((i * 0.173 + t * 1.6 * s) % 1) + 1) % 1) * w, y - 16 + ((i * 53) % (cao + 20)), w * 0.13, 2 + (i % 3));
  R.dan(g3, u.x.loai, u.x.doan, x, y + cao * 1.5, k * 1.35, T.t, s > 0, { mac: u.x.mac });
  g3.restore();
}
$("toc-do").textContent = "×" + tocDo;
$("toc-do").onclick = () => {
  tocDo = v.toc_ = (tocDo % 3) + 1;
  luu();
  $("toc-do").textContent = "×" + tocDo;
  Nhac.phat("bam");
};
$("bo-qua").onclick = () => tran && (tran.boQua = true);
// Mỗi rồng bên mình gây bao nhiêu sát thương trong trận vừa xem.
function congTrang(T) {
  const ds = T.ds.filter((u) => !u.ben).map((u) => ({ u, n: 0 }));
  for (const e of T.kq.viec)
    if (e.l === "trung" || e.l === "phan") {
      const x = ds.find((y) => y.u.i === e.a);
      if (x) x.n += e.n;
    }
  const max = Math.max(1, ...ds.map((x) => x.n));
  return `<div class="cong-trang" role="group" aria-label="Sát thương đã gây">${ds
    .map(
      ({ u, n }) =>
        `<span class="${n === max && ds.length > 1 ? "nhat" : ""} ${T.kq.con[u.i] > 0 ? "" : "guc"}"><img src="${R.anh(u.x.loai, u.x.doan, u.x.mac)}" alt="${an(u.x.ten || D.LOAI[u.x.loai].ten)}"><i class="thanh"><i style="width:${(n / max) * 100}%"></i></i><small>${soDep(n)}</small></span>`,
    )
    .join("")}</div>`;
}
// Bảng kết quả. lai: hàm đánh lại hoặc đánh tiếp.
function baoKq(thang, sao, qua, { ten = "", tiep = null, chuTiep = "", ve = null } = {}) {
  let di = ve;
  bang(
    ten || (thang ? "Chiến thắng!" : "Thua mất rồi"),
    (h) => {
      h.innerHTML = `<div class="ket-qua">${thang && sao ? `<div class="sao-to">${[1, 2, 3].map((i) => `<span class="${i <= sao ? "co" : ""}">★</span>`).join("")}</div>` : ""}<p>${thang ? (qua.length ? "Nhận được: " + qua.map((q) => `<b>${an(q)}</b>`).join(", ") : "Hay lắm!") : "Cho rồng ăn, đào tạo, khảm ngọc rồi thử lại. Để ý tộc khắc nhau nữa."}</p>${tran ? congTrang(tran) : ""}<div class="hang giua">${tiep ? `<button type="button" class="chinh">${chuTiep}</button>` : ""}<button type="button" class="phu">Xong</button></div></div>`;
      if (tiep)
        h.querySelector(".chinh").onclick = () => {
          di = tiep;
          dongBang();
        };
      h.querySelector(".phu").onclick = dongBang;
    },
    {
      dong: () => {
        dongTran();
        di?.();
      },
    },
  );
}
