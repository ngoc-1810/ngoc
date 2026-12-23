// Linh thú: bảng loài, bảng chiêu và luật đánh theo lượt. Phép tính thuần, không đụng tới màn hình.
((root) => {
  const HE = { thuong: "Thường", lua: "Lửa", nuoc: "Nước", co: "Cỏ", dien: "Điện", bang: "Băng", dat: "Đất đá", bay: "Bay", doc: "Độc", ma: "Ma", rong: "Rồng", dau: "Võ" };
  // Khắc hệ: [đánh mạnh gấp đôi, đánh yếu một nửa]
  const KHAC = {
    thuong: [[], ["dat", "ma"]], lua: [["co", "bang"], ["nuoc", "lua", "dat", "rong"]], nuoc: [["lua", "dat"], ["nuoc", "co", "rong"]], co: [["nuoc", "dat"], ["lua", "co", "bay", "doc", "rong"]], dien: [["nuoc", "bay"], ["dien", "co", "dat", "rong"]], bang: [["co", "dat", "bay", "rong"], ["lua", "nuoc", "bang"]],
    dat: [["lua", "dien", "doc", "bang"], ["co", "bay"]], bay: [["co", "dau"], ["dien", "dat"]], doc: [["co", "dau"], ["dat", "ma", "doc"]], ma: [["ma", "thuong"], ["dau"]], rong: [["rong"], ["bang"]], dau: [["thuong", "bang", "dat"], ["bay", "doc", "ma"]],
  };
  const heSo = (he, dich) => dich.reduce((k, d) => k * (KHAC[he][0].includes(d) ? 2 : KHAC[he][1].includes(d) ? 0.5 : 1), 1);

  // Chiêu: [tên, hệ, lực, trúng %, hiệu ứng]. uu: đánh trước. nghi: dùng xong phải chờ 2 lượt. hut: hút lại phần máu gây ra. nhieu: đánh nhiều lần.
  // tt: [trạng thái, %]. ta/dich: đổi chỉ số của mình/đối thủ [[chỉ số, bậc, %]]. hoi: hồi phần máu tối đa.
  const CHIEU = {
    huc: ["Húc", "thuong", 40, 100, {}], tocky: ["Tốc Kích", "thuong", 40, 100, { uu: 1 }], canxe: ["Cắn Xé", "thuong", 60, 100, { dich: [["thu", -1, 20]] }], laodau: ["Lao Đầu", "thuong", 85, 95, {}], sieuam: ["Siêu Thanh", "thuong", 115, 90, { nghi: 1 }], gam: ["Gầm Thét", "thuong", 0, 100, { dich: [["cong", -1, 100]] }], taptrung: ["Tập Trung", "thuong", 0, 100, { ta: [["cong", 2, 100]] }], nghi: ["Nghỉ Ngơi", "thuong", 0, 100, { hoi: 0.5, nghi: 1 }],
    tialua: ["Tia Lửa", "lua", 40, 100, { tt: ["bong", 10] }], nanhlua: ["Nanh Lửa", "lua", 65, 95, { tt: ["bong", 15] }], phunlua: ["Phun Lửa", "lua", 90, 100, { tt: ["bong", 10] }], baolua: ["Bão Lửa", "lua", 125, 85, { tt: ["bong", 20], nghi: 1 }], matroi: ["Lửa Ma Trơi", "lua", 0, 85, { tt: ["bong", 100] }],
    bongnuoc: ["Bong Bóng", "nuoc", 40, 100, { dich: [["toc", -1, 20]] }], dongchay: ["Dòng Chảy", "nuoc", 65, 100, {}], songthan: ["Sóng Thần", "nuoc", 90, 100, {}], thuyphao: ["Thuỷ Pháo", "nuoc", 125, 80, { nghi: 1 }], mualanh: ["Mưa Lành", "nuoc", 0, 100, { hoi: 0.4, ta: [["thu", 1, 100]], nghi: 1 }],
    lacat: ["Lá Cắt", "co", 45, 100, {}], hutsinh: ["Hút Sinh", "co", 55, 100, { hut: 0.5 }], roiday: ["Roi Dây", "co", 70, 100, {}], kiemla: ["Kiếm Lá", "co", 90, 100, {}], baohoa: ["Bão Hoa", "co", 125, 85, { nghi: 1 }], phanngu: ["Phấn Ngủ", "co", 0, 75, { tt: ["ngu", 100] }],
    giat: ["Giật Điện", "dien", 40, 100, { tt: ["te", 10] }], caudien: ["Cầu Điện", "dien", 65, 100, { tt: ["te", 20] }], samset: ["Sấm Sét", "dien", 90, 100, { tt: ["te", 10] }], loiphat: ["Lôi Phạt", "dien", 125, 78, { tt: ["te", 30], nghi: 1 }], songte: ["Sóng Tê", "dien", 0, 90, { tt: ["te", 100] }],
    bangvun: ["Băng Vụn", "bang", 40, 100, { uu: 1 }], giolanh: ["Gió Lạnh", "bang", 55, 95, { dich: [["toc", -1, 100]] }], tiabang: ["Tia Băng", "bang", 90, 100, { tt: ["dong", 10] }], baotuyet: ["Bão Tuyết", "bang", 120, 78, { tt: ["dong", 20], nghi: 1 }], giapbang: ["Giáp Băng", "bang", 0, 100, { ta: [["thu", 2, 100]] }],
    nemda: ["Ném Đá", "dat", 45, 95, {}], landa: ["Lăn Đá", "dat", 70, 95, {}], dongdat: ["Động Đất", "dat", 95, 100, {}], nuilo: ["Núi Lở", "dat", 125, 80, { nghi: 1 }], giapda: ["Giáp Đá", "dat", 0, 100, { ta: [["thu", 2, 100]] }],
    quatgio: ["Quạt Gió", "bay", 40, 100, {}], canhchem: ["Cánh Chém", "bay", 65, 100, {}], bonhao: ["Bổ Nhào", "bay", 90, 95, {}], loctroi: ["Lốc Trời", "bay", 120, 80, { nghi: 1 }], thuangio: ["Thuận Gió", "bay", 0, 100, { ta: [["toc", 2, 100]] }],
    kimdoc: ["Kim Độc", "doc", 40, 100, { tt: ["doc", 30] }], bundoc: ["Bùn Độc", "doc", 65, 100, { tt: ["doc", 30] }], axit: ["Axit", "doc", 90, 100, { dich: [["thu", -1, 20]] }], bomdoc: ["Bom Độc", "doc", 120, 85, { tt: ["doc", 30], nghi: 1 }], khoidoc: ["Khói Độc", "doc", 0, 90, { tt: ["doc", 100] }],
    liemma: ["Liếm Ma", "ma", 40, 100, { tt: ["te", 20] }], huthon: ["Hút Hồn", "ma", 60, 100, { hut: 0.5 }], cauma: ["Cầu Bóng Tối", "ma", 90, 100, { dich: [["thu", -1, 20]] }], demvinh: ["Đêm Vĩnh Hằng", "ma", 120, 85, { nghi: 1 }], hudoa: ["Hù Doạ", "ma", 0, 100, { dich: [["cong", -2, 100]] }],
    hoirong: ["Hơi Rồng", "rong", 50, 100, {}], vuotrong: ["Vuốt Rồng", "rong", 80, 100, {}], longba: ["Long Ba", "rong", 100, 95, {}], thienthach: ["Thiên Thạch", "rong", 135, 85, { nghi: 1 }], longvu: ["Long Vũ", "rong", 0, 100, { ta: [["cong", 1, 100], ["toc", 1, 100]] }],
    dam: ["Đấm Nhanh", "dau", 40, 100, { uu: 1 }], dalien: ["Đá Liên Hoàn", "dau", 28, 95, { nhieu: [2, 4] }], thietquyen: ["Thiết Quyền", "dau", 85, 100, {}], phasat: ["Phá Sát", "dau", 125, 85, { nghi: 1 }], vancong: ["Vận Công", "dau", 0, 100, { ta: [["cong", 1, 100], ["thu", 1, 100]] }],
  };
  const TT = { bong: "bỏng", doc: "trúng độc", te: "tê liệt", ngu: "ngủ", dong: "đóng băng" }, CS = { cong: "Công", thu: "Thủ", toc: "Tốc độ" };

  // Vật giữ: mỗi con mang một món, tự có tác dụng trong trận. [tên, lời tả, biểu tượng]
  const VAT = {
    dai: ["Đai Lực", "Đánh đau thêm 15%.", "dai"], giap: ["Áo Da Dày", "Bớt 15% sát thương phải chịu.", "giap"], giay: ["Giày Gió", "Tốc độ thêm 25%.", "giay"], mong: ["Quả Mọng", "Máu xuống dưới nửa thì ăn ngay, hồi 30%. Một lần mỗi trận.", "hoiMau"],
    com: ["Cơm Nắm", "Cuối mỗi lượt hồi 6% máu.", "keo"], khan: ["Khăn Dũng Cảm", "Đang đầy máu thì không bị hạ gục bởi một đòn. Một lần mỗi trận.", "day"], kinh: ["Kính Ngắm", "Cứ ba đòn thì một đòn chí mạng.", "mat"], nanh: ["Nanh Hút", "Hồi lại 20% sát thương gây ra.", "huViet"],
    gai: ["Vỏ Gai", "Ai đánh trúng thì mất 10% máu của chính họ.", "gai"], chuong: ["Chuông Trong", "Không bị bỏng, độc, tê, ngủ, đóng băng.", "giai"], lieu: ["Ngọc Liều", "Đánh đau thêm 35%, mỗi lần đánh mất 7% máu.", "ngoc"], lang: ["Lăng Kính", "Chiêu khắc hệ đau thêm 40%.", "da"],
  };

  // Loài: [tên, hệ, mô hình, cao, màu [sắc, đậm, sáng], [máu, công, thủ, tốc], tiến hoá [loài, cấp], dễ bắt 3..255, lời tả]
  const LOAI = {
    longcon: ["Long Con", ["lua"], "dragon_whelp", 0.95, null, [45, 62, 48, 62], ["hoalong", 16], 60, "Rồng nhỏ hay hắt hơi ra lửa."], hoalong: ["Hoả Long", ["lua", "bay"], "dragon", 1.45, null, [62, 80, 62, 78], ["viemvuong", 36], 45, "Vỗ cánh một cái là bụi cỏ bén lửa."], viemvuong: ["Viêm Long Vương", ["lua", "rong"], "wyvern", 2.1, [10, 1.6, 1.9], [80, 112, 82, 104], null, 30, "Vua của bầu trời đỏ."],
    echsuoi: ["Ếch Suối", ["nuoc"], "frog", 0.6, [192, 0.9, 1], [50, 52, 62, 48], ["echphihanh", 16], 60, "Nhảy lên sao trong mơ."], echphihanh: ["Ếch Phi Hành", ["nuoc"], "astronaut", 1.25, null, [66, 68, 80, 60], ["echcogiap", 36], 45, "Tự may bộ đồ vũ trụ từ lá sen."], echcogiap: ["Ếch Cơ Giáp", ["nuoc", "dau"], "mech", 1.9, null, [88, 98, 104, 76], null, 30, "Lái cỗ máy bắn nước cao bằng mái nhà."],
    namcon: ["Nấm Con", ["co"], "mushroom_imp", 0.85, null, [52, 55, 58, 45], ["namvosi", 16], 60, "Đội mũ to để che mưa cho bạn."], namvosi: ["Nấm Võ Sĩ", ["co", "dau"], "mushroom_king", 1.4, null, [70, 76, 76, 52], ["namde", 36], 45, "Gõ gậy xuống đất là nấm mọc thành vòng."], namde: ["Nấm Đế", ["co", "doc"], "mushroom_king", 2, [48, 1.7, 1.7], [96, 100, 102, 66], null, 30, "Cả khu rừng cúi chào khi nó đi qua."],
    ongmat: ["Ong Mật", ["co", "bay"], "bee", 0.7, null, [40, 45, 40, 62], ["onggiap", 14], 220, "Chỉ chích khi bị giành mật."], onggiap: ["Ong Giáp", ["doc", "bay"], "armored_bee", 1.05, null, [62, 86, 60, 88], null, 90, "Ngòi nhọn như giáo."],
    doidem: ["Dơi Đêm", ["doc", "bay"], "bat", 0.95, null, [42, 48, 40, 64], ["doihuyet", 20], 200, "Ngủ ngược, ăn cũng ngược."], doihuyet: ["Dơi Huyết", ["ma", "bay"], "bat", 1.5, [350, 1.5, 1.8], [74, 84, 66, 104], null, 75, "Đôi mắt đỏ sáng trong hang tối."],
    nhot: ["Nhớt Rêu", ["doc"], "slime_green", 0.7, null, [48, 46, 50, 35], ["gainhot", 20], 220, "Đi tới đâu trơn tới đó."], gainhot: ["Gai Nhớt", ["doc", "dat"], "slime_spiky", 1.2, null, [82, 84, 92, 45], null, 80, "Đừng ôm nó."],
    nhothong: ["Nhớt Hồng", ["thuong"], "slime_pink", 0.75, null, [60, 45, 45, 40], ["sungnhot", 18], 220, "Thích được khen."], sungnhot: ["Sừng Nhớt", ["thuong", "dau"], "slime_horned", 1.2, null, [92, 84, 70, 55], null, 90, "Mọc sừng xong thì hết nhát."],
    chimngoc: ["Chim Ngố", ["thuong", "bay"], "blob_bird", 0.8, null, [44, 50, 42, 60], ["chimgio", 18], 220, "Hay bay nhầm vào cửa kính."], chimgio: ["Chim Mũ Gió", ["bay"], "fluffy_flyer", 1.2, null, [72, 78, 66, 98], null, 90, "Đội gió như đội mũ."],
    cunvang: ["Cún Vàng", ["thuong"], "shiba", 0.95, null, [50, 60, 45, 60], ["soixam", 22], 190, "Trung thành, mê bánh mì."], soixam: ["Sói Xám", ["thuong", "dau"], "wolf", 1.35, null, [78, 96, 70, 92], null, 70, "Hú một tiếng, cả đồi im lặng."],
    cuntuyet: ["Cún Tuyết", ["bang"], "husky", 1.05, null, [54, 60, 52, 62], ["soibang", 28], 150, "Kéo xe cả ngày không mệt."], soibang: ["Sói Băng", ["bang", "dau"], "wolf", 1.6, [205, 1.3, 2.4], [82, 102, 76, 100], null, 45, "Bước chân để lại hoa tuyết."],
    caolua: ["Cáo Lửa", ["lua"], "fox", 1, null, [44, 58, 45, 72], ["caoma", 28], 150, "Đuôi ấm như lò sưởi."], caoma: ["Cáo Linh", ["lua", "ma"], "fox", 1.6, [268, 0.75, 1.5], [76, 104, 72, 110], null, 45, "Trăm năm mới hiện hình một lần."],
    nailan: ["Nai Lá", ["co"], "deer", 1.15, null, [55, 50, 50, 66], ["huouthan", 26], 170, "Ăn sương sớm."], huouthan: ["Hươu Ngàn", ["co", "dat"], "stag", 1.7, null, [90, 92, 84, 84], null, 60, "Gạc nở hoa vào mùa xuân."],
    meodien: ["Mèo Điện", ["dien"], "cat", 0.8, [40, 1.7, 3.2], [40, 55, 42, 85], ["baosam", 24], 170, "Vuốt lông là giật."], baosam: ["Báo Sấm", ["dien"], "wolf_cartoon", 1.35, [30, 1.6, 2], [72, 98, 66, 118], null, 60, "Chạy nhanh hơn tiếng sấm của chính nó."],
    cuado: ["Cua Đỏ", ["nuoc"], "crab", 0.75, null, [46, 62, 72, 38], ["cuada", 24], 190, "Đi ngang nhưng nói thẳng."], "cuada": ["Cua Đá", ["nuoc", "dat"], "crab", 1.35, [205, 0.4, 1.7], [80, 98, 116, 48], null, 70, "Càng kẹp vỡ được đá."],
    giotnuoc: ["Giọt Nước", ["nuoc"], "slime_drop", 0.6, [205, 1.2, 1.1], [52, 45, 45, 50], ["thuyquai", 24], 220, "Trời mưa là đông gấp đôi."], thuyquai: ["Thuỷ Quái", ["nuoc", "ma"], "demon_blue", 1.7, null, [96, 98, 78, 62], null, 60, "Ngủ dưới đáy hồ, tỉnh khi có người câu cá."],
    ninjanhi: ["Ninja Nhí", ["dau"], "blob_ninja", 0.8, null, [45, 62, 42, 74], ["ninjabong", 25], 150, "Trốn rất giỏi, trừ hai thanh kiếm."], ninjabong: ["Ninja Bóng Đêm", ["dau", "ma"], "ninja_brute", 1.45, null, [74, 106, 68, 108], null, 50, "Bạn thấy nó là nó cho bạn thấy."],
    tixanh: ["Tí Xanh", ["dat"], "blob_orc", 0.85, null, [58, 60, 55, 38], ["quyrung", 25], 180, "Đeo khuyên tai để trông dữ."], quyrung: ["Quỷ Rừng", ["dat", "dau"], "orc_brute", 1.7, null, [104, 108, 84, 46], null, 55, "Vác chuỳ gai đi trồng cây."],
    yeutinh: ["Yêu Tinh Đá", ["dat"], "goblin", 1.1, null, [64, 72, 80, 55], null, 110, "Gom đá đẹp giấu trong hang."],
    dautuyet: ["Đầu Tuyết", ["bang"], "blob_yeti", 0.85, null, [60, 56, 58, 36], ["nguoituyet", 27], 170, "Lưỡi hay bị dính vào cột băng."], nguoituyet: ["Người Tuyết", ["bang", "dau"], "yeti", 1.8, null, [108, 104, 86, 48], null, 50, "Ôm một cái là ấm, thật đấy."],
    sungxoan: ["Sừng Xoắn", ["ma"], "blob_alien", 0.85, null, [48, 62, 48, 58], ["mathien", 28], 140, "Rơi xuống từ một ngôi sao tím."], mathien: ["Ma Thiên", ["ma", "doc"], "alien_big", 1.7, null, [84, 108, 74, 82], null, 45, "Nghe được suy nghĩ của người khác."],
    phuthuy: ["Phù Thuỷ Nhí", ["ma"], "blob_wizard", 0.85, null, [42, 66, 42, 62], ["daiphap", 30], 130, "Học phép ba năm, thuộc một câu."], daiphap: ["Đại Pháp Sư Mũ", ["ma", "lua"], "blob_wizard", 1.4, [15, 1.5, 1.6], [76, 112, 74, 88], null, 45, "Chiếc mũ mới là bản thể."],
    matroi: ["Ma Trơi", ["ma"], "ghost", 1.1, null, [44, 60, 44, 76], ["maso", 28], 140, "Sợ bóng tối."], maso: ["Ma Sọ", ["ma", "doc"], "ghost_skull", 1.6, null, [72, 102, 70, 104], null, 45, "Chiếc mặt nạ có từ ngàn năm trước."],
    sonhay: ["Sọ Nhảy", ["ma", "dat"], "skull_hopper", 0.75, null, [48, 58, 64, 44], ["cotnhan", 20], 180, "Đi tìm phần còn lại của mình."], cotnhan: ["Cốt Nhân", ["ma", "dat"], "skeleton", 1.4, null, [66, 78, 74, 62], ["cotbinh", 34], 100, "Tìm được rồi, thiếu mỗi đôi giày."], cotbinh: ["Cốt Binh", ["ma", "dau"], "skeleton_grunt", 1.75, null, [90, 108, 98, 72], null, 45, "Lính gác lăng mộ không bao giờ đổi ca."],
    quycon: ["Quỷ Con", ["lua", "bay"], "imp", 1.05, null, [46, 64, 44, 70], ["quydo", 30], 130, "Có vòng sáng trên đầu nhưng là đồ giả."], quydo: ["Quỷ Đỏ", ["lua", "dau"], "demon", 1.75, null, [86, 112, 76, 88], null, 45, "Chơi trống rất hay."],
    longnhi: ["Khủng Long Nhí", ["rong"], "dino", 1.15, null, [58, 66, 56, 52], ["baochua", 34], 90, "Tưởng mình là gà."], baochua: ["Bạo Chúa", ["rong", "dat"], "trex", 2.1, null, [110, 122, 90, 72], null, 30, "Tay ngắn, tính nóng."],
    toclong: ["Tốc Long", ["rong", "dau"], "raptor", 1.3, null, [70, 98, 62, 114], null, 60, "Săn theo bầy, chia phần rất công bằng."], tamgiac: ["Tam Giác Long", ["dat"], "triceratops", 1.55, null, [102, 90, 118, 40], null, 60, "Khiên sống của thảo nguyên."],
    dabay: ["Rồng Rêu", ["co", "rong"], "pebble_flyer", 1.2, null, [66, 78, 66, 86], null, 80, "Ngủ trên cây, trông như chiếc lá."], suakhong: ["Sứa Trời", ["nuoc", "dien"], "jelly_flyer", 1.35, null, [74, 88, 70, 80], null, 75, "Trôi theo mây giông."],
    robobay: ["Robot Ong", ["dien", "bay"], "robot_flyer", 1, null, [50, 70, 60, 82], ["robonhen", 26], 120, "Pin dùng được ba ngày."], robonhen: ["Robot Nhện", ["dien"], "robot_walker", 1.25, null, [66, 82, 86, 70], ["robophao", 38], 80, "Leo tường để sạc nắng."], robophao: ["Robot Pháo", ["dien", "dat"], "robot_gunner", 1.55, null, [84, 116, 100, 74], null, 40, "Nâng cấp lần cuối: thêm khẩu pháo."],
    robocau: ["Robot Cầu", ["dien", "dau"], "robot_large", 1.4, null, [88, 94, 106, 60], null, 55, "Lăn hay đi tuỳ tâm trạng."], hachongiap: ["Hồng Hạc Thép", ["bay", "dau"], "mech_heavy", 1.95, null, [90, 104, 92, 90], null, 35, "Đứng một chân cả khi đánh nhau."],
    kimlong: ["Kim Long", ["dien", "rong"], "wyvern", 2.7, [44, 1.2, 2.6], [106, 128, 100, 120], null, 5, "Mỗi vảy là một tia chớp."], banglong: ["Băng Long", ["bang", "rong"], "wyvern", 2.7, [198, 1.5, 3.4], [112, 122, 112, 104], null, 5, "Ngủ dưới hồ băng ngàn năm."], haclong: ["Hắc Long", ["ma", "rong"], "wyvern", 2.7, [275, 1.2, 1.2], [104, 134, 96, 116], null, 5, "Bóng của nó che cả một thung lũng."], thanloc: ["Thần Lộc", ["co", "bang"], "stag", 2.6, [150, 0.9, 2], [118, 112, 118, 102], null, 5, "Bước tới đâu hoa nở tới đó."],
    // Vùng đất phía đông Đỉnh Liên Minh
    cunxe: ["Cún Xệ", ["thuong"], "pug", 0.75, null, [68, 56, 60, 40], ["chuacun", 30], 190, "Thở to hơn tiếng sóng."], chuacun: ["Chúa Cún", ["thuong", "dau"], "pug", 1.35, [42, 1.3, 1.5], [104, 98, 96, 60], null, 60, "Nằm yên cũng được cả đàn nể."],
    suacon: ["Sứa Con", ["nuoc"], "jelly_flyer", 0.75, [195, 1.2, 1.9], [48, 54, 46, 58], ["suakhong", 26], 180, "Trong suốt tới mức hay bị bỏ quên."], choirong: ["Chồi Rồng", ["co"], "pebble_flyer", 0.75, [95, 1.4, 1.5], [46, 52, 46, 60], ["dabay", 28], 160, "Hạt giống biết bay."],
    sobien: ["Sọ Biển", ["nuoc", "ma"], "skull_hopper", 0.8, [190, 1.3, 1.4], [52, 62, 66, 50], ["haitac", 32], 150, "Nghe được tiếng sóng trong đầu, vì đầu rỗng."], haitac: ["Cốt Hải Tặc", ["nuoc", "ma"], "skeleton_crew", 1.55, null, [86, 106, 90, 78], null, 50, "Vẫn đi tìm kho báu của chính mình."],
    xacreu: ["Xác Rêu", ["doc"], "zombie_grunt", 1.05, null, [70, 62, 56, 34], ["xacdoc", 34], 150, "Đi chậm, nhưng chưa bao giờ dừng."], xacdoc: ["Xác Độc", ["doc", "ma"], "zombie", 1.6, null, [112, 104, 84, 50], null, 50, "Mất một chiếc giày từ trăm năm trước."],
    ongchien: ["Robot Ong Chiến", ["dien", "bay"], "robot_flyer_gun", 1.25, null, [70, 102, 72, 104], null, 60, "Bản nâng cấp lậu của Robot Ong."], baolua: ["Báo Dung Nham", ["lua", "dat"], "wolf_cartoon", 1.35, [12, 1.7, 1.5], [80, 104, 82, 90], null, 60, "Dấu chân nguội đi thành đá."],
    nhotkeo: ["Nhớt Kẹo", ["thuong"], "slime_drop", 0.65, [330, 1.4, 1.5], [62, 52, 52, 48], ["vuakeo", 30], 190, "Ngọt, dính, và biết điều đó."], vuakeo: ["Vua Kẹo", ["thuong", "co"], "slime_horned", 1.45, [320, 1.4, 1.7], [112, 94, 92, 56], null, 60, "Vương miện làm bằng đường phèn."],
    yetidau: ["Yeti Dâu", ["bang", "thuong"], "yeti", 1.65, [345, 1.1, 2], [106, 100, 88, 56], null, 55, "Đứng dưới nắng thì chảy thành sinh tố."], bangsam: ["Đại Bàng Sấm", ["bay", "dien"], "fluffy_flyer", 1.45, [50, 1.6, 1.9], [78, 100, 72, 112], null, 50, "Mây giông là tổ của nó."],
    saonhi: ["Sao Nhí", ["dien", "ma"], "blob_alien", 0.75, [48, 1.6, 2], [48, 64, 50, 66], ["tinhlinh", 36], 130, "Ước một điều đi, nó nghe đó."], tinhlinh: ["Tinh Linh", ["dien", "ma"], "alien_big", 1.75, [46, 1.5, 2], [84, 116, 80, 94], null, 45, "Ánh sáng của nó tới sớm hơn nó vài năm."],
    caotuyet: ["Cáo Ngân Hà", ["bang", "ma"], "fox", 1.35, [225, 1.3, 1.7], [74, 102, 70, 112], null, 50, "Đuôi quét qua đâu là sao mọc tới đó."],
    hailong: ["Hải Long", ["nuoc", "rong"], "dragon", 2.6, [205, 1.4, 1.5], [122, 118, 116, 100], null, 5, "Thuỷ triều lên xuống theo nhịp thở của nó."], davuong: ["Dạ Vương", ["ma", "dau"], "monarch", 2.4, [265, 1.2, 1.2], [110, 130, 108, 104], null, 5, "Vị vua không có bóng, vì chính ngài là bóng."], tinhlong: ["Tinh Long", ["rong", "bay"], "wyvern", 2.8, [300, 1.4, 2.4], [112, 132, 104, 124], null, 5, "Mỗi trăm năm bay ngang trời một lần."],
  };
  const DS = Object.keys(LOAI), L = (id) => { const [ten, he, mo, cao, mau, cs, tien, de, ta] = LOAI[id]; return { id, ten, he, mo, cao, mau, mauCs: cs, tien: tien && { l: tien[0], cap: tien[1] }, de, ta, so: DS.indexOf(id) + 1 }; };
  const C = (id) => { const [ten, he, luc, trung, hq] = CHIEU[id]; return { id, ten, he, luc, trung, hq }; };
  // Loài nào cũng học được mọi chiêu cùng hệ, chiêu Thường và chiêu của một hệ phụ, không cần đủ cấp.
  const PHU = { lua: "dau", nuoc: "bang", co: "doc", dien: "bay", bang: "nuoc", dat: "dau", bay: "bang", doc: "ma", ma: "bang", rong: "lua", dau: "dat", thuong: "dien" };
  const hocDuoc = (id) => { const h = new Set([...L(id).he, "thuong", PHU[L(id).he[0]]]); return Object.keys(CHIEU).filter((c) => h.has(CHIEU[c][1])); };
  // Bốn chiêu sẵn có của một con hoang hay của người huấn luyện, theo cấp.
  function chieuGoc(id, cap) {
    const max = cap < 8 ? 45 : cap < 16 ? 65 : cap < 30 ? 90 : 140, ra = [], he = L(id).he;
    for (const h of [he[0], he[1] || "thuong", he[0], "thuong"]) { const c = Object.keys(CHIEU).filter((c) => CHIEU[c][1] === h && !ra.includes(c) && CHIEU[c][2] <= max && (CHIEU[c][2] > 0 || (cap >= 10 && ra.length === 2))).sort((a, b) => (ra.length === 2 ? CHIEU[a][2] - CHIEU[b][2] : CHIEU[b][2] - CHIEU[a][2]))[0]; if (c) ra.push(c); }
    return ra;
  }
  const canXp = (cap) => Math.floor(cap ** 3 * 0.8), toiDa = (id, cap) => Math.floor((L(id).mauCs[0] * 2 * cap) / 100) + cap + 10, cs = (id, cap, k) => Math.floor((L(id).mauCs[{ cong: 1, thu: 2, toc: 3 }[k]] * 2 * cap) / 100) + 5;
  // Một con đang nuôi: { l: loài, c: cấp, xp, ch: chiêu, hp, tt: trạng thái, g: vật giữ, s: sắc 0..359 nếu là màu hiếm }
  const moi = (l, c, ch, s) => ({ l, c, xp: canXp(c), ch: ch || chieuGoc(l, c), hp: toiDa(l, c), tt: null, ...(s === undefined ? {} : { s }) });
  // Dữ liệu lạ (bạn gửi qua mạng, bản lưu cũ): sai thì trả null, thiếu thì bù.
  function chuan(o) {
    if (!o || typeof o !== "object" || typeof o.l !== "string" || !Object.hasOwn(LOAI, o.l)) return null;
    const c = Math.max(1, Math.min(100, Math.floor(Number(o.c)) || 1)), hoc = hocDuoc(o.l), ch = [...new Set(Array.isArray(o.ch) ? o.ch.filter((x) => hoc.includes(x)) : [])].slice(0, 4), m = moi(o.l, c, ch.length ? ch : undefined, Number.isFinite(o.s) ? ((Math.floor(o.s) % 360) + 360) % 360 : undefined);
    if (Number.isFinite(o.hp)) m.hp = Math.max(0, Math.min(m.hp, Math.floor(o.hp))); if (Number.isFinite(o.xp)) m.xp = Math.max(canXp(c), Math.min(canXp(c + 1) - 1, Math.floor(o.xp))); if (Object.hasOwn(TT, o.tt)) m.tt = o.tt; if (Object.hasOwn(VAT, o.g)) m.g = o.g; return m;
  }

  // ---------- Trận đấu ----------
  const NGOC = { go: ["Ngọc Thường", 1], bac: ["Ngọc Bạc", 2], vang: ["Ngọc Vàng", 4], than: ["Ngọc Thần", 9999] };
  // hai bên: mảng linh thú. kieu: hoang (bắt được, chạy được), nguoi (đấu người huấn luyện), pvp
  function taoTran(a, b, kieu = "hoang") {
    const ben = [a, b].map((doi) => ({ i: Math.max(0, doi.findIndex((x) => x.hp > 0)), doi: doi.map((x) => ({ ...x, max: Math.floor(toiDa(x.l, x.c) * (x.to || 1)), b: { cong: 0, thu: 0, toc: 0 }, nghi: {}, ngu: x.tt === "ngu" ? 2 : 0 })) }));
    return { ben, kieu, luot: 0, thang: null, bat: null, chay: 0, thay: [false, false] };
  }
  const dang = (st, b) => st.ben[b].doi[st.ben[b].i], bac = (n) => (n >= 0 ? (2 + n) / 2 : 2 / (2 - n));
  const so = (c, k) => cs(c.l, c.c, k) * bac(c.b[k]) * (k === "toc" ? (c.tt === "te" ? 0.5 : 1) * (c.g === "giay" ? 1.25 : 1) : 1) * (k === "cong" && c.tt === "bong" ? 0.7 : 1);
  function matMau(ta, dich, ch, rn = null) { // rn null: tính trung bình cho máy cân nhắc
    const m = C(ch); if (!m.luc) return { mat: 0, k: 1, chi: false };
    const k = heSo(m.he, L(dich.l).he), chi = !!rn && rn() < (ta.g === "kinh" ? 1 / 3 : 1 / 16), giu = ({ dai: 1.15, lieu: 1.35, lang: k > 1 ? 1.4 : 1 }[ta.g] || 1) * (dich.g === "giap" ? 0.85 : 1), g = ((2 * ta.c) / 5 + 2) * m.luc * (so(ta, "cong") / so(dich, "thu")) / 50 + 2;
    return { mat: Math.max(1, Math.floor(g * (L(ta.l).he.includes(m.he) ? 1.5 : 1) * k * giu * (chi ? 1.5 : 1) * (rn ? 0.86 + rn() * 0.14 : 0.93))), k, chi };
  }
  const dungDuoc = (c, i) => !!c.ch[i] && !(c.nghi[c.ch[i]] > 0);
  const mien = (c, tt) => !!c.to || c.g === "chuong" || L(c.l).he.includes({ bong: "lua", doc: "doc", te: "dien", dong: "bang", ngu: "" }[tt]); // không dính trạng thái này
  // Máy chọn nước: kho 0..1, càng cao càng chọn chuẩn.
  function mayChon(st, b, kho, rn) {
    const ta = dang(st, b), dich = dang(st, 1 - b), ds = ta.ch.map((c, i) => i).filter((i) => dungDuoc(ta, i)); if (!ds.length) return { k: "chieu", i: -1 };
    if (kho > 0.6 && rn() < 0.3) { const nguy = Math.max(...dich.ch.map((c) => matMau(dich, ta, c).mat)) > ta.hp * 0.8, tot = st.ben[b].doi.findIndex((x, i) => i !== st.ben[b].i && x.hp > x.max * 0.4 && Math.max(...L(dich.l).he.map((h) => heSo(h, L(x.l).he))) < 1 && Math.max(...x.ch.map((c) => matMau(x, dich, c).k)) > 1); if (nguy && tot >= 0) return { k: "doi", i: tot }; }
    const diem = (i) => { const m = C(ta.ch[i]), s = matMau(ta, dich, m.id); let d = (Math.min(s.mat, dich.hp) / dich.max) * 100 * (m.trung / 100); if (s.mat >= dich.hp && m.luc) d += 40 + (m.hq.uu ? 20 : 0); if (!m.luc) { if (m.hq.tt) d = dich.tt || mien(dich, m.hq.tt[0]) ? 0 : 34; if (m.hq.hoi) d = ta.hp < ta.max * 0.45 ? 60 * 0.5 ** (ta.lanHoi ?? 0) : 0; if (m.hq.ta) d = Math.max(d, m.hq.ta.every(([k]) => ta.b[k] < 2) && ta.hp > ta.max * 0.6 ? 30 : 0); if (m.hq.dich) d = Math.max(d, m.hq.dich.every(([k]) => dich.b[k] > -2) ? 18 : 0); } return d * (1 - (1 - kho) * rn()); };
    return { k: "chieu", i: ds.map((i) => [diem(i), i]).sort((x, y) => y[0] - x[0])[0][1] };
  }
  // Chạy một lượt: hai lệnh cùng lúc. Trả danh sách sự kiện để vẽ, đồng thời sửa st.
  // Lệnh: {k: chieu, i} {k: doi, i} {k: bong, l} {k: thuoc, i} {k: chay}
  // Lệnh sai (bạn gửi qua mạng, chọn con đã gục) thì coi như ra chiêu.
  function hopLe(st, b, l) { const x = st.ben[b]; if (l?.k === "doi" ? l.i !== x.i && x.doi[l.i]?.hp > 0 : l?.k === "bong" ? st.kieu === "hoang" && Object.hasOwn(NGOC, l.l) : (l?.k === "thuoc" || l?.k === "chay") && st.kieu !== "pvp" && st.kieu !== "khonglo") return l; return { k: "chieu", i: l?.k === "chieu" ? l.i : 0 }; }
  function luot(st, l0, l1, rn = Math.random) {
    const sk = [], ghi = (o) => sk.push(o); st.luot++;
    const lenh = [hopLe(st, 0, l0), hopLe(st, 1, l1)], tre = [0, 1].map((b) => { const c = dang(st, b), l = lenh[b]; return l.k !== "chieu" ? 100 : (C(c.ch[l.i] || "huc").hq.uu ? 10 : 0); }), t = [0, 1].map((b) => so(dang(st, b), "toc"));
    const thu = tre[0] !== tre[1] ? (tre[0] > tre[1] ? [0, 1] : [1, 0]) : t[0] !== t[1] ? (t[0] > t[1] ? [0, 1] : [1, 0]) : rn() < 0.5 ? [0, 1] : [1, 0];
    const dau = (b, mat, them = {}) => {
      const c = dang(st, b); mat = Math.min(c.hp, mat); const dung = (g) => { c.dung = 1; ghi({ k: "vat", b, g }); }, chiu = c.g === "khan" && !c.dung && mat >= c.hp && c.hp === c.max; if (chiu) mat = c.hp - 1; c.hp -= mat; ghi({ k: "mat", b, mat, hp: c.hp, ...them }); if (chiu) dung("khan");
      if (c.hp <= 0) { c.tt = null; ghi({ k: "nga", b }); } else if (c.g === "mong" && !c.dung && c.hp < c.max / 2) { dung("mong"); c.hp += Math.floor(c.max * 0.3); ghi({ k: "hoi", b, hp: c.hp }); }
    };
    const doiBac = (b, ds) => { for (const [k, n, p] of ds) { const c = dang(st, b); if (c.hp <= 0 || rn() * 100 >= p) continue; const cu = c.b[k]; c.b[k] = Math.max(-4, Math.min(4, cu + n)); ghi({ k: "bac", b, cs: k, n: c.b[k] - cu }); } };
    for (const b of thu) {
      const ta = dang(st, b), l = lenh[b]; if (st.thang !== null || st.bat || ta.hp <= 0) continue;
      if (l.k === "doi") { st.ben[b].i = l.i; dang(st, b).b = { cong: 0, thu: 0, toc: 0 }; ghi({ k: "doi", b, i: l.i }); continue; }
      if (l.k === "thuoc") { const c = st.ben[b].doi[l.i ?? st.ben[b].i]; if (c) { c.hp = c.max; c.tt = null; c.ngu = 0; ghi({ k: "thuoc", b, i: l.i ?? st.ben[b].i, hp: c.hp }); } continue; }
      if (l.k === "chay") { const duoc = st.kieu === "hoang"; if (duoc) st.thang = -1; ghi({ k: "chay", b, duoc }); continue; }
      if (l.k === "bong") {
        const d = dang(st, 1 - b), a = ((3 * d.max - 2 * d.hp) / (3 * d.max)) * L(d.l).de * NGOC[l.l][1] * (d.tt === "ngu" || d.tt === "dong" ? 2 : d.tt ? 1.5 : 1), p = Math.min(1, a / 255) ** 0.25; let lac = 0; while (lac < 3 && rn() < p) lac++;
        const duoc = lac === 3 && rn() < p; if (duoc) { st.bat = d; st.thang = b; } ghi({ k: "bong", b, l: l.l, lac, duoc }); continue;
      }
      if (ta.tt === "ngu") { if (ta.ngu-- > 0) { ghi({ k: "ket", b, tt: "ngu" }); continue; } ta.tt = null; ghi({ k: "khoi", b, tt: "ngu" }); }
      if (ta.tt === "dong") { if (rn() < 0.7) { ghi({ k: "ket", b, tt: "dong" }); continue; } ta.tt = null; ghi({ k: "khoi", b, tt: "dong" }); }
      if (ta.tt === "te" && rn() < 0.25) { ghi({ k: "ket", b, tt: "te" }); continue; }
      const id = dungDuoc(ta, l.i) ? ta.ch[l.i] : "huc", m = C(id), d = 1 - b, dich = dang(st, d); ghi({ k: "chieu", b, ch: id }); if (m.hq.nghi) ta.nghi[id] = 3;
      if (rn() * 100 >= m.trung) { ghi({ k: "truot", b }); continue; }
      if (m.luc) { const [a, z] = m.hq.nhieu || [1, 1], n = a + Math.floor(rn() * (z - a + 1)); let tong = 0; for (let j = 0; j < n && dich.hp > 0; j++) { const s = matMau(ta, dich, id, rn); tong += Math.min(dich.hp, s.mat); dau(d, s.mat, { heSo: s.k, chi: s.chi, he: m.he, lan: j }); } const hut = (m.hq.hut || 0) + (ta.g === "nanh" ? 0.2 : 0); if (hut && ta.hp > 0) { ta.hp = Math.min(ta.max, ta.hp + Math.max(1, Math.floor(tong * hut))); ghi({ k: "hoi", b, hp: ta.hp }); }
        if (dich.g === "gai") dau(b, Math.max(1, Math.floor((ta.max / (ta.to || 1)) * 0.1)), { vat: "gai" }); if (ta.g === "lieu" && ta.hp > 0) dau(b, Math.max(1, Math.floor(ta.max * 0.07)), { vat: "lieu" }); }
      if (m.hq.hoi) { ta.hp = Math.min(ta.max, ta.hp + Math.floor(ta.max * m.hq.hoi * 0.55 ** (ta.lanHoi = (ta.lanHoi ?? -1) + 1))); // mỗi lần hồi sau yếu hơn, để trận nào cũng có hồi kết
        ghi({ k: "hoi", b, hp: ta.hp }); }
      if (m.hq.ta) doiBac(b, m.hq.ta); if (m.hq.dich) doiBac(d, m.hq.dich);
      if (m.hq.tt && dich.hp > 0) { const [tt, p] = m.hq.tt; if (rn() * 100 < p) { if (!dich.tt && !mien(dich, tt)) { dich.tt = tt; if (tt === "ngu") dich.ngu = 1 + Math.floor(rn() * 3); ghi({ k: "tt", b: d, tt }); } else if (!m.luc) ghi({ k: "vohieu", b: d }); } }
    }
    if (st.thang === null) for (const b of thu) { const c = dang(st, b); for (const k in c.nghi) c.nghi[k]--; if (c.hp > 0 && (c.tt === "bong" || c.tt === "doc")) dau(b, Math.max(1, Math.floor(c.max / (c.tt === "doc" ? 10 : 14))), { tt: c.tt }); if (c.g === "com" && c.hp > 0 && c.hp < c.max) { c.hp = Math.min(c.max, c.hp + Math.max(1, Math.floor(c.max * 0.06))); ghi({ k: "hoi", b, hp: c.hp }); } }
    for (const b of [0, 1]) { const c = dang(st, b); if (c.to && !c.gian && c.hp > 0 && c.hp < c.max / 2) { c.gian = 1; ghi({ k: "gian", b }); doiBac(b, [["cong", 1, 100]]); } }
    if (st.thang === null) for (const b of [0, 1]) { if (st.ben[b].doi.every((c) => c.hp <= 0)) st.thang = 1 - b; else st.thay[b] = dang(st, b).hp <= 0; }
    return sk;
  }
  const thay = (st, b, i) => { if (!st.thay[b] || !(st.ben[b].doi[i]?.hp > 0)) return null; st.ben[b].i = i; st.thay[b] = false; return { k: "doi", b, i }; };
  const mayThay = (st, b) => { const d = dang(st, 1 - b); return st.ben[b].doi.map((c, i) => [c.hp > 0 ? Math.max(...c.ch.map((x) => matMau(c, d, x).mat)) : -1, i]).sort((x, y) => y[0] - x[0])[0][1]; };
  // ---------- Linh thú khổng lồ ----------
  // Trùm của ngày: máu gấp khoảng TO lần cho mỗi người đánh, miễn trạng thái, dưới nửa máu thì nổi giận. Chiêu không hút, không hồi, nên máu chỉ giảm:
  // mỗi máy tự tính trận của mình rồi báo sát thương cho nhau (gop), cộng theo thứ tự nào cũng ra cùng một số.
  const CAP_KL = 50, TO = 7;
  function khongLo(l, nguoi = 1) {
    const ds = hocDuoc(l).map(C).filter((c) => c.luc && c.luc <= 90 && !c.hq.hut && !c.hq.hoi), ch = []; for (const h of [...L(l).he, PHU[L(l).he[0]], "thuong", L(l).he[0], "thuong"]) { const c = ds.filter((c) => c.he === h && !ch.includes(c.id)).sort((a, b) => b.luc - a.luc)[0]; if (c && ch.length < 4) ch.push(c.id); }
    const o = moi(l, CAP_KL, ch), to = +(TO * (360 / L(l).mauCs.reduce((a, b) => a + b)) ** 2).toFixed(1) * Math.max(1, Math.min(8, nguoi)); // loài càng khoẻ thì nhân máu càng ít, để ngày nào cũng vừa sức
     return { ...o, to, hp: Math.floor(o.hp * to) };
  }
  // Sát thương bạn cùng phòng gây ra cho con đang đứng ở bên b.
  function gop(st, b, mat) { const c = dang(st, b); mat = Math.min(c.hp, Math.max(0, Math.floor(mat) || 0)); c.hp -= mat; if (c.hp <= 0 && st.thang === null) st.thang = 1 - b; return mat; }
  // Điểm kinh nghiệm khi hạ được con l cấp c
  const xpHa = (l, c, nguoi) => Math.floor((L(l).mauCs.reduce((a, b) => a + b, 0) / 2.6) * c * (nguoi ? 1.5 : 1) / 7);
  // Cộng điểm cho một con, trả { len: số cấp tăng, tien: loài tiến hoá được hoặc null }
  function them(o, xp) { const cu = o.c; o.xp += xp; while (o.c < 100 && o.xp >= canXp(o.c + 1)) { o.c++; } if (o.c > cu && o.hp > 0) o.hp += toiDa(o.l, o.c) - toiDa(o.l, cu); const t = L(o.l).tien; return { len: o.c - cu, tien: o.c > cu && t && o.c >= t.cap ? t.l : null }; }
  function tienHoa(o, l) { const cu = toiDa(o.l, o.c); o.l = l; o.hp = Math.min(toiDa(l, o.c), o.hp + Math.max(0, toiDa(l, o.c) - cu)); const hoc = hocDuoc(l); o.ch = o.ch.filter((c) => hoc.includes(c)); for (const c of chieuGoc(l, o.c)) if (o.ch.length < 4 && !o.ch.includes(c)) o.ch.push(c); }
  const api = { HE, KHAC, heSo, CHIEU, VAT, TT, CS, LOAI, DS, L, C, NGOC, hocDuoc, chieuGoc, canXp, toiDa, cs, moi, chuan, taoTran, dang, matMau, dungDuoc, mayChon, luot, thay, mayThay, xpHa, them, tienHoa, CAP_KL, khongLo, gop };
  if (typeof module === "object") module.exports = api; else root.LT = api;
})(globalThis);
