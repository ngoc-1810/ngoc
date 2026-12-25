// Linh Thú: biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên.

const { $, an, bao, bang, thoai, man, dongBang } = NhapVai,
  { V, CAU, LUOT, CAP_CAU, toi, cho, keTiep, THU_TU, laDem } = LTV,
  { anh, chip, vach, SAC } = LTTran,
  KHOA = "lt-luu",
  NV = ["male", "female"].flatMap((g) => [..."abcdef"].map((c) => `mini_${g}_${c}`)),
  KHOI = ["longcon", "echsuoi", "namcon"],
  GYM = THU_TU.filter((v) => V[v].gym),
  LIEN_MINH = GYM.slice(0, GYM.indexOf("dinh")),
  TOI_DA = 6;
// Mười hai kiểu người chơi: ba bộ đồ, mỗi người một màu áo.
const MAU_AO = [0xe8433a, 0x2f9e8f, 0x4a86e8, 0xf0902c, 0x7a5ad0, 0x3fae5f, 0xff6f9a, 0x24a3c8, 0xffffff, 0xd9b52a, 0xb0463a, 0x5f7de0],
  mac = (nv) => {
    const i = Math.max(0, NV.indexOf(nv));
    return { ao: ["dauSi", "dauSi2", "dauSi3"][i % 3], mau: { a: MAU_AO[i] } };
  },
  anhNV = (nv) => {
    const { ao, mau } = mac(nv);
    return NhanVat.anh(nv, ao, mau);
  };
const nhe = MucHinh.muc === "thap",
  ngauN = (n) => Math.floor(Math.random() * n),
  ten = (o) => LT.L(o.l).ten;
const KEO_DAN = LT.DS.filter((l) => LT.L(l).tien),
  danNay = () => LTV.danNgay(NhapVai.homNay(), KEO_DAN),
  chuDan = () => {
    const d = danNay();
    return `Hôm nay ${LT.L(d.l).ten} kéo đàn ở ${V[d.v].ten}`;
  };

// ---------- Bản lưu ----------
// Việc mỗi ngày: so là số thứ tự của ngày, d đếm từng việc, nhan là đã lấy quà.
const docViec = (o) => {
  const so = NhapVai.homNay(),
    cu = o && typeof o === "object" && o.so === so ? o : {};
  return {
    so,
    d: Object.fromEntries(["bat", "ha", "cau", "dau"].map((k) => [k, Math.max(0, Math.floor(cu.d?.[k]) || 0)])),
    nhan: cu.nhan ? 1 : 0,
  };
};
// Giải Thuê Thú: tran là số trận đã thắng liền, doi là đội đang thuê, doiDuoc là còn được đổi một con, kl là nhiều nhất trong ngày.
const docGiai = (o) => {
  const so = NhapVai.homNay(),
    cu = o && typeof o === "object" && o.so === so ? o : {},
    n = (x, b) => Math.max(0, Math.min(b, Math.floor(x) || 0)),
    doi = (Array.isArray(cu.doi) ? cu.doi : []).map(LT.chuan).filter(Boolean);
  const g = {
    so,
    tran: n(cu.tran, 7),
    doi: doi.length === 3 ? doi : [],
    doiDuoc: n(cu.doiDuoc, 1),
    kl: n(cu.kl, 7),
    xong: n(cu.xong, 1),
    nhan: n(cu.nhan, 1),
  };
  if (!g.doi.length || (g.tran > 6 && !g.xong)) Object.assign(g, { tran: 0, doi: [], doiDuoc: 0, xong: 0 });
  return g;
};
function docLuu() {
  const o = NhapVai.doc(KHOA) || {},
    ds = (a, dk) => (Array.isArray(a) ? [...new Set(a.filter(dk))] : []),
    thu = (a) => (Array.isArray(a) ? a.map(LT.chuan).filter(Boolean) : []);
  const l = {
    nv: NV.includes(o.nv) ? o.nv : NV[ngauN(NV.length)],
    vung: Object.hasOwn(V, o.vung) ? o.vung : "lang",
    x: o.x,
    z: o.z,
    doi: thu(o.doi).slice(0, TOI_DA),
    kho: thu(o.kho),
    huy: ds(o.huy, (v) => GYM.includes(v)),
    ha: ds(o.ha, (v) => typeof v === "string"),
    thay: ds(o.thay, (v) => Object.hasOwn(LT.LOAI, v)),
    bat: ds(o.bat, (v) => Object.hasOwn(LT.LOAI, v)),
    than: ds(o.than, (v) => Object.hasOwn(LT.LOAI, v)),
    cuoi: Object.hasOwn(LT.LOAI, o.cuoi) ? o.cuoi : "",
    thap: Math.max(0, Math.floor(o.thap) || 0),
    kl: Number.isInteger(o.kl) ? o.kl : 0,
    klSo: Math.max(0, Math.floor(o.klSo) || 0),
    viec: docViec(o.viec),
    tui: Object.fromEntries(
      Object.keys(GIA_TUI).map((k) => [k, Math.min(1e6, Math.max(0, Math.floor(o.tui ? o.tui[k] : TUI_DAU[k]) || 0))]),
    ),
    giai: docGiai(o.giai),
  };
  for (const c of l.doi) if (c.hp <= 0) c.hp = LT.toiDa(c);
  return l;
}
let G = docLuu(),
  daBao = false;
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
// Lấy một món trong túi ra dùng. Hết thì báo và trả về false.
const TEN_TUI = (k) => (k === "thuoc" ? "Thuốc Tiên" : LT.NGOC[k][0]),
  dungTui = (k) => {
    if (G.tui[k] < 1) {
      bao(`Hết ${TEN_TUI(k)}, mua ở Cửa Hàng (mở Túi)`);
      return false;
    }
    G.tui[k]--;
    luu();
    return true;
  };
const thayLoai = (l) => {
    if (!G.thay.includes(l)) G.thay.push(l);
  },
  them = (o) => {
    thayLoai(o.l);
    if (!G.bat.includes(o.l)) G.bat.push(o.l);
    if (G.doi.length < TOI_DA) {
      G.doi.push(o);
      return "đội";
    }
    G.kho.push(o);
    return "kho";
  };
const hoiCa = () => {
  for (const c of [...G.doi, ...G.kho]) {
    c.hp = LT.toiDa(c);
    c.tt = null;
  }
};
