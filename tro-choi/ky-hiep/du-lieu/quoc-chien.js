// Bắc Nam Truyền Kỳ: quốc chiến giữa Bắc Quốc và Nam Quốc.
((D) => {
  // Hai nước: [tên, màu cờ, hình trên cờ, lời giới thiệu, các tướng]
  const NUOC = [
    ["Bắc Quốc", "#3b6fd6", "amduong", "Đất tuyết, ngựa khoẻ, thành cao.", ["Hàn Dực", "Bạch Lộ", "Tần Khải", "Sương Giang"]],
    ["Nam Quốc", "#d8342c", "lua", "Đất sông nước, thuyền nhanh, rừng rậm.", ["Lý Hoả", "Trúc Quân", "Đặng Triều", "Hồng Lam"]],
  ];
  // Chín cứ điểm: [tên, x, y trên bản đồ 100 × 74, nước giữ lúc đầu (0 Bắc, 1 Nam, -1 quân cướp), quân lúc đầu, nền trận, đường tới]
  const CU_DIEM = {
    bac: ["Kinh Thành Bắc", 50, 9, 0, 100, "tuyet", ["b1", "b2"]],
    b1: ["Ải Sương Mù", 22, 21, 0, 75, "tuyet", ["bac", "g1", "g2"]],
    b2: ["Trại Ngựa Trắng", 78, 21, 0, 75, "nui", ["bac", "g2", "g3"]],
    g1: ["Bến Đò Cũ", 12, 38, -1, 45, "truc", ["b1", "n1"]],
    g2: ["Cầu Đá Lớn", 50, 38, -1, 60, "nui", ["b1", "b2", "n1", "n2"]],
    g3: ["Gò Cờ Rách", 88, 38, -1, 45, "sa", ["b2", "n2"]],
    n1: ["Đồn Lau Xanh", 22, 55, 1, 75, "co", ["nam", "g1", "g2"]],
    n2: ["Kho Lương Lớn", 78, 55, 1, 75, "sa", ["nam", "g2", "g3"]],
    nam: ["Kinh Thành Nam", 50, 67, 1, 100, "thanh", ["n1", "n2"]],
  };
  // Quân hàm chỉ để khoe, không khoá món gì.
  const QUAN_HAM = [
    [0, "Tân binh"],
    [100, "Thập trưởng"],
    [300, "Bách hộ"],
    [700, "Thiên hộ"],
    [1500, "Tướng quân"],
    [3000, "Đại nguyên soái"],
  ];
  Object.assign(D, { NUOC, CU_DIEM, QUAN_HAM });
})((globalThis.KHD ??= {}));
