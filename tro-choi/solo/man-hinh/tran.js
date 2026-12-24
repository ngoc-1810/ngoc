// Trận đấu: chạy luật mỗi 1/60 giây, máy quay, vẽ, tiếng, thanh máu.
const cv = $("c"),
  ct = cv.getContext("2d"),
  TIENG_THA = {
    riu: "nem",
    den: "lua",
    nut: "dat",
    cay: "co",
    vong: "dat",
    trau: "dat",
    chep: "nuoc",
    rong: "rong",
    gio: "truot",
    loc: "truot",
    chum: "nem",
    lo: "lua",
    trang: "no",
    lua: "truot",
    ken: "truot",
    long: "nem",
    hac: "truot",
    giot: "nuoc",
    chu: "dat",
  };
let rongMan = 0,
  caoMan = 0,
  doNet = 1,
  camX = 0,
  camTl = 1,
  rung = 0,
  truocKhung = 0,
  duBuoc = 0,
  tren = 0;
function doCo() {
  doNet = MucHinh.net();
  rongMan = innerWidth;
  caoMan = innerHeight;
  cv.width = rongMan * doNet;
  cv.height = caoMan * doNet;
  tren = parseFloat(getComputedStyle($("dung")).marginTop) || 0;
}
addEventListener("resize", doCo);
MucHinh.khiDoi = () => {
  VeNguoi.xoaKho();
  taiVatLieu();
  doCo();
};
// Ảnh vân tải xong thì chân dung phải vẽ lại
const taiVatLieu = () =>
  VatLieu.bat() &&
  VatLieu.nap().then(() => {
    VeNguoi.xoaKho();
    if (!tr && VatLieu.co) veChon();
  });
taiVatLieu();

function vaoTran(che, them = {}) {
  const san = them.san || luu.san,
    ba = che === "doi" && [...D.DS].sort(() => Math.random() - 0.5).slice(0, 3),
    dich = ba ? ba[0] : them.dich || luu.dich,
    toi = (id) => ({ id, tro: luu.tro, do: luu.do, kim: che === "hai" ? 1 : KhoDo.kim("vs", id) }),
    st = LD.tao(
      { ...toi(luu.toi), doi: ba && [luu.toi2, luu.toi3].map(toi) },
      {
        doi: ba && ba.slice(1).map((id) => ({ id, tro: batKy(D.DS), do: [batKy(D.DSDO), batKy(D.DSDO)] })),
        id: dich,
        tro: them.tro || batKy(D.DS.filter((k) => k !== dich)),
        do: che === "leo" ? them.do : che === "tap" ? [] : luu.doDich,
      },
    );
  st.tap = che === "tap";
  const mau = [luu.mau, che === "leo" ? 0 : luu.mauDich];
  if ((ba || dich === luu.toi) && mau[0] === mau[1]) mau[1] = (mau[0] + 1) % 4; // cùng võ sĩ thì phải khác màu áo
  dungTran({
    che,
    st,
    san,
    them,
    mau,
    may: ["may", "leo", "doi"].includes(che) ? LD.taoMay(1, them.kho, Math.random) : null,
  });
}
// t: { che, st, san, them, may, mau } và khi đấu hai máy thêm { db, toi }
function dungTran(t) {
  const { che, st } = t;
  tr = {
    ...t,
    dung: false,
    tre: st.ng.map((f) => f.max),
    nho: [{}, {}],
    bang: null,
    lien: [0, 0],
    lienT: [0, 0],
  };
  VeVat.xoa();
  cho = null;
  thaHet();
  camX = 0;
  man("");
  $("touch").hidden = !cam;
  $("dung").hidden = false;
  $("chieu").hidden = che !== "tap";
  if (che === "tap")
    $("chieu").innerHTML =
      (cam ? "Bấm nút tạm dừng để xem bảng chiêu." : bangChieu(luu.toi)) + "<p>Địch đứng yên, máu và khí tự đầy lại.</p>";
  baoTo(`Hiệp ${st.hiep}`, 80);
  Nhac.mo();
  Nhac.nen(che === "tap" ? "rung" : "dau");
}
function baoTo(chu, song) {
  tr.bang = { chu, t: 0, song };
}
function raTran() {
  tr = null;
  thaHet();
  Nhac.nen("lang");
  $("touch").hidden = $("dung").hidden = $("chieu").hidden = true;
}
function tamDung() {
  if (!tr || tr.dung) return;
  tr.dung = !tr.db; // đấu với bạn thì trận vẫn chạy
  thaHet();
  const lai = () => {
    $("bang").hidden = true;
    if (tr) tr.dung = false;
  };
  const hien = () =>
    bang(
      tr.db ? "Trận vẫn đang chạy" : "Tạm dừng",
      `<p>${D.VO_SI[tr.st.ng[0].id].ten} gặp ${D.VO_SI[tr.st.ng[1].id].ten}, ${VeSan.SAN[tr.san].ten}.</p>${bangChieu(tr.st.ng[tr.toi ?? 0].id)}`,
      [
        ["Đánh tiếp", lai],
        ["Cách chơi", () => cachChoi(hien)],
        ["Cài đặt", () => caiDat(hien)],
        ["Bỏ trận", () => (tr.db ? thoiPhong("Bạn đã rời phòng.") : (raTran(), man("menu")))],
      ],
    );
  hien();
}
$("dung").onclick = tamDung;
document.addEventListener("visibilitychange", () => document.hidden && tr && !tr.db && $("bang").hidden && tamDung());

