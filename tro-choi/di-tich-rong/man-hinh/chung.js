// Di Tích Rồng: biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên.

const { $, an, bao, dongBang } = NhapVai,
  // Mở bảng này đè lên bảng kia thì phải tắt đồng hồ của bảng cũ, nếu không nó vẽ đè lên bảng mới.
  bang = (...x) => {
    lamMoiLo = lamMoiThuyen = lamMoiVuon = null;
    return NhapVai.bang(...x);
  },
  D = DRD,
  R = DRRong,
  BI = DRBT,
  KHOA = "ngoc.di-tich-rong.1",
  gio = () => Date.now() / 1000,
  ngay = () => NhapVai.homNay(),
  soDep = (n) =>
    n >= 1e9 ? +(n / 1e9).toFixed(2) + " tỉ" : n >= 1e6 ? +(n / 1e6).toFixed(2) + " triệu" : Math.floor(n).toLocaleString("vi"),
  lauChu = (s) => ((s = Math.max(0, Math.ceil(s))) < 60 ? s + " giây" : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"));
const v = DR.doc(NhapVai.doc(KHOA), gio());
let can = 0,
  xem = null; // đang thăm đảo ai: { id, ten, m }
const luu = () => {
  clearTimeout(can);
  can = 0;
  NhapVai.ghi(KHOA, v);
};
// Gọi sau mỗi lần đổi dữ liệu: ghi lại sau một nhịp và vẽ lại khung.
const doi = () => {
  can ||= setTimeout(luu, 600);
  veKhung();
};
addEventListener("pagehide", luu);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) luu();
});
const el = (html) => {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstChild;
};
const saoChu = (n) => `<span class="sao-chu" aria-label="${n} sao">${"★".repeat(n)}</span>`,
  tocChu = (loai) =>
    `<span class="toc" style="--m:${D.TOC[D.LOAI[loai].toc].mau}">${BI(D.TOC[D.LOAI[loai].toc].bt)}${D.TOC[D.LOAI[loai].toc].ten}</span>`,
  // Viên ngọc: đa giác nhiều cạnh, cấp càng cao càng nhiều chấm sáng.
  ngocHinh = (k, c) => {
    const n = D.NGOC[k],
      p = (q) =>
        Array.from({ length: n.hinh }, (_, i) =>
          ((a) => `${(20 + Math.cos(a) * q).toFixed(1)},${(20 + Math.sin(a) * q).toFixed(1)}`)((i / n.hinh) * 6.2832 - 1.5708),
        ).join(" ");
    return `<svg class="ngoc" viewBox="0 0 40 40" aria-hidden="true"><polygon points="${p(17)}" fill="${DRNet.toi(n.mau, 0.35)}" stroke="${DRNet.toi(n.mau, 0.7)}" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${p(12)}" fill="${n.mau}"/><polygon points="${p(6.5)}" fill="${DRNet.sang(n.mau, 0.55)}"/><path d="M11 13l6-5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><text x="33" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" stroke="#1b1020" stroke-width="3" paint-order="stroke">${c}</text></svg>`;
  };
// Đang dở một màn chơi thì không nhận lời mời, không hiện khung tập.
const dangBan = () => !!(tran || chuyen || giuTo || dauNg);
// Tài khoản có cờ du trong kho đồ chung thì được mọi món, mua không trừ tiền.
const laDu = () => NhapVai.doc("ngoc.kho-do")?.du === 1,
  giaChu = (g) => (g && !laDu() ? `<em class="gia">${g[1].toLocaleString("vi")} ${g[0] === "kim" ? "💎" : "🪙"}</em>` : ""),
  // Nhãn giá của món mở một lần (sách, bộ trang bị, đồ trang trí); đã có thì không hiện gì.
  giaMon = (l, k) => (DR.coMon(v, l, k, laDu()) ? "" : giaChu(D.GIA[l][k])),
  viChu = () => `<p class="vi-tien">Đang có <b>${soDep(v.vang)}</b> 🪙 <b>${soDep(v.kim)}</b> 💎</p>`;
// Việc tốn tiền thì hỏi bằng cách đổi chữ trên nút; bấm lần nữa mới làm.
function chacChua(b) {
  if (b.dataset.chac) return true;
  b.dataset.chac = 1;
  (b.querySelector(".gia") || b).textContent = "Bấm lần nữa để mua";
  Nhac.phat("bam");
  return false;
}
// Món đã có thì true. Chưa có thì hỏi mua, mua được mới true.
function moKhoa(b, l, k, ten) {
  if (DR.coMon(v, l, k, laDu())) return true;
  if (!chacChua(b)) return false;
  const q = DR.moMon(v, l, k, laDu());
  if (q) return (loi(q), false);
  bao(`Đã mở ${ten}`, "vui");
  return true;
}
const loi = (chu) => {
  Nhac.phat("loi");
  bao(chu);
};
// Thẻ chọn rồng dùng ở nhiều bảng.
const theRong = (r, them = "") =>
  `<button type="button" class="o the-rong" data-id="${r.id}"><img src="${R.anh(r.loai, r.doan, r.mac)}" alt=""><b>${an(DR.tenCua(r))}</b><small>Cấp ${r.cap} ${saoChu(r.sao)}</small>${them}</button>`;
const xepManh = (ds) => [...ds].sort((a, b) => DR.lucChien(b) - DR.lucChien(a));
const khoeQua = (ds) => ds?.length && bao("Nhận: " + ds.join(", "), "vui");
MucHinh.khiDoi = () => dispatchEvent(new Event("resize")); // đổi mức đồ hoạ là vẽ lại ngay
