// Di Tích Rồng: số liệu của hai lối chơi Giữ Tổ Rồng và Đấu Ngọc. Luật ở luat-to.js và luat-ngoc.js.
((D) => {
  // ---------- Giữ Tổ Rồng: bầy rồng hoang theo đường mòn tới cướp trứng, đặt rồng của mình lên ụ đá để chặn ----------
  // x, y: chỗ trên bản đồ viễn chinh. trung: số trứng. khi: long khí đầu trận.
  // gia: long khí để đặt, lên bậc 2, lên bậc 3. he, xa: sức đánh và tầm của từng bậc. qua: mỗi ngày mấy lần thắng đủ vàng.
  const TO = {
    ten: "Giữ Tổ Rồng",
    x: 165,
    y: 455,
    man: 30,
    trung: 10,
    khi: 130,
    gia: [50, 60, 110],
    he: [1, 1.6, 2.5],
    xa: [1, 1.1, 1.22],
    nghi: 9, // giây nghỉ trước mỗi đợt
    qua: 3,
  };
  // Mỗi tộc một kiểu đánh. xa: tầm. nhip: mấy giây một đòn. he: sức so với sức đánh của rồng.
  // no: nổ lan mấy điểm. nhay: trúng mấy con. cham: làm chậm mấy giây. bang: phần trăm đóng băng. chay: cháy mấy giây. giup: rồng đứng gần đánh mạnh thêm.
  const KIEU_TO = {
    cay: { xa: 235, nhip: 1, he: 1.05, cham: 2, ta: "Làm chậm" },
    dat: { xa: 195, nhip: 1.7, he: 1.6, no: 95, ta: "Nổ lan rộng" },
    sam: { xa: 240, nhip: 1.2, he: 0.95, nhay: 3, ta: "Sét nhảy ba con" },
    lua: { xa: 215, nhip: 1.3, he: 0.85, no: 75, chay: 3, ta: "Đốt cả đám" },
    bang: { xa: 230, nhip: 1.4, he: 1.15, cham: 1.2, bang: 30, ta: "Có lúc đóng băng" },
    sang: { xa: 265, nhip: 0.85, he: 0.9, giup: 0.25, ta: "Rồng đứng gần mạnh thêm 25%" },
    toi: { xa: 330, nhip: 1.3, he: 2, ta: "Bắn xa, nhắm con khoẻ nhất" },
  };
  // Tốc độ và máu của kẻ cướp theo dáng người.
  const CUOP = { bon: [70, 1], ran: [82, 0.9], ca: [76, 1], chim: [112, 0.65], rua: [48, 1.8] };
  // Khung 1600 × 900. duong: đường mòn, điểm cuối là tổ. u: các ụ đá đặt rồng.
  const BAN_TO = [
    {
      nen: "co",
      duong: [
        [-60, 210],
        [330, 200],
        [560, 330],
        [430, 560],
        [560, 740],
        [860, 720],
        [960, 480],
        [900, 260],
        [1180, 180],
        [1390, 330],
        [1370, 560],
      ],
      u: [
        [300, 360],
        [660, 510],
        [745, 330],
        [1130, 345],
        [1110, 610],
        [720, 580],
        [1220, 480],
      ],
    },
    {
      nen: "lua",
      duong: [
        [-60, 700],
        [260, 720],
        [420, 520],
        [300, 300],
        [540, 170],
        [800, 300],
        [780, 560],
        [980, 740],
        [1240, 640],
        [1240, 400],
        [1420, 270],
      ],
      u: [
        [230, 520],
        [450, 350],
        [580, 440],
        [650, 640],
        [930, 420],
        [1000, 580],
        [1090, 430],
      ],
    },
    {
      nen: "tuyet",
      duong: [
        [-60, 440],
        [220, 420],
        [420, 220],
        [700, 230],
        [760, 440],
        [540, 600],
        [660, 760],
        [1000, 730],
        [1080, 500],
        [1040, 280],
        [1290, 190],
        [1430, 390],
      ],
      u: [
        [330, 420],
        [560, 340],
        [600, 480],
        [870, 330],
        [820, 600],
        [930, 500],
        [1210, 390],
      ],
    },
  ];

  // ---------- Đấu Ngọc: đổi chỗ hai viên kề nhau, xếp ba viên cùng màu thì rồng tộc ấy ra đòn ----------
  // hoiTim: ba viên tim hồi mấy phần máu đội. dot: mấy đợt địch mỗi tầng. thanQuy: tầng thưởng trứng Thần Quy Long.
  const NGOC_DAU = { ten: "Đấu Ngọc", x: 1225, y: 545, rong: 7, cao: 6, hoiTim: 0.07, dot: 3, thanQuy: 15 };
  // Chiêu của từng tộc trong Đấu Ngọc. st: sức đánh lên mọi địch, don: lên một địch, hoi: phần máu đội, cho: địch chậm thêm mấy lượt, che: mấy lượt chỉ chịu 40% đòn, tim: đổi mấy viên thành tim.
  const CHIEU_NGOC = {
    cay: { don: 2.5, hoi: 0.2, ta: "Hồi 20% máu" },
    dat: { st: 1.2, che: 3, ta: "Che cả đội ba lượt" },
    sam: { don: 5.5, ta: "Giáng sét một địch" },
    lua: { st: 2.4, ta: "Đốt mọi địch" },
    bang: { st: 1.3, cho: 2, ta: "Địch chậm hai lượt" },
    sang: { don: 1.5, hoi: 0.1, tim: 6, ta: "Hoá sáu viên thành tim" },
    toi: { don: 4.2, hoi: 0.1, ta: "Hút máu một địch" },
  };
  Object.assign(D, { TO, KIEU_TO, CUOP, BAN_TO, NGOC_DAU, CHIEU_NGOC });
})((globalThis.DRD ??= {}));
