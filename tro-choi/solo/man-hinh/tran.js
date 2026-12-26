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
      0,
      { la: ["may", "hai"].includes(che) ? luu.la : "" },
    );
  st.tap = che === "tap";
  const mau = [luu.mau, che === "leo" ? 0 : luu.mauDich];
  if ((ba || dich === luu.toi) && mau[0] === mau[1]) mau[1] = (mau[0] + 1) % SO_AO; // cùng võ sĩ thì phải khác màu áo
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
    tong: [0, 0], // sát thương của chuỗi đang đánh
    noi: [], // chữ nổi trên đầu võ sĩ: Đỡ trọn, Vật
    loe: 0, // chớp trắng còn mấy khung
    gio: 0, // đã đánh bao nhiêu khung
    kyCu: luu.truKy,
  };
  tr.dau = tr.che === "doi" ? luu.toi : st.ng[t.toi ?? 0].id; // võ sĩ vào đầu, để đếm số trận thắng
  VeVat.xoa();
  cho = null;
  thaHet();
  camX = 0;
  man("");
  $("touch").hidden = !cam;
  $("dung").hidden = false;
  $("chieu").hidden = che !== "tap";
  if (che === "tap") {
    tr.bai = BaiTap.tao(luu.tap);
    veBai();
  }
  datNut();
  baoTo(che === "tru" ? (t.them.d.chu ? "Chủ đài!" : `Tầng ${t.them.d.n}`) : `Hiệp ${st.hiep}`, 80);
  Nhac.mo();
  Nhac.nen(che === "tap" ? "rung" : t.them.d?.chu ? "trum" : "dau");
}
// Khung bài tập phía trên: tên bài, các nút phải bấm, bước đã đúng thì sáng lên.
function veBai() {
  const { bai, vt } = tr.bai,
    B = BaiTap.BAI[bai],
    phim = (k, j, cham) => `<kbd${j < vt ? ' class="qua"' : ""}>${k[cham]}</kbd>`;
  tr.baiVe = `${bai}/${vt}`;
  $("chieu").classList.toggle("hoc", !!B);
  $("chieu").innerHTML = B
    ? `<b>Bài ${bai + 1}/${BaiTap.BAI.length}: ${B.ten}</b> <span>${B.buoc ? B.buoc.map((k, j) => phim(k, j, cam ? 2 : 1)).join(" ") : `<kbd>${B.nut[+cam]}</kbd>${B.can > 1 ? ` ${vt}/${B.can}` : ""}`}</span><p>${B.ta}</p>`
    : (cam ? "Bấm nút tạm dừng để xem bảng chiêu." : bangChieu(luu.toi)) +
      "<p>Đã qua hết các bài. Địch đứng yên, máu và khí tự đầy lại.</p>";
}
function buocBai(sk) {
  if (tr.bai.xem(tr.st, sk)) {
    luu.tap = tr.bai.bai;
    ghi();
    baoTo(tr.bai.bai === BaiTap.BAI.length ? "Xong hết bài!" : "Được rồi!", 70);
    Nhac.phat("len");
  }
  if (tr.baiVe !== `${tr.bai.bai}/${tr.bai.vt}`) veBai();
}
function sangBai(n) {
  tr.bai.sang(n);
  luu.tap = tr.bai.bai;
  ghi();
  veBai();
}
// Nút cảm ứng cho biết dùng được chưa: thiếu khí thì mờ, đủ ba vạch thì Biến hình sáng, đang bị đánh thì Gọi thành Thoát.
const NUT_TT = Object.fromEntries(["tuyet", "hien", "tro"].map((k) => [k, document.querySelector(`#touch [data-nut="${k}"]`)])),
  nutCu = {};
