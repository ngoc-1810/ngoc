// Tiến lên miền Nam đủ luật: bỏ lượt là ra khỏi vòng, đánh tới khi xếp hạng hết, tới trắng, chặt heo, thối heo, cộng điểm qua nhiều ván.
// Lá bài: số 0..51, hạng = c >> 2 (0 là 3 ... 11 là A, 12 là heo), chất = c % 4 (0 bích, 1 chuồn, 2 rô, 3 cơ; rô và cơ là heo đỏ).
const rank = (c) => c >> 2;
export const pigCost = (cards) => cards.filter((c) => rank(c) === 12).reduce((n, c) => n + (c % 4 >= 2 ? 2 : 1), 0);
// Thắng trắng ngay khi chia: trả về tên kiểu hoặc "".
export function instantWin(hand) {
  const n = Array(13).fill(0);
  for (const c of hand) n[rank(c)]++;
  if (n[12] === 4) return "Tứ quý heo";
  if (n.slice(0, 12).every((k) => k > 0)) return "Sảnh rồng";
  if (n.reduce((a, k) => a + (k >> 1), 0) >= 6) return "Sáu đôi";
  for (let r = 0; r + 5 <= 12; r++) if (n.slice(r, r + 5).every((k) => k >= 2)) return "Năm đôi thông";
  return "";
}
// Điểm theo hạng: nhất cộng nhiều nhất, bét trừ nhiều nhất.
const RANK_POINTS = { 2: [1, -1], 3: [2, 0, -2], 4: [3, 1, -1, -3] };
export function startCards(s, count) {
  Object.assign(s, { lead: -1, passed: Array(count).fill(false), done: [], tally: Array(count).fill(0), chop: "" });
  const p = s.hands.findIndex((h) => instantWin(h));
  if (p >= 0 && s.opt?.trang !== "0") {
    const pay = 3 * (count - 1);
    s.tally = s.tally.map((_, k) => (k === p ? pay : -3));
    s.win = p;
    s.note = "Tới trắng: " + instantWin(s.hands[p]) + "!";
  }
}
// Người kế tiếp còn trong vòng (chưa hết bài, chưa bỏ lượt). -1 nếu không còn ai.
export function nextActive(s, from) {
  const n = s.count;
  for (let k = 1; k <= n; k++) {
    const q = (from + k) % n;
    if (!s.done.includes(q) && !s.passed[q]) return q;
  }
  return -1;
}
export function newRound(s, from) {
  s.table = [];
  s.passed.fill(false);
  s.note += " · Vòng mới";
  // người đánh cuối được đi trước; họ đã hết bài thì người kế tiếp
  return s.done.includes(from) ? nextActive(s, from) : from;
}
export function playCards(s, set, label, isChop) {
  const p = s.turn, count = s.count;
  s.chop = "";
  if (!set) {
    s.passed[p] = true;
    s.note = "Bỏ lượt";
  } else {
    if (isChop(set, s.table) && s.lead >= 0) {
      // chặt heo (hoặc chặt hàng đã chặt heo): người bị chặt mất điểm heo cho người chặt
      const cost = Math.max(1, pigCost(s.table)) * (s.table.length >= 4 ? 2 : 1);
      s.tally[s.lead] -= cost;
      s.tally[p] += cost;
      s.chop = "Chặt! Người " + (s.lead + 1) + " mất " + cost + " điểm";
    }
    s.table = set;
    (s.ra ||= []).push(...set); // lá đã ra, để máy nhớ bài
    s.lead = p;
    s.hands[p] = s.hands[p].filter((c) => !set.includes(c));
    s.note = label + (s.chop ? " · " + s.chop : "");
    if (!s.hands[p].length) {
      s.done.push(p);
      s.note += " · Hết bài, về thứ " + s.done.length;
      if (s.opt?.ba === "1" && set.includes(0)) {
        // luật 3 bích về cuối: tới bằng bộ có 3♠ bị phạt 2 điểm
        s.tally[p] -= 2;
        s.note += " · Về bằng 3♠, phạt 2 điểm";
      }
    }
  }
  if (s.done.length && s.opt?.kieu === "la") return demLa(s, p);
  const left = [...Array(count).keys()].filter((k) => !s.done.includes(k));
  if (left.length <= 1) return finish(s, left[0]);
  const next = nextActive(s, p);
  // mọi người khác đã bỏ lượt: vòng mới cho người đánh cuối
  if (next < 0 || next === s.lead) return newRound(s, s.lead);
  return next;
}
// Kiểu đếm lá: có người hết bài là xong ván. Người thua trả mỗi lá còn lại 1 điểm, chưa đánh được lá nào (cóng) thì gấp đôi, thối heo tính thêm 2 điểm mỗi điểm heo.
function demLa(s, nhat) {
  const ke = [];
  s.hands.forEach((h, k) => {
    if (k === nhat) return;
    const cong = h.length === 13, heo = s.opt.thoi !== "0" ? pigCost(h) * 2 : 0, tra = h.length * (cong ? 2 : 1) + heo;
    s.tally[k] -= tra;
    s.tally[nhat] += tra;
    ke.push(`Người ${k + 1} ${cong ? "cóng" : `còn ${h.length} lá`}${heo ? ", thối heo" : ""} (−${tra})`);
  });
  s.win = nhat;
  s.cuoi = s.note; // nước cuối, cho biên bản
  s.note = ke.join(" · ");
  return s.turn;
}
function finish(s, last) {
  const count = s.count;
  if (last != null) s.done.push(last);
  const pts = RANK_POINTS[count];
  s.done.forEach((k, i) => (s.tally[k] += pts[i]));
  // thối heo: người bét còn heo trên tay trả cho người nhất
  const thoi = last != null && s.opt?.thoi !== "0" ? pigCost(s.hands[last]) : 0;
  if (thoi) {
    s.tally[last] -= thoi;
    s.tally[s.done[0]] += thoi;
  }
  s.win = s.done[0];
  s.cuoi = s.note;
  s.note = "Xếp hạng: " + s.done.map((k, i) => ["Nhất", "Nhì", "Ba", "Bét"][i === count - 1 ? 3 : i] + " " + (k + 1)).join(", ") + (thoi ? " · Thối " + thoi + " điểm heo" : "");
  return s.turn;
}
