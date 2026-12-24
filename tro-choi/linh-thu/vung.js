// Linh thú: các vùng đất. Mỗi vùng: nền, đường, nước, bụi cỏ, nhà, người, linh thú hoang. Cách đọc từng mục: xem the-gioi.js.
((root) => {
  // Cổng khai một lần ở mỗi bên: [hướng B/N/T/D, vị trí dọc cạnh, vùng bên kia]. Toạ độ và chỗ đứng khi sang tới nơi tự tính.
  const V = {
    lang: {
      ten: "Làng Khởi Nguyên",
      nen: "co",
      rong: 36,
      dai: 30,
      nhac: "lang",
      rung: 0.12,
      lien: [["B", 18, "dong"]],
      duong: [
        [2, 18, 0, 18, 25],
        [1.6, 8, 14, 28, 14],
        [1.6, 8, 22, 28, 22],
        [1.4, 8, 14, 8, 22],
        [1.4, 28, 14, 28, 22],
      ],
      nuoc: [[28.5, 26, 4.5, 2]],
      nha: [
        { x: 12, z: 8, r: 6, s: 4, kieu: "dinh", tang: 2, mai: 0x2f7a5a, ten: "Viện Linh Thú", noi: "vien" },
        { x: 22, z: 9, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
        { x: 5, z: 9, r: 5, s: 3, mai: 0x4a86d8, ten: "Kho Đồ Miễn Phí", noi: "kho" },
        { x: 10, z: 17, r: 5, s: 3, mai: 0xe0a03a, ten: "Nhà của bạn", noi: "nha" },
        { x: 22, z: 17, r: 5, s: 3, mai: 0x9a6ad0 },
      ],
      npc: [
        { x: 19.8, z: 13, mo: "mini_male_a", ao: "giaoSu", ten: "Giáo sư Trầm", noi: "giaosu" },
        {
          x: 25,
          z: 23.5,
          mo: "mini_female_c",
          ao: "baba",
          ten: "Bà Sáu",
          loi: [
            "Hồ này có người thấy bóng một con rồng xanh, nhưng là hồi bà còn trẻ.",
            "Muốn đi đâu cho nhanh thì mở Bản đồ rồi bấm tên vùng, khỏi đi bộ.",
          ],
        },
        {
          x: 10,
          z: 24,
          mo: "mini_male_f",
          ao: "baba",
          ten: "Tí",
          loi: [
            "Cỏ cao rung rung là có linh thú đó anh chị! Chạm vào nó là đánh.",
            "Con nào yếu máu, đang ngủ hay tê thì dễ bắt hơn nhiều.",
          ],
        },
      ],
    },
    dong: {
      ten: "Đồng Xanh",
      nen: "co",
      rong: 42,
      dai: 42,
      nhac: "duong",
      rung: 0.14,
      lien: [
        ["N", 18, "lang"],
        ["B", 28, "truc"],
      ],
      cap: [3, 7],
      duong: [
        [2, 18, 42, 18, 30, 28, 24, 28, 0],
        [1.4, 18, 30, 9, 26, 9, 12, 28, 10],
      ],
      nuoc: [
        [34, 33, 5, 3.4],
        [15, 17, 3, 2],
      ],
      co: [
        [11, 34, 5, 4],
        [29, 32, 3.4, 3],
        [35, 20, 4.5, 6],
        [16, 9, 4.6, 3],
        [22, 19, 3.2, 2.6],
      ],
      thu: { ongmat: 3, nhothong: 3, chimngoc: 3, cunvang: 2, nailan: 1.4, giotnuoc: 1.2 },
      dem: { doidem: 3, matroi: 1 },
      npc: [
        {
          x: 20.2,
          z: 34,
          mo: "mini_male_d",
          ao: "dauSi2",
          ten: "Bắt Bọ Nam",
          dau: [
            ["ongmat", 5],
            ["nhothong", 5],
          ],
          loi: ["Bọ của tớ mạnh nhất Đồng Xanh!"],
        },
        {
          x: 26,
          z: 26.8,
          mo: "mini_female_b",
          ao: "baba",
          ten: "Hái Hoa Lan",
          dau: [
            ["nailan", 7],
            ["chimngoc", 6],
          ],
          loi: ["Đi hái hoa mà cũng gặp đấu sĩ."],
        },
        {
          x: 30,
          z: 6,
          mo: "mini_male_b",
          ao: "dauSi",
          ten: "Chú Lái Xe",
          loi: ["Phía bắc là Trúc Lâm, có nhà thi đấu đầu tiên. Hệ Cỏ sợ Lửa, Bay và Độc."],
        },
      ],
    },
    truc: {
      ten: "Trúc Lâm Trấn",
      nen: "rung",
      rong: 38,
      dai: 32,
      nhac: "lang",
      rung: 0.2,
      lien: [
        ["N", 28, "dong"],
        ["D", 14, "rung"],
      ],
      duong: [
        [2, 28, 32, 28, 14, 38, 14],
        [1.8, 28, 20, 8, 20],
        [1.6, 12, 20, 12, 13],
      ],
      nuoc: [[6, 26, 3, 2.4]],
      nha: [
        { x: 9, z: 7, r: 7, s: 5, kieu: "dau", mai: 0x5fae4a, ten: "Nhà Thi Đấu Cỏ", noi: "gym" },
        { x: 19, z: 15, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
        { x: 13, z: 23, r: 5, s: 3, mai: 0x4a86d8, ten: "Kho Đồ Miễn Phí", noi: "kho" },
        { x: 21, z: 23, r: 5, s: 3, mai: 0xc9a24a },
      ],
      gym: {
        ten: "Trúc Mai",
        mo: "mini_female_d",
        ao: "y",
        huy: "Huy hiệu Lá Trúc",
        he: "co",
        doi: [
          ["nailan", 11],
          ["namcon", 11],
          ["namvosi", 14],
        ],
        loi: ["Tre già măng mọc. Để xem bạn là tre hay là măng!", "Bạn vươn thẳng hơn cả tre. Huy hiệu Lá Trúc là của bạn."],
      },
      npc: [
        {
          x: 31,
          z: 17,
          mo: "mini_male_e",
          ao: "cung",
          ten: "Anh Kiểm Lâm",
          loi: ["Rừng Sương ở phía đông nhiều con hệ Độc. Nhớ mở Túi lấy Thuốc Tiên, dùng bao nhiêu cũng được."],
        },
      ],
    },
    rung: {
      ten: "Rừng Sương",
      nen: "rung",
      rong: 46,
      dai: 42,
      nhac: "rung",
      rung: 0.34,
      lien: [
        ["T", 20, "truc"],
        ["D", 30, "cang"],
      ],
      cap: [9, 15],
      duong: [
        [2, 0, 20, 14, 20, 20, 10, 32, 12, 34, 30, 46, 30],
        [1.4, 14, 20, 14, 34, 34, 34],
      ],
      nuoc: [[24, 24, 4, 3]],
      co: [
        [8, 12, 4, 5],
        [26, 6, 5, 2.6],
        [40, 18, 4, 6],
        [24, 38, 7, 2.6],
        [8, 32, 4, 5],
        [40, 37, 3.6, 3],
      ],
      thu: { nhot: 3, doidem: 3, namcon: 2, ninjanhi: 1.5, tixanh: 2, phuthuy: 0.9, dabay: 0.8, ongmat: 1.5 },
      dem: { matroi: 2, sungxoan: 1.4, ninjabong: 0.5 },
      npc: [
        {
          x: 15.5,
          z: 15.5,
          mo: "mini_male_f",
          ao: "dauSi3",
          ten: "Thám Hiểm Bình",
          dau: [
            ["doidem", 12],
            ["nhot", 12],
            ["tixanh", 13],
          ],
          loi: ["Tớ đi lạc ba ngày rồi, đánh một trận cho đỡ buồn!"],
        },
        {
          x: 32,
          z: 21,
          mo: "mini_female_f",
          ao: "phap",
          ten: "Nữ Phù Thuỷ Vân",
          dau: [
            ["phuthuy", 14],
            ["namcon", 14],
          ],
          loi: ["Úm ba la, đấu với ta!"],
        },
        {
          x: 24,
          z: 32.4,
          mo: "mini_female_a",
          ao: "thich",
          ten: "Ninja Tập Sự",
          dau: [
            ["ninjanhi", 15],
            ["ninjanhi", 14],
          ],
          loi: ["Sao bạn thấy được tôi?"],
        },
      ],
    },
    cang: {
      ten: "Cảng Sóng Bạc",
      nen: "co",
      rong: 44,
      dai: 34,
      nhac: "lang",
      rung: 0.06,
      lien: [
        ["T", 14, "rung"],
        ["B", 30, "sa"],
      ],
      cap: [15, 19],
      duong: [
        [2, 0, 14, 30, 14, 30, 0],
        [1.8, 18, 14, 18, 26],
        [1.8, 8, 20, 32, 20],
        [1.6, 32, 20, 32, 27],
      ],
      nuoc: [
        [8, 31, 9, 6],
        [28, 34, 14, 5.5],
        [41, 27, 5, 9],
      ],
      co: [
        [38, 8, 3.4, 4.4],
        [8, 6, 5, 2.6],
      ],
      thu: { cuado: 3, giotnuoc: 3, echsuoi: 1, suakhong: 0.7, chimngoc: 1.5 },
      dem: { suacon: 2, doidem: 2, sobien: 0.8 },
      nha: [
        { x: 20, z: 5, r: 7, s: 5, kieu: "dau", mai: 0x3f8fd8, ten: "Nhà Thi Đấu Nước", noi: "gym" },
        { x: 8, z: 15, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
        { x: 22, z: 15, r: 5, s: 3, mai: 0x4a86d8, ten: "Kho Đồ Miễn Phí", noi: "kho" },
        { x: 23, z: 22, r: 5, s: 3, mai: 0xe08a5a },
      ],
      gym: {
        ten: "Thuyền Trưởng Hải",
        mo: "mini_male_b",
        ao: "thuySi",
        huy: "Huy hiệu Sóng Bạc",
        he: "nuoc",
        doi: [
          ["cuado", 19],
          ["suakhong", 20],
          ["echphihanh", 22],
        ],
        loi: ["Biển lặng không rèn được thuỷ thủ giỏi. Nhổ neo!", "Sóng to mà tay lái vững. Nhận lấy Huy hiệu Sóng Bạc!"],
      },
      npc: [
        {
          x: 33.6,
          z: 26,
          mo: "mini_male_c",
          ao: "nong",
          ten: "Bác Lái Đò",
          noi: "do",
          loi: ["Lên đò ra Đảo Anh Đào không? Ngoài đó toàn linh thú hiếm."],
        },
      ],
    },
    dao: {
      ten: "Đảo Anh Đào",
      nen: "dao",
      rong: 40,
      dai: 36,
      nhac: "tuyet",
      rung: 0.16,
      lien: [],
      cap: [20, 34],
      duong: [
        [2, 20, 32, 20, 20, 10, 14],
        [1.8, 20, 20, 30, 12, 30, 7],
      ],
      nuoc: [
        [20, 38, 18, 4.5],
        [2, 20, 3.5, 16],
        [38, 20, 3.5, 16],
        [24, 26, 3, 2],
      ],
      co: [
        [11, 24, 4.5, 4],
        [30, 21, 4, 5],
        [13, 7, 6, 3],
      ],
      thu: {
        caolua: 2,
        cuntuyet: 2,
        meodien: 2,
        longnhi: 1.4,
        robobay: 1.6,
        longcon: 0.8,
        echsuoi: 0.8,
        namcon: 0.8,
        sungxoan: 1.4,
        toclong: 0.8,
        tamgiac: 0.8,
      },
      dem: { matroi: 1.4, ninjabong: 0.7, saonhi: 0.6 },
      npc: [
        { x: 22, z: 30, mo: "mini_male_c", ao: "nong", ten: "Bác Lái Đò", noi: "do", loi: ["Về bến cảng hả?"] },
        {
          x: 11,
          z: 12.4,
          mo: "mini_female_e",
          ao: "giaoSu",
          ten: "Tiến Sĩ Hoa",
          dau: [
            ["caolua", 30],
            ["cuntuyet", 30],
            ["longnhi", 32],
          ],
          loi: ["Tôi nghiên cứu linh thú hiếm. Cho tôi xem bạn hiếm cỡ nào."],
        },
        { x: 30, z: 5.6, thu: "thanloc", cap: 45, ten: "Thần Lộc", noi: "than" },
      ],
    },
    sa: {
      ten: "Sa Mạc Lửa",
      nen: "cat",
      rong: 46,
      dai: 42,
      nhac: "duong",
      rung: 0.1,
      da: 0.03,
      lien: [
        ["N", 30, "cang"],
        ["D", 12, "nui"],
      ],
      cap: [19, 25],
      duong: [
        [2, 30, 42, 30, 28, 18, 24, 18, 12, 46, 12],
        [1.6, 18, 24, 8, 24],
      ],
      nuoc: [[9, 31, 4.5, 3]],
      co: [
        [38, 32, 4.4, 5],
        [28, 18, 4.4, 2.6],
        [9, 10, 5, 4],
        [38, 20, 4, 3],
        [20, 35, 4, 3],
      ],
      thu: { caolua: 2, yeutinh: 2.4, quycon: 2, tixanh: 2, sonhay: 1.2, tamgiac: 0.9, cunvang: 1.4 },
      dem: { cotnhan: 2, doidem: 1.6, soixam: 1.2 },
      nha: [
        { x: 5, z: 17, r: 7, s: 5, kieu: "dau", mai: 0xe2622c, ten: "Nhà Thi Đấu Lửa", noi: "gym" },
        { x: 21, z: 26, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Hoả Cầm",
        mo: "mini_female_f",
        ao: "phap",
        huy: "Huy hiệu Mặt Trời",
        he: "lua",
        doi: [
          ["quycon", 26],
          ["caolua", 27],
          ["hoalong", 29],
        ],
        loi: ["Cát nóng, người cũng nóng. Vào đi!", "Cháy hết mình rồi. Huy hiệu Mặt Trời thuộc về bạn."],
      },
      npc: [
        {
          x: 28.4,
          z: 33,
          mo: "mini_male_a",
          ao: "dauSi",
          ten: "Khảo Cổ Tùng",
          dau: [
            ["sonhay", 23],
            ["yeutinh", 24],
          ],
          loi: ["Đào được xương, xương còn biết nhảy!"],
        },
        {
          x: 30,
          z: 14,
          mo: "mini_female_a",
          ao: "dauSi2",
          ten: "Lữ Khách Nga",
          dau: [
            ["cunvang", 24],
            ["quycon", 25],
            ["tamgiac", 25],
          ],
          loi: ["Đổi trận đấu lấy một bình nước nhé?"],
        },
      ],
    },
    nui: {
      ten: "Núi Sấm",
      nen: "nui",
      rong: 46,
      dai: 44,
      nhac: "duong",
      rung: 0.16,
      da: 0.05,
      lien: [
        ["T", 34, "sa"],
        ["B", 34, "tuyet"],
      ],
      cap: [25, 32],
      duong: [
        [2, 0, 34, 14, 34, 22, 24, 34, 22, 34, 0],
        [1.6, 22, 24, 10, 16, 10, 10],
        [1.4, 14, 34, 34, 36],
      ],
      nuoc: [[26, 12, 3.6, 2.4]],
      co: [
        [24, 40, 6, 2.6],
        [39, 30, 4, 5],
        [18, 12, 3.6, 4],
        [40, 10, 3.6, 5],
        [8, 24, 4, 4],
      ],
      thu: { meodien: 2.4, robobay: 2.4, doidem: 1.6, yeutinh: 1.8, robocau: 0.9, toclong: 1, longnhi: 0.6 },
      dem: { matroi: 1.6, doihuyet: 1, baosam: 0.8 },
      nha: [
        { x: 7, z: 4, r: 7, s: 5, kieu: "dau", mai: 0xe8c52e, ten: "Nhà Thi Đấu Điện", noi: "gym" },
        { x: 25, z: 25, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Kỹ Sư Chớp",
        mo: "mini_male_e",
        ao: "giaoSu",
        huy: "Huy hiệu Tia Chớp",
        he: "dien",
        doi: [
          ["robonhen", 33],
          ["suakhong", 33],
          ["baosam", 34],
          ["robophao", 36],
        ],
        loi: ["Điện áp đủ rồi. Bật cầu dao!", "Chập mạch toàn hệ thống! Huy hiệu Tia Chớp đây."],
      },
      npc: [
        {
          x: 16,
          z: 35.6,
          mo: "mini_male_f",
          ao: "dauSi3",
          ten: "Leo Núi Đạt",
          dau: [
            ["yeutinh", 30],
            ["tixanh", 30],
            ["robocau", 32],
          ],
          loi: ["Lên tới đây là có nghị lực rồi đó."],
        },
        {
          x: 32.4,
          z: 14,
          mo: "mini_female_b",
          ao: "dauSi",
          ten: "Thợ Máy Thu",
          dau: [
            ["robobay", 31],
            ["robonhen", 33],
          ],
          loi: ["Robot của tôi vừa cập nhật xong."],
        },
        { x: 40, z: 38, thu: "kimlong", cap: 55, ten: "Kim Long", noi: "than" },
      ],
    },
    tuyet: {
      ten: "Đồng Tuyết",
      nen: "tuyet",
      rong: 46,
      dai: 42,
      nhac: "tuyet",
      rung: 0.2,
      da: 0.02,
      lien: [
        ["N", 34, "nui"],
        ["T", 12, "ma"],
      ],
      cap: [32, 39],
      duong: [
        [2, 34, 42, 34, 28, 20, 26, 14, 12, 0, 12],
        [1.6, 34, 28, 36, 14],
      ],
      nuoc: [[24, 14, 5, 3.4]],
      co: [
        [40, 34, 3, 5],
        [24, 35, 5, 4],
        [8, 28, 4.4, 6],
        [26, 5, 6, 2.4],
        [8, 5, 4, 2.4],
      ],
      thu: { cuntuyet: 3, dautuyet: 3, soibang: 0.7, nguoituyet: 0.6, nailan: 1.4, chimgio: 1.2 },
      dem: { sungxoan: 1.6, soixam: 1.6, huouthan: 0.7 },
      nha: [
        { x: 33, z: 8, r: 7, s: 5, kieu: "dau", mai: 0x7cc6e8, ten: "Nhà Thi Đấu Băng", noi: "gym" },
        { x: 21, z: 20, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Bạch Tuyết",
        mo: "mini_female_e",
        ao: "aoLong",
        huy: "Huy hiệu Bông Tuyết",
        he: "bang",
        doi: [
          ["dautuyet", 39],
          ["soibang", 41],
          ["nguoituyet", 42],
          ["soibang", 43],
        ],
        loi: ["Lạnh thế này mà vẫn tới, tôi thích đấy.", "Ấm lòng quá. Huy hiệu Bông Tuyết không bao giờ tan."],
      },
      npc: [
        {
          x: 32,
          z: 33,
          mo: "mini_male_d",
          ao: "aoLong",
          ten: "Vận Động Viên Khang",
          dau: [
            ["cuntuyet", 38],
            ["chimgio", 38],
            ["dautuyet", 39],
          ],
          loi: ["Trượt tuyết xong phải đấu một trận mới ấm."],
        },
        {
          x: 15.4,
          z: 17,
          mo: "mini_female_c",
          ao: "aoLong",
          ten: "Bà Đan Len",
          dau: [
            ["huouthan", 40],
            ["nguoituyet", 41],
          ],
          loi: ["Thắng bà thì bà tặng lời khen."],
        },
        { x: 25, z: 8.6, thu: "banglong", cap: 60, ten: "Băng Long", noi: "than" },
      ],
    },
    ma: {
      ten: "Nghĩa Địa Cổ",
      nen: "ma",
      rong: 44,
      dai: 40,
      nhac: "rung",
      rung: 0.2,
      da: 0.03,
      lien: [
        ["D", 12, "tuyet"],
        ["B", 12, "lua"],
      ],
      cap: [38, 45],
      duong: [
        [2, 44, 12, 30, 12, 26, 26, 12, 22, 12, 0],
        [1.6, 26, 26, 32, 32],
      ],
      nuoc: [[20, 34, 5, 2.4]],
      co: [
        [38, 22, 3.6, 5],
        [20, 13, 4, 4],
        [7, 30, 4, 5],
        [38, 34, 3.4, 3],
      ],
      thu: { matroi: 3, sonhay: 2.6, cotnhan: 1.6, phuthuy: 1.8, sungxoan: 1.6, doihuyet: 1, ninjabong: 0.4 },
      dem: { maso: 1.2, cotbinh: 1, caoma: 0.6 },
      nha: [
        { x: 29, z: 27, r: 7, s: 5, kieu: "dau", mai: 0x7a5ac8, tuong: 0xcfc8e6, ten: "Nhà Thi Đấu Ma", noi: "gym" },
        { x: 13, z: 17, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Thầy Đồ U Minh",
        mo: "mini_male_a",
        ao: "lao",
        huy: "Huy hiệu Nguyệt Ảnh",
        he: "ma",
        doi: [
          ["maso", 46],
          ["mathien", 46],
          ["cotbinh", 47],
          ["caoma", 48],
        ],
        loi: ["Suỵt. Họ đang nghe chúng ta đấy.", "Các vị ấy vỗ tay cho bạn kìa. Nhận Huy hiệu Nguyệt Ảnh đi."],
      },
      npc: [
        {
          x: 28.6,
          z: 18,
          mo: "mini_female_a",
          ao: "dao",
          ten: "Thầy Trừ Tà Liên",
          dau: [
            ["matroi", 43],
            ["cotnhan", 44],
            ["daiphap", 45],
          ],
          loi: ["Bạn là người hay ma?"],
        },
        { x: 6, z: 7, thu: "haclong", cap: 65, ten: "Hắc Long", noi: "than" },
      ],
    },
    lua: {
      ten: "Thung Lũng Rồng",
      nen: "lua",
      rong: 46,
      dai: 44,
      nhac: "duong",
      rung: 0.16,
      da: 0.05,
      lien: [
        ["N", 12, "ma"],
        ["B", 34, "dinh"],
      ],
      cap: [44, 52],
      duong: [
        [2, 12, 44, 12, 32, 24, 26, 34, 14, 34, 0],
        [1.6, 12, 32, 10, 14],
      ],
      nuoc: [],
      co: [
        [24, 36, 6, 4],
        [36, 27, 5, 5],
        [22, 14, 5, 4],
        [40, 8, 3.4, 4],
      ],
      thu: { longnhi: 2.4, toclong: 2.2, dabay: 2, tamgiac: 1.6, quydo: 1, baochua: 0.5, hoalong: 0.6 },
      dem: { doihuyet: 1.6, quyrung: 1.2, baosam: 1 },
      nha: [
        { x: 7, z: 8, r: 7, s: 5, kieu: "dau", mai: 0x5a48c0, ten: "Nhà Thi Đấu Rồng", noi: "gym" },
        { x: 14, z: 26, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Long Tướng Quân",
        mo: "mini_male_d",
        ao: "giao",
        huy: "Huy hiệu Vảy Rồng",
        he: "rong",
        doi: [
          ["dabay", 52],
          ["toclong", 53],
          ["baochua", 54],
          ["viemvuong", 56],
        ],
        loi: ["Rồng chỉ nghe lời kẻ không cúi đầu.", "Rồng của ta đã chọn đứng về phía bạn. Huy hiệu Vảy Rồng!"],
      },
      npc: [
        {
          x: 14,
          z: 36,
          mo: "mini_female_f",
          ao: "cung",
          ten: "Thợ Săn Trân",
          dau: [
            ["toclong", 50],
            ["tamgiac", 50],
          ],
          loi: ["Dấu chân này to hơn cái nhà của tôi."],
        },
        {
          x: 32.4,
          z: 20,
          mo: "mini_male_c",
          ao: "hiep",
          ten: "Đội Trưởng Quân",
          dau: [
            ["quydo", 51],
            ["hachongiap", 52],
            ["quyrung", 52],
          ],
          loi: ["Qua được tôi mới được lên Đỉnh Liên Minh."],
        },
      ],
    },
    dinh: {
      ten: "Đỉnh Liên Minh",
      nen: "thu",
      rong: 38,
      dai: 36,
      nhac: "tay",
      rung: 0.12,
      lien: [
        ["N", 19, "lua"],
        ["D", 24, "vinh"],
      ],
      duong: [
        [2.4, 19, 36, 19, 12],
        [1.8, 10, 24, 38, 24],
      ],
      nuoc: [
        [6, 12, 3, 5],
        [32, 12, 3, 5],
      ],
      nha: [
        { x: 14, z: 4, r: 10, s: 7, kieu: "thanh", mai: 0xb8403a, ten: "Đại Điện Liên Minh", noi: "gym" },
        { x: 25, z: 26, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Nhà Vô Địch Minh Anh",
        mo: "mini_female_b",
        ao: "thuLinh",
        huy: "Cúp Liên Minh",
        he: "rong",
        doi: [
          ["huouthan", 60],
          ["robophao", 61],
          ["nguoituyet", 61],
          ["caoma", 62],
          ["namde", 63],
          ["viemvuong", 65],
        ],
        loi: [
          "Tôi đã chờ người đi hết con đường này. Cho tôi xem mọi thứ bạn có!",
          "Từ hôm nay, tên bạn khắc trên cúp Liên Minh. Chúc mừng nhà vô địch mới!",
        ],
      },
      npc: [
        {
          x: 10,
          z: 22.4,
          mo: "mini_male_b",
          ao: "thuLinh",
          ten: "Thiên Vương Thạch",
          dau: [
            ["tamgiac", 57],
            ["cuada", 57],
            ["quyrung", 59],
          ],
          loi: ["Đá không nhường đường cho ai."],
        },
        {
          x: 28,
          z: 22.4,
          mo: "mini_female_d",
          ao: "tien",
          ten: "Thiên Vương Điệp",
          dau: [
            ["onggiap", 57],
            ["doihuyet", 58],
            ["chimgio", 59],
          ],
          loi: ["Nhẹ như cánh bướm, đau như ong chích."],
        },
        {
          x: 34,
          z: 26.4,
          mo: "mini_male_b",
          ao: "thuySi",
          ten: "Người Gác Biển",
          loi: [
            "Cổng phía đông ra Vịnh San Hô: bốn vùng đất nữa, bốn thủ lĩnh nữa, mạnh hơn hẳn Liên Minh.",
            "Ngoài đó có ba linh thú huyền thoại chưa ai bắt được.",
          ],
        },
      ],
    },
    // ---------- Vùng đất phía đông, sau Liên Minh ----------
    vinh: {
      ten: "Vịnh San Hô",
      nen: "bien",
      rong: 46,
      dai: 42,
      nhac: "lang",
      rung: 0.1,
      lien: [
        ["T", 22, "dinh"],
        ["B", 32, "may"],
      ],
      cap: [58, 66],
      duong: [
        [2, 0, 22, 14, 22, 24, 28, 32, 18, 32, 0],
        [1.6, 14, 22, 12, 11],
        [1.4, 24, 28, 26, 35],
      ],
      nuoc: [
        [22, 45, 25, 6],
        [45, 28, 5, 12],
        [22, 13, 4.5, 3],
      ],
      co: [
        [8, 31, 5, 4],
        [38, 10, 4.4, 5.4],
        [18, 30, 3.4, 3],
        [24, 6, 4, 2.4],
        [35, 27, 3.4, 4],
      ],
      thu: { suacon: 3, sobien: 2.4, cunxe: 2.4, cuada: 1.4, haitac: 1, suakhong: 1, chimgio: 1.2 },
      dem: { matroi: 1.6, thuyquai: 1.2, saonhi: 1 },
      nha: [
        { x: 9, z: 5, r: 7, s: 5, kieu: "dau", mai: 0x58b7e8, ten: "Nhà Thi Đấu Bay", noi: "gym" },
        { x: 4, z: 16, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Phi Công Hải Âu",
        mo: "mini_male_c",
        ao: "thuySi",
        huy: "Huy hiệu Cánh Buồm",
        he: "bay",
        doi: [
          ["chimgio", 69],
          ["ongchien", 70],
          ["hachongiap", 71],
          ["doihuyet", 71],
          ["bangsam", 73],
        ],
        loi: ["Nhà vô địch Liên Minh hả? Ở đây gió đổi chiều nhanh lắm.", "Bạn bay cao hơn tôi rồi. Huy hiệu Cánh Buồm đây!"],
      },
      npc: [
        {
          x: 28.4,
          z: 26,
          mo: "mini_female_b",
          ao: "thuySi",
          ten: "Thợ Lặn San",
          dau: [
            ["suakhong", 64],
            ["cuada", 65],
          ],
          loi: ["Dưới kia có cả một vương quốc. Trên này thì có tôi."],
        },
        {
          x: 30,
          z: 10,
          mo: "mini_male_f",
          ao: "cuong",
          ten: "Cướp Biển Hoàn Lương",
          dau: [
            ["sobien", 64],
            ["haitac", 66],
            ["haitac", 67],
          ],
          loi: ["Tôi bỏ nghề rồi, nhưng đàn em thì chưa."],
        },
        { x: 26, z: 34.4, thu: "hailong", cap: 75, ten: "Hải Long", noi: "than" },
      ],
    },
    may: {
      ten: "Nhà Máy Bỏ Hoang",
      nen: "may",
      rong: 46,
      dai: 42,
      nhac: "duong",
      rung: 0.12,
      da: 0.02,
      lien: [
        ["N", 32, "vinh"],
        ["D", 16, "keo"],
      ],
      cap: [66, 74],
      duong: [
        [2, 32, 42, 32, 30, 18, 26, 18, 16, 46, 16],
        [1.6, 18, 26, 8, 26],
        [1.6, 32, 16, 32, 9],
      ],
      nuoc: [[10, 37, 4, 2.4]],
      co: [
        [24, 35, 5, 4],
        [39, 25, 5, 5],
        [10, 10, 6, 4],
        [40, 8, 4, 3.4],
        [24, 9, 4, 3],
      ],
      thu: { xacreu: 3, ongchien: 1.4, robonhen: 2, robobay: 1.6, nhot: 1.4, gainhot: 1.4, xacdoc: 0.8 },
      dem: { matroi: 1.6, robophao: 1.2, hachongiap: 0.6 },
      nha: [
        { x: 5, z: 19, r: 7, s: 5, kieu: "dau", mai: 0x8a4fc0, ten: "Nhà Thi Đấu Độc", noi: "gym" },
        { x: 22, z: 19, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Tiến Sĩ Axit",
        mo: "mini_male_e",
        ao: "giaoSu",
        huy: "Huy hiệu Ống Nghiệm",
        he: "doc",
        doi: [
          ["gainhot", 76],
          ["onggiap", 77],
          ["maso", 78],
          ["namde", 79],
          ["xacdoc", 81],
        ],
        loi: [
          "Nhà máy này đóng cửa vì tôi. Đừng chạm vào thứ gì màu tím.",
          "Công thức của bạn hay hơn. Huy hiệu Ống Nghiệm, đã tiệt trùng.",
        ],
      },
      npc: [
        {
          x: 27,
          z: 30,
          mo: "mini_male_d",
          ao: "thuySi",
          ten: "Bảo Vệ Ca Đêm",
          dau: [
            ["robocau", 73],
            ["robophao", 74],
          ],
          loi: ["Khu vực cấm! À mà thôi, đấu một trận rồi vào."],
        },
        {
          x: 39.4,
          z: 18,
          mo: "mini_female_d",
          ao: "giaoSu",
          ten: "Kỹ Sư Phế Liệu",
          dau: [
            ["ongchien", 74],
            ["robophao", 75],
            ["hachongiap", 76],
          ],
          loi: ["Tôi nhặt từng con ốc ở đây ráp thành đội này."],
        },
        { x: 32, z: 7.6, thu: "davuong", cap: 82, ten: "Dạ Vương", noi: "than" },
      ],
    },
    keo: {
      ten: "Xứ Kẹo Ngọt",
      nen: "keo",
      rong: 46,
      dai: 42,
      nhac: "vui",
      rung: 0.12,
      lien: [
        ["T", 16, "may"],
        ["B", 30, "tinh"],
      ],
      cap: [74, 82],
      duong: [
        [2, 0, 16, 14, 16, 22, 26, 30, 20, 30, 0],
        [1.6, 22, 26, 22, 36],
        [1.6, 14, 16, 12, 9],
      ],
      nuoc: [[38, 33, 5, 4]],
      co: [
        [8, 28, 5, 6],
        [38, 12, 4.6, 6],
        [22, 9, 4, 4],
        [14, 37, 5, 2.6],
        [36, 24, 4.4, 2.6],
      ],
      thu: { nhotkeo: 3, yetidau: 1.2, cunxe: 2, choirong: 2, nhothong: 1.4, ongmat: 1.2, vuakeo: 0.8 },
      dem: { sungnhot: 2, chuacun: 1, hachongiap: 1 },
      nha: [
        { x: 9, z: 3, r: 7, s: 5, kieu: "dau", mai: 0xf08a3a, tuong: 0xfff0f6, ten: "Nhà Thi Đấu Võ", noi: "gym" },
        { x: 24, z: 29, r: 5, s: 3, kieu: "hoi", mai: 0xe0487a, tuong: 0xfff0f6, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Võ Sư Kẹo Dừa",
        mo: "mini_male_b",
        ao: "tang",
        huy: "Huy hiệu Đai Đường",
        he: "dau",
        doi: [
          ["namvosi", 84],
          ["cotbinh", 85],
          ["quydo", 85],
          ["ninjabong", 86],
          ["chuacun", 88],
        ],
        loi: ["Ăn ngọt thì phải tập nặng. Khởi động đi!", "Đòn cuối ngọt lắm! Huy hiệu Đai Đường là của bạn."],
      },
      npc: [
        {
          x: 18.6,
          z: 24,
          mo: "mini_female_e",
          ao: "tiem",
          ten: "Thợ Bánh Mì Na",
          dau: [
            ["nhotkeo", 80],
            ["vuakeo", 81],
          ],
          loi: ["Bánh của tôi biết đánh nhau, đừng cắn vội."],
        },
        {
          x: 28,
          z: 12,
          mo: "mini_male_a",
          ao: "dauSi2",
          ten: "Vua Ăn Vặt",
          dau: [
            ["yetidau", 82],
            ["chuacun", 82],
            ["vuakeo", 83],
          ],
          loi: ["Ai thua phải đãi một chầu kem."],
        },
      ],
    },
    tinh: {
      ten: "Đồng Sao Rơi",
      nen: "tinh",
      rong: 46,
      dai: 44,
      nhac: "trum",
      rung: 0.14,
      da: 0.03,
      lien: [["N", 24, "keo"]],
      cap: [82, 92],
      duong: [
        [2, 24, 44, 24, 28, 14, 20, 14, 11],
        [1.6, 24, 28, 36, 22, 36, 13],
      ],
      nuoc: [[14, 38, 3.4, 2]],
      co: [
        [8, 30, 4.6, 4.6],
        [25, 14, 5, 4.6],
        [38, 34, 4, 5],
        [41, 13, 3, 5],
        [7, 15, 3, 4],
      ],
      thu: { saonhi: 3, caotuyet: 1.4, baolua: 1.4, bangsam: 1.2, tinhlinh: 0.9, mathien: 1, dabay: 1.4, toclong: 1 },
      dem: { maso: 1.6, daiphap: 1.2, caoma: 1 },
      nha: [
        { x: 10, z: 4, r: 8, s: 6, kieu: "thanh", mai: 0x7a5ce0, ten: "Đài Thiên Văn", noi: "gym" },
        { x: 27, z: 30, r: 5, s: 3, kieu: "hoi", mai: 0xe05a4a, ten: "Trạm Hồi Sức", noi: "hoi" },
      ],
      gym: {
        ten: "Đại Sư Tinh Vân",
        mo: "mini_female_c",
        ao: "tien",
        huy: "Vương Miện Sao",
        he: "ma",
        doi: [
          ["caotuyet", 92],
          ["bangsam", 93],
          ["xacdoc", 93],
          ["echcogiap", 94],
          ["tinhlinh", 95],
          ["viemvuong", 97],
        ],
        loi: [
          "Ta đã đọc trận đấu này trên bầu trời. Có một ngôi sao ta chưa gọi được tên: bạn.",
          "Vậy ra ngôi sao đó là nhà vô địch của cả hai miền. Nhận Vương Miện Sao!",
        ],
      },
      npc: [
        {
          x: 21,
          z: 32,
          mo: "mini_female_f",
          ao: "dauSi3",
          ten: "Nhà Du Hành Vy",
          dau: [
            ["echphihanh", 88],
            ["saonhi", 88],
            ["tinhlinh", 90],
          ],
          loi: ["Tôi đáp nhầm chỗ, nhưng ở lại vì cảnh đẹp."],
        },
        {
          x: 34,
          z: 25.4,
          mo: "mini_male_f",
          ao: "dauSi",
          ten: "Thợ Săn Sao Băng",
          dau: [
            ["baolua", 89],
            ["bangsam", 90],
            ["haclong", 91],
          ],
          loi: ["Sao rơi cũng nhanh, mà tôi còn nhanh hơn."],
        },
        { x: 36, z: 11.6, thu: "tinhlong", cap: 95, ten: "Tinh Long", noi: "than" },
      ],
    },
  };
  // Câu cá: đứng cạnh nước là câu được. Loài và cơ hội; vùng không có cấp riêng thì theo CAP_CAU.
  const CAU = { giotnuoc: 4, cuado: 3, echsuoi: 2, suakhong: 1, cuada: 0.8, echphihanh: 0.8, thuyquai: 0.5 },
    CAP_CAU = { lang: [3, 6], truc: [8, 12], dinh: [55, 60] };
  // Bơi dưới nước, gặp khi cưỡi thú hệ Nước. Đủ cấp tiến hoá thì gặp luôn dạng đã tiến hoá.
  const LUOT = { giotnuoc: 3, suacon: 3, cuado: 2, sobien: 1.4, echsuoi: 1 };
  // Một ngày trong game dài 24 phút thật và chạy theo giờ chung, nên ai mở game cũng thấy cùng một lúc sáng, tối.
  const gio = (ms) => (ms / 6e4) % 24,
    toiTroi = (ms) => {
      const g = gio(ms);
      return Math.max(0, Math.min(1, g < 12 ? (7 - g) / 2 : (g - 17) / 2));
    },
    laDem = (ms) => {
      const g = gio(ms);
      return g < 6 || g >= 18;
    };
  const { noiVung, ngau } = root.TheGioi || require("../the-gioi.js"),
    { toi, cho, keTiep } = noiVung(V);
  // Mỗi ngày thật có một loài kéo đàn tới một vùng vốn không có nó. ds: các loài được chọn.
  function danNgay(ngay, ds) {
    const rn = ngau(ngay * 7919),
      vung = Object.keys(V).filter((v) => V[v].thu),
      v = vung[Math.floor(rn() * vung.length)],
      l = ds.filter((l) => !V[v].thu[l] && !V[v].dem[l]);
    return { v, l: l[Math.floor(rn() * l.length)] };
  }
  // Cơ hội gặp từng loài trong cỏ ở vùng ma: đêm thì hơn nửa là loài ban đêm, ngày kéo đàn thì hơn một phần ba là loài kéo đàn.
  // hop(l): loài hợp với thời tiết lúc đó, dễ gặp hơn 2,5 lần.
  function thuCo(ma, toi, dan, hop) {
    const v = V[ma],
      ra = {},
      tong = (o) => Object.values(o).reduce((a, n) => a + n, 0),
      them = (o, k) => {
        const t = tong(o);
        for (const l in o) ra[l] = (ra[l] || 0) + (o[l] / t) * k;
      };
    them(v.thu, toi ? 0.45 : 1);
    if (toi) them(v.dem, 0.55);
    if (hop) {
      for (const l in ra) if (hop(l)) ra[l] *= 2.5;
      const t = tong(ra);
      for (const l in ra) ra[l] /= t;
    }
    if (dan?.v === ma) them({ [dan.l]: 1 }, 0.6);
    return ra;
  }
  // Thời tiết từng vùng, cứ 8 phút thật đổi một lần, tính từ giờ chung nên máy nào cũng thấy giống nhau.
  const KHI = {
    co: ["", "", "", "nang", "mua"],
    rung: ["", "", "mua", "mua", "nang"],
    dao: ["", "", "nang", "mua"],
    cat: ["", "cat", "cat", "nang"],
    nui: ["", "", "mua", "cat", "tuyet"],
    tuyet: ["", "tuyet", "tuyet", "tuyet"],
    ma: ["", "", "mua", "mua"],
    lua: ["", "", "nang", "nang", "cat"],
    bien: ["", "mua", "mua", "nang"],
    may: ["", "", "mua", "nang", "tuyet"],
    keo: ["", "", "nang", "tuyet"],
    tinh: ["", "", "cat", "tuyet"],
  };
  function troi(ma, ms) {
    const ds = KHI[V[ma].nen];
    return ds && V[ma].thu ? ds[Math.floor(ngau(Math.floor(ms / 48e4) * 7919 + THU_TU.indexOf(ma) * 104729)() * ds.length)] : "";
  }
  const THU_TU = ["lang", "dong", "truc", "rung", "cang", "dao", "sa", "nui", "tuyet", "ma", "lua", "dinh", "vinh", "may", "keo", "tinh"];
  // Bốc một loài theo cơ hội ghi trong bảng o, t từ 0 tới 1.
  function boc(o, t) {
    t *= Object.values(o).reduce((a, n) => a + n, 0);
    return Object.keys(o).find((l) => (t -= o[l]) < 0) || Object.keys(o)[0];
  }
  const trumNgay = (ngay, ds) => ds[Math.floor(ngau(ngay * 104729)() * ds.length)]; // linh thú khổng lồ của ngày
  const api = { V, CAU, LUOT, CAP_CAU, toi, cho, keTiep, THU_TU, gio, toiTroi, laDem, danNgay, trumNgay, thuCo, troi, boc };
  if (typeof module === "object") module.exports = api;
  else root.LTV = api;
})(globalThis);
