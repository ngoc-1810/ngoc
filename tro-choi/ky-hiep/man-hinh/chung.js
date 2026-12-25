// Bắc Nam Truyền Kỳ: biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên.

const { $, an, bao, bang, thoai, man, dongBang, homNay } = NhapVai,
  { V, toi, cho, keTiep, THU_TU, CHUYEN, BUOC } = KHV,
  D = KHD,
  { anhNv, MAUHE } = KHTran,
  KHOA = "kh-luu",
  MUC = ["Thường", "Khó", "Ác mộng"],
  GIO = 25,
  co = Object.hasOwn;
const nhe = MucHinh.muc === "thap",
  ngauN = (n) => Math.floor(Math.random() * n),
  so = (v, a, b, m = a) => (Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : m),
  mau = (x) => "#" + x.toString(16).padStart(6, "0");

// ---------- Bản lưu ----------
const datTen = (doi) =>
  doi.forEach((n, i) => {
    if (i && n.ten === D.PHAI[n.p].ten) n.ten = D.TEN_BAN.find((t) => !doi.some((x) => x.ten === t));
  }); // đồng đội phải có tên riêng
function docLuu() {
  const o = NhapVai.doc(KHOA) || {},
    doi = (
      Array.isArray(o.doi)
        ? o.doi
        : ["kiem", "tang", "phap", "y", "cung"].map((p, i) => (i ? { p } : { p, nv: D.NV[ngauN(D.NV.length)], ten: "Bạn" }))
    )
      .slice(0, 5)
      .map(KH.chuanNguoi);
  datTen(doi);
  return {
    doi: doi.length ? doi : [KH.chuanNguoi({})],
    do: KH.chuanDo(o.do),
    c: so(o.c, 1, 100),
    xp: so(o.xp, 0, 1e9),
    vung: co(V, o.vung) ? o.vung : "thanh",
    x: o.x,
    z: o.z,
    b: so(o.b, 0, BUOC.length),
    dem: so(o.dem, 0, 99),
    sao: D.PHUBAN.map((_, i) => [0, 1, 2].map((m) => so(o.sao?.[i]?.[m], 0, 3))),
    thap: so(o.thap, 0, 9999),
    ham: so(o.ham, 0, 9999),
    thang: so(o.thang, 0, 1e6),
    tp: co(D.TRAN, o.tp) ? o.tp : "tudo",
    ngay: { d: so(o.ngay?.d, 0, 1e6), diem: so(o.ngay?.diem, 0, 1e9), kl: so(o.ngay?.kl, 0, 1e9) },
    cuoi: !!o.cuoi,
    moi: o.moi !== false,
    bang: KH.chuanBang(o.bang),
    qc: KH.chuanQc(o.qc),
    kn: D.KY_NGO.map((_, i) => so(o.kn?.[i], 0, 3)),
    vd: KH.chuanVoDai(o.vd),
    nh: KH.chuanNguHanh(o.nh),
    yeu: KH.chuanYeu(o.yeu),
    ql: co(D.QUAN_LENH, o.ql) ? o.ql : "tuy",
    hieu: co(D.DANH_HIEU, o.hieu) ? o.hieu : "khach",
  };
}
let G = docLuu(),
  daBao = false;
KhoDo.giuCu(
  Object.entries(G.do).flatMap(([o, m]) => [
    [o === "pet" || o === "thu" ? o : "bo", m.b],
    ...(m.n || []).filter(Boolean).map((k) => ["ngoc", k]),
    ...(m.pm ? [["phu", m.pm]] : []),
  ]),
);
KhoDo.giuCu(
  [["tuchat", G.do.pet.tc], ...G.do.pet.ch.map((k) => ["chieuthu", k]), ["yphuc", G.do.thoitrang.y], ["nhuom", G.do.thoitrang.nh]],
  "-2",
);
const tg = TheGioi.tao($("c"), { nhe, khoa: { goc: Math.PI / 4, ngh: 0.72, xa: 17, fov: 28 } }),
  DAU = KHTran.tao(tg);
let ban = true,
  dung = null,
  ngua = null,
  hoanDau = 0,
  phong = null,
  tran = null,
  moiCho = null,
  oCho = null,
  treo = false,
  doan = [];
const luu = () => {
  if (tg.ta && !ban) {
    G.x = tg.ta.x;
    G.z = tg.ta.z;
  }
  if (!NhapVai.ghi(KHOA, G) && !daBao) {
    daBao = true;
    bao("Trình duyệt không cho lưu, đóng trang là mất tiến độ.");
  }
};
const tenToi = () => ($("ten-toi").value.trim() || "Chủ trận").slice(0, 14),
  toiId = () => phong?.net?.id ?? "toi",
  sucDo = () => KH.sucDo(G.do), // Mỗi người chơi cầm một nhân vật và một thú cưng (chu là số hiệu người chơi). Bốn người còn lại là đồng đội trong tổ đội: mặc đồ riêng, tự đánh.
  capDoi = (o, c, t, pet, chu) => [KH.taoNguoi(o, c, t, { chu, coThu: 1 }), KH.taoThu(pet, c, t, { chu })],
  caDoi = (doi, c, d, them, tp, chu) => [
    ...capDoi(doi[0], c, KH.congDo(d, them, tp), d.pet.b, chu),
    ...doi.slice(1).map((o) => ({ ...KH.taoNguoi(o, c, KH.congDo(KH.doBan(o, d), them, tp)), bo: o.bo })),
  ],
  macU = (u, d) => (u.bo ? KH.doBan(u, d) : d); // chỉ đồng đội mới có u.bo
const anhKim = (d, n = KhoDo.kim("bo", d.vukhi.b) - 1) => ({ mau: n, cong: n }); // bản Ánh Kim của bộ mà vũ khí đang thuộc về
const doiTran = (them = [], c = G.c, d = G.do, kim = true) =>
    caDoi(G.doi, c, d, [...tamPhap(), ...(kim ? [anhKim(d)] : []), ...them], G.tp, toiId()),
  tamPhap = () => G.bang.tp.map((k) => D.TAM_PHAP[k][3]);
const lucChien = () => doiTran().reduce((t, u) => t + Math.round(u.max / 3 + u.cong * 4 + u.thu * 2 + u.chi * 8 + u.ne * 8), 0);
