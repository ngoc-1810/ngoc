// Solo: luật lạ (đổi vài con số của cả trận) và phúc lộc của chế độ Trụ đài. Chạy được trong Node.
((D) => {
  // roi: rơi nhanh bao nhiêu lần, sat: sát thương, toc: tốc độ đi, khi: khí tự đầy mỗi khung.
  D.LA = {
    nhe: { ten: "Đêm nhẹ bẫng", ta: "Ai cũng nhảy cao, rơi chậm.", roi: 0.6 },
    khi: { ten: "Chuông gọi khí", ta: "Khí của hai bên tự đầy dần.", khi: 0.3 },
    dau: { ten: "Đòn thấu xương", ta: "Mọi đòn đau gấp rưỡi.", sat: 1.5 },
    nhanh: { ten: "Trống giục", ta: "Hai bên chạy nhanh hơn một phần ba.", toc: 1.34 },
  };
  // Tên số giống trang bị (trang-bi.js), thêm: tron nới nhịp đỡ trọn mấy khung, chay đòn thường làm cháy mấy khung, hoi hồi thêm máu sau mỗi tầng.
  D.PHUC = {
    vuot: { ten: "Vuốt Đồng", ta: "Mọi đòn đau thêm 7%.", hinh: "da", mau: "#8fa3ad", sat: 0.07 },
    gao: { ten: "Bát Gạo Mới", ta: "Thêm 10% máu.", hinh: "toi", mau: "#9a8a45", mau_: 0.1 },
    gio: { ten: "Gió Đồng", ta: "Chạy nhanh hơn 8%.", hinh: "guoc", mau: "#b5703a", toc: 0.08 },
    ngan: { ten: "Tiếng Ngân", ta: "Nhận khí nhanh hơn 18%.", hinh: "chuong", mau: "#e5a823", khi: 0.18 },
    la: { ten: "Lá Dấu", ta: "Hồi máu bằng 3% sát thương đánh ra.", hinh: "tui", mau: "#4d7a4a", hut: 0.03 },
    nam: { ten: "Nắm Tay Chai", ta: "Bốn nhát đánh thường đau thêm 14%.", hinh: "vong", mau: "#cfd3da", thuong: 0.14 },
    ban: { ten: "Bạn Đường", ta: "Gọi trợ chiến lại nhanh hơn 14%.", hinh: "tuva", mau: "#e9d8b0", tro: 0.14 },
    dau: { ten: "Dầu Đầy Đèn", ta: "Biến hình lâu hơn 25%.", hinh: "den", mau: "#f2642b", hien: 0.25 },
    nhip: { ten: "Tai Thính", ta: "Nhịp đỡ trọn rộng thêm 2 khung.", hinh: "khien", mau: "#c98b4a", tron: 2 },
    lua: { ten: "Mồi Lửa", ta: "Bốn nhát đánh thường làm địch cháy.", hinh: "phao", mau: "#c8402f", chay: 60 },
    nuoc: { ten: "Nước Giếng Đình", ta: "Sau mỗi tầng hồi thêm 8% máu.", hinh: "bau", mau: "#d59a3a", hoi: 0.08 },
  };
  D.DSPHUC = Object.keys(D.PHUC);
  const PHUC_MAX = 4, // mỗi thứ nhận tối đa mấy lần
    HOI = 0.4; // qua một tầng thì hồi từng này máu
  // Cộng các phúc lộc đã nhận thành một bộ số cho luat.js.
  const gopPhuc = (ds) => {
    const p = {};
    for (const m of ds) for (const [k, v] of Object.entries(D.PHUC[m] || {})) if (typeof v === "number") p[k] = (p[k] || 0) + v;
    return p;
  };
  // Ba thứ để chọn sau khi qua tầng.
  const moiPhuc = (ds, rn) => {
    const con = D.DSPHUC.filter((m) => ds.filter((x) => x === m).length < PHUC_MAX && !(D.PHUC[m].chay && ds.includes(m)));
    return Array.from({ length: Math.min(3, con.length) }, () => con.splice(Math.floor(rn() * con.length), 1)[0]);
  };
  // Đối thủ ở tầng n (từ 1): mỗi năm tầng gặp một chủ đài to khoẻ, có sẵn khí.
  function tang(n, rn, tranh) {
    const chu = n % 5 === 0,
      chon = (ds) => ds[Math.floor(rn() * ds.length)],
      id = chon(D.DS.filter((k) => k !== tranh)),
      la = Object.keys(D.LA);
    return {
      n,
      chu,
      dich: id,
      tro: chon(D.DS.filter((k) => k !== id)),
      do: n < 3 ? [] : n < 6 ? [chon(D.DSDO)] : [chon(D.DSDO), chon(D.DSDO)],
      kho: Math.min(1.2, 0.04 + n * 0.06),
      phuc: {
        mau_: Math.min(0.9, (n - 1) * 0.02 - Math.max(0, 0.24 - n * 0.06)) + (chu ? 0.1 : 0),
        sat: Math.min(0.6, (n - 1) * 0.015),
        dau: chu ? 100 : 0,
      },
      la: n > 2 && n % 3 === 0 ? chon(la) : "",
    };
  }
  D.TRU = { HOI, PHUC_MAX, gopPhuc, moiPhuc, tang };
})((globalThis.LDD ??= {}));