function hetTran() {
  const { st, che, them } = tr,
    thang = st.thang === 0,
    ten = D.VO_SI[st.ng[Math.max(0, st.thang)].id].ten,
    choiLai = () => vaoTran(che, them);
  tr.dung = true;
  Nhac.phat(che === "hai" || thang ? "thang" : "thua");
  if (che !== "tap" && che !== "hai")
    KhoDo.tran(thang, che === "leo" ? 1 + luu.leo * 0.1 : che === "may" ? { de: 0.6, vua: 1, kho: 1.5 }[luu.kho] : 1.2);
  const tySo = `<p class="ty-so">${st.ng[0].thang} – ${st.ng[1].thang}</p>`,
    ve = ["Về menu", () => (raTran(), man("menu"))],
    chonLai = ["Chọn võ sĩ", () => (raTran(), moChon(che))];
  if (che !== "leo")
    return bang(st.thang < 0 ? "Hoà" : che === "hai" ? `${ten} thắng` : thang ? "Thắng trận!" : "Thua trận", tySo, [
      ["Đấu lại", choiLai],
      chonLai,
      ve,
    ]);
  const cuoi = luu.leo === THU_TU_LEO.length - 1,
    daHa = THU_TU_LEO[luu.leo];
  if (thang) {
    luu.leo = cuoi ? 0 : luu.leo + 1;
    if (cuoi) luu.voDich++;
    ghi();
  }
  bang(
    thang ? (cuoi ? "Vô địch lôi đài!" : "Qua trận!") : "Thua trận",
    tySo +
      (thang ? loiThoai(daHa, 1) + (cuoi ? `<p>${D.TRUYEN.KET}</p>` : "") : "") +
      `<p>${thang && cuoi ? `Bạn đã hạ cả mười bảy võ sĩ. Số lần vô địch: ${luu.voDich}.` : `Trận ${luu.leo + 1}/${THU_TU_LEO.length}: gặp ${D.VO_SI[THU_TU_LEO[luu.leo]].ten}.`}</p>`,
    [[thang ? (cuoi ? "Leo lại từ đầu" : "Trận tiếp") : "Đánh lại", thang ? keLeo : vaoLeo], chonLai, ve],
  );
}
const loiThoai = (id, sau) => `<blockquote class="loi"><b>${D.VO_SI[id].ten}</b>${D.TRUYEN[id][sau]}</blockquote>`;
// Kể chuyện trước trận: trận đầu có thêm lời mở.
function keLeo() {
  if (tr) raTran();
  const id = THU_TU_LEO[luu.leo];
  bang(`Trận ${luu.leo + 1}: ${D.VO_SI[id].ten}`, (luu.leo ? "" : `<p>${D.TRUYEN.MO}</p>`) + loiThoai(id, 0), [
    ["Vào trận", () => (($("bang").hidden = true), vaoLeo())],
    ["Về menu", () => (($("bang").hidden = true), man("menu"))],
  ]);
}
const vaoLeo = () =>
  vaoTran("leo", {
    dich: THU_TU_LEO[luu.leo],
    kho: 0.25 + luu.leo * 0.065,
    do: luu.leo < 2 ? [] : [D.DSDO[luu.leo % 12], D.DSDO[(luu.leo * 5 + 1) % 12]],
    san: Object.keys(VeSan.SAN)[luu.leo % Object.keys(VeSan.SAN).length],
  });

