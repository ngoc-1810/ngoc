// Pháo Mây: biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên.

const { $, an, bao, bang, dongBang, veLai } = NhapVai,
  D = PMD,
  ve = PMVe.tao($("c")),
  GIO_LUOT = 25,
  KHOA = "ngoc.phao-may.1",
  ba = { trai: "M15 4L7 12l8 8", phai: "M9 4l8 8-8 8" };
const mui = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const chonTrong = (ds, v, mac) => (Object.hasOwn(ds, v) ? v : mac),
  cu = NhapVai.doc(KHOA) || {};
const hs = {
  nv: D.NHAN_VAT.includes(cu.nv) ? cu.nv : D.NHAN_VAT[0],
  vk: chonTrong(D.SUNG, cu.vk, "tao"),
  ban: chonTrong(D.BAN, cu.ban, "longcon"),
  so: [1, 2, 3, 4].includes(cu.so) ? cu.so : 2,
  may: ["de", "vua", "kho", "acmong"].includes(cu.may) ? cu.may : "vua",
  map: cu.map === "" || Object.hasOwn(D.BAN_DO, cu.map) ? cu.map : "",
  dong: [0, 1, 2, 3].includes(cu.dong) ? cu.dong : 2,
  sao: Array.isArray(cu.sao) ? cu.sao.slice(0, D.CHANG.length).map((x) => Math.max(0, Math.min(3, x | 0))) : [],
  tai: Array.isArray(cu.tai) ? cu.tai.slice(0, D.THU_TAI.length).map((x) => Math.max(0, Math.min(3, x | 0))) : [], // sao từng bài Thử tài
  thang: cu.thang | 0,
  sinh: Math.max(0, cu.sinh | 0),
  tua: cu.tua === true,
};
const baO = (ds, kho, mac) => {
  const x = Array.isArray(ds) ? [...new Set(ds)].filter((k) => kho.includes(k)) : [];
  return x.length === 3 ? x : [...mac];
};
hs.kn = baO(cu.kn, D.KY_CHON, D.KY_MAC);
hs.dc = baO(cu.dc, Object.keys(D.DO), D.DO_MAC);
hs.mac = cu.mac ? D.macChuan(cu.mac) : { ...D.MAC_DAU };
hs.hang = {
  d: Math.max(0, cu.hang?.d | 0),
  chuoi: Math.max(0, cu.hang?.chuoi | 0),
  cao: Math.max(0, cu.hang?.cao | 0),
  so: [1, 2, 3].includes(cu.hang?.so) ? cu.hang.so : 1,
};
hs.muc = [0, 1, 2].includes(cu.muc) ? cu.muc : 1;
KhoDo.giuCu([["sung", hs.vk], ["ban", hs.ban], ...Object.entries(hs.mac), ...hs.kn.map((k) => ["ky", k]), ...hs.dc.map((k) => ["dc", k])]);
const luu = () => NhapVai.ghi(KHOA, hs),
  ngau = (a) => a[Math.floor(Math.random() * a.length)],
  hatMoi = () => 1 + Math.floor(Math.random() * 1e6);
MucHinh.khiDoi = () => dispatchEvent(new Event("resize")); // đổi mức đồ hoạ là vẽ lại ngay
