// Di Tích Rồng: giá mọi món phải mua. Tiền là vàng và kim cương trong bản lưu của trò, kiếm bằng cách chơi.
// Mỗi giá là [loại tiền, số]. Món không ghi ở đây là cho sẵn. Đổi giá thì chỉ sửa tệp này.
((D) => {
  D.GIA = {
    // Trứng tính theo bậc. Bậc 5 không bán: Hắc Long ở Vực Phong Ấn, Cổ Thạch Long ở Hầm Di Tích.
    trung: { 1: ["vang", 400], 2: ["vang", 1200], 3: ["kim", 60], 4: ["kim", 180] },
    ngoc: { 1: ["vang", 250], 2: ["vang", 750], 3: ["vang", 2250], 4: ["vang", 6750], 5: ["vang", 20000] },
    // Ba loại dưới đây mua một lần là dùng mãi, cho mọi rồng và mọi đảo.
    sach: {
      noitai: ["vang", 1500],
      duong: ["vang", 1500],
      lientoc: ["vang", 2000],
      phan: ["vang", 2000],
      chuyen: ["vang", 2500],
      batkhuat: ["vang", 3000],
    },
    bo: { lua: ["vang", 2500], bang: ["vang", 2500], sam: ["vang", 3500], huyet: ["vang", 5000], vang: ["kim", 150] },
    tri: {
      nam: ["vang", 500],
      thong: ["vang", 500],
      hoalam: ["vang", 700],
      sanho: ["vang", 700],
      xehoa: ["vang", 900],
      denlong: ["vang", 900],
      khicau: ["vang", 1200],
      giot: ["vang", 1200],
      xuong: ["vang", 1500],
      phale: ["kim", 30],
      tuong: ["kim", 50],
    },
    vuon: { xeng: ["vang", 600], phan: ["vang", 800], vang: ["kim", 10] }, // mỗi lần mua: 5 xẻng, 5 phân bón, 2.000 vàng
  };
})((globalThis.DRD ??= {}));