function suKienTran(e) {
  VeVat.suKien(e);
  if (e.l === "trung") {
    Nhac.phat(e.manh ? "manh" : "trung", 0.92 + Math.random() * 0.16);
    rung = Math.max(rung, e.manh ? 9 : 3);
    tr.lien[1 - e.i] = e.lien;
    tr.lienT[1 - e.i] = 70;
  } else if (e.l === "do") Nhac.phat("chem", 0.8);
  else if (e.l === "vothu") Nhac.phat("noTo");
  else if (e.l === "ra") Nhac.phat("truot", ["c1", "c2", "wu", "wj", "sj"].includes(e.k) ? 0.8 : 1.3);
  else if (e.l === "tha") Nhac.phat(TIENG_THA[e.k] || "nem");
  else if (e.l === "tuyet") Nhac.phat("hoa", 1.4);
  else if (e.l === "hien") (Nhac.phat("no"), (rung = 14));
  else if (e.l === "thoat" || e.l === "bua") Nhac.phat("no", 1.3);
  else if (e.l === "luot" || e.l === "nhay") Nhac.phat("truot", 1.6);
  else if (e.l === "trao") (Nhac.phat("truot", 0.7), (rung = 8));
  else if (e.l === "goi") Nhac.phat("len");
  else if (e.l === "nga") (Nhac.phat("dat", 1.2), (rung = Math.max(rung, 5)));
  else if (e.l === "batdau") (baoTo("Vào!", 42), Nhac.phat("manh"));
  else if (e.l === "het") {
    const f = tr.st.ng[e.i];
    baoTo(e.i < 0 ? "Hoà" : f.mau === f.max ? "Trọn vẹn!" : e.hetGio ? "Hết giờ" : "Hạ gục!", 140);
    Nhac.phat("noTo");
    if (!e.hetGio && !tr.db) tr.cham = 40; // hạ gục thì quay chậm một nửa
  }
}
function buocTran() {
  const cham = nhapCham();
  if (tr.db) buocMang(giuPhim[0] | giuPhim[1] | cham);
  else buocThuong(cham);
  VeVat.buoc();
  tr.st.ng.forEach((f, i) => {
    tr.tre[i] = f.lien ? Math.max(tr.tre[i], f.mau) : Math.max(f.mau, tr.tre[i] - f.max * 0.012);
    if (tr.lienT[i] > 0) tr.lienT[i]--;
  });
  if (tr.bang && ++tr.bang.t > tr.bang.song) tr.bang = null;
  rung *= 0.86;
  if (!tr.db && tr.st.pha === "xong") hetTran();
}
function sangHiep() {
  const { st } = tr;
  VeVat.xoa();
  tr.tre = st.ng.map((f) => f.mau);
  baoTo(!st.doi && st.ng[0].thang + st.ng[1].thang === 2 ? "Hiệp cuối" : `Hiệp ${st.hiep}`, 80);
}
function buocThuong(cham) {
  const { st, che } = tr,
    hiep = st.hiep;
  let b0 = giuPhim[0] | cham,
    b1 = 0;
  if (che === "hai") b1 = giuPhim[1];
  else b0 |= giuPhim[1];
  if (tr.may) b1 = MIS.bat("dung") ? 0 : tr.may(st);
  for (const e of LD.buoc(st, b0, b1)) suKienTran(e);
  if (st.hiep !== hiep) sangHiep();
}
const doc = () => caoMan > rongMan;
function mayQuay(k) {
  const [a, b] = tr.st.ng,
    dien = tr.st.dien,
    muon = dien ? tr.st.ng[dien.i].x * 0.7 + ((a.x + b.x) / 2) * 0.3 : (a.x + b.x) / 2,
    rong = Math.max(doc() ? 470 : 620, Math.min(doc() ? 1000 : 1250, Math.abs(a.x - b.x) + (doc() ? 190 : 330))),
    caoCan = doc() ? 330 : 385,
    dat = caoMan * (doc() ? 0.47 : 0.8),
    tl = Math.min(rongMan / rong, dat / caoCan) * (dien ? 1.12 : tr.cham > 0 ? 1.3 : 1);
  camTl += (tl - camTl) * k;
  camX += (muon - camX) * k;
  const nua = rongMan / 2 / camTl,
    bien = Math.max(0, 1090 - nua);
  camX = Math.max(-bien, Math.min(bien, camX));
  return dat;
}
// Vẽ người ra ảnh riêng rồi phủ ánh sáng của sàn, để cả người ăn cùng một nguồn sáng. Mức Thấp thì vẽ thẳng.
const anhNguoi = [0, 1].map(() => document.createElement("canvas"));
let vanVai = null;
const anhVan = [];
function nguoiSang(f, i, p) {
  const t = performance.now() / 16,
    trung = tr.st.dung > 2 && ["trung", "bay"].includes(f.tt) && f.t < 2;
  if (MucHinh.muc === "thap" && !trung) return void VeNguoi.ve(ct, f.id, p, t, { mauSo: tr.mau[i], mon: f.do, hien: f.hien > 0 });
  const o = anhNguoi[i],
    s = camTl * doNet,
    R = 210,
    T = 290,
    co = Math.ceil(360 * s);
  if (o.height !== co) {
    o.width = Math.ceil(R * 2 * s);
    o.height = co;
  }
  const c = o.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, o.width, o.height);
  c.setTransform(s, 0, 0, s, R * s, T * s);
  VeNguoi.ve(c, f.id, p, t, { mauSo: tr.mau[i], mon: f.do, hien: f.hien > 0 });
  c.globalCompositeOperation = "source-atop";
  const sang = VeSan.SANG[tr.san];
  if (trung) c.fillStyle = "rgb(255 250 235 / .82)";
  else {
    const g = c.createLinearGradient(50, -190, -50, 0);
    g.addColorStop(0, sang.tren);
    g.addColorStop(0.5, "rgb(0 0 0 / 0)");
    g.addColorStop(1, sang.duoi);
    c.fillStyle = g;
  }
  c.fillRect(-R, -T, R * 2, 360);
  if (VeNguoi.that() && !trung) {
    // thớ vải, da: phủ vân mịn lên cả người
    vanVai ??= c.createPattern(VatLieu.xam("vua"), "repeat");
    vanVai.setTransform(new DOMMatrix().scale(0.22));
    c.globalCompositeOperation = "overlay";
    c.globalAlpha = 0.4;
    c.fillStyle = vanVai;
    // overlay tô cả chỗ trống nên chỉ phủ khi đã khoá theo hình: vẽ lên bản sao rồi cắt
    const [m, g] = (anhVan[i] ??= VatLieu.giay(8));
    if (m.width !== o.width || m.height !== o.height) Object.assign(m, { width: o.width, height: o.height });
    g.globalCompositeOperation = "copy";
    g.drawImage(o, 0, 0);
    c.fillRect(-R, -T, R * 2, 360);
    c.globalAlpha = 1;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "destination-in";
    c.drawImage(m, 0, 0);
    c.setTransform(s, 0, 0, s, R * s, T * s);
  }
  c.globalCompositeOperation = "source-over";
  // bóng mờ kéo sau lưng lúc lướt, lúc ra tuyệt kỹ, lúc hiện thân
  if (
    MucHinh.muc !== "thap" &&
    (f.tt === "luot" || LD.TON[f.don] || f.don === "wj" || f.don === "lu" || f.don === "bo") &&
    Math.abs(f.vx) > 3
  )
    for (const k of [3, 2, 1]) {
      const cu = ct.globalAlpha;
      ct.globalAlpha = cu * (0.34 - k * 0.08);
      ct.drawImage(o, -R - k * Math.abs(f.vx) * 2.2, -T + k * f.vy * 1.6, R * 2, 360);
      ct.globalAlpha = cu;
    }
  ct.drawImage(o, -R, -T, R * 2, 360);
}
function veNguoiTran(f, i) {
  const m = tr.nho[i],
    p = VeNguoi.theo(m, VeNguoi.dich(f, LD.DON), theoGio(f.tt === "don" || f.tt === "trung" ? 0.5 : 0.3)),
    q = p.slice();
  ct.save();
  ct.translate(f.x, 0);
  ct.fillStyle = "rgb(35 26 20 / .28)";
  ct.beginPath();
  ct.ellipse(0, 4, Math.max(14, 40 - f.y * 0.08), 8, 0, 0, 7);
  ct.fill();
  ct.translate(tr.st.dung && ["trung", "bay"].includes(f.tt) ? Math.sin(tr.st.dung * 9) * 4 : 0, -f.y);
  ct.scale(f.h, 1);
  if (f.hien > 0 && (f.hien > 90 || f.hien % 12 > 5)) {
    VeVat.lua(ct, 62, 235, performance.now() / 40, VeNguoi.HINH[f.id].mau);
    VeVat.lua(ct, 42, 170, performance.now() / 40 + 5, "#ffe59a");
  }
  // lặn xuống đất: chỉ vẽ phần trên mặt đất
  if (f.tt === "don" && f.an > 0) {
    ct.beginPath();
    ct.rect(-200, -400, 400, 400);
    ct.clip();
    ct.translate(0, 150 * Math.sin((f.an / 14) * Math.PI));
  }
  if (f.vo > 0 && f.tt !== "luot" && f.vo % 6 < 3) ct.globalAlpha = 0.55;
  // địch đang loạn hướng thì thấy thêm hai bóng giả của Ảnh Đăng
  if (f.id === "anh" && tr.st.ng[1 - f.phe].loan > 0)
    for (const d of [-150, 150]) {
      ct.save();
      ct.globalAlpha *= 0.42 + 0.2 * Math.sin(f.t / 7 + d);
      ct.translate(d + Math.sin(performance.now() / 260 + d) * 16, 0);
      VeNguoi.ve(ct, f.id, q, performance.now() / 16, { mauSo: tr.mau[i], mon: f.do });
      ct.restore();
    }
  nguoiSang(f, i, q);
  if (i === (tr.toi ?? 0) && tr.che !== "hai") VeNguoi.mang(ct, VeNguoi.da([-9, -204], [9, -204], [0, -190]), "#4d9a4a", 3);
  if (f.tt === "choang")
    for (let j = 0; j < 3; j++)
      VeNguoi.mang(ct, VeNguoi.tron(Math.cos(f.t / 6 + j * 2.1) * 30 + 14, -176 + Math.sin(f.t / 6 + j * 2.1) * 8, 6), "#e5a823", 2);
  ct.restore();
}
function chu(s, x, y, co, mau, can = "center", vien = 4) {
  ct.font = `700 ${co}px "Saira Condensed", sans-serif`;
  ct.textAlign = can;
  ct.lineJoin = "round";
  ct.lineWidth = vien;
  ct.strokeStyle = VeNguoi.MUC;
  ct.strokeText(s, x, y);
  ct.fillStyle = mau;
  ct.fillText(s, x, y);
}
function veThanh() {
  const { st } = tr,
    nho = Math.min(rongMan, caoMan) < 520,
    le = Math.max(8, rongMan > 1000 ? (rongMan - 1000) / 2 : 8),
    y = tren + 6,
    co = nho ? 42 : 62,
    giua = nho ? 27 : 40,
    dai = rongMan / 2 - le - giua - co - 4,
    day = nho ? 13 : 19;
  st.ng.forEach((f, i) => {
    ct.save();
    if (i) ct.transform(-1, 0, 0, 1, rongMan, 0);
    const x = le + co + 4;
    ct.fillStyle = VeNguoi.MUC;
    ct.fillRect(le - 2, y - 2, co + 4, co + 4);
    ct.drawImage(VeNguoi.chanDung(f.id, 128, false, tr.mau[i]), le, y, co, co);
    const hop = (hy, h, p, mau) => ((ct.fillStyle = mau), ct.fillRect(x, hy, Math.max(0, dai * p), h));
    ct.fillStyle = VeNguoi.MUC;
    ct.fillRect(x - 2, y - 2, dai + 4, day + 4);
    hop(y, day, 1, "#6d5a45");
    hop(y, day, tr.tre[i] / f.max, "#fbf3e0");
    hop(y, day, f.mau / f.max, f.mau / f.max < 0.25 ? "#e2452e" : i ? "#d97a2b" : "#4d9a4a");
    const ky = y + day + 5,
      kh = nho ? 7 : 9,
      dk = Math.min(dai, nho ? 130 : 240),
      o = dk / 3;
    for (let v = 0; v < 3; v++) {
      ct.fillStyle = VeNguoi.MUC;
      ct.fillRect(x + v * o - 2, ky - 1, o - 1, kh + 2);
      ct.fillStyle = f.khi >= LD.KHI_MAX ? "#e2452e" : "#f0b429";
      ct.fillRect(x + v * o, ky, (o - 5) * Math.max(0, Math.min(1, f.khi / 100 - v)), kh);
    }
    if (st.doi)
      st.doi[i].forEach((n, v) => {
        // đồng đội đang chờ vào
        const r = rongMan < 420 ? 15 : nho ? 22 : 30,
          dx = x + dai - (v + 1) * (r + 4);
        ct.fillStyle = VeNguoi.MUC;
        ct.fillRect(dx - 2, ky - 1, r + 4, r + 4);
        ct.drawImage(VeNguoi.chanDung(n.id, 128, false, tr.mau[i]), dx, ky + 1, r, r);
      });
    else
      for (let v = 0; v < 2; v++) VeNguoi.mang(ct, VeNguoi.tron(x + dai - 7 - v * 17, ky + 5, 5.5), f.thang > v ? "#e2452e" : "#fbf3e0", 2);
    ct.restore();
    const mx = i ? rongMan - x : x,
      can = i ? "right" : "left";
    chu(D.VO_SI[f.id].ten, mx, ky + kh + (nho ? 15 : 21), nho ? 14 : 19, "#fff", can, 3);
    if (f.tro) {
      const r = nho ? 24 : 32,
        tx = i ? rongMan - le - r : le,
        ty = y + co + 6,
        cho = f.choTro / (f.choTroMax || LD.CHO_TRO);
      f.do.forEach((m, j) => {
        const dx = i ? tx - (j + 1) * (r + 5) : tx + (j + 1) * (r + 5);
        ct.fillStyle = "rgb(248 236 206 / .88)";
        ct.fillRect(dx, ty, r, r);
        VeVat.veDo(ct, m, dx + 1, ty + 1, r - 2);
        if (m === "bua" && !f.bua) ((ct.fillStyle = "rgb(35 26 20 / .72)"), ct.fillRect(dx, ty, r, r));
      });
      ct.fillStyle = VeNguoi.MUC;
      ct.fillRect(tx - 2, ty - 2, r + 4, r + 4);
      ct.drawImage(VeNguoi.chanDung(f.tro, 128, !!i), tx, ty, r, r);
      ct.fillStyle = "rgb(35 26 20 / .72)";
      ct.fillRect(tx, ty, r, r * cho);
    }
    if (!st.dien && tr.lienT[i] > 0 && tr.lien[i] > 1) {
      const ly = doc() ? caoMan * 0.2 : caoMan * (nho ? 0.27 : 0.38),
        lx = i ? rongMan - le - 8 : le + 8;
      chu(`${tr.lien[i]} đòn`, lx, ly, (nho ? 26 : 40) + Math.max(0, tr.lienT[i] - 62) * 2, "#ffcf5a", can, 6);
    }
  });
  chu(tr.che === "tap" ? "∞" : Math.max(0, Math.ceil(st.gio / 60)), rongMan / 2, y + (nho ? 24 : 38), nho ? 28 : 44, "#fff", "center", 5);
}
// Cảnh riêng của mỗi tuyệt kỹ: trời nhuộm màu võ sĩ, vật của chiêu trôi ngang sau lưng.
function veCanh(f, dat) {
  const k = Math.min(1, f.t / 10),
    mau = VeNguoi.HINH[f.id].mau,
    vat =
      { trong: "vong", lan: "trang", nguyet: "gio", muc: "giot", khoi: "luoi", anh: "ngua" }[f.id] ||
      D.VO_SI[f.id].tuyet.viec.find((v) => v.k)?.k,
    g = ct.createLinearGradient(0, 0, 0, dat);
  ct.save();
  ct.globalAlpha = k * 0.8;
  g.addColorStop(0, "#1c1410");
  g.addColorStop(1, mau);
  ct.fillStyle = g;
  ct.fillRect(-20, -20, rongMan + 40, dat + 20);
  if (vat && MucHinh.muc !== "thap") {
    const s = Math.max(0.5, caoMan / 620);
    for (let i = 0; i < 9; i++) {
      const v = 5 + (i % 3) * 3,
        rong = rongMan + 360,
        x = (((i * 211 + f.t * v * f.h) % rong) + rong) % rong;
      ct.save();
      ct.globalAlpha = k * (0.22 + (i % 3) * 0.1);
      ct.translate(x - 180, dat * (0.16 + ((i * 5) % 9) * 0.085));
      ct.scale(s * (0.6 + (i % 3) * 0.3), s * (0.6 + (i % 3) * 0.3));
      VeVat.ve(ct, { k: vat, t: f.t + i * 7, h: f.h, vx: f.h, vy: 0, cho: 0, song: 999, x: 0, y: 0 });
      ct.restore();
    }
  }
  ct.restore();
}
// Màn hình chạy bao nhiêu hình một giây thì tư thế và máy quay cũng đuổi theo nhanh như nhau.
let nhipVe = 1,
  cho = null; // chỗ đứng của người, trợ chiến, vật bay ở nhịp luật trước
