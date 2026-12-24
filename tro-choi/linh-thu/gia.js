// Linh Thú: giá mở vật giữ, thú cưỡi không cần giá (phải bắt được loài đó), và giá các việc trong bảng Đội.
KhoDo.khai("linh-thu", { giu: Object.fromEntries(Object.keys(LT.VAT).map((k, i) => [k, 300 + i * 120])) });
const giaKeo = (c) => 15 + 3 * c, // Kẹo Cấp: từ cấp c lên c+1
  giaNuoi = (l) => 200 + (255 - LT.L(l).de) * 10, // nhận nuôi ở Viện: loài càng khó bắt càng đắt
  GIA_CHIEU = 120,
  GIA_NET = 200, // đổi tính nết, đặc tính
  GIA_TO = 1500, // tố chất tối đa
  GIA_THUOC = 40;
