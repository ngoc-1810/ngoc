// Cờ caro 15×15: ai có 5 quân liền hàng (ngang, dọc, chéo) trước thì thắng.
// Tuỳ chọn "chan": "1" = hàng 5 bị chặn cả 2 đầu thì không tính thắng (luật Việt Nam hay chơi).
export const N = 15;
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
const at = (c, x, y) => (x < 0 || y < 0 || x >= N || y >= N ? null : c[y * N + x]);

export function startCaro() {
  return { cells: Array(N * N).fill(0) };
}

// Đếm quân liền nhau qua ô i theo một hướng, và số đầu còn trống (0–2), coi như ô i đã có quân v.
function line(c, i, v, [dx, dy]) {
  const x = i % N, y = (i / N) | 0;
  let n = 1, open = 0;
  for (const s of [1, -1]) {
    let k = 1;
    while (at(c, x + s * k * dx, y + s * k * dy) === v) { n++; k++; }
    if (at(c, x + s * k * dx, y + s * k * dy) === 0) open++;
  }
  return [n, open];
}

export function wins(c, i, v, chan) {
  return DIRS.some((d) => {
    const [n, open] = line(c, i, v, d);
    return n >= 5 && !(chan && open === 0);
  });
}

const VALUE = (n, open) =>
  n >= 5 ? 10000 : !open ? 0 : n === 4 ? (open === 2 ? 1000 : 120) : n === 3 ? (open === 2 ? 100 : 15) : n === 2 ? (open === 2 ? 10 : 2) : open === 2 ? 1 : 0;

function cellScore(c, i, v) {
  let sum = 0;
  for (const d of DIRS) sum += VALUE(...line(c, i, v, d));
  return sum;
}

// Nước đi: [ô, ô, điểm]. Điểm = tấn công + chặn đối thủ, theo thang log để độ khó (nhiễu) còn tác dụng.
export function caroMoves(s) {
  const c = s.cells, v = s.turn ? -1 : 1, empty = !c.some(Boolean);
  const out = [];
  c.forEach((x, i) => {
    if (x) return;
    let raw;
    if (empty) raw = i === (N * N - 1) / 2 ? 50 : 0;
    else {
      const me = cellScore(c, i, v), them = cellScore(c, i, -v);
      raw = me >= 10000 ? 1e6 : me + them * 0.9;
    }
    out.push([i, i, Math.log2(1 + raw)]);
  });
  return out;
}

export function playCaro(s, [i]) {
  const v = s.turn ? -1 : 1;
  s.cells = s.cells.slice();
  s.cells[i] = v;
  s.last = [i, i];
  s.note = "Hàng " + (((i / N) | 0) + 1) + ", cột " + ((i % N) + 1);
  if (wins(s.cells, i, v, s.opt?.chan === "1")) s.win = s.turn;
  else if (!s.cells.includes(0)) s.win = 2;
  else s.turn = 1 - s.turn;
}

export function renderCaro({ board, s, list, canMove, send, button }) {
  board.className = "caro";
  board.style.setProperty("--n", N);
  s.cells.forEach((v, i) => {
    const k = canMove ? list.findIndex((m) => m[0] === i) : -1;
    const t = button(board, "", () => k >= 0 && send(k), "o-caro" + (v ? (v > 0 ? " x" : " o") : "") + (s.last?.[0] === i ? " last" : ""));
    t.setAttribute("aria-label", `Hàng ${((i / N) | 0) + 1}, cột ${(i % N) + 1}, ${v ? (v > 0 ? "X" : "O") : "trống"}`);
    if (v) t.textContent = v > 0 ? "✕" : "◯";
  });
}