const theoGio = (k) => 1 - Math.pow(1 - k, nhipVe),
  dai1 = () => (tr.cham > 0 ? 33.4 : 1000 / 60),
  giuaNhip = () => (tr.dung ? 1 : Math.min(1, duBuoc / dai1())),
  phe = { xa: 60, ma: (f) => f.phe },
  so = { xa: 60, ma: (o) => o.so };
function nhoTran() {
  const { ng, tro, vat } = tr.st;
  cho = [MucHinh.nhoCho(ng, ["x", "y"], phe.ma), MucHinh.nhoCho(tro, ["x", "y"], phe.ma), MucHinh.nhoCho(vat, ["x", "y"], so.ma)];
}
// Người chơi bị loạn hướng: màn ngả tím, bóng giấy chạy vòng quanh, có chữ báo.
function veLoan(f) {
  if (!(f.loan > 0) || tr.che === "hai") return;
  const k = Math.min(1, f.loan / 20),
    g = ct.createRadialGradient(rongMan / 2, caoMan / 2, caoMan * 0.25, rongMan / 2, caoMan / 2, Math.max(rongMan, caoMan) * 0.62);
  ct.save();
  g.addColorStop(0, "rgb(90 50 160 / 0)");
  g.addColorStop(1, `rgb(70 30 130 / ${0.62 * k})`);
  ct.fillStyle = g;
  ct.fillRect(0, 0, rongMan, caoMan);
  for (let i = 0; i < 6; i++) {
    const a = f.loan / 26 + i * 1.05,
      s = Math.min(rongMan, caoMan) / 620;
    ct.save();
    ct.globalAlpha = 0.34 * k;
    ct.translate(rongMan / 2 + Math.cos(a) * rongMan * 0.42, caoMan * 0.5 + Math.sin(a) * caoMan * 0.3);
    ct.scale(s, s);
    VeNguoi.VAT_NGUA(ct, "#ffe2a0");
    ct.restore();
  }
  ct.restore();
  chu("Loạn hướng!", rongMan / 2, caoMan * (doc() ? 0.2 : 0.36), Math.min(34, rongMan * 0.07), "#d9c2ff", "center", 6);
}
function veTran() {
  const { st } = tr,
    k = giuaNhip(),
    tra = cho
      ? [
          MucHinh.chenGiua(st.ng, cho[0], k, ["x", "y"], phe),
          MucHinh.chenGiua(st.tro, cho[1], k, ["x", "y"], phe),
          MucHinh.chenGiua(st.vat, cho[2], k, ["x", "y"], so),
        ]
      : [];
  ct.setTransform(doNet, 0, 0, doNet, 0, 0);
  const dat = mayQuay(theoGio(0.12)),
    rx = (Math.random() - 0.5) * rung,
    ry = (Math.random() - 0.5) * rung;
  ct.save();
  ct.translate(rx, ry);
  VeSan.ve(ct, tr.san, { x: camX, tl: camTl, dat }, rongMan, caoMan, MucHinh.muc === "cao" ? 2 : MucHinh.muc === "trung" ? 1.5 : 1.2);
  if (!st.dien) for (const f of st.ng) if (f.tt === "don" && LD.TON[f.don] >= 100) veCanh(f, dat);
  if (st.dien) {
    // ra tuyệt kỹ: trời tối lại, tia toả ra từ người ra chiêu
    const f = st.ng[st.dien.i];
    ct.fillStyle = "rgb(35 26 20 / .72)";
    ct.fillRect(-20, -20, rongMan + 40, caoMan + 40);
    ct.save();
    ct.translate(rongMan / 2 + (f.x - camX) * camTl, dat - 90 * camTl);
    ct.rotate(st.dien.t * 0.02);
    ct.fillStyle = VeNguoi.HINH[f.id].mau;
    ct.globalAlpha = 0.55;
    for (let i = 0; i < 12; i++) {
      ct.rotate(Math.PI / 6);
      ct.beginPath();
      ct.moveTo(0, 0);
      ct.lineTo(rongMan + caoMan, -90);
      ct.lineTo(rongMan + caoMan, 90);
      ct.fill();
    }
    ct.restore();
  }
  ct.save();
  ct.translate(rongMan / 2 - camX * camTl, dat);
  ct.scale(camTl, camTl);
  for (const a of st.tro) {
    ct.save();
    ct.translate(a.x, -a.y);
    ct.scale(a.h, 1);
    ct.globalAlpha = a.t < 0 ? (a.t + 14) / 14 : 0.92;
    a.nho ??= {};
    VeNguoi.ve(
      ct,
      a.id,
      VeNguoi.theo(a.nho, a.t < 0 ? VeNguoi.TU_THE.khong : VeNguoi.dich({ id: a.id, tt: "don", don: a.don, t: a.t }, LD.DON), theoGio(0.4)),
      performance.now() / 16,
    );
    ct.restore();
  }
  const thu = st.ng[0].tt === "don" ? [1, 0] : [0, 1];
  for (const i of thu) veNguoiTran(st.ng[i], i);
  for (const o of st.vat) VeVat.ve(ct, o);
  VeVat.veHat(ct, st.dung || st.dien ? 1 : giuaNhip());
  ct.restore();
  VeSan.khongKhi(ct, tr.san, { x: camX, tl: camTl, dat }, rongMan, caoMan, performance.now());
  ct.restore();
  if (st.dien) {
    const f = st.ng[st.dien.i],
      k = Math.min(1, (42 - st.dien.t) / 7),
      cao = Math.min(96, caoMan * 0.2),
      y = caoMan * (doc() ? 0.24 : 0.32),
      trai = !st.dien.i;
    ct.fillStyle = VeNguoi.HINH[f.id].mau;
    ct.fillRect(trai ? 0 : rongMan * (1 - k), y, rongMan * k, cao);
    ct.drawImage(VeNguoi.chanDung(f.id, 256, !trai, tr.mau[st.dien.i]), trai ? rongMan * 0.06 : rongMan * 0.94 - cao, y, cao, cao);
    chu(
      D.VO_SI[f.id][st.dien.k].ten,
      rongMan / 2 + (trai ? cao / 3 : -cao / 3),
      y + cao * 0.66,
      Math.min(54, rongMan * 0.085),
      "#fff",
      "center",
      7,
    );
  }
  for (const f of tra) f();
  MucHinh.hau(ct);
  veLoan(st.ng[tr.toi ?? 0]);
  veThanh();
  if (tr.db?.cho > 25 && !tr.dung) chu("Đang chờ bạn…", rongMan / 2, caoMan * 0.4, 30, "#fff", "center", 6);
  if (tr.bang) {
    const { t, song } = tr.bang,
      k = Math.min(1, t / 6);
    ct.globalAlpha = Math.min(1, (song - t) / 10);
    chu(tr.bang.chu, rongMan / 2, caoMan * (doc() ? 0.27 : 0.45), Math.min(110, rongMan * 0.16) * (1.8 - 0.8 * k), "#ffcf5a", "center", 12);
    ct.globalAlpha = 1;
  }
}
// Sau menu: hai võ sĩ đứng thở trên sàn đang chọn.
function veNenMenu() {
  ct.setTransform(doNet, 0, 0, doNet, 0, 0);
  const dat = caoMan * 0.86,
    tl = Math.min(rongMan / 620, caoMan / 430);
  VeSan.ve(ct, luu.san, { x: 0, tl, dat }, rongMan, caoMan, 1.2);
  [luu.toi, luu.dich].forEach((id, i) => {
    ct.save();
    ct.translate(rongMan / 2 + (i ? 1 : -1) * Math.min(rongMan * 0.36, 230 * tl), dat);
    ct.scale((i ? -1 : 1) * tl * 1.25, tl * 1.25);
    VeNguoi.ve(ct, id, VeNguoi.dich({ tt: "dung", t: performance.now() / 16 + i * 40 }, LD.DON), performance.now() / 16, {
      mauSo: i ? luu.mauDich : luu.mau,
      mon: i ? luu.doDich : luu.do,
    });
    ct.restore();
  });
  VeSan.khongKhi(ct, luu.san, { x: 0, tl, dat }, rongMan, caoMan, performance.now());
  MucHinh.hau(ct);
}
function vongKhung(t) {
  requestAnimationFrame(vongKhung);
  const dt = Math.min(100, t - truocKhung);
  truocKhung = t;
  nhipVe = (dt * 60) / 1000;
  if (!tr) return veNenMenu();
  duBuoc = tr.dung ? 0 : duBuoc + dt;
  while (tr && duBuoc >= dai1() && !tr.dung) {
    duBuoc -= dai1();
    if (tr.cham > 0) tr.cham--;
    nhoTran();
    buocTran();
  }
  veTran();
}
