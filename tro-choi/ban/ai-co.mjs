// AI tìm nước sâu cho cờ vua và cờ tướng: alpha-beta, đào sâu dần trong giới hạn thời gian,
// sắp nước ăn quân trước (MVV-LVA), ở lá tìm tiếp các nước ăn quân (quiescence) để khỏi đánh giá sai giữa lúc đổi quân.
import { Chess } from "./chess.mjs";
import { pseudo, xuLap } from "./rules.mjs";
import { nghiTro } from "./ai-tro.mjs";

const MATE = 1e6;
class Timeout extends Error {}

// ---------- Cờ vua (dùng hàm nội bộ của chess.mjs cho nhanh: _moves/_makeMove/_undoMove) ----------
const CV = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// Bảng điểm vị trí, nhìn từ phía trắng, hàng 8 ở trên (chỉ số = hàng*8 + cột).
const PST = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5,
      0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
      -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
      -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
      -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
      0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
      -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
};
function evalChess(c) {
  let v = 0, wMat = 0, bMat = 0;
  const kings = {};
  for (let sq = 0; sq < 128; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = c._board[sq];
    if (!p) continue;
    const row = sq >> 4, col = sq & 7;
    const s = CV[p.type] + PST[p.type][(p.color === "w" ? row : 7 - row) * 8 + col];
    v += p.color === "w" ? s : -s;
    if (p.type === "k") kings[p.color] = [row, col];
    else if (p.type !== "p") p.color === "w" ? (wMat += CV[p.type]) : (bMat += CV[p.type]);
  }
  // Tàn cuộc hơn quân: dồn vua địch ra mép và đưa vua mình lại gần để chiếu hết, khỏi đi lòng vòng hoà.
  const lead = v > 0 ? "w" : "b", lose = lead === "w" ? "b" : "w";
  if (Math.abs(v) > 300 && (lead === "w" ? bMat : wMat) <= 330 && kings.w && kings.b) {
    const [r, f] = kings[lose], edge = Math.max(3 - r, r - 4) + Math.max(3 - f, f - 4);
    const near = 14 - Math.abs(kings.w[0] - kings.b[0]) - Math.abs(kings.w[1] - kings.b[1]);
    const mop = edge * 12 + near * 5;
    v += lead === "w" ? mop : -mop;
  }
  return c._turn === "w" ? v : -v;
}
const orderChess = (ms) => ms.sort((a, b) => (b.captured ? CV[b.captured] * 10 - CV[b.piece] : 0) + (b.promotion ? 800 : 0)
  - (a.captured ? CV[a.captured] * 10 - CV[a.piece] : 0) - (a.promotion ? 800 : 0));

