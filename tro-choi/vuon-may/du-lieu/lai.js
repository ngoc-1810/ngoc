// Khu Vườn: hoa lai, thời tiết, khách quen. Tên, công thức và chuyện kể đều tự nghĩ.
((D) => {
  // Hoa lai: trồng hai cây cạnh nhau, hái lúc cả hai có nụ thì có thể được. [tên, cây một, cây hai, kiểu vẽ, màu, màu phụ]
  const LAI = {
    laiMa: ["Hồng Má Đào", "hong", "tao", "buom", "#ff6f8f", "#ffe0b8"],
    laiNang: ["Bông Nắng", "bong", "chanh", "phao", "#ffe95a", "#ffffff"],
    laiDen: ["Đèn Khói Tím", "ot", "oaihuong", "long", "#b06be8", "#ffb13a"],
    laiNgoc: ["Dâu Ngọc", "dau", "che", "chuong", "#4fce9a", "#ff6f86"],
    laiTroi: ["Mặt Trời Nhỏ", "bap", "huongduong", "phao", "#ffb21f", "#fff3a0"],
    laiLua: ["Cúc Lửa", "cam", "cuc", "xoay", "#ff7a2e", "#ffe04a"],
    laiVang: ["Chuông Vàng", "lua", "mai", "chuong", "#ffc92e", "#fff6cf"],
    laiNuoc: ["Đèn Nước", "sen", "duahau", "long", "#46c2c9", "#ffb0cb"],
    laiBuom: ["Bướm Ngủ", "dao", "tulip", "buom", "#ff9ac9", "#fff3c4"],
    laiTrang: ["Trăng Tím", "bido", "nho", "trang", "#8f5be0", "#ffd86a"],
    laiDuoi: ["Lốc Mây", "thanhlong", "lan", "xoay", "#5aa9ff", "#ff9ad0"],
    laiSao: ["Vườn Ngân Hà", "saobang", "cauvong", "trang", "#3f4fc0", "#9ff2ff"],
    laiDom: ["Đèn Đom Đóm", "carot", "nam", "long", "#9be35a", "#fff3a0"],
    laiHe: ["Nắng Hè", "xoai", "dua", "phao", "#ff9a2e", "#fff0a0"],
    laiDem: ["Đêm Tuyết", "catim", "tuyet", "xoay", "#6a55c8", "#dff3ff"],
  };
  for (const k in LAI) LAI[k].push(4 * (D.CAY[LAI[k][1]][2] + D.CAY[LAI[k][2]][2])); // giá bán, ô thứ bảy
  // Thời tiết: [tên, tác dụng, tỉ lệ gặp]. Đổi mỗi LAU_TROI giây theo giờ thật nên ai cũng gặp giống nhau.
  const TROI = {
      nang: ["Nắng ấm", "Cây gieo lúc này lớn nhanh hơn 10%", 3],
      mua: ["Mưa rào", "Mưa tưới hộ cả vườn", 2],
      gio: ["Gió phấn", "Dễ được hoa lai gấp đôi", 2],
      suong: ["Sương sớm", "Cây gieo lúc này đều có bọ ghé", 2],
      cau: ["Cầu vồng", "Hái quả được thêm 25% vàng", 1],
    },
    LAU_TROI = 900;
  // Khách quen: giao đủ số đơn ở THAN thì thân thêm một mức, kể thêm một chuyện. Thứ tự khách như D.KHACH.
  const THAN = [3, 10, 25];
  const CHUYEN = [
    [
      "Tôi trồng mận trên mái nhà. Chim ăn gần hết, còn ba quả thì tôi để dành cho bạn.",
      "Hồi bé tôi sợ độ cao. Mẹ bảo cứ nhìn hoa, đừng nhìn xuống.",
      "Cây mận đầu tiên của tôi mọc từ một hạt bạn làm rơi. Tôi giữ kín chuyện này mãi.",
    ],
    [
      "Đa nhà chú rụng lá vào chén trà suốt. Uống riết thành quen.",
      "Chú từng thử trồng dưa trên cung trăng. Dưa nhẹ quá, bay mất.",
      "Buồn thì ngước lên. Tối nào chú cũng treo thêm một ngọn đèn nhỏ cho vườn cháu.",
    ],
    [
      "Mây bà kéo bằng tay đấy. Mây dày thì phơi hai nắng.",
      "Tầng một vườn cháu là mẻ mây bà ưng nhất. Bà không bán cho ai.",
      "Bà già rồi, cháu học kéo mây đi. Bí quyết là đừng vội.",
    ],
    [
      "Em cười suốt nên ai cũng tưởng em không biết mỏi. Có chứ, mỏi hàm lắm!",
      "Em giấu một con ếch trong túi áo. Suỵt, đừng nói với Cô Tấm.",
      "Vở diễn mới của em có một người làm vườn. Đoán xem là ai nào?",
    ],
    [
      "Chị nhặt thóc nhanh lắm, nhưng gói bánh thì chậm rì.",
      "Con cá bống chị nuôi giờ mê bánh dâu của em hơn cả cơm.",
      "Chị mở lớp dạy may cho mấy bé trong làng. Vải là từ khung dệt vườn em.",
    ],
    [
      "Ta hỏi vì sao con khóc là hỏi thật lòng, không phải câu cửa miệng đâu.",
      "Phép của ta chỉ giúp được một lần. Tưới cây mỗi ngày mới là phép lớn.",
      "Hôm nay ta không ban gì cả. Ta tới để cảm ơn con.",
    ],
    [
      "Tôi chở phấn hoa thuê. Hôm nào tôi ghé thì cây dễ lai giống hơn đấy.",
      "Có lần tôi thổi bay mũ của Bà Mây. Tới giờ bà vẫn chưa biết ai làm.",
      "Đi khắp nơi rồi, chỉ có vườn này là tôi muốn dừng lại lâu.",
    ],
    [
      "Thỏ nhà chị giã thuốc cả đêm. Chị xin bó hoa đặt cạnh cối cho nó vui.",
      "Trăng khuyết là lúc chị kéo rèm đi ngủ. Đừng kể với các nhà thơ nhé.",
      "Đêm rằm tới, em nhìn góc trái mặt trăng. Chị trồng đúng loại hoa em tặng.",
    ],
    [
      "Tiếng tớ to nhưng tớ nhát lắm. Lần đầu gõ cửa vườn cậu, tớ đứng ngoài mất một buổi.",
      "Tớ tập nói nhỏ rồi. Nghe này: đùng. Thấy chưa?",
      "Hôm trước tớ canh cho mây đen đi vòng, vì cậu đang phơi vải.",
    ],
    [
      "Mợ mang nước, cháu cho mợ xin ấm trà nóng. Vậy là huề.",
      "Giọt nào mợ cũng đặt tên. Giọt vừa rơi trúng mũi cháu tên là Tí.",
      "Mưa xong mợ hay ngồi lại ngắm cầu vồng ở vườn cháu. Chỗ này nhìn rõ nhất.",
    ],
    [
      "Bác chở trăng qua sông mỗi đêm. Khách ít, mà trăng thì nặng.",
      "Mái chèo này bác đẽo từ gốc xoài nhà cháu cho hồi trước đấy.",
      "Hôm nào mệt cứ xuống bến, bác chở một vòng, không lấy tiền.",
    ],
    [
      "Em rơi xuống đây lúc đang ngủ gật. Tới giờ vẫn chưa tìm được đường về.",
      "Em thử trồng một mảnh sao. Nó mọc ra cây nấm biết sáng, lạ ghê.",
      "Em biết đường về rồi. Nhưng em xin ở lại, vườn anh chị sáng hơn trời.",
    ],
  ];
  Object.assign(D, { LAI, TROI, LAU_TROI, THAN, CHUYEN });
})((globalThis.VMD ??= {}));