function datNut() {
  if (!cam || !tr) return;
  const f = tr.st.ng[tr.toi ?? 0],
    bi = ["trung", "bay", "choang"].includes(f.tt),
    thoat = bi && f.khi >= LD.KHI,
    nap = bi ? +thoat : 1 - Math.round((f.choTro / (f.choTroMax || LD.CHO_TRO)) * 40) / 40,
    dat = (k, ma, lam) => nutCu[k] !== ma && ((nutCu[k] = ma), lam(NUT_TT[k]));
  if (nutCu.ho !== !!tr.st.dien) $("touch").classList.toggle("ho", (nutCu.ho = !!tr.st.dien)); // cảnh tuyệt kỹ: nút mờ đi
  const ket = f.hien > 0; // đang biến hình thì nút Tuyệt là chiêu kết, không cần khí
  dat("tuyet", `${ket}${f.khi >= LD.KHI}`, (n) => (n.classList.toggle("chua", !ket && f.khi < LD.KHI), n.classList.toggle("bat", ket)));
  dat("hien", f.khi >= LD.KHI_MAX, (n) => (n.classList.toggle("chua", f.khi < LD.KHI_MAX), n.classList.toggle("bat", f.khi >= LD.KHI_MAX)));
  dat("tro", `${thoat}${nap}`, (n) => {
    n.textContent = thoat ? "Thoát" : "Gọi";
    n.style.setProperty("--nap", nap);
    n.classList.toggle("chua", nap < 1);
    n.classList.toggle("bat", thoat);
  });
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
      `<p>${D.VO_SI[tr.st.ng[0].id].ten} gặp ${D.VO_SI[tr.st.ng[1].id].ten}, ${VeSan.SAN[tr.san].ten}.${D.LA[tr.st.la] ? ` <b>${D.LA[tr.st.la].ten}</b>: ${D.LA[tr.st.la].ta}` : ""}</p>${bangChieu(tr.st.ng[tr.toi ?? 0].id)}`,
      [
        ["Đánh tiếp", lai],
        ...(!tr.bai
          ? []
          : tr.bai.bai < BaiTap.BAI.length
            ? [["Bỏ qua bài này", () => (sangBai(tr.bai.bai + 1), lai())]]
            : [["Tập lại từ bài đầu", () => (sangBai(0), lai())]]),
        ["Cách chơi", () => cachChoi(hien)],
        ["Cài đặt", () => caiDat(hien)],
        ["Bỏ trận", () => (tr.db ? thoiPhong("Bạn đã rời phòng.") : (tr.che === "tru" && boTru(), raTran(), man("menu")))],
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
  if (thang && che !== "tap" && che !== "hai") ((luu.thao[tr.dau] = (luu.thao[tr.dau] || 0) + 1), ghi());
  if (!["tap", "hai", "tru"].includes(che))
    KhoDo.tran(thang, che === "leo" ? 1 + luu.leo * 0.1 : che === "may" ? { de: 0.6, vua: 1, kho: 1.5, cao: 2 }[luu.kho] : 1.2);
  const ky = st.ng[0].ky,
    tySo =
      (che === "tru" ? "" : `<p class="ty-so">${st.ng[0].thang} – ${st.ng[1].thang}</p>`) +
      (che === "hai"
        ? ""
        : `<p>Chuỗi dài nhất ${ky.lien} đòn, đỡ trọn ${ky.tron}, vật ${ky.vat}, gây ${Math.round(ky.sat).toLocaleString("vi")} sát thương.</p>`),
    ve = ["Về menu", () => (raTran(), man("menu"))],
    chonLai = ["Chọn võ sĩ", () => (raTran(), moChon(che))];
  if (che === "tru") return hetTru(tySo);
  if (che === "ngay") {
    const { d } = them;
    bang(thang ? "Thắng trận!" : st.thang < 0 ? "Hoà" : "Thua trận", tySo, [["Đánh lại", () => vaoNgay(d)], ve]);
    return thach.ket($("bang-nut"), { w: +thang, g: Math.round(tr.gio / 6) / 10, h: st.ng[0].thang });
  }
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
      `<p>${thang && cuoi ? `Bạn đã hạ cả hai mươi mốt võ sĩ. Số lần vô địch: ${luu.voDich}.` : `Trận ${luu.leo + 1}/${THU_TU_LEO.length}: gặp ${D.VO_SI[THU_TU_LEO[luu.leo]].ten}.`}</p>`,
    [[thang ? (cuoi ? "Leo lại từ đầu" : "Trận tiếp") : "Đánh lại", thang ? keLeo : vaoLeo], chonLai, ve],
  );
}
const loiThoai = (id, sau) => `<blockquote class="loi"><b>${D.VO_SI[id].ten}</b>${D.TRUYEN[id][sau]}</blockquote>`;
// Kể chuyện trước trận: trận đầu có thêm lời mở.
function keLeo() {
  if (tr) raTran();
  const id = THU_TU_LEO[luu.leo];
  bang(
    `Trận ${luu.leo + 1}: ${D.VO_SI[id].ten}`,
    (luu.leo ? (id === "chai" ? `<p>${D.TRUYEN.HAI}</p>` : "") : `<p>${D.TRUYEN.MO}</p>`) + loiThoai(id, 0),
    [
      ["Vào trận", () => (($("bang").hidden = true), vaoLeo())],
      ["Về menu", () => (($("bang").hidden = true), man("menu"))],
    ],
  );
}
const vaoLeo = () =>
  vaoTran("leo", {
    dich: THU_TU_LEO[luu.leo],
    kho: Math.min(1.29, 0.25 + luu.leo * 0.065),
    do: luu.leo < 2 ? [] : [D.DSDO[luu.leo % 12], D.DSDO[(luu.leo * 5 + 1) % 12]],
    san: Object.keys(VeSan.SAN)[luu.leo % Object.keys(VeSan.SAN).length],
  });

