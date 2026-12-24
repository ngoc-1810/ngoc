// Linh Thú: vật cho linh thú giữ.
((D) => {
  // Vật giữ: mỗi con mang một món, tự có tác dụng trong trận. [tên, lời tả, biểu tượng]
  const VAT = {
    dai: ["Đai Lực", "Đánh đau thêm 15%.", "dai"],
    giap: ["Áo Da Dày", "Bớt 15% sát thương phải chịu.", "giap"],
    giay: ["Giày Gió", "Tốc độ thêm 25%.", "giay"],
    mong: ["Quả Mọng", "Máu xuống dưới nửa thì ăn ngay, hồi 30%. Một lần mỗi trận.", "hoiMau"],
    com: ["Cơm Nắm", "Cuối mỗi lượt hồi 6% máu.", "keo"],
    khan: ["Khăn Dũng Cảm", "Đang đầy máu thì không bị hạ gục bởi một đòn. Một lần mỗi trận.", "day"],
    kinh: ["Kính Ngắm", "Cứ ba đòn thì một đòn chí mạng.", "mat"],
    nanh: ["Nanh Hút", "Hồi lại 20% sát thương gây ra.", "huViet"],
    gai: ["Vỏ Gai", "Ai đánh trúng thì mất 10% máu của chính họ.", "gai"],
    chuong: ["Chuông Trong", "Không bị bỏng, độc, tê, ngủ, đóng băng.", "giai"],
    lieu: ["Ngọc Liều", "Đánh đau thêm 35%, mỗi lần đánh mất 7% máu.", "ngoc"],
    lang: ["Lăng Kính", "Chiêu khắc hệ đau thêm 40%.", "da"],
  };
  Object.assign(D, { VAT });
})((globalThis.LTD ??= {}));
