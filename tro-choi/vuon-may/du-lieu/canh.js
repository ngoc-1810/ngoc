// Khu Vườn: bọ, trang trí, khách, việc ngày, danh hiệu.
((D) => {
  const BO = [
    ["Bọ rùa", "#e23b3b"],
    ["Bướm lam", "#4a9bff"],
    ["Ong mật", "#ffb81f"],
    ["Chuồn chuồn", "#35c08a"],
    ["Đom đóm", "#d8ff4a"],
  ];
  // Cảnh: đổi thoải mái, chỉ để ngắm
  const CANH = {
    may: {
      ten: "Màu mây",
      ds: [
        ["Mây trắng", "#ffffff", "#cfe6fb"],
        ["Mây hồng", "#ffe3ee", "#f6b6cf"],
        ["Mây chiều", "#ffe6c4", "#f5b184"],
        ["Mây tím", "#ece0ff", "#bfa3ec"],
        ["Mây ngọc", "#dcfff2", "#93dcc4"],
      ],
    },
    troi: { ten: "Bầu trời", ds: [["Theo giờ thật"], ["Bình minh"], ["Trưa xanh"], ["Hoàng hôn"], ["Đêm sao"]] },
    rao: { ten: "Hàng rào", ds: [["Không"], ["Gỗ trắng", "#fff"], ["Tre", "#b9c95a"], ["Đèn lồng", "#ff5a48"], ["Dây hoa", "#ff8fc0"]] },
    thu: {
      ten: "Bạn nhỏ",
      ds: [
        ["Mèo mây", "#fff3e4", "#ff9d5c"],
        ["Thỏ ngọc", "#ffffff", "#ffb8cf"],
        ["Gà con", "#ffe46a", "#ff9a2e"],
        ["Rồng con", "#8fe0b0", "#ffcf4a"],
        ["Cáo lửa", "#ff9350", "#fff"],
      ],
    },
    ao: {
      ten: "Áo người làm vườn",
      ds: [
        ["Lam", "#4a90e2", "#ffd23f"],
        ["Đỏ", "#e2504a", "#fff"],
        ["Lục", "#4caf6a", "#ffe9a8"],
        ["Tím", "#9a6be0", "#ffd0ea"],
        ["Hồng", "#ff7fa8", "#fff"],
      ],
    },
  };
  const KHACH = ["Tiên Mận", "Chú Cuội", "Bà Mây", "Bé Tễu", "Cô Tấm", "Ông Bụt", "Anh Gió", "Chị Hằng", "Cậu Sấm", "Mợ Mưa"];
  const VIEC = {
    hai: ["Hái quả", 40],
    tuoi: ["Tưới cây", 25],
    bo: ["Bắt bọ", 10],
    lam: ["Làm món ở xưởng", 8],
    don: ["Giao đơn", 6],
    giup: ["Giúp vườn bạn", 3],
  };
  const DANH = [
      "Người gieo hạt",
      "Thợ vườn",
      "Bạn của mây",
      "Nghệ nhân hoa",
      "Chủ vườn trời",
      "Tiên vườn",
      "Sứ giả cầu vồng",
      "Huyền thoại Thiên Đường",
    ],
    TANG = 9,
    O = 6,
    CHO = 4;
  Object.assign(D, { BO, CANH, KHACH, VIEC, DANH, TANG, O, CHO });
})((globalThis.VMD ??= {}));
