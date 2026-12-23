// Sâm lốc: 10 lá, không phân chất, báo sâm, tứ quý chặt heo, ai hết bài trước là xong ván.
// Lá bài như tiến lên: hạng = c >> 2 (0 là 3 ... 11 là A, 12 là heo).
import { nextActive, newRound } from "./tien-len.mjs";
const hang = (c) => c >> 2, heo = (c) => hang(c) === 12;
export const PHAT_SAM = 20, PHAT_CONG = 15, PHAT_CHAT = 10, PHAT_HEO = 5;
// Kiểu bộ: [kiểu, lớn cỡ nào]. Kiểu 1–4 là lẻ, đôi, sám, tứ quý; 10 + n là sảnh n lá. Trong sảnh heo là lá 2, đi với A thì A là lá 1 (A-2-3).
export function boSam(h) {
  const n = h.length, r = h.map(hang);
  if (n && n <= 4 && r.every((v) => v === r[0])) return [n, r[0]];
  if (n < 3) return null;
  const co2 = r.includes(12), v = r.map((x) => (x === 12 ? -1 : x === 11 && co2 ? -2 : x)).sort((a, b) => a - b);
  return v.every((x, i) => x === v[0] + i) ? [10 + n, v.at(-1)] : null;
}
export function honSam(h, ban) {
  const a = boSam(h), b = ban.length ? boSam(ban) : null;
  if (!a || !b) return !!a;
  return a[0] === b[0] ? a[1] > b[1] : a[0] === 4 && b[0] === 1 && b[1] === 12;
}
export function trangSam(h) {
  const n = Array(13).fill(0);
  for (const c of h) n[hang(c)]++;
  if (n[12] === 4) return "Tứ quý heo";
  if (boSam(h)?.[0] === 20) return "Sảnh rồng";
  if (n.every((k) => k % 2 === 0)) return "Năm đôi";
  if (h.every((c) => c % 4 >= 2) || h.every((c) => c % 4 < 2)) return "Đồng màu";
  return "";
}
export function startSam(s, dau) {
  const n = s.count;
  Object.assign(s, { turn: dau, table: [], lead: -1, passed: Array(n).fill(false), done: [], tally: Array(n).fill(0), chop: "", danh: Array(n).fill(false), sam: -1, hoi: s.opt.bao === "0" ? n : 0 });
  const p = s.opt.trang === "0" ? -1 : s.hands.findIndex(trangSam);
  if (p >= 0) { traHet(s, p, PHAT_SAM); s.note = "Ăn trắng: " + trangSam(s.hands[p]) + "!"; }
}
function traHet(s, p, phat) { // mọi người trả cho p
  s.tally = s.tally.map((v, k) => v + (k === p ? phat * (s.count - 1) : -phat));
  s.win = p;
}
// Đánh bộ này có đúng luật không: chặn được bài trên bàn, không để lại toàn heo, người kế còn 1 lá thì đánh lẻ phải ra lá to nhất.
export function hopLeSam(s, set) {
  const p = s.turn, h = s.hands[p];
  if (!honSam(set, s.table)) return false;
  const con = h.length - set.length;
  if (con && h.every((c) => heo(c) || set.includes(c)) && con === h.filter((c) => heo(c) && !set.includes(c)).length) return false;
  if (set.length === 1 && con) {
    const ke = nextActive(s, p);
    if (ke !== p && ke >= 0 && (s.hands[ke].length ?? s.hands[ke]) === 1 && hang(set[0]) < hang(h.at(-1))) return false;
  }
  return true;
}
export function samMoves(s) {
  if (s.hoi < s.count) return [["khong", null, 20], ["sam", null, 0]];
  const h = s.hands[s.turn], ra = s.table.length ? [["pass"]] : [];
  for (let mask = 1; mask < 1 << h.length; mask++) {
    const set = h.filter((_, i) => (mask >> i) & 1);
    if (hopLeSam(s, set)) ra.push(["play", set, diemSam(s, s.turn, set) / 8]); // chia 8 cho vừa độ nhiễu của các mức máy trong bot()
  }
  return ra;
}
// Máy chấm một bộ: xả nhiều lá nhỏ trước, không xé bộ, giữ heo và tứ quý, chặn hết sức khi có người sắp hết bài hoặc báo sâm.
export function diemSam(s, p, set) {
  const h = s.hands[p], con = h.length - set.length, [kieu, to] = boSam(set);
  if (!con || (s.sam >= 0 && s.sam !== p)) return 1e4 + to;
  let v = set.length * 60 - to * 4;
  if (s.hands.some((x, k) => k !== p && (x.length ?? x) <= 2)) return v + to * 10;
  for (const r of new Set(set.map(hang))) {
    const co = h.filter((c) => hang(c) === r).length, dung = set.filter((c) => hang(c) === r).length;
    if (co > dung) v -= co === 4 ? 400 : 90;
  }
  if (kieu < 5) v -= set.filter(heo).length * 70;
  if (kieu === 4 && !s.table.length) v -= 300;
  return v;
}
// a: khong | sam | pass | play. Trả về người đi tiếp.
export function playSam(s, a, set, chu) {
  const p = s.turn, n = s.count;
  s.chop = "";
  if (a === "khong" || a === "sam") {
    s.hoi++;
    s.note = "Không báo sâm";
    if (a === "khong") return (p + 1) % n;
    s.hoi = n; s.sam = p;
    s.note = `Người ${p + 1} báo sâm!`;
    return p;
  }
  if (a === "pass") { s.passed[p] = true; s.note = "Bỏ lượt"; }
  else {
    if (s.table.length && boSam(set)[0] === 4) { // chặt heo, hoặc đè tứ quý nhỏ hơn
      s.tally[s.lead] -= PHAT_CHAT; s.tally[p] += PHAT_CHAT;
      s.chop = `Chặt! Người ${s.lead + 1} mất ${PHAT_CHAT} điểm`;
    }
    s.table = set; s.lead = p; s.danh[p] = true;
    (s.ra ||= []).push(...set); // lá đã ra, để máy nhớ bài
    s.hands[p] = s.hands[p].filter((c) => !set.includes(c));
    const con = s.hands[p].length;
    s.note = chu + (con === 1 ? " · Báo 1!" : "") + (s.chop ? " · " + s.chop : "");
    if (s.sam >= 0 && p !== s.sam) { // chặn được người báo sâm: người đó đền cả bàn
      traHet(s, s.sam, -PHAT_SAM);
      s.win = p;
      s.note += ` · Chặn được sâm, người ${s.sam + 1} đền mỗi nhà ${PHAT_SAM} điểm`;
      return p;
    }
    if (!con) {
      s.done.push(p);
      if (s.sam === p) { traHet(s, p, PHAT_SAM); s.note += " · Sâm thành công!"; return p; }
      s.win = p;
      const ke = [];
      s.hands.forEach((h, k) => {
        if (k === p) return;
        const cong = !s.danh[k], sau = h.filter(heo).length, phat = (cong ? PHAT_CONG : h.length) + sau * PHAT_HEO;
        s.tally[k] -= phat; s.tally[p] += phat;
        ke.push(`Người ${k + 1} −${phat}${cong ? " (cóng)" : sau ? " (thối heo)" : ""}`);
      });
      s.note += " · " + ke.join(", ");
      return p;
    }
  }
  const ke = nextActive(s, p);
  return ke < 0 || ke === s.lead ? newRound(s, s.lead) : ke;
}
// Các bộ đáng thử từ tay bài, đủ mọi kiểu, mỗi hạng lấy lá nào cũng như nhau.
export function boThuSam(s) {
  const h = s.hands[s.turn], r = Array.from({ length: 13 }, () => []), ra = [];
  for (const c of h) r[hang(c)].push(c);
  for (const g of r) for (let k = 1; k <= g.length; k++) ra.push(g.slice(0, k));
  const day = [11, 12, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // A đứng được cả hai đầu
  for (let a = 0; a < 12; a++) for (let b = a; b < 14 && r[day[b]].length && !(a === 0 && b === 13); b++) if (b - a >= 2) ra.push(day.slice(a, b + 1).map((x) => r[x][0]).sort((x, y) => x - y));
  return ra.filter((x) => hopLeSam(s, x));
}
