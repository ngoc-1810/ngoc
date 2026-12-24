// Mức khó của đảo, màu da và bản năng (việc đời con vật tự muốn làm).

// doi: tốc độ đói và khát. dau: đòn của thú máy lên người chơi. thay: thú dữ nhìn xa hơn hay kém đi. thuong: số nhân hổ phách. Chơi cùng bạn thì luôn là "hoang".
const DAO = {
  hien: {
    ten: "Đảo hiền",
    mo: "Lâu đói, thú dữ kém tinh và đánh nhẹ hơn. Hổ phách nhận được bớt 30%.",
    doi: 0.75,
    dau: 0.6,
    thay: 0.75,
    thuong: 0.7,
  },
  hoang: { ten: "Đảo hoang", mo: "Đảo như vốn có.", doi: 1, dau: 1, thay: 1, thuong: 1 },
  du: {
    ten: "Đảo dữ",
    mo: "Mau đói mau khát, thú dữ tinh mắt và đánh đau hơn. Hổ phách nhận được thêm 60%.",
    doi: 1.25,
    dau: 1.35,
    thay: 1.25,
    thuong: 1.6,
  },
};

// Màu da chỉ đổi hình, không đổi sức. mau: nhân vào màu gốc, bao: giữ lại bao nhiêu độ tươi, nen: cộng thêm cho sáng.
const MAU_DA = {
  goc: { ten: "Tự nhiên", mau: [1, 1, 1], bao: 1, nen: 0 },
  tro: { ten: "Xám tro", mau: [0.86, 0.9, 0.96], bao: 0.18, nen: 0 },
  reu: { ten: "Rêu rừng", mau: [0.66, 0.94, 0.5], bao: 0.5, nen: 0 },
  cat: { ten: "Cát vàng", mau: [1.42, 1.16, 0.72], bao: 0.55, nen: 0.015 },
  gach: { ten: "Đỏ gạch", mau: [1.5, 0.66, 0.46], bao: 0.6, nen: 0 },
  lam: { ten: "Lam đêm", mau: [0.5, 0.74, 1.35], bao: 0.35, nen: 0 },
  den: { ten: "Hắc tố", mau: [0.26, 0.25, 0.27], bao: 0.35, nen: 0 },
  bach: { ten: "Bạch tạng", mau: [1.5, 1.42, 1.34], bao: 0.12, nen: 0.16 },
};

// Bản năng: mỗi lúc một việc. can: số lần hay số mét phải đủ. tien: hổ phách. hop(L, con, boi): loài đó, lúc đó có làm được không. boi: { mang, dem }.
const san = (L) => L.an !== "co" && L.nang > 3;
const BAN_NANG = {
  uong: { ten: "Uống no nước ngọt", can: 1, tien: 20 },
  no: { ten: "Ăn cho thật no", can: 1, tien: 20 },
  mon: { ten: "Ăn đủ ba món ưa thích", can: 3, tien: 45 },
  tru: { ten: "Tìm tới một chỗ trú", can: 1, tien: 25, hop: (L, c) => c.lon < 0.6 },
  di: { ten: "Đi xa thêm 500 m", can: 500, tien: 30, hop: (L) => L.nang > 20 },
  dicu: { ten: "Tới vùng di cư", can: 1, tien: 40, hop: (L) => L.nang > 20 },
  nui: { ten: "Leo lên vùng núi đá", can: 1, tien: 40, hop: (L) => !L.boi && L.nang > 20 },
  bai: { ten: "Ra tới bãi biển", can: 1, tien: 35, hop: (L) => L.nang > 20 },
  bun: { ten: "Tắm bùn: nằm nghỉ ở đầm lầy hoặc bờ sông", can: 1, tien: 35 },
  san: { ten: "Tự tay hạ 2 con mồi", can: 2, tien: 50, hop: san },
  rinh: { ten: "Rình rồi đánh trúng một con", can: 1, tien: 35, hop: san },
  thoat: { ten: "Thoát khỏi một con thú dữ đang đuổi", can: 1, tien: 45, hop: (L, c) => c.lon < 0.6 || L.an === "co" },
  dan: { ten: "Kêu gọi 2 con cùng loài đi theo", can: 2, tien: 40, hop: (L, c, boi) => L.dan > 2 && !boi.mang },
  doa: { ten: "Doạ cho một con thú bỏ chạy", can: 1, tien: 40, hop: (L, c) => L.nang > 20 && c.lon > 0.25 },
  dem: { ten: "Sống qua một đêm", can: 1, tien: 60, hop: (L, c, boi) => boi.dem },
  to: { ten: "Làm tổ", can: 1, tien: 60, hop: (L, c) => c.lon >= 1 && !c.to },
  chua: { ten: "Hạ một thú chúa", can: 1, tien: 120, hop: (L, c, boi) => c.lon >= 1 && !boi.mang && L.nang > 20 },
};
// Ba tiếng kêu, bấm Kêu gọi rồi chọn. xa: vang xa bao nhiêu mét.
const TIENG = {
  goi: { ten: "Gọi bầy", ban: "đang gọi bầy", xa: 110 },
  doa: { ten: "Doạ nạt", ban: "đang doạ nạt", xa: 45 },
  nguy: { ten: "Báo nguy", ban: "báo có thú dữ", xa: 80 },
};
if (typeof module !== "undefined") module.exports = { DAO, MAU_DA, BAN_NANG, TIENG };
