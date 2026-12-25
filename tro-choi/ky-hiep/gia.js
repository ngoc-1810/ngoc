// Bắc Nam Truyền Kỳ: giá mở bộ trang bị, thú cưng, thú cưỡi, ngọc, phù ma, và giá mỗi lần nâng món đồ.
{
  const bac = (kho, dau, them) => Object.fromEntries(Object.keys(kho).map((k, i) => [k, i && dau + (i - 1) * them]));
  KhoDo.khai("ky-hiep", {
    bo: bac(KHD.BO, 1200, 400),
    pet: bac(KHD.PET, 500, 250),
    thu: bac(KHD.THU, 500, 250),
    ngoc: bac(KHD.NGOC, 400, 150),
    phu: bac(KHD.PHU_MA, 500, 250),
    tuchat: bac(KHD.TU_CHAT, 800, 200),
    // Chiêu thú cưng sinh ra đã biết thì cho sẵn
    chieuthu: Object.fromEntries(
      KHD.HOC_THU.filter((k) => !Object.values(KHD.CHIEU_THU).flat().includes(k)).map((k, i) => [k, 400 + i * 100]),
    ),
    yphuc: Object.fromEntries(Object.keys(KHD.TRANG).map((k, i) => [k, 300 + i * 60])),
    nhuom: Object.fromEntries(Object.keys(KHD.NHUOM).map((k) => [k, 300])),
  });
}
const giaCuong = (c) => 10 + 5 * c, // cường hoá từ +c lên +c+1
  giaPham = (p) => 20 * (p + 1) ** 2, // nâng từ phẩm p lên phẩm kế
  giaCap = (c) => 40 + 6 * c, // đan lên một cấp
  TAY = 60, // tẩy luyện
  EP_CHIEU = 120, // ép một chiêu vào một món
  CHON_DONG = 250; // tự chọn một dòng chỉ số
// Tiền thưởng của các chế độ mới. Thưởng lên bậc Võ Đài và mốc Vạn Yêu Lục nằm ở du-lieu/che-do.js.
const THUONG_NH = 200, // phá Ngũ Hành Trận lần đầu trong ngày
  THUONG_VD = 20; // thắng một trận Võ Đài, cộng thêm 5 mỗi bậc
