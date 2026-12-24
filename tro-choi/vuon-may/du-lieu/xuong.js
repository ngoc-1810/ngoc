// Khu Vườn: nhà xưởng và món làm ra.
((D) => {
  // Máy và món: [tên máy, màu mái, màu tường, món]. Món: [tên, nguyên liệu, lâu, vàng, kiểu vẽ, màu]
  const MAY = {
    dau: [
      "Lò Tinh Dầu",
      "#e0588a",
      "#ffe6ee",
      {
        ddhong: ["Dầu hoa hồng", { hong: 3 }, 40, 22, "chai", "#f0476b"],
        ddoai: ["Dầu oải hương", { oaihuong: 3 }, 120, 78, "chai", "#9a6be0"],
        ddtulip: ["Dầu tulip", { tulip: 2, chanh: 2 }, 600, 270, "chai", "#ff5f8f"],
      },
    ],
    ep: [
      "Máy Ép Trái Cây",
      "#ff8f2e",
      "#fff0d6",
      {
        neptao: ["Nước táo", { tao: 3 }, 50, 32, "coc", "#ffc04a"],
        nepcam: ["Nước cam", { cam: 2, chanh: 1 }, 200, 105, "coc", "#ff8a1f"],
        nepnho: ["Nước nho", { nho: 2, dau: 2 }, 700, 335, "coc", "#7a3fb0"],
      },
    ],
    vai: [
      "Khung Dệt",
      "#4f8fe0",
      "#e4f0ff",
      {
        vaitrang: ["Vải bông", { bong: 4 }, 70, 55, "vai", "#f4f7ff"],
        vaitim: ["Lụa tím", { bong: 3, oaihuong: 2 }, 220, 95, "vai", "#b48cf0"],
        vaimay: ["Lụa mây", { bong: 4, lan: 1 }, 900, 290, "vai", "#8fd0ff"],
      },
    ],
    banh: [
      "Lò Bánh",
      "#b5633a",
      "#fff1dc",
      {
        banhdau: ["Bánh dâu", { dau: 2, tao: 1 }, 110, 68, "banh", "#ff6f86"],
        banhchanh: ["Bánh chanh", { chanh: 3, lua: 1 }, 260, 130, "banh", "#ffe04a"],
        banhtao: ["Bánh đào tiên", { dao: 2, lua: 2 }, 800, 370, "banh", "#ffb0a0"],
      },
    ],
    tra: [
      "Nhà Trà",
      "#3f9a5a",
      "#ecfbe6",
      {
        trache: ["Trà xanh", { che: 3 }, 90, 100, "tra", "#6fbf4a"],
        tracuc: ["Trà hoa cúc", { cuc: 2, che: 1 }, 240, 155, "tra", "#ffd23f"],
        trasen: ["Trà sen", { sen: 2, che: 2 }, 700, 270, "tra", "#ff86ad"],
      },
    ],
    nen: [
      "Xưởng Nến",
      "#8a5fd0",
      "#f3eaff",
      {
        nenhd: ["Nến hướng dương", { huongduong: 2 }, 130, 85, "nen", "#ffc21f"],
        nenhong: ["Nến hồng cúc", { hong: 4, cuc: 1 }, 280, 90, "nen", "#ff8fb0"],
        nensao: ["Nến ánh sao", { saobang: 1, huongduong: 2 }, 900, 400, "nen", "#ffe04a"],
      },
    ],
    keo: [
      "Tiệm Kẹo",
      "#ff6fa8",
      "#fff0f7",
      {
        keodau: ["Kẹo dâu", { dau: 3 }, 100, 85, "keo", "#ff5470"],
        keocam: ["Kẹo cam chanh", { cam: 2, chanh: 2 }, 260, 130, "keo", "#ffa52e"],
        keocv: ["Kẹo cầu vồng", { cauvong: 1, dau: 2 }, 1200, 540, "keo", "#c58bff"],
      },
    ],
    hoa: [
      "Tiệm Hoa",
      "#ffb52e",
      "#fffbe3",
      {
        bohong: ["Bó hồng", { hong: 5 }, 60, 35, "bo", "#f0476b"],
        bohd: ["Bó hướng dương", { huongduong: 2, cuc: 1 }, 260, 140, "bo", "#ffc21f"],
        bomai: ["Cành mai Tết", { mai: 3 }, 500, 175, "bo", "#ffd21f"],
        botien: ["Bó hoa tiên", { sen: 1, tulip: 2, lan: 1 }, 1000, 560, "bo", "#8fb8ff"],
      },
    ],
  };
  MAY.che = [
    "Quán Chè",
    "#2fa39a",
    "#eafff8",
    {
      chebap: ["Chè bắp", { bap: 3 }, 120, 88, "che", "#ffd84a"],
      cheduahau: ["Chè dưa hấu", { duahau: 2, dau: 1 }, 420, 168, "che", "#ff5a63"],
      chethanhlong: ["Chè thanh long", { thanhlong: 2, sen: 1 }, 950, 340, "che", "#f0468f"],
    },
  ];
  MAY.bep = [
    "Bếp Làng",
    "#c2452e",
    "#fff3dd",
    {
      supbi: ["Súp bí đỏ", { bido: 2, bap: 1 }, 600, 245, "to", "#ff9a3a"],
      ngoxao: ["Ớt xào bắp", { ot: 3, bap: 2 }, 180, 108, "to", "#ff6a3a"],
      xoi: ["Xôi nếp sen", { lua: 3, sen: 1 }, 380, 215, "to", "#fff0b0"],
    },
  ];
  // Hai xưởng phải mở bằng vàng, giá ở gia.js
  MAY.kem = [
    "Tiệm Kem",
    "#5ab8e8",
    "#f4fcff",
    {
      kembap: ["Kem bắp", { bap: 2, dau: 1 }, 160, 100, "kem", "#ffe07a"],
      kemxoai: ["Kem xoài", { xoai: 2, chanh: 1 }, 800, 330, "kem", "#ffb92e"],
      kemtuyet: ["Kem tuyết liên", { tuyet: 1, dau: 2 }, 1400, 580, "kem", "#cfeaff"],
    },
  ];
  MAY.long = [
    "Xưởng Đèn Lồng",
    "#d8452e",
    "#fff0d0",
    {
      denca: ["Đèn cá chép", { carot: 3, lua: 1 }, 180, 122, "den", "#ff8a2e"],
      dennam: ["Đèn nấm", { nam: 3 }, 240, 160, "den", "#46cfc0"],
      densao: ["Đèn ông sao", { saobang: 1, nam: 2 }, 1100, 480, "den", "#ff5a48"],
    },
  ];
  const MON = {};
  for (const m in MAY) for (const k in MAY[m][3]) MON[k] = [...MAY[m][3][k], m];
  Object.assign(D, { MAY, MON });
})((globalThis.VMD ??= {}));
