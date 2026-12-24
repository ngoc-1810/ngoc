// Bá Vô: bản đồ, chế độ, mức máy.
((D) => {
  // Bản đồ 32 × 20 ô. Mỗi khối [loại, x, y, rộng, cao] tự có một khối đối xứng qua tâm. t: thép, g: gạch, n: nước, b: bụi cỏ.
  const BAN_DO = {
    lang: {
      ten: "Sân Làng",
      nen: ["#d9b878", "#cfab69"],
      co: "#5fa845",
      khoi: [
        ["g", 7, 2, 1, 5],
        ["g", 7, 13, 1, 5],
        ["t", 10, 9, 1, 2],
        ["b", 11, 2, 3, 2],
        ["g", 11, 5, 3, 1],
        ["b", 9, 14, 2, 3],
        ["n", 14, 9, 2, 1],
        ["g", 12, 13, 1, 3],
        ["t", 15, 5, 1, 1],
        ["b", 3, 9, 1, 2],
      ],
    },
    cang: {
      ten: "Cảng Cá",
      nen: ["#c9c3b4", "#bdb6a5"],
      co: "#3f9d78",
      khoi: [
        ["n", 9, 0, 2, 7],
        ["n", 9, 13, 2, 7],
        ["t", 13, 3, 2, 1],
        ["g", 13, 6, 1, 3],
        ["g", 6, 5, 1, 4],
        ["b", 12, 9, 2, 2],
        ["b", 6, 15, 2, 2],
        ["t", 7, 10, 1, 1],
        ["g", 13, 14, 3, 1],
        ["b", 13, 0, 3, 2],
      ],
    },
    tuyet: {
      ten: "Đèo Tuyết",
      nen: ["#e6eef5", "#d8e4ee"],
      co: "#8fc3cf",
      khoi: [
        ["t", 8, 3, 3, 1],
        ["t", 8, 3, 1, 3],
        ["g", 8, 12, 1, 4],
        ["g", 12, 7, 1, 6],
        ["b", 9, 7, 2, 2],
        ["n", 14, 2, 2, 2],
        ["b", 12, 15, 3, 2],
        ["g", 5, 7, 1, 2],
        ["t", 15, 9, 1, 1],
      ],
    },
    phe: {
      ten: "Phế Tích",
      nen: ["#b7a58c", "#aa977c"],
      co: "#7d9a3e",
      khoi: [
        ["t", 7, 6, 1, 3],
        ["g", 8, 6, 3, 1],
        ["g", 7, 12, 4, 1],
        ["t", 11, 12, 1, 2],
        ["b", 8, 7, 3, 2],
        ["g", 13, 1, 1, 4],
        ["b", 14, 6, 2, 2],
        ["n", 11, 16, 3, 2],
        ["g", 14, 10, 1, 1],
        ["b", 4, 2, 2, 2],
        ["g", 10, 2, 1, 2],
      ],
    },
    dem: {
      ten: "Phố Đèn Lồng",
      nen: ["#6d5a72", "#625067"],
      co: "#3f7f6a",
      khoi: [
        ["t", 6, 4, 2, 1],
        ["t", 6, 15, 2, 1],
        ["g", 10, 3, 2, 2],
        ["g", 10, 8, 2, 1],
        ["g", 10, 14, 2, 2],
        ["b", 12, 5, 2, 3],
        ["b", 7, 9, 1, 2],
        ["t", 14, 13, 1, 2],
        ["g", 15, 7, 1, 2],
        ["n", 14, 1, 1, 3],
      ],
    },
  };
  const CHE = {
    thanh: { ten: "Phá Thành", ta: "Phá trụ rồi hạ nhà chính của địch.", gio: 360 },
    diem: { ten: "Đấu Điểm", ta: "Đội nào hạ đủ 20 xe trước thì thắng.", gio: 240, dich: 20 },
    co: { ten: "Cướp Cờ", ta: "Lấy cờ địch mang về bệ của mình, đủ 3 lần là thắng.", gio: 300, dich: 3 },
    trum: { ten: "Săn Trùm", ta: "Cả đội giữ nhà chính qua 9 đợt, ba đợt có trùm.", gio: 0, dich: 9 },
  };
  const MUC = {
    de: { ten: "Dễ", lech: 0.3, nghi: 0.55, ky: 0.25, ne: 0 },
    vua: { ten: "Vừa", lech: 0.15, nghi: 0.32, ky: 0.55, ne: 0.25 },
    kho: { ten: "Khó", lech: 0.06, nghi: 0.18, ky: 0.9, ne: 0.6 },
    acmong: { ten: "Ác mộng", lech: 0.02, nghi: 0.1, ky: 1, ne: 0.95 },
  };
  const TEN_MAY = ["Tí", "Sửu", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi", "Dần"];
  Object.assign(D, { W: 32, H: 20, BAN_DO, CHE, MUC, TEN_MAY });
})((globalThis.BVD ??= {}));
