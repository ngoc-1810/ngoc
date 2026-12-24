// Khu Vườn: biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên.

const { $, an, bao, bang, dongBang } = NhapVai,
  D = VMD,
  V = VMVe,
  KHOA = "ngoc.vuon-may.1",
  gio = () => Date.now() / 1000,
  co = Object.hasOwn,
  soVang = (n) => Math.round(n).toLocaleString("vi"),
  lauChu = (s) =>
    (s = Math.max(1, Math.ceil(s))) < 60
      ? s + " giây"
      : s < 3600
        ? Math.ceil(s / 60) + " phút"
        : `${Math.floor(s / 3600)} giờ${Math.ceil((s % 3600) / 60) ? " " + Math.ceil((s % 3600) / 60) + "p" : ""}`,
  ngan = (s) => (s < 60 ? s + "s" : s < 3600 ? Math.round(s / 60) + "p" : +(s / 3600).toFixed(1) + "h");
const v = VM.doc(NhapVai.doc(KHOA), gio());
if (NhapVai.doc("ngoc.kho-do")?.du === 1) VM.moHet(v); // tài khoản có sẵn mọi món, xem kho-do.js
let hat = "hong",
  xem = null,
  can = 0,
  dau = { gieo: 0, hai: 0, don: 0 }; // xem: đang thăm vườn ai { id, v, giup }
const luu = () => {
    clearTimeout(can);
    can = 0;
    NhapVai.ghi(KHOA, v);
  },
  doi = () => {
    can ||= setTimeout(luu, 800);
    veDau();
  };
addEventListener("pagehide", luu);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) luu();
});
const vuon = () => xem?.v || v;
MucHinh.khiDoi = () => dispatchEvent(new Event("resize")); // đổi mức đồ hoạ là vẽ lại ngay
