// Leo tháp: mười đối thủ mạnh dần, thắng người này mới gặp người sau. Mỗi trò một tháp, nhớ riêng số tầng đã qua.
// Đấu trong tháp thì không đi lại, không gợi ý. Số tầng nằm ở khoá "ban.thap.<trò>".
export const DOI_THU = [
  ["🐥", "Bé Na", "Mới học chơi hôm qua, nhường nhau tí nhé!"],
  ["🧺", "Cô Ba hàng xén", "Vắng khách, làm một ván cho vui."],
  ["🛺", "Chú Tư xích lô", "Chờ cuốc xe, chú tiếp cháu."],
  ["🍵", "Cô Út trà đá", "Thua thì trả tiền trà nghen."],
  ["🎒", "Anh Ba sinh viên", "Trốn tiết để luyện món này đó."],
  ["🌳", "Bác Năm công viên", "Ghế đá này bác ngồi hai mươi năm rồi."],
  ["🖌️", "Thầy đồ làng", "Đi chậm mà chắc, trò ạ."],
  ["🏮", "Ông Từ giữ đình", "Hội làng năm nào ông cũng giật giải."],
  ["📜", "Cụ Trạng", "Để xem hậu sinh có gì đáng sợ."],
  ["🐉", "Kỳ Vương", "Người tới được đây không nhiều. Mời!"],
];
const ELO = [600, 600, 1000, 1000, 1400, 1400, 1800, 1800, 2200, 3000];
const co = (muc, them = {}) => ({ muc, count: 2, chap: "", opt: {}, ...them });
// Số người quyết định độ khó nhiều hơn mức máy (đã đo), nên xếp theo số người trước, mức máy sau.
const DONG = (opt) => [["easy", 2], ["medium", 2], ["hard", 2], ["easy", 3], ["medium", 3], ["super", 3], ["easy", 4], ["medium", 4], ["hard", 4], ["super", 4]].map(([m, count]) => co(m, { count, opt }));
const MUC = (vodoi) => ["easy", "easy", "easy", "medium", "medium", "medium", "hard", "hard", "super", vodoi ? "vodoi" : "super"];
const THAP = {
  vua: ELO.map((e, i) => co(e, { chap: ["hau", "", "xe", "", "ma", "", "ma", "", "", ""][i] })),
  tuong: ELO.map((e, i) => co(e, { chap: ["xema", "", "xe", "", "ma", "", "ma", "", "", ""][i] })),
  thu: ELO.map((e) => co(e)),
  up: MUC(false).map((m) => co(m)),
  oaq: MUC(true).map((m) => co(m)),
  caro: MUC(true).map((m, i) => co(m, { opt: { co: ["3", "10", "15", "10", "15", "15", "10", "15", "15", "15"][i] } })),
  bai: DONG({}), sam: DONG({}), phom: DONG({}),
  ngua: DONG({ so: "2" }),
  dat: DONG({ luot: "20" }),
};
// Tầng i (0–9): sức máy, số người, quân máy chấp, luật, và ai đi trước (tầng chẵn là bạn).
export const tangThap = (kind, i) => ({ ...THAP[kind][i], me: i % 2 && THAP[kind][i].count === 2 ? 1 : 0, thuong: 35 + 15 * (i + 1) });
