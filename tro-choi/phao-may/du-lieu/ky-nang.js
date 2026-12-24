// Pháo Mây: kỹ năng, đạo cụ, hiệu ứng, cột trời, thùng tiếp tế.
((D) => {
  // Mỗi lượt làm một việc: bắn (kèm một kỹ năng), dùng đạo cụ, bay hoặc bỏ lượt. gia là điểm hành động: tốn càng nhiều càng lâu tới lượt sau.
  // cho: số điểm phải chờ mới dùng lại được. he: phần sức của mỗi viên; lien: số phát nối nhau; toa: số tia; r, ho: hệ số nổ và hố.
  // cam, troi, yeu, mu: hiệu ứng đặt lên người trúng, tính bằng điểm hành động. lanh: đẩy lùi lượt.
  const KY = {
    thuong: { ten: "Bắn", hinh: "phitieu", gia: 3, cho: 0, he: 1, mo: "Một phát, sức 100%." },
    lien: { ten: "Liên tục", hinh: "x3", gia: 4, cho: 0, he: 0.3, lien: 5, mo: "Năm phát nối nhau, mỗi phát 30%." },
    toa: { ten: "Lan toả", hinh: "muaLua", gia: 4, cho: 0, he: 0.55, toa: 3, mo: "Ba tia toả ra, mỗi tia 55%. Đứng gần trúng cả ba." },
    uyluc: { ten: "Uy lực", hinh: "bom", gia: 5, cho: 7, he: 1.8, r: 1.15, ho: 1.4, mo: "Một phát 180%, hố rất to." },
    hut: { ten: "Hút máu", hinh: "hoiMau", gia: 4, cho: 9, he: 1, hut: 0.8, mo: "Sức 100%, hồi 80% sát thương gây ra." },
    bang: { ten: "Băng giá", hinh: "bang", gia: 5, cho: 14, he: 0.6, lanh: 5, mo: "Sức 60%, đẩy lùi thanh hành động của địch 5 điểm." },
    doc: { ten: "Bom độc", hinh: "doc", gia: 4, cho: 7, he: 0.7, doc: 4, mo: "Sức 70%, trúng độc bốn lượt." },
    cam: {
      ten: "Câm lặng",
      hinh: "huy",
      gia: 4,
      cho: 12,
      he: 0.6,
      cam: 6,
      mo: "Sức 60%. Địch không dùng được kỹ năng, đạo cụ, POW và bay.",
    },
    troi: { ten: "Trói buộc", hinh: "troi", gia: 4, cho: 9, he: 0.9, troi: 8, mo: "Sức 90%. Địch không đi, không bay được." },
    day: { ten: "Đánh bay", hinh: "gio", gia: 4, cho: 7, he: 0.9, day: 150, mo: "Sức 90%, hất địch văng xa, dễ rơi vực." },
    yeu: { ten: "Phá giáp", hinh: "giap", gia: 4, cho: 9, he: 0.9, yeu: 7, mo: "Sức 90%, địch nhận thêm 30% sát thương." },
    mu: { ten: "Đạn khói", hinh: "mu", gia: 4, cho: 10, he: 0.7, mu: 7, mo: "Sức 70%, địch mù, chỉ thấy quanh mình." },
    duoi: { ten: "Truy đuổi", hinh: "tenlua", gia: 4, cho: 8, he: 0.85, duoi: 1.5, mo: "Sức 85%, đạn tự bẻ lái về phía địch khi rơi." },
    doicho: {
      ten: "Hoán đổi",
      hinh: "doiCho",
      gia: 4,
      cho: 10,
      he: 0.7,
      ho: 0.4,
      doicho: 1,
      mo: "Sức 70%, trúng ai thì đổi chỗ với người đó. Trùm và kẻ biết bay thì không.",
    },
    chi: { ten: "Chí mạng", hinh: "no", gia: 3, cho: 12, he: 1.7, mo: "Một phát 170%." },
    giamno: { ten: "Dập nộ", hinh: "amduong", gia: 3, cho: 12, he: 0.8, giamno: 50, mo: "Sức 80%, địch mất 50% nộ." },
  };
  const KY_CHON = ["uyluc", "hut", "bang", "doc", "cam", "troi", "day", "yeu", "mu", "duoi", "doicho"],
    KY_MAC = ["uyluc", "hut", "bang"],
    CHO_THU = 11; // hai ô đầu của súng luôn là lien và toa; CHO_THU: thời gian chờ kỹ năng của thú
  const DO = {
    khien: { ten: "Khiên", hinh: "khien", gia: 1, cho: 8, mo: "Đòn trúng kế tiếp chỉ còn 40%." },
    phan: { ten: "Phản đòn", hinh: "docVu", gia: 2, cho: 14, mo: "Dội lại 40% sát thương nhận vào, kéo dài 7 điểm." },
    hoi: { ten: "Trị liệu", hinh: "hoiMau", gia: 2, cho: 12, mo: "Hồi 28% máu." },
    hoidoi: { ten: "Trị liệu nhóm", hinh: "hoiDoi", gia: 3, cho: 14, mo: "Cả đội hồi 18% máu." },
    no: { ten: "Cuồng nộ", hinh: "lua", gia: 2, cho: 12, mo: "Thêm 50% nộ." },
    an: { ten: "Tàng hình", hinh: "ma", gia: 2, cho: 14, mo: "Địch không thấy bạn và chỉ gây 75% sát thương, kéo dài 7 điểm." },
    ando: { ten: "Tàng hình nhóm", hinh: "nhom", gia: 3, cho: 18, mo: "Cả đội tàng hình, kéo dài 5 điểm." },
    lang: { ten: "Định phong", hinh: "loc", gia: 1, cho: 10, mo: "Lặng gió, kéo dài 6 điểm." },
    may: { ten: "Đắp mây", hinh: "co", gia: 1, cho: 8, mo: "Đắp một bệ đất ngay dưới chân, hết lo rơi vực." },
    soi: { ten: "Khai sáng", hinh: "mat", gia: 1, cho: 8, mo: "Xoá hiệu ứng xấu trên mình, làm địch hết tàng hình." },
  };
  const DO_MAC = ["khien", "hoi", "no"],
    BAY = { ten: "Bay", hinh: "tau", gia: 2, cho: 7, mo: "Kéo thả để bay tới chỗ đạn rơi. Không gây đau." };
  const TT = {
    bang: ["Băng", "#9fe6ff"],
    cam: ["Câm", "#d9b3ff"],
    troi: ["Trói", "#ffc27a"],
    yeu: ["Vỡ giáp", "#ff9a8f"],
    mu: ["Mù", "#c9c9d6"],
    an: ["Ẩn", "#b9f3ff"],
    phan: ["Phản", "#ffe066"],
  }; // hiệu ứng tính giờ: tên, màu
  // Thùng tiếp tế thả từ trời. Đi chạm vào hoặc bắn trúng là được.
  // Cột trời: đứng giữa bản đồ vài lượt rồi tan. [tên, việc nó làm, màu]
  const COT = {
    loc: ["Lốc xoáy", "đạn bay qua bị hất lên", "#d6f3ff"],
    nang: ["Cột nắng", "đạn bay qua đau gấp rưỡi", "#ffd75e"],
    set: ["Cột sét", "nổ trong cột thì sét đánh thêm", "#b98bff"],
  };
  const THUNG = {
    mau: ["Hồi 300 máu", "#ff6b7d"],
    no: ["Đầy nộ, sẵn sàng POW", "#ffb52e"],
    khien: ["Khiên", "#5cc8ff"],
    manh: ["Phát sau đau gấp rưỡi", "#b06bff"],
  };
  Object.assign(D, { KY, KY_CHON, KY_MAC, CHO_THU, DO, DO_MAC, BAY, TT, COT, THUNG });
})((globalThis.PMD ??= {}));
