// Di Tích Rồng: giá mọi món phải mua. Tiền là vàng và kim cương trong bản lưu của trò, kiếm bằng cách chơi.
// Mỗi giá là [loại tiền, số]. Món không ghi ở đây là cho sẵn. Đổi giá thì chỉ sửa tệp này.
((D) => {
  D.GIA = {
    // Trứng tính theo bậc. Bậc 5 không bán: Hắc Long ở Vực Phong Ấn, Cổ Thạch Long ở Hầm Di Tích.
    trung: { 1: ["vang", 400], 2: ["vang", 2400], 3: ["kim", 120], 4: ["kim", 360] },
    ngoc: { 1: ["vang", 500], 2: ["vang", 1500], 3: ["vang", 4500], 4: ["vang", 13500], 5: ["vang", 40000] },
    // Ba loại dưới đây mua một lần là dùng mãi, cho mọi rồng và mọi đảo.
    sach: {
      noitai: ["vang", 3000],
      duong: ["vang", 3000],
      lientoc: ["vang", 4000],
      phan: ["vang", 4000],
      chuyen: ["vang", 5000],
      batkhuat: ["vang", 6000],
    },
    bo: { lua: ["vang", 5000], bang: ["vang", 5000], sam: ["vang", 7000], huyet: ["vang", 10000], vang: ["kim", 300] },
    tri: {
      nam: ["vang", 1000],
      thong: ["vang", 1000],
      hoalam: ["vang", 1400],
      sanho: ["vang", 1400],
      xehoa: ["vang", 1800],
      denlong: ["vang", 1800],
      khicau: ["vang", 2400],
      giot: ["vang", 2400],
      xuong: ["vang", 3000],
      phale: ["kim", 60],
      tuong: ["kim", 100],
    },
    vuon: { xeng: ["vang", 900], phan: ["vang", 1200], vang: ["kim", 20] }, // mỗi lần mua: 5 xẻng, 5 phân bón, 2.000 vàng
  };
})((globalThis.DRD ??= {}));
