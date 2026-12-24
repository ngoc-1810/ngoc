// Khu Vườn: hàng xóm do máy trồng, Hội vườn tuần, huy hiệu. Tên và lời nói đều tự nghĩ.
((D) => {
  // Hàng xóm: [tên, sức trong Hội vườn, quần áo và cảnh (như v.canh), cây hay trồng, câu nói khi được giúp đủ]
  const HANG_XOM = [
    ["Bé Na", 0.35, { may: 1, rao: 4, thu: 1, ao: 7, toc: 4, non: 3 }, ["hong", "dau", "cuc", "tulip"], "Na cảm ơn! Quà nè, Na gói đó."],
    [
      "Ông Tư Dưa",
      0.6,
      { may: 0, rao: 2, thu: 5, ao: 2, toc: 1, non: 2 },
      ["duahau", "bido", "bap", "lua"],
      "Cháu tưới khéo hơn ông rồi đấy.",
    ],
    [
      "Cô Út Sen",
      0.85,
      { may: 4, rao: 1, thu: 2, ao: 10, toc: 2, non: 2, tay: 3 },
      ["sen", "lan", "che", "oaihuong"],
      "Sen nở kịp rằm là nhờ em cả.",
    ],
    ["Tí Sún", 1.15, { may: 2, rao: 3, thu: 4, ao: 5, toc: 10, non: 4 }, ["ot", "cam", "tao", "nho"], "Hehe, tớ bắt bọ hụt suốt!"],
    [
      "Hai Lúa Mây",
      1.6,
      { may: 5, rao: 2, thu: 6, ao: 0, toc: 0, non: 0 },
      ["lua", "huongduong", "mai", "bap"],
      "Bữa nào rảnh qua ăn xôi nghen.",
    ],
    [
      "Bà Chúa Vườn",
      2.3,
      { may: 3, rao: 4, thu: 3, ao: 9, toc: 7, non: 5, lung: 1, tay: 4 },
      ["saobang", "cauvong", "thanhlong", "dao"],
      "Khá lắm. Tuần sau ta không nhường đâu.",
    ],
  ];
  // Hội vườn: mốc quà tính theo phần của mức chuẩn, hạng cuối tuần được [vàng gốc, số hoa lai]
  const HOI_MOC = [0.1, 0.3, 0.6, 1, 1.6],
    HOI_HANG = [
      [1500, 3],
      [900, 2],
      [500, 1],
      [200, 0],
    ];
  // Huy hiệu: [tên, việc phải làm, ba mốc đồng, bạc, vàng]. Cách đếm ở VM.demHuy
  const HUY = {
    hai: ["Đôi tay vàng", "Hái quả", [100, 1000, 8000]],
    mon: ["Thợ cả", "Làm món ở xưởng", [30, 300, 2000]],
    lai: ["Nhà lai giống", "Tìm ra loài hoa lai", [3, 8, 15]],
    bo: ["Bạn của bọ", "Bắt bọ", [30, 200, 1000]],
    don: ["Người đưa hàng", "Giao đơn", [20, 200, 1000]],
    khi: ["Phi công mây", "Chất đầy khinh khí cầu", [1, 10, 50]],
    than: ["Quý khách", "Có khách thân mức 3", [1, 5, 12]],
    sao: ["Chậu sao", "Tổng số sao chậu", [3, 15, 45]],
    ban: ["Chủ sạp", "Bán xong ở gian hàng", [5, 60, 400]],
    giup: ["Hàng xóm tốt", "Giúp vườn người khác", [10, 100, 600]],
    lien: ["Liền tay", "Hái liền một mạch", [12, 24, 48]],
    dem: ["Thợ săn đêm", "Điểm một ván Bắt bọ đêm", [25, 50, 80]],
    hoi: ["Bảng vàng", "Vào nhóm ba người đầu Hội vườn", [1, 4, 12]],
  };
  const HUY_VANG = [200, 800, 3000];
  Object.assign(D, { HANG_XOM, HOI_MOC, HOI_HANG, HUY, HUY_VANG, SAP: 3, GIUP: 6, DEM: 3, LAU_DEM: 40 });
})((globalThis.VMD ??= {}));
