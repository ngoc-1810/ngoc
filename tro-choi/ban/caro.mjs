// Cờ caro: bàn 15×15 hoặc 10×10 (5 quân liền hàng thắng) và 3×3 (3 quân liền hàng thắng).
// Tuỳ chọn "chan": "1" = hàng 5 bị chặn cả 2 đầu thì không tính thắng (luật Việt Nam hay chơi).
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
const size = (s) => s.n || 15; // ván lưu trước khi có tuỳ chọn cỡ bàn là 15×15
const need = (n) => (n === 3 ? 3 : 5);

export function startCaro(opt = {}) {
  const n = Number(opt.co) || 15;
  return { n, cells: Array(n * n).fill(0) };
}

// Các ô liền nhau qua ô i theo một hướng, và số đầu còn trống (0–2), coi như ô i đã có quân v.
function line(c, n, i, v, [dx, dy]) {
  const x = i % n, y = (i / n) | 0, at = (x, y) => (x < 0 || y < 0 || x >= n || y >= n ? null : c[y * n + x]);
  const run = [i];
  let open = 0;
  for (const s of [1, -1]) {
    let k = 1;
    while (at(x + s * k * dx, y + s * k * dy) === v) { run.push((y + s * k * dy) * n + x + s * k * dx); k++; }
    if (at(x + s * k * dx, y + s * k * dy) === 0) open++;
  }
  return [run, open];
}

// Trả về các ô của hàng thắng (hoặc null).
function winLine(c, n, i, v, chan) {
  for (const d of DIRS) {
    const [run, open] = line(c, n, i, v, d);
    if (run.length >= need(n) && !(chan && n > 3 && open === 0)) return run;
  }
  return null;
}

const VALUE = (len, open) =>
  len >= 5 ? 10000 : !open ? 0 : len === 4 ? (open === 2 ? 1000 : 120) : len === 3 ? (open === 2 ? 100 : 15) : len === 2 ? (open === 2 ? 10 : 2) : open === 2 ? 1 : 0;

function cellScore(c, n, i, v) {
  let sum = 0;
  for (const d of DIRS) { const [run, open] = line(c, n, i, v, d); sum += VALUE(run.length, open); }
  return sum;
}

// 3×3: tính hết cây nước đi. Trả về +1 thắng, 0 hoà, −1 thua cho bên v sắp đi.
function solve(c, v) {
  let best = -2;
  for (let i = 0; i < 9; i++) {
    if (c[i]) continue;
    c[i] = v;
    const r = winLine(c, 3, i, v) ? 1 : c.includes(0) ? -solve(c, -v) : 0;
    c[i] = 0;
    if (r > best) best = r;
    if (best === 1) break;
  }
  return best;
}

// Nước đi: [ô, ô, điểm]. Bàn to: tấn công + chặn đối thủ, theo thang log để độ khó (nhiễu) còn tác dụng.
export function caroMoves(s) {
  const n = size(s), c = s.cells, v = s.turn ? -1 : 1, empty = !c.some(Boolean);
  const out = [];
  c.forEach((x, i) => {
    if (x) return;
    if (n === 3) {
      const t = c.slice();
      t[i] = v;
      const r = winLine(t, 3, i, v) ? 1 : t.includes(0) ? -solve(t, -v) : 0;
      return out.push([i, i, r * 8 + (i === 4 ? 0.5 : 0)]);
    }
    let raw;
    if (empty) raw = i === (n * n - 1) >> 1 || i === (n * n + n) >> 1 ? 50 : 0;
    else {
      const me = cellScore(c, n, i, v), them = cellScore(c, n, i, -v);
      raw = me >= 10000 ? 1e6 : me + them * 0.9;
    }
    out.push([i, i, Math.log2(1 + raw)]);
  });
  return out;
}

export function playCaro(s, [i]) {
  const n = size(s), v = s.turn ? -1 : 1;
  s.cells = s.cells.slice();
  s.cells[i] = v;
  s.last = [i, i];
  s.note = "Hàng " + (((i / n) | 0) + 1) + ", cột " + ((i % n) + 1);
  const run = winLine(s.cells, n, i, v, s.opt?.chan === "1");
  if (run) { s.win = s.turn; s.line = run; s.note = (v > 0 ? "X" : "O") + " xếp đủ " + run.length + " quân!"; }
  else if (!s.cells.includes(0)) s.win = 2;
  else s.turn = 1 - s.turn;
}

const SVG = {
  x: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 10L30 30M30 10L10 30"/></svg>',
  o: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="11"/></svg>',
};
export function renderCaro({ board, s, list, canMove, send, button, hint, thu }) {
  const n = size(s);
  board.className = "caro" + (n === 3 ? " ba" : "");
  board.style.setProperty("--n", n);
  s.cells.forEach((v, i) => {
    const k = canMove ? list.findIndex((m) => m[0] === i) : -1;
    const cls = "o-caro" + (v ? (v > 0 ? " x" : " o") : "") + (s.last?.[0] === i ? " last" : "") + (s.line?.includes(i) ? " thang" : "") + (k >= 0 ? " trong" : "") + (hint?.[0] === i ? " hint" : "");
    const t = button(board, "", () => {
      if (k < 0) return;
      // ô nhỏ hơn đầu ngón tay: chạm lần đầu đặt thử, chạm lại đúng ô đó mới đánh
      if (t.offsetWidth < 34 && matchMedia("(pointer: coarse)").matches && !t.classList.contains("thu")) {
        const cu = board.querySelector(".thu"); if (cu) { cu.classList.remove("thu"); cu.replaceChildren(); }
        t.classList.add("thu"); t.classList.toggle("la-o", !!s.turn); t.innerHTML = s.turn ? SVG.o : SVG.x;
        return thu?.();
      }
      send(k);
    }, cls);
    t.setAttribute("aria-label", `Hàng ${((i / n) | 0) + 1}, cột ${(i % n) + 1}, ${v ? (v > 0 ? "X" : "O") : "trống"}`);
    if (v) t.innerHTML = v > 0 ? SVG.x : SVG.o;
  });
  if (s.line) { // nét gạch qua hàng thắng
    const ds = s.line.slice().sort((a, b) => a - b), o = (i) => [(i % n) + 0.5, ((i / n) | 0) + 0.5], [x1, y1] = o(ds[0]), [x2, y2] = o(ds.at(-1)), d = 0.3 / Math.hypot(x2 - x1, y2 - y1);
    board.insertAdjacentHTML("beforeend", `<svg class="gach" viewBox="0 0 ${n} ${n}" aria-hidden="true"><line pathLength="100" stroke-width=".16" x1="${x1 - (x2 - x1) * d}" y1="${y1 - (y2 - y1) * d}" x2="${x2 + (x2 - x1) * d}" y2="${y2 + (y2 - y1) * d}"/></svg>`);
  }
}
