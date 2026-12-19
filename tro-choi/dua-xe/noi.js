// Danh sách chỗ chạy. Muốn thêm chỗ: mở Google Maps, bấm giữ một điểm để lấy toạ độ rồi thêm một dòng.
// toa: [vĩ độ, kinh độ] để chạy tự do. moc: các điểm đường đua phải đi qua; vong: đua vòng về lại chỗ cũ.
// thang: đua đường thẳng, cự ly chọn trong gara. khu: khu dựng sẵn trong thư mục ban-do.
// Chỗ đầu tiên là chỗ mở game.
const NOI = {
  "Chạy tự do trong nước": [
    { ten: "Ngã ba Vũng Tàu", phu: "Biên Hòa, Đồng Nai", toa: [10.90396, 106.84979] },
    { ten: "Hầm chui Ngã tư Vũng Tàu", phu: "Xuống dốc QL51 → cầu Đồng Nai", toa: [10.90431, 106.84945], xuatPhatHam: true },
    { ten: "Bãi Sau", phu: "Vũng Tàu", toa: [10.33721, 107.09119] },
    { ten: "Hầm Thủ Thiêm", phu: "Sài Gòn · Võ Văn Kiệt → Mai Chí Thọ", toa: [10.768171,106.702932], xuatPhatHam: true },
    { ten: "Phố đi bộ Nguyễn Huệ", phu: "Sài Gòn", toa: [10.7740, 106.7035] },
    { ten: "Landmark 81", phu: "Sài Gòn", toa: [10.7935, 106.7215] },
    { ten: "Hồ Xuân Hương", phu: "Đà Lạt · có sẵn, không cần mạng", toa: [11.9405, 108.4430] },
    { ten: "Đèo Bảo Lộc", phu: "QL20 lên Đà Lạt · có sẵn", toa: [11.4440, 107.6880] },
    { ten: "Dầu Giây", phu: "Đầu QL20 đi Đà Lạt · có sẵn", toa: [10.9420, 107.1390] },
    { ten: "Chợ Biên Hòa", phu: "Đồng Nai · có sẵn", toa: [10.9478, 106.8190] },
    { ten: "Hồ Gươm tự do", phu: "Hà Nội · có sẵn", toa: [21.0287, 105.8523] },
    { ten: "Đường Trần Phú", phu: "Nha Trang", toa: [12.23874, 109.1967] },
    { ten: "Cầu Trường Tiền", phu: "Huế", toa: [16.4675, 107.5904] },
    { ten: "Bến Ninh Kiều", phu: "Cần Thơ", toa: [10.03356, 105.78828] },
    { ten: "Lăng Bác", phu: "Hà Nội", toa: [21.0391, 105.83567] },
    { ten: "Bãi Cháy", phu: "Hạ Long", toa: [20.9560, 107.0480] },
  ],
  "Chạy tự do nước ngoài": [
    { ten: "Shibuya", phu: "Tokyo, Nhật", toa: [35.6595, 139.7005] },
    { ten: "Times Square", phu: "New York, Mỹ", toa: [40.7580, -73.9855] },
    { ten: "Tháp Eiffel", phu: "Paris, Pháp", toa: [48.8600, 2.2930] },
    { ten: "Big Ben", phu: "London, Anh", toa: [51.5008, -0.1262] },
    { ten: "Burj Khalifa", phu: "Dubai", toa: [25.1940, 55.2770] },
    { ten: "Gangnam", phu: "Seoul, Hàn Quốc", toa: [37.4979, 127.0276] },
    { ten: "Sukhumvit", phu: "Bangkok, Thái Lan", toa: [13.7375, 100.5605] },
    { ten: "Las Vegas Strip", phu: "Nevada, Mỹ", toa: [36.1126, -115.1728] },
  ],
  "Đua đường thẳng": [
    { ten: "Xa lộ Hà Nội", phu: "Thủ Đức", thang: true, moc: [[10.87646, 106.81123], [10.89554, 106.82539]] },
    { ten: "Mai Chí Thọ", phu: "Sài Gòn", thang: true, moc: [[10.77304, 106.72281], [10.78716, 106.74984]] },
    { ten: "Đại lộ Thăng Long", phu: "Hà Nội", thang: true, moc: [[21.00903, 105.74915], [21.0109, 105.71808]] },
    { ten: "Đường 2 Tháng 9", phu: "Vũng Tàu", thang: true, moc: [[10.39346, 107.13044], [10.38085, 107.11076]] },
    { ten: "Sheikh Zayed", phu: "Dubai", thang: true, moc: [[25.22482, 55.28427], [25.19672, 55.26457]] },
    { ten: "Las Vegas Freeway", phu: "Nevada, Mỹ", thang: true, moc: [[36.08462, -115.18058], [36.12014, -115.1805]] },
  ],
  "Đường thử thẳng tắp": [
    { ten: "1 km", phu: "Chạy không cần mạng", thu: 1000 },
    { ten: "5 km", phu: "Thử ga đuôi", thu: 5000 },
    { ten: "10 km", phu: "Giữ ga dài", thu: 10000 },
    { ten: "20 km", phu: "Chạy bền", thu: 20000 },
  ],
  "Đua theo phố": [
    { ten: "Quốc lộ 51", phu: "Từ ngã ba Vũng Tàu", moc: [[10.90396, 106.84979], [10.8965, 106.8873]] },
    { ten: "Ven biển Vũng Tàu", phu: "Hạ Long, Thùy Vân", moc: [[10.3466, 107.0737], [10.3262, 107.0727], [10.3290, 107.0892], [10.3466, 107.0960]] },
    { ten: "Hồ Gươm", phu: "Hà Nội", khu: "ha-noi" },
    { ten: "Cầu Rồng", phu: "Đà Nẵng", khu: "da-nang" },
    { ten: "Bến Thành", phu: "Sài Gòn", khu: "sai-gon" },
    { ten: "Monaco", phu: "Vòng phố Monte Carlo", vong: true, moc: [[43.7347, 7.4210], [43.7395, 7.4275], [43.7407, 7.4287], [43.7364, 7.4215], [43.7330, 7.4192]] },
    { ten: "Shibuya", phu: "Tokyo", vong: true, moc: [[35.6595, 139.7005], [35.6650, 139.7085], [35.6713, 139.7030]] },
  ],
};
