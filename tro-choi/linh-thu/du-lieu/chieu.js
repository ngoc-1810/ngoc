// Linh Thú: hệ, khắc hệ, trạng thái và mọi chiêu.
((D) => {
  const HE = {
    thuong: "Thường",
    lua: "Lửa",
    nuoc: "Nước",
    co: "Cỏ",
    dien: "Điện",
    bang: "Băng",
    dat: "Đất đá",
    bay: "Bay",
    doc: "Độc",
    ma: "Ma",
    rong: "Rồng",
    dau: "Võ",
  };
  // Khắc hệ: [đánh mạnh gấp đôi, đánh yếu một nửa]
  const KHAC = {
    thuong: [[], ["dat", "ma"]],
    lua: [
      ["co", "bang"],
      ["nuoc", "lua", "dat", "rong"],
    ],
    nuoc: [
      ["lua", "dat"],
      ["nuoc", "co", "rong"],
    ],
    co: [
      ["nuoc", "dat"],
      ["lua", "co", "bay", "doc", "rong"],
    ],
    dien: [
      ["nuoc", "bay"],
      ["dien", "co", "dat", "rong"],
    ],
    bang: [
      ["co", "dat", "bay", "rong"],
      ["lua", "nuoc", "bang"],
    ],
    dat: [
      ["lua", "dien", "doc", "bang"],
      ["co", "bay"],
    ],
    bay: [
      ["co", "dau"],
      ["dien", "dat"],
    ],
    doc: [
      ["co", "dau"],
      ["dat", "ma", "doc"],
    ],
    ma: [["ma", "thuong"], ["dau"]],
    rong: [["rong"], ["bang"]],
    dau: [
      ["thuong", "bang", "dat"],
      ["bay", "doc", "ma"],
    ],
  };

  // Chiêu: [tên, hệ, lực, trúng %, hiệu ứng]. uu: đánh trước. nghi: dùng xong phải chờ 2 lượt. hut: hút lại phần máu gây ra. nhieu: đánh nhiều lần.
  // tt: [trạng thái, %]. ta/dich: đổi chỉ số của mình/đối thủ [[chỉ số, bậc, %]]. hoi: hồi phần máu tối đa.
  const CHIEU = {
    huc: ["Húc", "thuong", 40, 100, {}],
    tocky: ["Tốc Kích", "thuong", 40, 100, { uu: 1 }],
    canxe: ["Cắn Xé", "thuong", 60, 100, { dich: [["thu", -1, 20]] }],
    laodau: ["Lao Đầu", "thuong", 85, 95, {}],
    sieuam: ["Siêu Thanh", "thuong", 115, 90, { nghi: 1 }],
    gam: ["Gầm Thét", "thuong", 0, 100, { dich: [["cong", -1, 100]] }],
    taptrung: ["Tập Trung", "thuong", 0, 100, { ta: [["cong", 2, 100]] }],
    nghi: ["Nghỉ Ngơi", "thuong", 0, 100, { hoi: 0.5, nghi: 1 }],
    tialua: ["Tia Lửa", "lua", 40, 100, { tt: ["bong", 10] }],
    nanhlua: ["Nanh Lửa", "lua", 65, 95, { tt: ["bong", 15] }],
    phunlua: ["Phun Lửa", "lua", 90, 100, { tt: ["bong", 10] }],
    baolua: ["Bão Lửa", "lua", 125, 85, { tt: ["bong", 20], nghi: 1 }],
    matroi: ["Lửa Ma Trơi", "lua", 0, 85, { tt: ["bong", 100] }],
    bongnuoc: ["Bong Bóng", "nuoc", 40, 100, { dich: [["toc", -1, 20]] }],
    dongchay: ["Dòng Chảy", "nuoc", 65, 100, {}],
    songthan: ["Sóng Thần", "nuoc", 90, 100, {}],
    thuyphao: ["Thuỷ Pháo", "nuoc", 125, 80, { nghi: 1 }],
    mualanh: ["Mưa Lành", "nuoc", 0, 100, { hoi: 0.4, ta: [["thu", 1, 100]], nghi: 1 }],
    lacat: ["Lá Cắt", "co", 45, 100, {}],
    hutsinh: ["Hút Sinh", "co", 55, 100, { hut: 0.5 }],
    roiday: ["Roi Dây", "co", 70, 100, {}],
    kiemla: ["Kiếm Lá", "co", 90, 100, {}],
    baohoa: ["Bão Hoa", "co", 125, 85, { nghi: 1 }],
    phanngu: ["Phấn Ngủ", "co", 0, 75, { tt: ["ngu", 100] }],
    giat: ["Giật Điện", "dien", 40, 100, { tt: ["te", 10] }],
    caudien: ["Cầu Điện", "dien", 65, 100, { tt: ["te", 20] }],
    samset: ["Sấm Sét", "dien", 90, 100, { tt: ["te", 10] }],
    loiphat: ["Lôi Phạt", "dien", 125, 78, { tt: ["te", 30], nghi: 1 }],
    songte: ["Sóng Tê", "dien", 0, 90, { tt: ["te", 100] }],
    bangvun: ["Băng Vụn", "bang", 40, 100, { uu: 1 }],
    giolanh: ["Gió Lạnh", "bang", 55, 95, { dich: [["toc", -1, 100]] }],
    tiabang: ["Tia Băng", "bang", 90, 100, { tt: ["dong", 10] }],
    baotuyet: ["Bão Tuyết", "bang", 120, 78, { tt: ["dong", 20], nghi: 1 }],
    giapbang: ["Giáp Băng", "bang", 0, 100, { ta: [["thu", 2, 100]] }],
    nemda: ["Ném Đá", "dat", 45, 95, {}],
    landa: ["Lăn Đá", "dat", 70, 95, {}],
    dongdat: ["Động Đất", "dat", 95, 100, {}],
    nuilo: ["Núi Lở", "dat", 125, 80, { nghi: 1 }],
    giapda: ["Giáp Đá", "dat", 0, 100, { ta: [["thu", 2, 100]] }],
    quatgio: ["Quạt Gió", "bay", 40, 100, {}],
    canhchem: ["Cánh Chém", "bay", 65, 100, {}],
    bonhao: ["Bổ Nhào", "bay", 90, 95, {}],
    loctroi: ["Lốc Trời", "bay", 120, 80, { nghi: 1 }],
    thuangio: ["Thuận Gió", "bay", 0, 100, { ta: [["toc", 2, 100]] }],
    kimdoc: ["Kim Độc", "doc", 40, 100, { tt: ["doc", 30] }],
    bundoc: ["Bùn Độc", "doc", 65, 100, { tt: ["doc", 30] }],
    axit: ["Axit", "doc", 90, 100, { dich: [["thu", -1, 20]] }],
    bomdoc: ["Bom Độc", "doc", 120, 85, { tt: ["doc", 30], nghi: 1 }],
    khoidoc: ["Khói Độc", "doc", 0, 90, { tt: ["doc", 100] }],
    liemma: ["Liếm Ma", "ma", 40, 100, { tt: ["te", 20] }],
    huthon: ["Hút Hồn", "ma", 60, 100, { hut: 0.5 }],
    cauma: ["Cầu Bóng Tối", "ma", 90, 100, { dich: [["thu", -1, 20]] }],
    demvinh: ["Đêm Vĩnh Hằng", "ma", 120, 85, { nghi: 1 }],
    hudoa: ["Hù Doạ", "ma", 0, 100, { dich: [["cong", -2, 100]] }],
    hoirong: ["Hơi Rồng", "rong", 50, 100, {}],
    vuotrong: ["Vuốt Rồng", "rong", 80, 100, {}],
    longba: ["Long Ba", "rong", 100, 95, {}],
    thienthach: ["Thiên Thạch", "rong", 135, 85, { nghi: 1 }],
    longvu: [
      "Long Vũ",
      "rong",
      0,
      100,
      {
        ta: [
          ["cong", 1, 100],
          ["toc", 1, 100],
        ],
      },
    ],
    dam: ["Đấm Nhanh", "dau", 40, 100, { uu: 1 }],
    dalien: ["Đá Liên Hoàn", "dau", 28, 95, { nhieu: [2, 4] }],
    thietquyen: ["Thiết Quyền", "dau", 85, 100, {}],
    phasat: ["Phá Sát", "dau", 125, 85, { nghi: 1 }],
    vancong: [
      "Vận Công",
      "dau",
      0,
      100,
      {
        ta: [
          ["cong", 1, 100],
          ["thu", 1, 100],
        ],
      },
    ],
  };
  const TT = { bong: "bỏng", doc: "trúng độc", te: "tê liệt", ngu: "ngủ", dong: "đóng băng" },
    CS = { cong: "Công", thu: "Thủ", toc: "Tốc độ" };
  Object.assign(D, { HE, KHAC, CHIEU, TT, CS });
})((globalThis.LTD ??= {}));
