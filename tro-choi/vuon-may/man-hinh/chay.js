// Khu Vườn: chạy.

// Mở vườn ở mặt đất; màn thấp không đủ chỗ thì ưu tiên thấy trọn tầng 1.
function xuongDat() {
  const c = $("cuon"),
    t1 = $("vuon").firstChild;
  c.scrollTop = 1e6;
  const thieu = t1.getBoundingClientRect().top - 70;
  if (thieu < 0) c.scrollTop += thieu;
}
function datTroi() {
  const c = vuon().canh.troi,
    h = new Date().getHours(),
    k = c || (h >= 5 && h < 8 ? 1 : h >= 8 && h < 16 ? 2 : h >= 16 && h < 19 ? 3 : 4);
  document.body.classList.remove("troi-1", "troi-2", "troi-3", "troi-4");
  document.body.classList.add("troi-" + k);
  // Mùa theo tháng: xuân cánh hoa, hè bông cỏ, thu lá vàng, đông tuyết rơi
  document.body.dataset.mua = ["dong", "xuan", "xuan", "xuan", "ha", "ha", "ha", "thu", "thu", "thu", "dong", "dong"][
    new Date().getMonth()
  ];
  if (!vanDem) Nhac.nen(k === 4 ? "tuyet" : "lang");
}
let nhip = 0;
function chay() {
  const ket = VM.sangNgay(v, NhapVai.homNay());
  if (ket) {
    doi();
    Nhac.phat("thang");
    if (document.querySelector("dialog[open]") || vanDem) bao(`Hội vườn tuần trước: hạng ${ket.hang}, +${soVang(ket.vang)} vàng`, "vui");
    else moKetHoi(ket);
  }
  VM.donMoi(v, gio());
  if (VM.mua(v, gio())) doi();
  if (!(nhip++ % 60)) datTroi();
  if (!document.hidden && !xem && nhip % 12 === 0) thuLam();
  if (!document.hidden) veHet();
  $("qua-bay").hidden = !!xem || gio() < v.bayT;
}
setInterval(chay, 1000);
setInterval(() => phong.buoc(1), 1000);
$("troi").querySelector(".xa").innerHTML = V.phongXa();
// Cuộn vườn thì đảo xa trôi chậm hơn, nhìn ra chiều sâu
$("cuon").addEventListener("scroll", () => $("troi").style.setProperty("--cuon", -$("cuon").scrollTop * 0.06 + "px"), { passive: true });
veKhay();
datTroi();
chay();
xuongDat();
const hangDau = () => {
  let keo = false;
  return () => {
    const h = $("vuon").children[0].querySelector(".chau-hang"),
      r = h.getBoundingClientRect();
    if (!keo && (r.top < 60 || r.bottom > innerHeight - 60)) xuongDat();
    keo = true;
    return h;
  };
}; // chỉ kéo màn về đúng chỗ một lần
TapChoi.tao({
  ten: "vuon-may",
  dang: () => !xem && !vanDem && !document.querySelector("dialog[open]"),
  buoc: [
    {
      chuot: "Đây là khay hạt giống. Bấm vào hoa hồng, 20 giây là nở.",
      cham: "Đây là khay hạt giống. Chạm vào hoa hồng, 20 giây là nở.",
      moc: () => 0,
      xong: () => dau.chonHat,
      chi: () => $("khay").firstChild,
    },
    {
      chuot: "Giữ chuột kéo ngang qua các chậu trống để gieo cả hàng.",
      cham: "Vuốt ngang qua các chậu trống để gieo cả hàng.",
      moc: () => dau.gieo,
      xong: (m) => dau.gieo > m + 2,
      chi: hangDau(),
    },
    {
      chuot: "Kéo chuột lần nữa để tưới, cây lớn nhanh hơn. Cây nhún nhảy là đã chín, bấm để hái.",
      cham: "Vuốt lần nữa để tưới, cây lớn nhanh hơn. Cây nhún nhảy là đã chín, chạm để hái.",
      moc: () => dau.hai,
      xong: (m) => dau.hai > m,
      chi: hangDau(),
    },
    {
      chuot: "Khách ở mặt đất cần gì hiện trên đầu. Khung xanh là đủ đồ, bấm để giao. Bấm ngôi nhà trên tầng để chế biến.",
      cham: "Khách ở mặt đất cần gì hiện trên đầu. Khung xanh là đủ đồ, chạm để giao. Bấm ngôi nhà trên tầng để chế biến.",
      ...TapChoi.doc(9),
    },
    {
      chuot: "Hạt có chấm xanh là khách đang cần. Lăn chuột trên khay, hoặc bấm Q và E, để tìm hạt khác.",
      cham: "Hạt có chấm xanh là khách đang cần. Vuốt ngang khay để tìm hạt khác.",
      ...TapChoi.doc(7),
      chi: () => $("khay"),
    },
    {
      chuot: "Đây là Hội vườn: thi điểm mỗi tuần, sang giúp hàng xóm, bắt bọ đêm và nhận huy hiệu.",
      cham: "Đây là Hội vườn: thi điểm mỗi tuần, sang giúp hàng xóm, bắt bọ đêm và nhận huy hiệu.",
      ...TapChoi.doc(7),
      chi: () => $("m-hoi"),
    },
  ],
});
$("khay").addEventListener("click", () => (dau.chonHat = true));
addEventListener("pointerdown", () => Nhac.mo(), { once: true });
window.vuonMay = {
  v,
  phong,
  veHet,
  tham,
  chay,
  get dem() {
    return vanDem;
  },
  get xem() {
    return xem;
  },
  get hat() {
    return hat;
  },
}; // cho script thử
