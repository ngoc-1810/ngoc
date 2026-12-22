// Ô ăn quan: 10 ô dân (mỗi ô 5 sỏi) và 2 ô quan (mỗi ô 1 quan = 10 điểm).
// Ô 0 = quan trái, 1–5 = ruộng người 1, 6 = quan phải, 7–11 = ruộng người 2. Rải theo chiều +1 hoặc −1.
export const QUAN = [0, 6];
const own = (p) => (p ? [7, 8, 9, 10, 11] : [1, 2, 3, 4, 5]);
const wrap = (i) => (i + 12) % 12;

export function startOAQ() {
  return { pits: [0, 5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5], quan: [1, 1], score: [0, 0] };
}

const has = (o, i) => o.pits[i] > 0 || (QUAN.includes(i) && o.quan[QUAN.indexOf(i)] > 0);

// Hết dân trên ruộng thì lấy 5 sỏi đã ăn ra rải lại (thiếu thì vay, điểm có thể âm).
function refill(o, p) {
  if (own(p).some((i) => o.pits[i])) return false;
  for (const i of own(p)) o.pits[i] = 1;
  o.score[p] -= 5;
  return true;
}

// Rải một nước, trả về số điểm ăn được. Không đổi lượt.
export function sow(o, p, from, dir) {
  let i = from, hand = o.pits[from], got = 0;
  o.pits[from] = 0;
  for (let guard = 0; guard < 200; guard++) {
    while (hand) { i = wrap(i + dir); o.pits[i]++; hand--; }
    const next = wrap(i + dir);
    if (has(o, next)) {
      if (QUAN.includes(next)) break; // gặp ô quan còn quân: mất lượt
      hand = o.pits[next]; o.pits[next] = 0; i = next; // bốc ô kế tiếp rải tiếp
      continue;
    }
    // ô kế trống: ăn ô sau nó, rồi cứ cách một ô trống lại ăn tiếp
    let e = next;
    while (!has(o, e) && has(o, wrap(e + dir))) {
      const c = wrap(e + dir), q = QUAN.indexOf(c);
      got += o.pits[c] + (q >= 0 ? o.quan[q] * 10 : 0);
      o.pits[c] = 0;
      if (q >= 0) o.quan[q] = 0;
      e = wrap(c + dir);
    }
    break;
  }
  o.score[p] += got;
  return got;
}

const over = (o) => QUAN.every((i) => !has(o, i));
const clone = (s) => ({ pits: s.pits.slice(), quan: s.quan.slice(), score: s.score.slice() });

function bestReply(o, p) {
  let best = 0;
  const t = clone(o);
  refill(t, p);
  for (const i of own(p)) if (t.pits[i]) for (const d of [1, -1]) best = Math.max(best, sow(clone(t), p, i, d));
  return best;
}

// Nước đi: [ô, chiều, điểm] — điểm = ăn được trừ phần đối thủ ăn lại ngay.
export function oaqMoves(s) {
  const p = s.turn, o = clone(s);
  refill(o, p);
  const out = [];
  for (const i of own(p)) {
    if (!o.pits[i]) continue;
    for (const d of [1, -1]) {
      const t = clone(o), got = sow(t, p, i, d);
      out.push([i, d, got - 0.8 * (over(t) ? 0 : bestReply(t, 1 - p))]);
    }
  }
  return out;
}

export function playOAQ(s, [i, d]) {
  const p = s.turn;
  const o = clone(s);
  const lent = refill(o, p);
  const got = sow(o, p, i, d);
  Object.assign(s, o);
  s.last = [i, i];
  s.note = (lent ? "Rải lại 5 dân · " : "") + (got ? "Ăn " + got + " điểm" : "Không ăn được");
  if (over(s)) {
    // hết quan: dân còn trên ruộng bên nào thuộc bên đó
    for (const q of [0, 1]) for (const k of own(q)) { s.score[q] += s.pits[k]; s.pits[k] = 0; }
    s.win = s.score[0] === s.score[1] ? 2 : s.score[0] > s.score[1] ? 0 : 1;
    s.note += ` · Hết quan, tàn dân: ${s.score[0]} – ${s.score[1]}`;
    return;
  }
  s.turn = 1 - p;
}

let picked = null;
export function renderOAQ({ board, actions, s, me, list, canMove, send, button }) {
  board.className = "oaq";
  const top = me ? [5, 4, 3, 2, 1] : [11, 10, 9, 8, 7], bottom = me ? [7, 8, 9, 10, 11] : [1, 2, 3, 4, 5];
  const [left, right] = me ? [6, 0] : [0, 6];
  if (!canMove || !list.some((m) => m[0] === picked)) picked = null;
  const pebbles = (n) => {
    const box = document.createElement("span");
    box.className = "soi";
    box.setAttribute("aria-hidden", "true");
    for (let k = 0; k < Math.min(n, 12); k++) box.append(document.createElement("i"));
    return box;
  };
  const cell = (i, cls) => {
    const q = QUAN.indexOf(i), mineCell = list.some((m) => m[0] === i);
    const t = button(board, "", () => {
      if (!mineCell) return;
      picked = picked === i ? null : i;
      renderOAQ({ board: board.replaceChildren() || board, actions: actions.replaceChildren() || actions, s, me, list, canMove, send, button });
    }, cls + (mineCell ? " co-the" : "") + (picked === i ? " chon" : "") + (s.last?.[0] === i ? " last" : ""));
    if (q >= 0 && s.quan[q]) { const big = document.createElement("b"); big.className = "quan-to"; t.append(big); }
    t.append(pebbles(s.pits[i]));
    const n = document.createElement("span");
    n.className = "dem";
    n.textContent = s.pits[i] + (q >= 0 && s.quan[q] ? " +quan" : "");
    t.append(n);
    t.setAttribute("aria-label", (q >= 0 ? "Ô quan" : "Ô dân") + ", " + s.pits[i] + " sỏi" + (q >= 0 && s.quan[q] ? ", còn quan" : ""));
  };
  cell(left, "o-quan trai");
  top.forEach((i) => cell(i, "o-dan tren"));
  bottom.forEach((i) => cell(i, "o-dan duoi"));
  cell(right, "o-quan phai");
  const sc = document.createElement("p");
  sc.className = "oaq-diem";
  sc.textContent = `Bạn ${s.score[me]} điểm · Đối thủ ${s.score[1 - me]} điểm`;
  board.append(sc);
  if (picked !== null) {
    for (const d of [-1, 1]) {
      const k = list.findIndex((m) => m[0] === picked && m[1] === d);
      // hàng dưới của người xem: +1 là sang phải
      if (k >= 0) button(actions, d > 0 ? "Rải sang phải →" : "← Rải sang trái", () => { picked = null; send(k); }, "primary");
    }
  } else if (canMove) {
    const hint = document.createElement("p");
    hint.className = "sub";
    hint.textContent = "Chạm một ô dân bên bạn (hàng dưới) để chọn, rồi chọn chiều rải.";
    actions.append(hint);
  }
}
