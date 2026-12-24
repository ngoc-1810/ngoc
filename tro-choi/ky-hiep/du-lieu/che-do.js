// Bắc Nam Truyền Kỳ: quân lệnh, thế vận công riêng của từng trùm, Võ Đài, Ngũ Hành Trận, Vạn Yêu Lục.
((D) => {
  // Quân lệnh cho bốn đồng đội (và cho mình khi bật Auto): [tên, tên ngắn trên nút, lời tả]
  const QUAN_LENH = {
    tuy: ["Tuỳ ý", "Tuỳ ý", "Đồng đội tự chọn việc."],
    don: ["Dồn đòn", "Dồn đòn", "Đồng đội dồn vào địch bạn vừa nhắm."],
    giu: ["Giữ đội", "Giữ đội", "Đồng đội lo hồi máu, lá chắn trước."],
  };
  // Trùm vận công xong thì bung chiêu nào. Trùm không có tên ở đây dùng Thiên Địa Chấn.
  const VAN_TRUM = {
    samurai: "vanTram",
    phoxuong: "vanHon",
    vuacuop: "vanTram",
    tuyetvuong: "vanBang",
    cohoc: "vanLoi",
    hacvuong: "vanHon",
    quyvuong: "vanLua",
    hoalong: "vanLua",
    namde: "vanDoc",
    haivuong: "vanBang",
    thienma: "vanLoi",
  };
  // Võ Đài: [tên bậc, điểm cần, sức của đối thủ, KNB thưởng lần đầu lên bậc]
  const VO_DAI = [
    ["Vô Danh", 0, 0.7, 0],
    ["Mộc Bài", 100, 0.78, 200],
    ["Đồng Bài", 220, 0.85, 300],
    ["Ngân Bài", 360, 0.91, 400],
    ["Kim Bài", 520, 0.96, 600],
    ["Đại Hiệp", 700, 0.99, 800],
    ["Tông Sư", 900, 1.02, 1000],
    ["Minh Chủ", 1150, 1.06, 1500],
  ];
  // Vạn Yêu Lục: hạ đủ số con thì được KNB. [số con, KNB] cho quái thường và cho trùm.
  const MOC_YEU = {
    thuong: [
      [10, 60],
      [50, 150],
      [200, 400],
    ],
    trum: [
      [1, 100],
      [5, 250],
      [20, 600],
    ],
  };
  Object.assign(D, { QUAN_LENH, VAN_TRUM, VO_DAI, MOC_YEU });
})((globalThis.KHD ??= {}));
