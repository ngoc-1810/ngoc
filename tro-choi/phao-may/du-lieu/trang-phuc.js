// Pháo Mây: thú cưỡi, thời trang (cánh, kính, đội đầu).
((D) => {
  // Số cuối mỗi món là hệ số nhân: mau máu, st sát thương, giap sát thương nhận, nhanh số chờ tới lượt, no nộ, di quãng đi, hoiKy thời gian hồi.
  // ngoi: người ngồi cao bao nhiêu điểm ảnh; day: chân thú ở đâu trong tấm hình (0 tới 1). Hình thú lấy từ Linh Thú Phiêu Lưu.
  const MAC = {
    cuoi: {
      soixam: { ten: "Sói Xám", mo: "Tới lượt nhanh hơn 5%.", nhanh: 0.95, ngoi: 22, day: 0.91 },
      huouthan: { ten: "Hươu Thần", mo: "Máu tối đa +8%.", mau: 1.08, ngoi: 24, day: 0.92 },
      toclong: { ten: "Tốc Long", mo: "Đi xa thêm 80%.", di: 1.8, ngoi: 20, day: 0.79 },
      caolua: { ten: "Cáo Lửa", mo: "Sát thương +5%.", st: 1.05, ngoi: 21, day: 0.89 },
      cunxe: { ten: "Cún Xệ", mo: "Nộ đầy nhanh hơn 25%.", no: 1.25, ngoi: 24, day: 0.95 },
      soibang: { ten: "Sói Băng", mo: "Kỹ năng, đạo cụ hồi nhanh hơn 15%.", hoiKy: 0.85, ngoi: 22, day: 0.91 },
      tamgiac: { ten: "Tam Giác Long", mo: "Giảm 7% sát thương nhận.", giap: 0.93, ngoi: 24, day: 0.84 },
      cuado: { ten: "Cua Đỏ", mo: "Giảm 4% sát thương nhận, đi xa thêm 30%.", giap: 0.96, di: 1.3, ngoi: 28, day: 0.83 },
      echcogiap: { ten: "Ếch Cơ Giáp", mo: "Sát thương +3%, máu +3%.", st: 1.03, mau: 1.03, ngoi: 30, day: 0.92 },
      thanloc: { ten: "Thần Lộc", mo: "Tới lượt nhanh hơn 3%, nộ nhanh hơn 12%.", nhanh: 0.97, no: 1.12, ngoi: 24, day: 0.92 },
      baochua: { ten: "Bạo Chúa Con", mo: "Sát thương +4%, máu +2%.", st: 1.04, mau: 1.02, ngoi: 26, day: 0.85 },
    },
    canh: {
      thien: { ten: "Cánh Thiên Thần", mo: "Máu tối đa +5%.", mau: 1.05 },
      doi: { ten: "Cánh Ác Ma", mo: "Sát thương +4%.", st: 1.04 },
      buom: { ten: "Cánh Bướm", mo: "Tới lượt nhanh hơn 4%.", nhanh: 0.96 },
      lua: { ten: "Cánh Phượng", mo: "Nộ đầy nhanh hơn 20%.", no: 1.2 },
      bang: { ten: "Cánh Pha Lê", mo: "Giảm 5% sát thương nhận.", giap: 0.95 },
    },
    kinh: {
      ram: { ten: "Kính Râm", mo: "Sát thương +3%.", st: 1.03 },
      tim: { ten: "Kính Trái Tim", mo: "Máu tối đa +4%.", mau: 1.04 },
      motmat: { ten: "Bịt Mắt", mo: "Nộ đầy nhanh hơn 15%.", no: 1.15 },
      bay: { ten: "Kính Phi Công", mo: "Đi xa thêm 30%.", di: 1.3 },
      cao: { ten: "Mặt Nạ Cáo", mo: "Tới lượt nhanh hơn 3%.", nhanh: 0.97 },
    },
    dau: {
      vuong: { ten: "Vương Miện", mo: "Sát thương +3%.", st: 1.03 },
      vang: { ten: "Vầng Sáng", mo: "Máu tối đa +4%.", mau: 1.04 },
      tho: { ten: "Tai Thỏ", mo: "Đi xa thêm 40%.", di: 1.4 },
      no: { ten: "Nơ Hồng", mo: "Nộ đầy nhanh hơn 15%.", no: 1.15 },
      sung: { ten: "Sừng Quỷ", mo: "Giảm 4% sát thương nhận.", giap: 0.96 },
      noel: { ten: "Mũ Noel", mo: "Kỹ năng, đạo cụ hồi nhanh hơn 8%.", hoiKy: 0.92 },
    },
  };
  const TEN_MAC = { cuoi: "Thú cưỡi", canh: "Cánh", kinh: "Kính", dau: "Đội đầu" },
    MAC_DAU = { cuoi: "soixam", canh: "thien", kinh: "", dau: "" };
  // Bộ đồ từ bản lưu hay từ máy khác: món lạ thì coi như không mặc.
  const macChuan = (m) => Object.fromEntries(Object.keys(MAC).map((k) => [k, Object.hasOwn(MAC[k], m?.[k]) ? m[k] : ""]));
  Object.assign(D, { MAC, TEN_MAC, MAC_DAU, macChuan });
})((globalThis.PMD ??= {}));
