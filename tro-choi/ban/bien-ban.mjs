// Biên bản ván cờ: viết nước vừa đi thành chữ, và gọi tên khai cuộc cờ vua, cờ tướng.
import { nameOf } from "./ti-phu.mjs";
const QUAN = ["", "X", "M", "T", "S", "Tg", "P", "B", "B"], THU = ["", "Chuột", "Mèo", "Chó", "Sói", "Báo", "Hổ", "Sư tử", "Voi"];
// Cách ghi cờ tướng của ta: quân, cột, dấu, cột tới hoặc số bước. "." là tiến, "-" là bình, "/" là thoái. Cột đếm từ tay phải của bên đi.
export function kyHieuTuong(b, [tu, toi]) {
  const v = b[tu], do_ = v > 0, q = Math.abs(v), x = tu % 9, y = Math.floor(tu / 9), x2 = toi % 9, y2 = Math.floor(toi / 9);
  const cot = (c) => (do_ ? 9 - c : c + 1), tien = do_ ? y - y2 : y2 - y;
  // Hai quân giống nhau đứng cùng cột thì ghi trước (t) hay sau (s) thay cho số cột
  const cung = b.flatMap((w, i) => (w === v && i !== tu && i % 9 === x ? [Math.floor(i / 9)] : []));
  const dau = QUAN[q] + (cung.length === 1 && q !== 3 && q !== 4 ? ((do_ ? y < cung[0] : y > cung[0]) ? "t" : "s") : cot(x));
  if (!tien) return `${dau}-${cot(x2)}`;
  return dau + (tien > 0 ? "." : "/") + ([2, 3, 4].includes(q) ? cot(x2) : Math.abs(tien));
}
// cu: thế trước nước đi, moi: thế sau nước đi.
export function ghiNuoc(cu, moi) {
  const m = moi.last;
  switch (moi.kind) {
    case "vua": return moi.note;
    case "tuong": return m ? kyHieuTuong(cu.board, m) + (cu.board[m[1]] ? " ăn " + QUAN[Math.abs(cu.board[m[1]])] : "") : moi.note;
    case "up": { // quân úp thì chưa biết tên, ghi ô đi ô tới
      if (!m) return moi.note;
      const o = (i) => "abcdefghi"[i % 9] + (10 - Math.floor(i / 9)), v = Math.abs(moi.board[m[1]]);
      return `${Math.abs(cu.board[m[0]]) > 9 ? "Lật " : ""}${QUAN[v] || ""} ${o(m[0])}→${o(m[1])}${cu.board[m[1]] ? " ăn" : ""}`;
    }
    case "thu": { const o = (i) => "abcdefg"[i % 7] + (9 - Math.floor(i / 7)); return m ? `${THU[Math.abs(cu.board[m[0]])]} ${o(m[0])}→${o(m[1])}${cu.board[m[1]] ? " ăn " + THU[Math.abs(cu.board[m[1]])].toLowerCase() : ""}` : moi.note; }
    case "caro": { const n = moi.n || 15; return m ? "abcdefghijklmno"[m[0] % n] + (n - Math.floor(m[0] / n)) : moi.note; }
    default: return (moi.win !== null && moi.cuoi) || moi.note;
  }
}
// Khai cuộc: dãy nước đầu, dài hơn thì gọi tên đó.
const KHAI = {
  vua: [
    ["e4", "Khai cuộc vua"], ["d4", "Khai cuộc hậu"], ["c4", "Khai cuộc Anh"], ["Nf3", "Khai cuộc Réti"], ["f4", "Khai cuộc Bird"], ["b3", "Khai cuộc Larsen"],
    ["e4 c5", "Phòng thủ Sicilia"], ["e4 e6", "Phòng thủ Pháp"], ["e4 c6", "Phòng thủ Caro-Kann"], ["e4 d5", "Phòng thủ Scandinavia"], ["e4 d6", "Phòng thủ Pirc"], ["e4 g6", "Phòng thủ hiện đại"], ["e4 Nf6", "Phòng thủ Alekhine"],
    ["e4 e5", "Ván cờ mở"], ["e4 e5 f4", "Gambit vua"], ["e4 e5 Nc3", "Ván Viên"], ["e4 e5 Bc4", "Khai cuộc tượng"], ["e4 e5 Nf3 Nf6", "Phòng thủ Petrov"], ["e4 e5 Nf3 d6", "Phòng thủ Philidor"],
    ["e4 e5 Nf3 Nc6 Bc4", "Ván cờ Ý"], ["e4 e5 Nf3 Nc6 Bc4 Nf6", "Phòng thủ hai mã"], ["e4 e5 Nf3 Nc6 Bb5", "Ván cờ Tây Ban Nha"], ["e4 e5 Nf3 Nc6 d4", "Ván cờ Scotland"], ["e4 e5 Nf3 Nc6 Nc3 Nf6", "Bốn mã"],
    ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", "Sicilia, thế Najdorf"], ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6", "Sicilia, thế con rồng"], ["e4 c5 c3", "Sicilia, thế Alapin"],
    ["d4 d5", "Ván cờ kín"], ["d4 d5 c4", "Gambit hậu"], ["d4 d5 c4 e6", "Gambit hậu từ chối"], ["d4 d5 c4 dxc4", "Gambit hậu tiếp nhận"], ["d4 d5 c4 c6", "Phòng thủ Slav"], ["d4 d5 Bf4", "Hệ thống London"], ["d4 Nf6 Bf4", "Hệ thống London"],
    ["d4 f5", "Phòng thủ Hà Lan"], ["d4 Nf6", "Phòng thủ Ấn Độ"], ["d4 Nf6 c4 e6 Nc3 Bb4", "Phòng thủ Nimzo-Ấn"], ["d4 Nf6 c4 g6", "Phòng thủ Ấn Độ cổ vua"], ["d4 Nf6 c4 g6 Nc3 d5", "Phòng thủ Grünfeld"],
  ],
  tuong: [
    ["P2-5", "Pháo đầu"], ["P8-5", "Pháo đầu"], ["M2.3", "Khởi mã cục"], ["M8.7", "Khởi mã cục"], ["T3.5", "Phi tượng cục"], ["T7.5", "Phi tượng cục"], ["B3.1", "Tiên nhân chỉ lộ"], ["B7.1", "Tiên nhân chỉ lộ"],
    ["P2-4", "Sĩ giác pháo"], ["P8-6", "Sĩ giác pháo"], ["P2-6", "Quá cung pháo"], ["P8-4", "Quá cung pháo"],
    ["P2-5 P8-5", "Thuận pháo"], ["P8-5 P2-5", "Thuận pháo"], ["P2-5 P2-5", "Nghịch pháo"], ["P8-5 P8-5", "Nghịch pháo"],
    ["P2-5 M8.7 M2.3 M2.3", "Pháo đầu gặp Bình phong mã"], ["P2-5 M2.3 M2.3 M8.7", "Pháo đầu gặp Bình phong mã"], ["P2-5 M8.7", "Pháo đầu gặp mã"], ["P2-5 M2.3", "Pháo đầu gặp mã"],
  ],
};
export function khaiCuoc(kind, nuoc) {
  const chu = nuoc.map((x) => x.replace(/[+#]$/, "")).join(" ") + " ";
  return (KHAI[kind] || []).filter(([d]) => chu.startsWith(d + " ")).sort((a, b) => b[0].length - a[0].length)[0]?.[1] || "";
}
// Gợi ý ở cờ tỉ phú: gọi tên nước đi, vì các nút nằm rải trong nhiều bảng.
export const tenNuocDat = (s, [viec, o]) => {
  const dat = Number.isInteger(o) && o >= 0 && o < 40 ? " " + nameOf(s, o) : "";
  return { roll: "tung xúc xắc", buy: "mua lô này", bail: "nộp tiền ra tù", free: "dùng thẻ ra tù", build: "xây nhà ở" + dat, ban: "bán nhà ở" + dat, cam: "cầm" + dat, chuoc: "chuộc" + dat, doi: "hỏi đổi lấy" + dat, "dong-y": "đồng ý đổi", "tu-choi": "từ chối đổi", tra: "trả $" + o, thoi: "thôi trả giá", "tu-dong": "để máy tự chọn" }[viec] || "đừng mua, giữ tiền";
};
