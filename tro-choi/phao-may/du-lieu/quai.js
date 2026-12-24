// Pháo Mây: quái, chặng phiêu lưu, đợt sinh tồn.
((D) => {
  const { BAN_DO } = D;

  // Quái và trùm: R bán kính thân, cao chiều cao hình; bay thì không rơi, không đi. chieu: chiêu riêng của trùm.
  const QUAI = {
    nhot: { ten: "Nhớt Xanh", mo: "slime_green", mau: 320, st: 0.42, vk: "tao", R: 24, cao: 56 },
    nhotgai: { ten: "Nhớt Gai", mo: "slime_spiky", mau: 420, st: 0.5, vk: "duahau", R: 26, cao: 62 },
    ong: { ten: "Ong Giáp", mo: "armored_bee", mau: 300, st: 0.45, vk: "quy", R: 24, cao: 60, bay: 1 },
    yeu: { ten: "Yêu Tinh", mo: "goblin", mau: 420, st: 0.5, vk: "khoai", R: 26, cao: 70 },
    xuong: { ten: "Lính Xương", mo: "skeleton", mau: 460, st: 0.55, vk: "carot", R: 26, cao: 76 },
    cua: { ten: "Cua Đỏ", mo: "crab", mau: 480, st: 0.5, vk: "ca", R: 28, cao: 56 },
    doi: { ten: "Dơi Đêm", mo: "bat", mau: 340, st: 0.5, vk: "sushi", R: 24, cao: 60, bay: 1 },
    nguoituyet: { ten: "Tuyết Con", mo: "blob_yeti", mau: 430, st: 0.48, vk: "kemlanh", R: 28, cao: 70 },
    quydo: { ten: "Quỷ Con", mo: "imp", mau: 520, st: 0.55, vk: "bingo", R: 26, cao: 70 },
    robo: { ten: "Robo Pháo", mo: "robot_gunner", mau: 560, st: 0.58, vk: "tenlua", R: 28, cao: 78 },
    ninja: { ten: "Ninja Nhí", mo: "blob_ninja", mau: 440, st: 0.55, vk: "ngoc", R: 25, cao: 66 },
    phuthuy: { ten: "Phù Thuỷ Nhí", mo: "blob_wizard", mau: 420, st: 0.55, vk: "phale", R: 25, cao: 70 },
    toclong: { ten: "Tốc Long", mo: "raptor", mau: 560, st: 0.55, vk: "xucxich", R: 30, cao: 84 },
    maxac: { ten: "Xác Sống", mo: "zombie_grunt", mau: 600, st: 0.5, vk: "taco", R: 26, cao: 76 },
    sao: { ten: "Người Sao", mo: "blob_alien", mau: 480, st: 0.55, vk: "thienthach", R: 26, cao: 68 },
    sua: { ten: "Sứa Trời", mo: "jelly_flyer", mau: 420, st: 0.52, vk: "dongxu", R: 26, cao: 66, bay: 1 },
    vuanhot: {
      ten: "Vua Nhớt",
      mo: "slime_horned",
      mau: 2600,
      st: 0.8,
      vk: "duahau",
      R: 62,
      cao: 150,
      trum: 1,
      chieu: ["goi:nhot", "dap"],
    },
    vuanam: { ten: "Vua Nấm", mo: "mushroom_king", mau: 3000, st: 0.8, vk: "taco", R: 62, cao: 165, trum: 1, chieu: ["mua", "hoi"] },
    cuopbien: {
      ten: "Thuyền Trưởng",
      mo: "pirate",
      mau: 3300,
      st: 0.75,
      vk: "luudan",
      R: 58,
      cao: 170,
      trum: 1,
      chieu: ["mua", "goi:cua"],
    },
    tuyetvuong: {
      ten: "Tuyết Vương",
      mo: "yeti",
      mau: 3200,
      st: 0.85,
      vk: "kemlanh",
      R: 66,
      cao: 170,
      trum: 1,
      chieu: ["dap", "goi:nguoituyet"],
    },
    khunglong: { ten: "Bạo Chúa", mo: "trex", mau: 4200, st: 0.9, vk: "burger", R: 74, cao: 235, trum: 1, chieu: ["dap", "mua"] },
    robotrum: {
      ten: "Cỗ Máy Chiến Tranh",
      mo: "mech_heavy",
      mau: 4600,
      st: 0.9,
      vk: "tenlua",
      R: 70,
      cao: 190,
      trum: 1,
      chieu: ["mua", "goi:robo"],
    },
    quyvuong: {
      ten: "Quỷ Vương",
      mo: "demon",
      mau: 5000,
      st: 0.95,
      vk: "bingo",
      R: 68,
      cao: 190,
      trum: 1,
      chieu: ["goi:quydo", "mua", "hoi"],
    },
    rong: { ten: "Rồng Lửa", mo: "dragon", mau: 5600, st: 1, vk: "bingo", R: 78, cao: 200, trum: 1, bay: 1, chieu: ["mua", "dap", "hoi"] },
    nhanvuong: {
      ten: "Nhẫn Vương",
      mo: "ninja_brute",
      mau: 5000,
      st: 0.95,
      vk: "ngoc",
      R: 62,
      cao: 175,
      trum: 1,
      chieu: ["goi:ninja", "mua"],
    },
    tamgiac: {
      ten: "Tam Giác Long",
      mo: "triceratops",
      mau: 6200,
      st: 0.95,
      vk: "burger",
      R: 78,
      cao: 170,
      trum: 1,
      chieu: ["dap", "goi:toclong"],
    },
    chuasao: {
      ten: "Chúa Tể Ngân Hà",
      mo: "alien_big",
      mau: 5800,
      st: 1,
      vk: "thienthach",
      R: 66,
      cao: 185,
      trum: 1,
      chieu: ["mua", "goi:sua", "hoi"],
    },
    hacvuong: {
      ten: "Hắc Vương",
      mo: "monarch",
      mau: 6600,
      st: 1.05,
      vk: "phale",
      R: 60,
      cao: 200,
      trum: 1,
      chieu: ["goi:maxac", "mua", "dap", "hoi"],
    },
  };
  // Phiêu lưu: mỗi chặng ba đợt, đợt cuối có trùm, ke là lời kể trước trận. Qua chặng trước mới mở chặng sau.
  const CHANG = [
    {
      ten: "Đồng Cỏ Nhớt",
      ke: "Sao Mây, ngôi sao giữ cho các đảo lơ lửng, vỡ làm nhiều mảnh rơi khắp nơi. Mảnh đầu rơi trúng đầu Vua Nhớt, làm nó to gấp mười.",
      map: "doi",
      dot: [["nhot", "nhot"], ["nhot", "nhotgai", "nhot"], ["vuanhot"]],
    },
    {
      ten: "Rừng Nấm Độc",
      ke: "Rừng Nấm nở tím ngắt trong một đêm. Vua Nấm đang ấp một mảnh sao dưới mũ.",
      map: "keo",
      dot: [
        ["nhotgai", "ong"],
        ["yeu", "yeu", "ong"],
        ["vuanam", "ong"],
      ],
    },
    {
      ten: "Vịnh Cướp Biển",
      ke: "Thuyền Trưởng khoe vừa vớt được viên ngọc biết hát. Nghe là biết mảnh sao thứ ba.",
      map: "bien",
      dot: [["cua", "cua"], ["cua", "ong", "xuong"], ["cuopbien"]],
    },
    {
      ten: "Núi Tuyết",
      ke: "Mảnh thứ tư lạnh tới mức Tuyết Vương phải mặc áo. Nó cáu lắm.",
      map: "tuyet",
      dot: [["nguoituyet", "nguoituyet"], ["nguoituyet", "doi", "doi"], ["tuyetvuong"]],
    },
    {
      ten: "Lăng Mộ Cổ",
      ke: "Trong lăng mộ, Bạo Chúa ngủ sáu mươi triệu năm vừa mở mắt. Mảnh sao nằm giữa hai hàm răng.",
      map: "samac",
      dot: [["xuong", "xuong"], ["xuong", "yeu", "doi"], ["khunglong"]],
    },
    {
      ten: "Nhà Máy Bỏ Hoang",
      ke: "Có người gom mảnh sao mang vào nhà máy cũ, lắp thành tim cho Cỗ Máy Chiến Tranh. Ai lại làm thế?",
      map: "dem",
      dot: [["robo", "ong"], ["robo", "robo", "ong"], ["robotrum"]],
    },
    {
      ten: "Hang Quỷ",
      ke: "Quỷ Vương nhận là chủ mưu. Nhưng nó đếm chưa quá ba, khó mà bày ra chuyện này.",
      map: "lua",
      dot: [["quydo", "doi"], ["quydo", "quydo", "doi"], ["quyvuong"]],
    },
    {
      ten: "Tổ Rồng",
      ke: "Rồng Lửa giữ bảy mảnh sao làm tổ. Nó bảo có một ông vua áo đen tặng, đổi lấy một cái vảy.",
      map: "dao",
      dot: [["ong", "doi", "ong"], ["quydo", "robo", "doi"], ["rong"]],
    },
    {
      ten: "Vườn Ninja",
      ke: "Nhẫn Vương được thuê canh vườn. Thắng thì hắn chỉ đường, thua thì hắn chỉ đường khác.",
      map: "anhdao",
      dot: [
        ["ninja", "ninja"],
        ["ninja", "ong", "ninja"],
        ["nhanvuong", "ninja"],
      ],
    },
    {
      ten: "Thung Lũng Khủng Long",
      ke: "Đường tắt qua thung lũng cổ. Tam Giác Long không thích người đi tắt.",
      map: "rung",
      dot: [
        ["toclong", "toclong"],
        ["toclong", "nhotgai", "toclong"],
        ["tamgiac", "toclong"],
      ],
    },
    {
      ten: "Trạm Vũ Trụ",
      ke: "Lên trạm vũ trụ để nhìn từ trên xuống: mọi vệt sao rơi đều bắt đầu từ một toà lâu đài.",
      map: "vutru",
      dot: [
        ["sao", "sua"],
        ["sao", "sao", "sua"],
        ["chuasao", "sao"],
      ],
    },
    {
      ten: "Lâu Đài Hắc Vương",
      ke: "Hắc Vương đập vỡ Sao Mây để làm vương miện. Vương miện đã xong, chỉ còn thiếu một người dám nói không.",
      map: "ma",
      dot: [
        ["maxac", "phuthuy"],
        ["maxac", "phuthuy", "maxac"],
        ["hacvuong", "phuthuy"],
      ],
    },
    {
      ten: "Mây Đen Kéo Về",
      ke: "Hắc Vương thua nhưng vương miện bay mất. Các đảo bắt đầu chìm. Trước hết phải giữ Đảo Mây khỏi Cỗ Máy được sửa lại.",
      map: "dao",
      dot: [
        ["doi", "doi", "ong"],
        ["phuthuy", "doi", "doi"],
        ["robotrum", "robo"],
      ],
    },
    {
      ten: "Cầu Gãy Hoàng Hôn",
      ke: "Thuyền Trưởng nhặt được vương miện, đội thử, và không gỡ ra được nữa. Mắt ông ta đỏ rực.",
      map: "cau",
      dot: [
        ["cua", "xuong", "cua"],
        ["xuong", "xuong", "ninja"],
        ["cuopbien", "ninja"],
      ],
    },
    {
      ten: "Kẹo Đắng",
      ke: "Vương miện nhảy từ đầu này sang đầu khác. Lần này là hai vị vua cùng lúc, tranh nhau đội.",
      map: "keo",
      dot: [
        ["nhotgai", "yeu", "nhotgai"],
        ["phuthuy", "yeu", "ong"],
        ["vuanam", "vuanhot"],
      ],
    },
    {
      ten: "Bão Tuyết Rực Lửa",
      ke: "Lửa và băng bắt tay nhau. Vương miện biết sợ rồi, nó gọi mọi kẻ từng thua bạn.",
      map: "tuyet",
      dot: [
        ["nguoituyet", "quydo", "nguoituyet"],
        ["quydo", "quydo", "nguoituyet"],
        ["tuyetvuong", "quyvuong"],
      ],
    },
    {
      ten: "Đàn Rồng Cổ Đại",
      ke: "Cả thung lũng rung lên. Rồng Lửa đứng về phía bạn, nhưng họ hàng xa của nó thì không.",
      map: "rung",
      dot: [
        ["toclong", "toclong", "toclong"],
        ["toclong", "robo", "toclong"],
        ["khunglong", "tamgiac"],
      ],
    },
    {
      ten: "Sao Mây Sống Lại",
      ke: "Vương miện quay về với Hắc Vương, cả Chúa Tể Ngân Hà cũng tới tranh. Thắng trận này, các mảnh sẽ tự bay về trời.",
      map: "vutru",
      dot: [
        ["sao", "sao", "sua"],
        ["maxac", "phuthuy", "sao"],
        ["hacvuong", "chuasao"],
      ],
    },
  ];
  // Sinh tồn: đợt thứ n (từ 0). Cứ 5 đợt gặp một trùm, hạ xong thì sang bản đồ mới.
  const NHO = Object.keys(QUAI).filter((k) => !QUAI[k].trum),
    TRUM = Object.keys(QUAI).filter((k) => QUAI[k].trum),
    THU_MAP = Object.keys(BAN_DO);
  const dotSinh = (n, rn) => {
    const con = (k) => Array.from({ length: k }, () => NHO[Math.floor(rn() * Math.min(NHO.length, 3 + n))]);
    return n % 5 === 4
      ? [TRUM[((n - 4) / 5) % TRUM.length], ...con(Math.min(2, Math.floor(n / 10)))]
      : con(Math.min(5, 2 + Math.floor(n / 4)));
  };
  Object.assign(D, { QUAI, CHANG, THU_MAP, dotSinh });
})((globalThis.PMD ??= {}));
