// Di Tích Rồng: trang bị của rồng. Ba chỗ mặc, sáu bộ.
((D) => {
  // Thứ tự này cũng là thứ tự trong r.mac, đừng đổi.
  const CHO_MAC = ["Mũ trụ", "Giáp cổ", "Yên giáp"];
  // cs: mỗi món cộng mấy phần trăm (mã chỉ số như ở D.NGOC). m: [màu chính, viền, đá quý]. dinh: hình chóp mũ. bo: đủ ba món thì được gì.
  const BO = {
    da: { ten: "Da Thú", cs: { mau: 7 }, m: ["#a8703f", "#f4e6c8", "#e2533f"], dinh: "gai", bo: "Thêm 8% máu." },
    lua: { ten: "Hoả Diệm", cs: { danh: 6 }, m: ["#c4342a", "#ffc23a", "#ff7a1a"], dinh: "lua", bo: "Đòn thường đốt cháy địch một lượt." },
    bang: { ten: "Băng Tâm", cs: { ne: 4, mau: 3 }, m: ["#3f8fd0", "#e6f8ff", "#8fe4ff"], dinh: "tinh", bo: "Vào trận có khiên bằng 18% máu." },
    sam: { ten: "Lôi Đình", cs: { chi: 8 }, m: ["#4a4fb0", "#ffe14d", "#fff27a"], dinh: "sam", bo: "Vào trận có sẵn thêm 35 nộ." },
    huyet: {
      ten: "Huyết Nguyệt",
      cs: { hut: 3, danh: 3 },
      m: ["#5a1f3d", "#ff5470", "#ff2f4f"],
      dinh: "vay",
      bo: "Hạ gục một địch thì hồi 15% máu.",
    },
    vang: {
      ten: "Hoàng Kim",
      cs: { mau: 3, danh: 2.5 },
      m: ["#f0b429", "#fff3c0", "#3fd0ff"],
      dinh: "long",
      bo: "Tuyệt chiêu mạnh thêm 15%.",
    },
  };
  const CUONG_MAX = 10; // mỗi cấp cường hoá: món mạnh thêm 10%
  Object.assign(D, { CHO_MAC, BO, CUONG_MAX });
})((globalThis.DRD ??= {}));
