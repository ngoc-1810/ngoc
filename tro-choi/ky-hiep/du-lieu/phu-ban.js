// Bắc Nam Truyền Kỳ: phụ bản và phước lành.
((D) => {
  // Phụ bản: vùng nền, cấp, ba đợt quái, đợt cuối có trùm. Độ khó thứ hai, thứ ba tự lên theo sức đội.
  const PHUBAN = [
    {
      ten: "Ao Nhớt",
      nen: "co",
      cap: 6,
      dot: [
        ["nhot", "nhot", "nhothong"],
        ["nhot", "nam", "nhothong", "nhot"],
        ["vuanhot", "nhothong"],
      ],
    },
    {
      ten: "Nhẫn Đường",
      nen: "rung",
      cap: 14,
      dot: [
        ["soi", "ninja", "soi"],
        ["ninja", "ninja", "quyrung"],
        ["samurai", "ninja", "ninja"],
      ],
    },
    {
      ten: "Lăng Cổ Vương",
      nen: "cat",
      cap: 22,
      dot: [
        ["bocap", "bocap", "xacuop"],
        ["xuong", "xacuop", "xuong", "bocap"],
        ["phoxuong", "xacuop"],
      ],
    },
    {
      ten: "Hang Hải Tặc",
      nen: "dao",
      cap: 30,
      dot: [
        ["cuop", "ongbay", "cuop"],
        ["cuop", "cuop", "phuthuy", "ongbay"],
        ["vuacuop", "cuop", "cuop"],
      ],
    },
    {
      ten: "Núi Bạo Chúa",
      nen: "nui",
      cap: 40,
      dot: [
        ["khungnho", "chimda", "khungnho"],
        ["daquai", "khungnho", "khungnho", "orc"],
        ["rongdat", "khungnho", "khungnho"],
      ],
    },
    {
      ten: "Cung Băng",
      nen: "tuyet",
      cap: 50,
      dot: [
        ["doibang", "nguoituyet", "doibang"],
        ["soibang", "soibang", "nguoituyet", "quyxanh"],
        ["tuyetvuong", "soibang", "soibang"],
      ],
    },
    {
      ten: "Xưởng Cự Thần",
      nen: "nui",
      cap: 60,
      dot: [
        ["robo", "robo", "daquai"],
        ["robolon", "robo", "robo", "daquai"],
        ["cohoc", "robo", "robo"],
      ],
    },
    {
      ten: "Hắc Thành",
      nen: "ma",
      cap: 70,
      dot: [
        ["xacsong", "xacsong", "mamat"],
        ["xuongdao", "xuongdao", "phuthuy", "mamat"],
        ["hacvuong", "xuongdao", "xuongdao"],
      ],
    },
    {
      ten: "Cổng Địa Ngục",
      nen: "lua",
      cap: 82,
      dot: [
        ["quycon", "quycon", "quyxanh"],
        ["quyxanh", "quycon", "orc", "quycon"],
        ["quyvuong", "quycon", "quyxanh"],
      ],
    },
    {
      ten: "Sào Huyệt Hoả Long",
      nen: "lua",
      cap: 95,
      dot: [
        ["khungnho", "quycon", "khungnho"],
        ["quyxanh", "robolon", "quyxanh", "phuthuy"],
        ["hoalong", "quycon", "quycon"],
      ],
    },
    // Bản lưu ghi số sao theo thứ tự ở đây: phụ bản mới chỉ nối vào cuối.
    {
      ten: "Vương Quốc Nấm",
      nen: "thu",
      cap: 18,
      dot: [
        ["nam", "nam", "ongbay"],
        ["nam", "quyrung", "nam", "nhot"],
        ["namde", "nam", "nam"],
      ],
    },
    {
      ten: "Cấm Địa Khủng Long",
      nen: "rung",
      cap: 46,
      dot: [
        ["khungnho", "khungnho", "chimda"],
        ["khungnho", "daquai", "khungnho", "quyrung"],
        ["giacvuong", "khungnho", "khungnho"],
      ],
    },
    {
      ten: "Long Cung",
      nen: "bien",
      cap: 97,
      dot: [
        ["cua", "sua", "cua"],
        ["solan", "sua", "cua", "cuop"],
        ["haivuong", "sua", "solan"],
      ],
    },
    {
      ten: "Thiên Ngoại Điện",
      nen: "tinh",
      cap: 100,
      dot: [
        ["saoquai", "dudanh", "saoquai"],
        ["dudanh", "saoquai", "robolon", "saoquai"],
        ["thienma", "saoquai", "dudanh"],
      ],
    },
  ];
  // Phước lành chọn giữa các tầng Hầm Mộ, cộng dồn tới hết chuyến.
  const PHUOC = [
    ["Công +25%", { cong: 0.25 }, "no"],
    ["Máu +30%", { mau: 0.3 }, "hoiMau"],
    ["Thủ +40%", { thu: 0.4 }, "khien"],
    ["Nhanh +12%", { nhanh: 0.12 }, "tocBien"],
    ["Chí mạng +15%", { chi: 15 }, "mat"],
    ["Né +10%", { ne: 10 }, "gio"],
    ["Hút máu 10%", { hut: 0.1 }, "huViet"],
    ["Bỏ qua 20% thủ", { xuyen: 0.2 }, "giap"],
    ["Mỗi lượt hồi 5% máu", { hoiLuot: 0.05 }, "hoiDoi"],
    ["Chí mạng đau thêm 50%", { chiHe: 0.5 }, "boss"],
    ["20% đánh thêm tia sét", { set: 0.2 }, "set"],
    ["Nộ nhanh thêm 50%", { noHe: 0.5 }, "lua"],
  ];
  Object.assign(D, { PHUBAN, PHUOC });
})((globalThis.KHD ??= {}));
