// Linh Thú: thời tiết. Ngoài đồng đổi theo vùng và theo giờ, trong trận thì gọi được bằng chiêu.
((D) => {
  // manh/yeu: hệ của chiêu đau thêm 40% hay chỉ còn 60%. chac: chiêu hệ này không trượt. thu: hệ được thêm 30% Thủ.
  // dau: cuối mỗi lượt con nào không thuộc hệ này thì mất 1/16 máu. keo: hệ của linh thú hay ra cỏ lúc đó.
  const TROI = {
    nang: { ten: "Nắng Gắt", manh: "lua", yeu: "nuoc", chac: "co", keo: ["lua", "co"], mau: "#e8871c" },
    mua: { ten: "Mưa", manh: "nuoc", yeu: "lua", chac: "dien", keo: ["nuoc", "dien"], mau: "#2f7fd0" },
    cat: { ten: "Bão Cát", chac: "dat", thu: "dat", dau: "dat", keo: ["dat", "dau"], mau: "#a87432" },
    tuyet: { ten: "Tuyết Rơi", chac: "bang", thu: "bang", dau: "bang", keo: ["bang"], mau: "#3a9cc4" },
  };
  const LUOT_TROI = 5; // chiêu gọi thời tiết giữ được mấy lượt
  Object.assign(D.CHIEU, {
    goinang: ["Gọi Nắng", "lua", 0, 100, { troi: "nang" }],
    goimua: ["Gọi Mưa", "nuoc", 0, 100, { troi: "mua" }],
    tungcat: ["Tung Cát", "dat", 0, 100, { troi: "cat" }],
    ractuyet: ["Rắc Tuyết", "bang", 0, 100, { troi: "tuyet" }],
  });
  Object.assign(D, { TROI, LUOT_TROI });
})((globalThis.LTD ??= {}));
