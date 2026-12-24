// Di Tích Rồng: Hầm Di Tích. Mười tầng, mỗi tầng chọn một cửa, máu rồng giữ nguyên từ trận này sang trận khác.
((D) => {
  // v: vị trí trên bản đồ. Cùng khuôn với D.THAP.
  const HAM = { ten: "Hầm Di Tích", x: 1395, y: 690, nen: "ham", tang: 10, giua: 5, khoMax: 10, luot: 2, conHoi: 0.35 };
  // Cửa ở mỗi tầng. Tầng giữa và tầng cuối chỉ có một cửa gặp trùm.
  const CUA = {
    danh: { ten: "Lính canh", ta: "Đánh một trận, thắng thì chọn cổ vật.", bt: "danh", mau: "#d98b4a" },
    tinh: { ten: "Tinh nhuệ", ta: "Địch mạnh hơn, thêm kim cương và cổ vật.", bt: "cup", mau: "#e2483d" },
    suoi: { ten: "Suối hồi sinh", ta: "Hồi 35% máu, rồng gục đứng dậy.", bt: "hoiMau", mau: "#3fbf8a" },
    kho: { ten: "Kho báu", ta: "Vàng và ngọc, không phải đánh.", bt: "ngocQuy", mau: "#e8b62f" },
    te: { ten: "Tế đàn", ta: "Mỗi rồng mất 15% máu, đổi lấy một cổ vật.", bt: "lua", mau: "#9a62e0" },
    trum: { ten: "Hộ vệ di tích", ta: "Không có đường vòng.", bt: "ma", mau: "#b83a5a" },
  };
  // phuc: cộng cho cả đội tới hết chuyến. mau, danh, hut, ne, chi là phần trăm như ngọc; no, khien tính lúc vào trận.
  // hoi: sau mỗi trận thắng hồi mấy phần trăm máu. day: sau mỗi trận thắng một rồng gục đứng dậy với mấy phần trăm máu. vang: thêm vàng trong hầm.
  const COVAT = {
    nanh: { ten: "Nanh Cổ", ta: "Sát thương +12%", bt: "kiemkhi", mau: "#ff7a5a", phuc: { danh: 12 } },
    timda: { ten: "Tim Đá", ta: "Máu +15%", bt: "timLon", mau: "#6fe06a", phuc: { mau: 15 } },
    nhan: { ten: "Nhẫn Dơi", ta: "Hút máu +6%", bt: "ma", mau: "#c47aff", phuc: { hut: 6 } },
    long: { ten: "Lông Gió", ta: "Né tránh +7%", bt: "bay", mau: "#7fd8ff", phuc: { ne: 7 } },
    mat: { ten: "Mắt Ưng", ta: "Chí mạng +12%", bt: "choang2", mau: "#ffd84d", phuc: { chi: 12 } },
    trong: { ten: "Trống Trận", ta: "Vào trận có sẵn thêm 35 nộ", bt: "no", mau: "#ff9d3c", phuc: { no: 35 } },
    khien: { ten: "Khiên Đồng", ta: "Vào trận có khiên bằng 12% máu", bt: "giap", mau: "#e0a25a", phuc: { khien: 12 } },
    binh: { ten: "Bình Nước Thần", ta: "Thắng trận thì cả đội hồi 12% máu", bt: "hoiMau", mau: "#5fe0c0", phuc: { hoi: 12 } },
    lu: { ten: "Lư Hương", ta: "Thắng trận thì một rồng gục đứng dậy với 30% máu", bt: "hoiSinh", mau: "#ffc9e0", phuc: { day: 30 } },
    kiem: { ten: "Kiếm Gãy", ta: "Sát thương +24%, máu -10%", bt: "danh", mau: "#ff5470", phuc: { danh: 24, mau: -10 } },
    mu: { ten: "Mũ Đá", ta: "Máu +28%, sát thương -8%", bt: "dat", mau: "#c9a878", phuc: { mau: 28, danh: -8 } },
    den: { ten: "Đèn Vàng", ta: "Vàng nhặt trong hầm +50%", bt: "ngocQuy", mau: "#ffe27a", phuc: { vang: 50 } },
  };
  // Cộng hưởng: hai rồng cùng tộc trong đội thì cả đội được phần này, từ ba con thì gấp đôi. Năm tộc khác nhau thì được NGU_TOC.
  const HUONG = {
      cay: { mau: 6 },
      dat: { mau: 7 },
      sam: { chi: 7 },
      lua: { danh: 5 },
      bang: { ne: 4 },
      sang: { hut: 3 },
      toi: { danh: 3, hut: 2 },
    },
    NGU_TOC = { mau: 5, danh: 5 };
  Object.assign(D, { HAM, CUA, COVAT, HUONG, NGU_TOC });
})((globalThis.DRD ??= {}));