function suKienTran(e) {
  if (e.l === "hien") e.mau = VeNguoi.HINH[tr.st.ng[e.i].id + "2"].mau;
  VeVat.suKien(e);
  if (e.l === "trung") {
    Nhac.phat(e.manh ? "manh" : "trung", 0.92 + Math.random() * 0.16);
    rung = Math.max(rung, e.manh ? 9 : 3);
    if (e.manh || e.i === (tr.toi ?? 0)) lac(e.manh ? 28 : 12);
    if (e.vat) chuNoi("Vật!", e);
    tr.lien[1 - e.i] = e.lien;
    tr.tong[1 - e.i] = e.tong;
    tr.lienT[1 - e.i] = 70;
  } else if (e.l === "do") Nhac.phat("chem", 0.8);
  else if (e.l === "tron") {
    Nhac.phat("bang", 1.3);
    Nhac.phat("chem", 1.5);
    chuNoi("Đỡ trọn!", e);
    tr.loe = 5;
    lac(35);
  } else if (e.l === "vothu") Nhac.phat("noTo");
  else if (e.l === "ra") Nhac.phat("truot", ["c1", "c2", "wu", "wj", "sj"].includes(e.k) ? 0.8 : 1.3);
  else if (e.l === "tha") Nhac.phat(TIENG_THA[e.k] || "nem");
  else if (e.l === "tuyet") Nhac.phat("hoa", 1.4);
  else if (e.l === "phan") (Nhac.phat("chem", 1.5), (rung = 8));
  else if (e.l === "hien") (Nhac.phat("noTo"), Nhac.phat("no"), (rung = 14));
  else if (e.l === "thoat" || e.l === "bua") Nhac.phat("no", 1.3);
  else if (e.l === "luot" || e.l === "nhay") Nhac.phat("truot", 1.6);
  else if (e.l === "trao") (Nhac.phat("truot", 0.7), (rung = 8));
  else if (e.l === "goi") Nhac.phat("len");
  else if (e.l === "nga") (Nhac.phat("dat", 1.2), (rung = Math.max(rung, 5)));
  else if (e.l === "batdau") (baoTo("Vào!", 42), Nhac.phat("manh"));
  else if (e.l === "het") {
    const f = tr.st.ng[e.i];
    lac(90);
    baoTo(e.i < 0 ? "Hoà" : f.mau === f.max ? "Trọn vẹn!" : e.hetGio ? "Hết giờ" : "Hạ gục!", 140);
    Nhac.phat("noTo");
    if (!e.hetGio && !tr.db) tr.cham = 40; // hạ gục thì quay chậm một nửa
  }
}
let hoMay = null; // menu MIS "Tự đánh": máy bấm nút hộ. Chơi mạng vẫn khớp vì chỉ gửi nút bấm như người.
function hoNut() {
  if (!MIS.bat("tuDanh") || (tr.st.pha === "xong" && !tr.db)) return (hoMay = null);
  if (hoMay?.tr !== tr) hoMay = { tr, nghi: LD.taoMay(tr.toi ?? 0, 5, Math.random) };
  return hoMay.nghi(tr.db ? tr.db.st : tr.st);
}
function buocTran() {
  const cham = nhapCham(),
    tay = nhapTay();
  if (!tr || tr.dung) return; // vừa bấm Start trên tay cầm
  if (tr.st.pha === "danh") tr.gio++;
  const ho = hoNut();
  if (tr.db) buocMang(ho ?? giuPhim[0] | giuPhim[1] | cham | tay[0]);
  else buocThuong(cham, tay, ho);
  VeVat.buoc();
  datNut();
  tr.st.ng.forEach((f, i) => {
    tr.tre[i] = f.lien ? Math.max(tr.tre[i], f.mau) : Math.max(f.mau, tr.tre[i] - f.max * 0.012);
    if (tr.lienT[i] > 0) tr.lienT[i]--;
  });
  for (const n of tr.noi) n.t++;
  tr.noi = tr.noi.filter((n) => n.t < 46);
  if (tr.loe > 0) tr.loe--;
  if (tr.bang && ++tr.bang.t > tr.bang.song) tr.bang = null;
  rung *= 0.86;
  if (!tr.db && tr.st.pha === "xong") hetTran();
}
function sangHiep() {
  const { st } = tr;
  VeVat.xoa();
  tr.tre = st.ng.map((f) => f.mau);
  baoTo(!st.doi && st.ng[0].thang + st.ng[1].thang === 2 ? "Hiệp cuối" : `Hiệp ${st.hiep}`, 80);
  if (!st.doi && st.ng[0].thang + st.ng[1].thang === 2) Nhac.nen("trum");
}
const chuNoi = (s, e) => tr.noi.push({ s, x: e.x, y: Math.max(150, e.y + 60), t: 0 });
function buocThuong(cham, tay = [0, 0], ho = null) {
  const { st, che } = tr,
    hiep = st.hiep;
  let b0 = giuPhim[0] | cham | tay[0],
    b1 = 0;
  if (che === "hai") b1 = giuPhim[1] | tay[1];
  else b0 |= giuPhim[1] | tay[1];
  if (ho !== null) b0 = ho;
  if (tr.bai) b1 = tr.bai.dich(st);
  if (tr.may) b1 = MIS.bat("dung") ? 0 : tr.may(st);
  const sk = LD.buoc(st, b0, b1);
  for (const e of sk) suKienTran(e);
  if (tr.bai) buocBai(sk);
  if (st.hiep !== hiep) sangHiep();
}
const doc = () => caoMan > rongMan;
// Màn ngang cảm ứng: cụm nút che góc phải, cần đi che góc trái. Phần còn trống ở giữa [trái, phải] là chỗ để hai võ sĩ.
function trong() {
  if (doc()) return [0, rongMan];
  const o = cam ? [Math.min(90, rongMan * 0.1), rongMan - 238] : [0, rongMan],
    d = tr.st.dien;
  // đang hô tuyệt kỹ thì né cả mảng chéo của veCatCanh
  if (d) o[d.i] = d.i ? Math.min(o[1], rongMan - rongManh()) : rongManh();
  return o;
}
const rongManh = () => Math.min(rongMan * 0.37, caoMan * 0.95);
function mayQuay(k) {
  const [a, b] = tr.st.ng,
    dien = tr.st.dien,
    muon = dien ? tr.st.ng[dien.i].x * 0.7 + ((a.x + b.x) / 2) * 0.3 : (a.x + b.x) / 2,
    rong = Math.max(doc() ? 470 : 620, Math.min(doc() ? 1000 : 1250, Math.abs(a.x - b.x) + (doc() ? 190 : 330))),
    caoCan = doc() ? 330 : 385,
    dat = caoMan * (doc() ? 0.47 : 0.8),
    [trai, phai] = trong(),
    // hai người vừa khít chỗ trống, nhưng không nhỏ hơn 0,78 lần cỡ nhỏ nhất ngày trước
    vua = cam && !doc() && !dien ? Math.max((phai - trai) / (Math.abs(a.x - b.x) + 110), (rongMan / 1250) * 0.78) : Infinity,
    tl = Math.min(rongMan / rong, dat / caoCan, vua) * (dien ? 1.12 : tr.cham > 0 ? 1.3 : 1);
  camTl += (tl - camTl) * k;
  const lech = (rongMan / 2 - (trai + phai) / 2) / camTl;
  camX += (muon + lech - camX) * k;
  const nua = rongMan / 2 / camTl,
    bien = Math.max(0, 1090 - nua);
  camX = Math.max(-bien, Math.min(bien + Math.max(0, lech * 2), camX));
  return dat;
}
// Vẽ người ra ảnh riêng rồi phủ ánh sáng của sàn, để cả người ăn cùng một nguồn sáng. Mức Thấp thì vẽ thẳng.
const anhNguoi = [0, 1].map(() => document.createElement("canvas"));
let vanVai = null;
const anhVan = [];
function nguoiSang(f, i, p) {
  const t = performance.now() / 16,
    trung = tr.st.dung > 2 && ["trung", "bay"].includes(f.tt) && f.t < 2;
  if (MucHinh.muc === "thap" && !trung) return VeNguoi.ve(ct, f.id, p, t, { mauSo: tr.mau[i], mon: f.do, hien: f.hien > 0 });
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
  const tay = VeNguoi.ve(c, f.id, p, t, { mauSo: tr.mau[i], mon: f.do, hien: f.hien > 0 });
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
  return tay;
}
// Vệt chém kéo theo đầu vũ khí lúc ra đòn: một dải nhạt dần, dựng từ chỗ của tay và mũi vũ khí trong 0,13 giây vừa rồi.
function veVet(f, m) {
  const nay = performance.now(),
    ds = (m.vet = (m.vet || []).filter((v) => nay - v.luc < 130));
  if (ds.length < 2) return;
  ct.save();
  ct.globalCompositeOperation = MucHinh.muc === "thap" ? "source-over" : "lighter";
  for (let i = 1; i < ds.length; i++) {
    const a = ds[i - 1],
      b = ds[i],
      moi = 1 - (nay - b.luc) / 130;
    ct.globalAlpha = 0.62 * moi * moi;
    ct.fillStyle = "#fff3d6";
    ct.beginPath();
    ct.moveTo(a.x, a.y);
    ct.lineTo(b.x, b.y);
    // phía tay cầm chỉ lấy một nửa cán, để vệt mỏng dần vào trong
    ct.lineTo(b.x + (b.u - b.x) * 0.55 * moi, b.y + (b.v - b.y) * 0.55 * moi);
    ct.lineTo(a.x + (a.u - a.x) * 0.55 * moi, a.y + (a.v - a.y) * 0.55 * moi);
    ct.fill();
  }
  ct.restore();
}
function veNguoiTran(f, i) {
  const m = tr.nho[i],
    mung = tr.st.pha === "het" && tr.st.ket === i && f.tt === "dung" && tr.st.tp > 30, // thắng hiệp thì giơ cao vũ khí
    p = VeNguoi.theo(m, mung ? VeNguoi.TU_THE.gio : VeNguoi.dich(f, LD.donCua), theoGio(f.tt === "don" || f.tt === "trung" ? 0.5 : 0.3)),
    q = p.slice();
  veVet(f, m);
  ct.save();
  ct.translate(f.x, 0);
  ct.fillStyle = "rgb(35 26 20 / .28)";
  ct.beginPath();
  ct.ellipse(0, 4, Math.max(14, 40 - f.y * 0.08), 8, 0, 0, 7);
  ct.fill();
  ct.translate(tr.st.dung && ["trung", "bay"].includes(f.tt) ? Math.sin(tr.st.dung * 9) * 4 : 0, -f.y);
  ct.scale(f.h, 1);
  // lặn xuống đất: chỉ vẽ phần trên mặt đất
  if (f.tt === "don" && f.an > 0) {
    ct.beginPath();
    ct.rect(-200, -400, 400, 400);
    ct.clip();
    ct.translate(0, 250 * Math.sin((Math.min(f.an, 7) / 14) * Math.PI));
  }
  if (f.vo > 0 && f.tt !== "luot" && f.vo % 6 < 3) ct.globalAlpha = 0.55;
  // địch đang loạn hướng thì thấy thêm hai bóng giả của Ảnh Đăng
  if (f.id === "anh" && tr.st.ng[1 - f.phe].loan > 0)
    for (const d of [-150, 150]) {
      ct.save();
      ct.globalAlpha *= 0.42 + 0.2 * Math.sin(f.t / 7 + d);
      ct.translate(d + Math.sin(performance.now() / 260 + d) * 16, 0);
      VeNguoi.ve(ct, f.id, q, performance.now() / 16, { mauSo: tr.mau[i], mon: f.do, hien: f.hien > 0 });
      ct.restore();
    }
  const [mx, my, tx, ty] = nguoiSang(f, i, q);
  if (f.tt === "don" && !f.an) m.vet.push({ x: f.x + f.h * mx, y: my - f.y, u: f.x + f.h * tx, v: ty - f.y, luc: performance.now() });
  if (f.chay > 0) {
    ct.save();
    ct.globalAlpha *= Math.min(1, f.chay / 20) * 0.8;
    for (const [x, y, r] of [
      [-16, -20, 13],
      [14, -46, 15],
      [-4, -92, 12],
    ]) {
      ct.save();
      ct.translate(x, y);
      VeVat.lua(ct, r, r * 3.4, performance.now() / 40 + x, "#f2642b");
      ct.restore();
    }
    ct.restore();
  }
  // vừa đổi dạng hay vừa trở lại thì có một cụm khói che
  if (m.hien && !(f.hien > 0)) VeVat.suKien({ l: "thoat", x: f.x, y: f.y + 80 });
  m.hien = f.hien > 0;
  // lớp che, gương phản đòn, lửa tăng sức, số phách đã tích
  for (const [co, mau, r] of [
    [f.khien > 0, "#6fa8d8", 92],
    [f.phan > 0, "#cbd3ff", 100],
  ])
    if (co) {
      ct.save();
      ct.globalAlpha *= 0.55 + 0.15 * Math.sin(performance.now() / 90);
      ct.beginPath();
      ct.ellipse(0, -84, r * 0.72, r, 0, 0, 7);
      ct.lineWidth = 7;
      ct.strokeStyle = mau;
      ct.stroke();
      ct.globalAlpha *= 0.3;
      ct.fillStyle = mau;
      ct.fill();
      ct.restore();
    }
  if (f.tang > 0) {
    ct.save();
    ct.globalAlpha *= 0.7;
    ct.translate(26, -84);
    VeVat.lua(ct, 13, 46, performance.now() / 40, "#f2642b");
    ct.restore();
  }
  for (let j = 0; j < (f.tich || 0); j++) VeNguoi.mang(ct, VeNguoi.tron(-22 + j * 22, -186, 7), "#e5a823", 2.5);
  if (f.quan > 0) {
    ct.save();
    ct.globalAlpha *= Math.min(1, f.quan / 15) * 0.85;
    ct.scale(1.1, 0.75);
    VeVat.ve(ct, { k: "chai", x: 0, y: 44, t: 24, h: 1, vx: 0 });
    ct.restore();
  }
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
    ct.drawImage(VeNguoi.chanDung(f.hien > 0 ? f.id + "2" : f.id, 128, false, tr.mau[i]), le, y, co, co);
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
      for (let v = 0; v < st.can; v++)
        VeNguoi.mang(ct, VeNguoi.tron(x + dai - 7 - v * 17, ky + 5, 5.5), f.thang > v ? "#e2452e" : "#fbf3e0", 2);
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
      chu(`${tr.lien[i]} đòn`, lx, ly, (nho ? 26 : 40) + Math.max(0, tr.lienT[i] - 62) * 2, tr.lien[i] > 9 ? "#ff8a5a" : "#ffcf5a", can, 6);
      chu(`${Math.round(tr.tong[i])} sát thương`, lx, ly + (nho ? 17 : 26), nho ? 13 : 18, "#fff", can, 4);
    }
  });
  chu(tr.che === "tap" ? "∞" : Math.max(0, Math.ceil(st.gio / 60)), rongMan / 2, y + (nho ? 24 : 38), nho ? 28 : 44, "#fff", "center", 5);
}
// Đầu hiệp một: hai dải tên chạy vào từ hai bên, có chân dung, nghề. Có luật lạ thì báo ở giữa.
function veRaMat() {
  const { st } = tr;
  if (st.hiep > 1 || st.pha !== "vao" || tr.che === "tap") return;
  const t = st.tp,
    k = (1 - Math.pow(1 - Math.min(1, t / 14), 3)) * (1 - Math.pow(Math.max(0, (t - 82) / 16), 2)),
    d = doc(),
    cao = Math.min(d ? 62 : 84, caoMan * 0.17),
    rong = d ? rongMan * 0.72 : Math.min(400, rongMan * 0.34),
    y = caoMan * (d ? 0.17 : 0.3);
  st.ng.forEach((f, i) => {
    const yy = y + (d && i ? cao + 12 : 0),
      v = D.VO_SI[f.id],
      dx = -(rong + 60) * (1 - k);
    ct.save();
    if (i) ct.transform(-1, 0, 0, 1, rongMan, 0);
    ct.translate(dx, 0);
    VeNguoi.mang(ct, VeNguoi.da([-20, yy - 5], [rong + 22, yy - 5], [rong - 4, yy + cao + 5], [-20, yy + cao + 5]), "#231a14", 0);
    ct.fillStyle = VeNguoi.HINH[f.id].mau;
    ct.beginPath();
    for (const [x, q] of [
      [-20, yy],
      [rong + 12, yy],
      [rong - 10, yy + cao],
      [-20, yy + cao],
    ])
      ct.lineTo(x, q);
    ct.fill();
    ct.drawImage(VeNguoi.chanDung(f.hien > 0 ? f.id + "2" : f.id, 128, false, tr.mau[i]), 8, yy, cao, cao);
    ct.restore();
    const x = cao + 20 + dx,
      co = Math.min(cao * 0.42, (rong - cao - 30) / 4.6);
    chu(v.ten, i ? rongMan - x : x, yy + cao * 0.5, co, "#fff", i ? "right" : "left", 5);
    chu(v.nghe, i ? rongMan - x : x, yy + cao * 0.82, co * 0.56, "#ffe9b8", i ? "right" : "left", 3);
  });
  const la = D.LA[st.la];
  if (!la) return;
  // giữa phần không bị nút che
  const [a, b] = trong(),
    co = Math.min(24, (b - a) / 15);
  ct.globalAlpha = k;
  chu(la.ten, (a + b) / 2, caoMan * (d ? 0.42 : 0.58), co * 1.25, "#ffe08a", "center", 5);
  chu(la.ta, (a + b) / 2, caoMan * (d ? 0.42 : 0.58) + co * 1.3, co, "#cfe8ff", "center", 5);
  ct.globalAlpha = 1;
}
// Cảnh riêng của mỗi tuyệt kỹ: trời nhuộm màu võ sĩ, vật của chiêu trôi ngang sau lưng.
function veCanh(f, dat) {
  const k = Math.min(1, f.t / 10),
    mau = VeNguoi.HINH[f.id].mau,
    vat =
      { trong: "vong", lan: "trang", nguyet: "gio", muc: "giot", khoi: "luoi", anh: "ngua", ren: "than" }[f.id] ||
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
// Lúc hô tuyệt kỹ: mảng chéo mang màu võ sĩ quét vào từ phía người ra chiêu, có hình nửa người thật lớn, tên chiêu chạy vào từ phía kia.
// Hình lớn chỉ vẽ một lần rồi giữ lại.
const catCanh = document.createElement("canvas");
let catMa = "";
const TU_THE_HO = [-4, 5, 2, 104, 150, -58, -96, 26, 4, -25, -36, 158, 0]; // tay trước giơ vũ khí ra ngoài, không che mặt
function hinhLon(f, dien, h) {
  const co = Math.ceil(h * doNet),
    ma = [f.id, f.hien > 0, dien.k, dien.i, tr.mau[dien.i], co, MucHinh.muc, VeNguoi.that()].join();
  if (ma === catMa) return catCanh;
  catMa = ma;
  catCanh.width = Math.ceil(co * 1.6);
  catCanh.height = Math.ceil(co * 1.4); // chừa chỗ cho vũ khí giơ cao hơn đầu
  const c = catCanh.getContext("2d"),
    s = co / 118; // 118 điểm từ hông tới đỉnh đầu, mũ
  c.setTransform(s, 0, 0, s, catCanh.width * 0.42, catCanh.height + 92 * s);
  VeNguoi.ve(c, f.id, TU_THE_HO, 0, { mauSo: tr.mau[dien.i], mon: f.do, hien: f.hien > 0 });
  return catCanh;
}
function veCatCanh(dien) {
  const f = tr.st.ng[dien.i],
    t = 42 - dien.t,
    vao = 1 - Math.pow(1 - Math.min(1, t / 8), 3),
    raDi = Math.max(0, 1 - dien.t / 7),
    k = vao * (1 - raDi * raDi),
    ngang = !doc(),
    mau = VeNguoi.HINH[f.hien > 0 ? f.id + "2" : f.id].mau,
    // khung mảng chéo, tính như người ra chiêu luôn ở bên trái. Bên phải thì lật lại.
    y0 = ngang ? 0 : caoMan * 0.14,
    y1 = ngang ? caoMan : caoMan * 0.28,
    rong = ngang ? rongManh() : rongMan * 0.62,
    xien = (y1 - y0) * 0.24,
    mang = (them) => {
      ct.beginPath();
      ct.moveTo(-40, y0);
      ct.lineTo(rong + xien / 2 + them, y0);
      ct.lineTo(rong - xien / 2 + them, y1);
      ct.lineTo(-40, y1);
      ct.closePath();
    };
  ct.save();
  if (dien.i) (ct.translate(rongMan, 0), ct.scale(-1, 1));
  ct.translate(-(rong + xien + 40) * (1 - k), 0);
  mang(20);
  ct.fillStyle = "#f8ecce";
  ct.fill();
  mang(12);
  ct.fillStyle = VeNguoi.MUC;
  ct.fill();
  mang(0);
  const g = ct.createLinearGradient(0, y0, rong, y1);
  g.addColorStop(0, mau);
  g.addColorStop(1, "#2a1712");
  ct.fillStyle = g;
  ct.fill();
  ct.clip();
  // tia toả sau đầu, vệt tốc độ
  ct.fillStyle = "rgb(255 243 214 / .16)";
  const tx = rong * 0.46,
    ty = y0 + (y1 - y0) * 0.5;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + t * 0.006;
    ct.beginPath();
    ct.moveTo(tx, ty);
    ct.lineTo(tx + Math.cos(a) * caoMan * 1.4, ty + Math.sin(a) * caoMan * 1.4);
    ct.lineTo(tx + Math.cos(a + 0.2) * caoMan * 1.4, ty + Math.sin(a + 0.2) * caoMan * 1.4);
    ct.fill();
  }
  if (MucHinh.muc !== "thap") {
    ct.fillStyle = "rgb(255 250 235 / .5)";
    for (let i = 0; i < 12; i++) {
      const x = ((i * 137 + t * (26 + (i % 4) * 9)) % (rong + 260)) - 200;
      ct.fillRect(x, y0 + (((i * 61) % 97) / 97) * (y1 - y0), 70 + (i % 3) * 50, 1.5 + (i % 3));
    }
  }
  const cao = (y1 - y0) * (ngang ? 0.8 : 0.94),
    o = hinhLon(f, dien, cao),
    w = cao * 1.6;
  ct.drawImage(o, tx - w * 0.44 + (1 - vao) * 60 + t * 0.35, y1 - cao * 1.4, w, cao * 1.4);
  ct.restore();

  // tên chiêu: vệt mực dưới thanh máu, ở phần màn hình còn trống
  const ten = LD.donCua({ ...f, don: dien.k }).ten, // người ra chiêu có thể vừa bị đánh trúng, f.don đã rỗng
    le = rong + xien / 2 + 34,
    trongRong = ngang ? rongMan - le - 14 : rongMan - 24,
    giua = ngang ? le + trongRong / 2 : rongMan / 2,
    y = ngang ? Math.max(tren + 112, caoMan * 0.24) : caoMan * 0.53;
  let co = Math.min(ngang ? 64 : 46, caoMan * 0.13);
  ct.font = `700 ${co}px "Saira Condensed", sans-serif`;
  co *= Math.min(1, (trongRong - 40) / ct.measureText(ten).width);
  ct.font = `700 ${co}px "Saira Condensed", sans-serif`;
  const nua = ct.measureText(ten).width / 2 + co * 0.7,
    x = (dien.i ? rongMan - giua : giua) + (dien.i ? -1 : 1) * (1 - vao) * rongMan * 0.5;
  ct.save();
  ct.globalAlpha = 1 - raDi;
  for (const [m, d] of [
    [mau, 5],
    [VeNguoi.MUC, 0],
  ]) {
    ct.fillStyle = m;
    ct.beginPath();
    ct.moveTo(x - nua + co * 0.3 + d, y - co * 0.62 + d);
    ct.lineTo(x + nua + d, y - co * 0.7 + d);
    ct.lineTo(x + nua - co * 0.3 + d, y + co * 0.6 + d);
    ct.lineTo(x - nua + d, y + co * 0.68 + d);
    ct.fill();
  }
  chu(ten, x, y + co * 0.34, co, "#ffe08a", "center", 5);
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
const itDong = matchMedia("(prefers-reduced-motion: reduce)");
// Máu mình còn dưới một phần tư: mép màn ửng đỏ theo nhịp thở.
function veNguy(st) {
  const f = st.ng[tr.toi ?? 0];
  if (tr.che === "hai" || st.pha !== "danh" || f.mau <= 0 || f.mau / f.max >= 0.25 || MucHinh.muc === "thap") return;
  const a = 0.26 + (itDong.matches ? 0 : 0.12 * Math.sin(performance.now() / 260)),
    g = ct.createRadialGradient(
      rongMan / 2,
      caoMan / 2,
      Math.min(rongMan, caoMan) * 0.45,
      rongMan / 2,
      caoMan / 2,
      Math.max(rongMan, caoMan) * 0.62,
    );
  g.addColorStop(0, "rgb(190 30 20 / 0)");
  g.addColorStop(1, `rgb(190 30 20 / ${a})`);
  ct.fillStyle = g;
  ct.fillRect(0, 0, rongMan, caoMan);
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
  VeSan.ve(ct, tr.san, { x: camX, tl: camTl, dat }, rongMan, caoMan, MucHinh.cao ? 2 : MucHinh.muc === "trung" ? 1.5 : 1.2);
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
      VeNguoi.theo(
        a.nho,
        a.t < 0 ? VeNguoi.TU_THE.khong : VeNguoi.dich({ id: a.id, tt: "don", don: a.don, t: a.t }, LD.donCua),
        theoGio(0.4),
      ),
      performance.now() / 16,
    );
    ct.restore();
  }
  const thu = st.ng[0].tt === "don" ? [1, 0] : [0, 1];
  for (const i of thu) veNguoiTran(st.ng[i], i);
  for (const o of st.vat) VeVat.ve(ct, o);
  VeVat.veHat(ct, st.dung || st.dien ? 1 : giuaNhip());
  for (const n of tr.noi) {
    ct.globalAlpha = Math.min(1, (46 - n.t) / 12);
    chu(
      n.s,
      n.x,
      -n.y - 40 * (1 - Math.pow(1 - n.t / 46, 3)),
      30 + Math.max(0, 8 - n.t) * 3,
      n.s === "Vật!" ? "#ffcf5a" : "#bdeaff",
      "center",
      6,
    );
  }
  ct.globalAlpha = 1;
  ct.restore();
  VeSan.khongKhi(ct, tr.san, { x: camX, tl: camTl, dat }, rongMan, caoMan, performance.now());
  ct.restore();
  if (st.dien) veCatCanh(st.dien);
  for (const f of tra) f();
  MucHinh.hau(ct);
  veLoan(st.ng[tr.toi ?? 0]);
  if (tr.loe > 0 && !itDong.matches) {
    ct.fillStyle = `rgb(235 248 255 / ${tr.loe * 0.06})`;
    ct.fillRect(0, 0, rongMan, caoMan);
  }
  veNguy(st);
  veThanh();
  veRaMat();
  if (tr.db?.cho > 25 && !tr.dung) chu("Đang chờ bạn…", rongMan / 2, caoMan * 0.4, 30, "#fff", "center", 6);
  if (tr.bang) {
    const { t, song } = tr.bang,
      k = Math.min(1, t / 6);
    ct.globalAlpha = Math.min(1, (song - t) / 10);
    const raMat = tr.st.pha === "vao" && tr.st.hiep === 1 && !doc() ? 0.62 : 1; // chừa chỗ cho hai dải tên
    const tap = tr.bai && !doc(); // Tập đánh màn ngang: khung bài nằm phía trên nên chữ nhỏ hơn, xuống sát đất
    chu(
      tr.bang.chu,
      rongMan / 2,
      caoMan * (doc() ? 0.29 : tap ? 0.93 : 0.45),
      Math.min(110, rongMan * 0.16) * (tap ? 0.5 : raMat) * (1.8 - 0.8 * k),
      "#ffcf5a",
      "center",
      tap ? 7 : 12,
    );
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
    VeNguoi.ve(ct, id, VeNguoi.dich({ tt: "dung", t: performance.now() / 16 + i * 40 }, LD.donCua), performance.now() / 16, {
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