function searchChess(fen, ms, seen = [], maxDepth = 30) {
  const c = new Chess(fen), end = Date.now() + ms;
  const past = new Set(seen.map((f) => new Chess(f)._hash));
  let nodes = 0;
  const tick = () => { if (++nodes % 2048 === 0 && Date.now() > end) throw new Timeout(); };
  function quiesce(alpha, beta, depth) {
    tick();
    const stand = evalChess(c);
    if (stand >= beta || depth <= 0) return stand;
    if (stand > alpha) alpha = stand;
    for (const m of orderChess(c._moves({ legal: true }).filter((m) => m.captured || m.promotion))) {
      c._makeMove(m);
      const v = -quiesce(-beta, -alpha, depth - 1);
      c._undoMove();
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  const tt = new Map(); // bảng nhớ thế cờ: hash -> { depth, value, flag (0 đúng, 1 cận dưới, 2 cận trên), move }
  const key = (m) => m.from * 128 + m.to;
  function negamax(depth, alpha, beta, ply) {
    tick();
    const ms = c._moves({ legal: true });
    if (!ms.length) return c.inCheck() ? -MATE + ply : 0;
    if (ply && (c._halfMoves >= 100 || c.isInsufficientMaterial() || c._getPositionCount(c._hash) >= 2 || past.has(c._hash))) return 0; // lặp thế cờ tính hoà
    if (c.inCheck()) depth++; // đang bị chiếu: xét thêm một nước
    if (depth <= 0) return quiesce(alpha, beta, 6);
    const h = c._hash, e = tt.get(h), a0 = alpha;
    if (e && e.depth >= depth) {
      if (e.flag === 0) return e.value;
      if (e.flag === 1 && e.value > alpha) alpha = e.value;
      if (e.flag === 2 && e.value < beta) beta = e.value;
      if (alpha >= beta) return e.value;
    }
    orderChess(ms);
    if (e?.move) { const k = ms.findIndex((m) => key(m) === e.move); if (k > 0) ms.unshift(...ms.splice(k, 1)); }
    let best = -Infinity, bestKey = 0;
    for (const m of ms) {
      c._makeMove(m);
      const v = -negamax(depth - 1, -beta, -alpha, ply + 1);
      c._undoMove();
      if (v > best) { best = v; bestKey = key(m); }
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    tt.set(h, { depth, value: best, flag: best <= a0 ? 2 : best >= beta ? 1 : 0, move: bestKey });
    return best;
  }
  const sq = (n) => "abcdefgh"[n & 7] + (8 - (n >> 4));
  let root = orderChess(c._moves({ legal: true })), result = null;
  for (let depth = 1; depth <= maxDepth; depth++) {
    try {
      let alpha = -Infinity, bestMove = null;
      const scored = [];
      for (const m of root) {
        c._makeMove(m);
        const v = -negamax(depth - 1, -Infinity, -alpha, 1);
        c._undoMove();
        scored.push([v, m]);
        if (v > alpha) { alpha = v; bestMove = m; }
      }
      // nước tốt nhất lần này xét trước ở lần sâu hơn
      root = scored.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
      result = { from: sq(bestMove.from), to: sq(bestMove.to), promotion: bestMove.promotion, score: alpha, depth };
      if (Math.abs(alpha) > MATE - 100) break; // đã thấy chiếu hết
    } catch (e) {
      if (!(e instanceof Timeout)) throw e;
      break;
    }
  }
  return result;
}

// ---------- Cờ tướng (bàn 9×10, đỏ dương ở dưới; 1 xe, 2 mã, 3 tượng, 4 sĩ, 5 tướng, 6 pháo, 7 tốt, 8 tốt liệt) ----------
const XV = [0, 900, 400, 200, 200, 0, 450, 100, 0];
function evalXiangqi(b, side) {
  let v = 0;
  for (let i = 0; i < 90; i++) {
    const t = b[i];
    if (!t) continue;
    const p = Math.abs(t), red = t > 0, x = i % 9, y = (i / 9) | 0;
    let s = XV[p];
    if (p === 7) {
      const crossed = red ? y <= 4 : y >= 5, deep = red ? 4 - y : y - 5;
      if (crossed) s += 80 + deep * 15 - Math.abs(x - 4) * 8;
    } else if (p === 2 || p === 6) s += 12 - Math.abs(x - 4) * 3;
    else if (p === 1) s += red ? (y <= 4 ? 30 : 0) : (y >= 5 ? 30 : 0);
    v += red ? s : -s;
  }
  return side === 1 ? v : -v;
}
const orderX = (b, ms) => ms.sort((m, n) => (n[2] ? n[2] * 10 - XV[Math.abs(b[n[0]])] / 100 : 0) - (m[2] ? m[2] * 10 - XV[Math.abs(b[m[0]])] / 100 : 0));
function make(b, [i, j]) {
  const c = b.slice();
  c[j] = c[i];
  c[i] = 0;
  return c;
}
function searchXiangqi(s, ms, maxDepth = 30) {
  const board = s.board, side = s.turn ? -1 : 1, past = new Set(s.seen);
  const end = Date.now() + ms;
  let nodes = 0;
  const tick = () => { if (++nodes % 1024 === 0 && Date.now() > end) throw new Timeout(); };
  // Nước giả hợp lệ + bắt tướng: ăn được tướng địch nghĩa là nước trước đó phạm luật.
  function quiesce(b, side, alpha, beta, depth) {
    tick();
    const ms = pseudo(b, side, false);
    if (ms.some(([, j]) => b[j] === -5 * side)) return MATE;
    const stand = evalXiangqi(b, side);
    if (stand >= beta || depth <= 0) return stand;
    if (stand > alpha) alpha = stand;
    for (const m of orderX(b, ms.filter(([, j]) => b[j]))) {
      const v = -quiesce(make(b, m), -side, -beta, -alpha, depth - 1);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function negamax(b, side, depth, alpha, beta, ply) {
    tick();
    if (past.size && past.has(b.join() + side)) return 0; // lặp thế cờ: coi như hoà
    const ms = pseudo(b, side, false);
    if (ms.some(([, j]) => b[j] === -5 * side)) return MATE - ply;
    if (depth <= 0) return quiesce(b, side, alpha, beta, 5);
    let best = -MATE;
    for (const m of orderX(b, ms)) {
      const v = -negamax(make(b, m), -side, depth - 1, -beta, -alpha, ply + 1);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best; // không nước nào cứu được tướng: thua (cờ tướng hết nước cũng là thua)
  }
  // Gốc: chỉ xét nước hợp lệ thật (không để tướng bị ăn ngay).
  let root = orderX(board, pseudo(board, side, false).filter((m) => {
    const b = make(board, m);
    return !pseudo(b, -side, false).some(([, j]) => b[j] === 5 * side);
  }));
  const xu = new Map(root.map((m) => [m, xuLap(s, m)])); // nước làm ván dừng vì lặp thế
  let result = null;
  for (let depth = 1; depth <= maxDepth && root.length; depth++) {
    try {
      let alpha = -Infinity, bestMove = null;
      const scored = [];
      for (const m of root) {
        const w = xu.get(m);
        const v = w !== null ? (w === 2 ? 0 : w === s.turn ? MATE - 1 : 1 - MATE) : -negamax(make(board, m), -side, depth - 1, -Infinity, -alpha, 1);
        scored.push([v, m]);
        if (v > alpha) { alpha = v; bestMove = m; }
      }
      root = scored.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
      result = { from: bestMove[0], to: bestMove[1], score: alpha, depth };
      if (Math.abs(alpha) > MATE - 100) break;
    } catch (e) {
      if (!(e instanceof Timeout)) throw e;
      break;
    }
  }
  return result;
}

// Trả về { index trong danh sách moves(s), score (điểm, dương là lợi cho bên đang đi), depth } hoặc null.
export function bestMove(s, list, ms = 1000, maxDepth = 30) {
  let r = null;
  if (s.kind === "vua") r = searchChess(s.fen, ms, s.seen, maxDepth);
  else if (s.kind === "tuong") r = searchXiangqi(s, ms, maxDepth);
  if (!r) return nghiTro(s, list, ms, maxDepth);
  const index = list.findIndex((m) => m[0] === r.from && m[1] === r.to && (s.kind !== "vua" || (m[3] || undefined) === r.promotion));
  return index < 0 ? null : { index, score: r.score, depth: r.depth };
}
export const deepKinds = new Set(["vua", "tuong"]);
