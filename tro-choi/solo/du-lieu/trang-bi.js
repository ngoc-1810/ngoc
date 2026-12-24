// Mười hai món trang bị của Solo, mỗi võ sĩ đeo hai món. Món nào cũng mở sẵn.
// Số là phần cộng thêm: sat sát thương, thuong đòn thường, mau máu, toc tốc độ, khi khí nhận được, do bớt vỡ thế khi đỡ,
// tro hồi trợ chiến, hien hiện thân lâu hơn, hut hút máu. dau: khí có sẵn đầu hiệp. phao: lướt để lại pháo. bua: một lần mỗi trận không gục.
((D) => {
  D.DO = {
    da: { ten: "Đá Mài", ta: "Mọi đòn đau thêm 8%.", hinh: "da", mau: "#8fa3ad", sat: 0.08 },
    toi: { ten: "Áo Tơi Lá", ta: "Thêm 9% máu.", hinh: "toi", mau: "#9a8a45", mau_: 0.09 },
    guoc: { ten: "Guốc Mộc", ta: "Chạy nhanh hơn 14%.", hinh: "guoc", mau: "#b5703a", toc: 0.14 },
    voi: { ten: "Bầu Nước Vối", ta: "Đầu mỗi hiệp có sẵn một vạch khí.", hinh: "bau", mau: "#d59a3a", dau: 100 },
    chuong: { ten: "Chuông Đồng", ta: "Nhận khí nhanh hơn 28%.", hinh: "chuong", mau: "#e5a823", khi: 0.28 },
    khien: {
      ten: "Khiên Mây Đan",
      ta: "Đỡ lâu vỡ hơn gần gấp đôi, đỡ mất nửa máu so với thường.",
      hinh: "khien",
      mau: "#c98b4a",
      do: 0.45,
    },
    tuva: { ten: "Tù Và Sừng", ta: "Gọi trợ chiến lại sau 6 giây thay vì 10 giây.", hinh: "tuva", mau: "#e9d8b0", tro: 0.4 },
    vong: { ten: "Vòng Bạc", ta: "Bốn nhát đánh thường đau thêm 18%.", hinh: "vong", mau: "#cfd3da", thuong: 0.18 },
    den: { ten: "Đèn Dầu", ta: "Hiện thân lâu hơn 45%.", hinh: "den", mau: "#f2642b", hien: 0.45 },
    thuoc: { ten: "Túi Lá Thuốc", ta: "Đánh trúng thì hồi máu bằng 7% sát thương.", hinh: "tui", mau: "#4d7a4a", hut: 0.07 },
    phao: { ten: "Pháo Tép", ta: "Lướt đi thì để lại một chùm pháo nổ.", hinh: "phao", mau: "#c8402f", phao: 1 },
    bua: { ten: "Bùa Giấy Đỏ", ta: "Một lần mỗi trận: đáng lẽ gục thì còn một chút máu và bật ra.", hinh: "bua", mau: "#d23c4b", bua: 1 },
  };
  D.DSDO = Object.keys(D.DO);
})((globalThis.LDD ??= {}));
