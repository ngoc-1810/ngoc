// Di Tích Rồng: lệnh ra cho đội trong trận, và đường đua bay.
((D) => {
  // Long khí: đầu trận có 2, mỗi lượt thêm 1, chứa tối đa 5. gia: tốn mấy khí. Nhắm địch thì không tốn.
  const KHI_DAU = 2,
    KHI_MAX = 5,
    LENH = {
      nham: { ten: "Nhắm", gia: 0 },
      gam: { ten: "Gầm", gia: 3, bt: "lua", ta: "Cả đội thêm 40 nộ" },
      che: { ten: "Che chắn", gia: 2, bt: "giap", ta: "Khiên bằng 14% máu cho cả đội" },
      hoi: { ten: "Hồi sức", gia: 3, bt: "hoiMau", ta: "Hồi 12% máu, giải cháy và băng" },
    };
  // Đua bay. Đơn vị dài là chiều cao đường bay: y = 0 là mép trên, 1 là mép dưới.
  const BAY = {
    luot: 3, // mỗi ngày mấy chuyến có quà
    vong: 48, // số vòng gió
    cach: 0.95, // hai vòng cách nhau
    toc: [0.62, 0.98], // tốc độ lúc đầu và lúc cuối
    r: 0.135, // nửa chiều cao vòng
    tim: 3,
    qua: [150, 350, 550], // điểm để được thêm ngọc, kim cương, trứng
  };
  Object.assign(D, { KHI_DAU, KHI_MAX, LENH, BAY });
})((globalThis.DRD ??= {}));
