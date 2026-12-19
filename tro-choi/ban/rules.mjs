import { Chess } from "./chess.mjs";
import { classicHorseMoves, playClassicHorse } from "./ngua.mjs";
export const names = {
  vua: "Cờ vua",
  tuong: "Cờ tướng",
  bai: "Tiến lên miền Nam",
  ngua: "Cờ cá ngựa",
  dat: "Cờ tỉ phú",
  thu: "Cờ thú",
};
export const multiKinds = new Set(["bai", "ngua", "dat"]);
export const eloKinds = new Set(["vua", "tuong", "thu"]);
export const towns =
  "Xuất phát|Hà Nội|Huế|Cơ hội|Hội An|Đà Lạt|Thuế|Phú Quốc|Sa Pa|Cơ hội|Hạ Long|Đà Nẵng|Thuế|Cần Thơ|Nha Trang|Cơ hội|Hải Phòng|Vũng Tàu|Thuế|Quy Nhơn".split(
    "|",
  );
export const price = (i) => 100 + 20 * i;
export const range = (n) => Array.from({ length: n }, (_, i) => i);
const rand = (n) => Math.floor(Math.random() * n);
export function start(kind, rawCount = 2) {
  const count = multiKinds.has(kind) ? Math.min(4, Math.max(2, Number(rawCount) || 2)) : 2;
  const s = { kind, count, turn: 0, win: null, note: "", ply: 0 };
  if (kind === "vua") s.fen = new Chess().fen();
  if (kind === "tuong" || kind === "thu") {
    const top =
      kind === "tuong"
        ? [
            1,
            2,
            3,
            4,
            5,
            4,
            3,
            2,
            1,
            ...range(9).fill(0),
            0,
            6,
            0,
            0,
            0,
            0,
            0,
            6,
            0,
            7,
            0,
            7,
            0,
            7,
            0,
            7,
            0,
            7,
          ]
        : [7, 0, 0, 0, 0, 0, 6, 0, 3, 0, 0, 0, 2, 0, 1, 0, 5, 0, 4, 0, 8];
    s.board = [
      ...top.map((v) => -v),
      ...range(kind === "thu" ? 21 : 18).fill(0),
      ...top.reverse(),
    ];
  }
  if (kind === "bai") {
    const deck = range(52);
    for (let i = 51; i; i--) {
      let j = rand(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    s.hands = range(count).map((i) =>
      deck.slice(i * 13, (i + 1) * 13).sort((a, b) => a - b),
    );
    s.turn = s.hands.reduce((best, h, i) => (h[0] < s.hands[best][0] ? i : best), 0);
    s.table = [];
  }
  if (kind === "ngua") {
    s.horseRules = 2;
    s.horses = range(count).map(() => [-1, -1, -1, -1]);
  }
  if (kind === "dat")
    Object.assign(s, {
      round: 0,
      pos: range(count).fill(0),
      money: range(count).fill(1200),
      owner: range(20).fill(-1),
      out: range(count).fill(false),
    });
  return s;
}
export const river = (i) => i >= 21 && i < 42 && [1, 2, 4, 5].includes(i % 7);
export const trap = (i) => [2, 4, 10, 52, 58, 60].includes(i);
function pseudo(b, side, animal) {
  const w = animal ? 7 : 9,
    out = [];
  b.forEach((v, i) => {
    if (v * side <= 0) return;
    const x = i % w,
      y = Math.floor(i / w),
      p = Math.abs(v);
    function add(a, d) {
      let j = i + a + d * w;
      if (x + a < 0 || x + a >= w || j < 0 || j >= b.length || b[j] * side > 0)
        return;
      if (animal) {
        if (j === (side === 1 ? 59 : 3) || (river(j) && p !== 1)) return;
        const q = Math.abs(b[j]);
        if (q && !(trap(j) && (side === 1 ? j > 31 : j < 31))) {
          if (
            river(i) !== river(j) ||
            (p === 8 && q === 1) ||
            (p < q && !(p === 1 && q === 8))
          )
            return;
        }
      }
      out.push([
        i,
        j,
        animal
          ? [3, 59].includes(j)
            ? 100
            : qvalue(b[j])
          : [0, 9, 4, 2, 2, 100, 5, 1][Math.abs(b[j])],
      ]);
    }
    for (const a of [-1, 1])
      for (const d of [-1, 1]) {
        if (animal) continue;
        if (p === 2) {
          if (!b[i + a]) add(2 * a, d);
          if (!b[i + d * w]) add(a, 2 * d);
        }
        if (
          p === 3 &&
          !b[i + a + d * w] &&
          (side === 1 ? y + 2 * d >= 5 : y + 2 * d <= 4)
        )
          add(a * 2, d * 2);
        if (
          p === 4 &&
          Math.abs(x + a - 4) <= 1 &&
          Math.abs(y + d - (side === 1 ? 8 : 1)) <= 1
        )
          add(a, d);
      }
    for (const [a, d] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const step = a + d * w;
      if (animal) {
        let n = 1;
        if (p === 6 || p === 7)
          while (river(i + n * step)) {
            if (b[i + n * step]) {
              n = 0;
              break;
            }
            n++;
          }
        if (n) add(n * a, n * d);
        continue;
      }
      if (p === 7 && (d === -side || (!d && (side === 1 ? y < 5 : y >= 5))))
        add(a, d);
      if (
        p === 5 &&
        Math.abs(x + a - 4) <= 1 &&
        Math.abs(y + d - (side === 1 ? 8 : 1)) <= 1
      )
        add(a, d);
      if (p === 1 || p === 6 || (p === 5 && !a)) {
        let screen = false;
        for (
          let n = 1;
          x + n * a >= 0 && x + n * a < w && b[i + n * step] !== undefined;
          n++
        ) {
          const target = b[i + n * step];
          if (p === 5) {
            if (target === -5 * side) add(0, n * d);
            if (target) break;
            continue;
          }
          if (!target) {
            if (!screen) if (n) add(n * a, n * d);
            continue;
          }
          if (p === 6 && !screen) {
            screen = true;
            continue;
          }
          add(n * a, n * d);
          break;
        }
      }
    }
  });
  return out;
}
const qvalue = (v) => Math.abs(v);
function moved(b, [i, j]) {
  const copy = b.slice();
  copy[j] = copy[i];
  copy[i] = 0;
  return copy;
}
export const card = (c) => "3456789TJQKA2"[c >> 2] + "♠♣♦♥"[c % 4];
function type(h) {
  let n = h.length,
    r = h.map((c) => c >> 2);
  if (r[0] === r[n - 1]) return n;
  if (n >= 3 && r[n - 1] < 12 && r.every((v, i) => v === r[0] + i))
    return 10 + n;
  if (
    n >= 6 &&
    n % 2 === 0 &&
    r[n - 1] < 12 &&
    r.every((v, i) => v === r[0] + (i >> 1))
  )
    return 30 + n;
  return 0;
}
function beats(h, t) {
  const a = type(h),
    b = type(t);
  if (!a) return false;
  if (!t.length) return true;
  if (a === b) return h.at(-1) > t.at(-1);
  if (b === 1 && t[0] >= 48) return a === 4 || a >= 36;
  if ((b === 2 && t[0] >= 48) || b === 36) return a === 4 || a >= 38;
  return a >= 38 && b === 4;
}
export const track = (p, n, count = 2) => (n + (count === 2 ? 14 : 7) * p) % 28;
function horseMoves(s) {
  const count = s.count || s.horses.length,
    p = s.turn,
    h = s.horses[p],
    a = [];
  const enemyAt = (pos) =>
    s.horses.some((eh, o) => o !== p && eh.some((ep) => ep >= 0 && ep < 28 && track(o, ep, count) === pos));
  h.forEach((v, i) => {
    const n = v < 0 ? 0 : v + s.die;
    if ((v < 0 && s.die !== 6) || n > 31 || h.includes(n)) return;
    for (let k = v + 1; k < n; k++)
      if (h.includes(k) || (k < 28 && enemyAt(track(p, k, count)))) return;
    a.push([
      i,
      n,
      (n < 28 && enemyAt(track(p, n, count)) ? 50 : 0) + (v < 0 ? 10 : n),
    ]);
  });
  return a.length ? a : [["pass"]];
}
const chessCache = new WeakMap();
function chess(s) {
  if (!chessCache.has(s)) chessCache.set(s, new Chess(s.fen));
  return chessCache.get(s);
}
export function moves(s) {
  if (s.win !== null) return [];
  const p = s.turn,
    side = p ? -1 : 1;
  switch (s.kind) {
    case "vua":
      return chess(s)
        .moves({ verbose: true })
        .map((m) => [
          m.from,
          m.to,
          ({ q: 9, r: 5, n: 3, b: 3, p: 1 }[m.captured] || 0) +
            (m.san.includes("#") ? 100 : m.san.includes("+") ? 0.6 : 0) +
            (m.promotion === "q" ? 8 : 0),
          m.promotion,
        ]);
    case "thu":
      return pseudo(s.board, side, true);
    case "tuong":
      return pseudo(s.board, side, false).filter((m) => {
        const b = moved(s.board, m);
        return !pseudo(b, -side, false).some(([, j]) => b[j] === 5 * side);
      });
    case "bai": {
      const h = s.hands[p],
        a = s.table.length ? [["pass"]] : [];
      for (let mask = 1; mask < 1 << h.length; mask++) {
        if (!s.ply && !(mask & 1)) continue;
        const set = h.filter((_, i) => (mask >> i) & 1);
        if (beats(set, s.table))
          a.push(["play", set, set.length * 60 - set.at(-1)]);
      }
      return a;
    }
    case "ngua":
      return s.die ? (s.horseRules === 2 ? classicHorseMoves(s) : horseMoves(s)) : [["roll"]];
    case "dat":
      return s.buy ? [["buy", null, 1], ["pass"]] : [["roll"]];
  }
}
export function bot(list, level = 1200) {
  let noise = 1;
  if (typeof level === "number") {
    noise = Math.max(0.05, (2400 - Math.min(2400, Math.max(400, level))) / 250);
  } else if (level === "easy") {
    noise = 12;
  } else if (level === "hard") {
    noise = 1.2;
  } else if (level === "super") {
    noise = 0.05;
  }
  let best = -Infinity,
    index = 0;
  list.forEach((m, i) => {
    const score = (m[2] || 0) + Math.random() * noise;
    if (score > best) {
      best = score;
      index = i;
    }
  });
  return index;
}
export function play(s, m) {
  const count = s.count || 2,
    p = s.turn,
    [a, b] = m;
  const nextTurn = () => {
    let k = (p + 1) % count;
    while (s.out?.[k] && k !== p) k = (k + 1) % count;
    return k;
  };
  let next = nextTurn();
  s.ply++;
  if (s.kind === "ngua" && s.horseRules === 2) return playClassicHorse(s, m, () => rand(6) + 1);
  if (s.kind === "vua") {
    const c = chess(s);
    s.note = c.move({ from: a, to: b, promotion: m[3] }).san;
    s.fen = c.fen();
    if (c.isCheckmate()) s.win = p;
    else if (c.isDraw()) s.win = count;
  } else if (s.board) {
    const beast = s.kind === "thu";
    if (beast ? [3, 59].includes(b) : Math.abs(s.board[b]) === 5) s.win = p;
    s.board = moved(s.board, m);
    s.last = [a, b];
  } else if (s.hands) {
    s.table = b || [];
    s.note = b ? b.map(card).join(" ") : "Bỏ lượt · mở vòng mới";
    s.hands[p] = s.hands[p].filter((c) => !s.table.includes(c));
    if (!s.hands[p].length) s.win = p;
  } else if (s.horses) {
    if (a === "roll") {
      s.die = rand(6) + 1;
      s.note = "Xúc xắc " + s.die;
      return;
    }
    if (a !== "pass") {
      if (b < 28) {
        const dest = track(p, b, count);
        for (let o = 0; o < count; o++) {
          if (o === p) continue;
          const j = s.horses[o].findIndex((ep) => ep >= 0 && ep < 28 && track(o, ep, count) === dest);
          if (j >= 0) {
            s.horses[o][j] = -1;
            s.note += " · Đá ngựa!";
          }
        }
      }
      s.horses[p][a] = b;
      if (s.horses[p].every((n) => n >= 28)) s.win = p;
    } else s.note += " · Không có nước";
    if (s.die === 6) next = p;
    s.die = 0;
  } else {
    if (a === "roll") {
      const d = rand(6) + 1;
      if (s.pos[p] + d >= 20) s.money[p] += 200;
      const i = (s.pos[p] = (s.pos[p] + d) % 20);
      s.note = d + " bước · " + towns[i];
      let change = 0;
      if (towns[i] === "Thuế") change = -120;
      else if (towns[i] === "Cơ hội") change = rand(2) ? 180 : -80;
      else if (s.owner[i] >= 0 && s.owner[i] !== p) {
        change = -price(i) / 2;
        s.money[s.owner[i]] -= change;
      } else if (i && s.owner[i] === -1 && s.money[p] >= price(i)) {
        s.buy = true;
        return;
      }
      s.money[p] += change;
      if (change) s.note += " " + (change > 0 ? "+" : "") + change;
    } else {
      s.buy = false;
      if (a === "buy") {
        s.owner[s.pos[p]] = p;
        s.money[p] -= price(s.pos[p]);
        s.note += " · Đã mua";
      }
    }
    const worth = (k) =>
      s.money[k] + s.owner.reduce((n, v, i) => n + (v === k ? price(i) : 0), 0);
    if (s.money[p] < 0) {
      if (s.out) s.out[p] = true;
      const alive = range(count).filter((k) => !s.out?.[k]);
      if (alive.length === 1) s.win = alive[0];
    } else if (++s.round >= 30 * count) {
      const alive = range(count).filter((k) => !s.out?.[k]);
      const scores = alive.map((k) => [k, worth(k)]).sort((x, y) => y[1] - x[1]);
      s.win = scores.length > 1 && scores[0][1] === scores[1][1] ? count : scores[0][0];
    }
  }
  s.turn = next;
  if (s.board && s.win === null && !moves(s).length) s.win = p;
  if (s.ply >= 500 && s.win === null) s.win = count;
}
