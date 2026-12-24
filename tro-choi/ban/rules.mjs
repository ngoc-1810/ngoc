import { Chess } from "./chess.mjs";
import { classicHorseMoves, playClassicHorse } from "./ngua.mjs";
export const names = {
  vua: "Cờ vua",
  tuong: "Cờ tướng",
  up: "Cờ úp",
  bai: "Tiến lên miền Nam",
  sam: "Sâm lốc",
  phom: "Phỏm (tá lả)",
  ngua: "Cờ cá ngựa",
  dat: "Cờ tỉ phú",
  thu: "Cờ thú",
  caro: "Cờ caro",
  oaq: "Ô ăn quan",
};
export const multiKinds = new Set(["bai", "sam", "phom", "ngua", "dat"]);
export const eloKinds = new Set(["vua", "tuong", "thu"]);
import { startDat, chiaDat, datMoves, playDat } from "./ti-phu.mjs";
import { startCards, playCards } from "./tien-len.mjs";
import { startSam, samMoves, playSam } from "./sam.mjs";
import { startPhom, phomMoves, playPhom } from "./phom.mjs";
import { startCaro, caroMoves, playCaro } from "./caro.mjs";
import { startOAQ, oaqMoves, playOAQ } from "./o-an-quan.mjs";
import { startUp, upMoves, playUp, lapThe } from "./co-up.mjs";
export { towns, price } from "./ti-phu.mjs";
export const range = (n) => Array.from({ length: n }, (_, i) => i);
const rand = (n) => Math.floor(Math.random() * n);
// Tuỳ chọn luật: chỉ giữ khoá/giá trị hợp lệ vì phòng online nhận opt từ người chơi.
export const OPTIONS = {
  bai: { kieu: ["hang", "la"], trang: ["1", "0"], thoi: ["1", "0"], ba: ["0", "1"] },
  sam: { bao: ["1", "0"], trang: ["1", "0"] },
  phom: { khan: ["0", "1"] },
  ngua: { so: ["4", "2"], ra: ["16", "6"], da: ["1", "0"] },
  dat: { tien: ["1500", "1000", "2000", "3000"], luot: ["40", "20", "60"], gia: ["1", "0"], chia: ["0", "1"] },
  vua: { gio: ["0", "3", "5", "10"], xep: ["0", "1"] },
  tuong: { gio: ["0", "5", "10", "15"], liet: ["1", "0"] },
  up: { gio: ["0", "5", "10", "15"] },
  thu: { gio: ["0", "3", "5", "10"] },
  oaq: { non: ["5", "0"] },
  caro: { co: ["15", "10", "3"], chan: ["1", "0"] },
};
export const cleanOpt = (kind, opt = {}) =>
  Object.fromEntries(Object.entries(OPTIONS[kind] || {}).map(([k, v]) => [k, v.includes(String(opt?.[k])) ? String(opt[k]) : v[0]]));
// Cờ vua 960: hàng cuối xếp ngẫu nhiên, hai tượng khác màu ô, vua nằm giữa hai xe. Không nhập thành, vì bộ luật chess.mjs chỉ biết nhập thành kiểu thường.
export function xep960(rand) {
  const h = Array(8), trong = () => [...Array(8).keys()].filter((i) => !h[i]), dat = (q, i) => (h[i] = q);
  dat("b", rand(4) * 2);
  dat("b", rand(4) * 2 + 1);
  for (const q of ["q", "n", "n"]) { const o = trong(); dat(q, o[rand(o.length)]); }
  for (const q of ["r", "k", "r"]) dat(q, trong()[0]);
  return h.join("");
}
const fen960 = (h) => `${h}/pppppppp/8/8/8/8/PPPPPPPP/${h.toUpperCase()} w - - 0 1`;
// dau: người đi trước ở sâm lốc và phỏm (người thắng ván trước), không có thì rút thăm.
export function start(kind, rawCount = 2, map, rawOpt, dau) {
  const count = multiKinds.has(kind) ? Math.min(4, Math.max(2, Number(rawCount) || 2)) : 2;
  const s = { kind, count, turn: 0, win: null, note: "", ply: 0, opt: cleanOpt(kind, rawOpt) };
  if (kind === "vua") s.fen = s.opt.xep === "1" ? fen960(xep960(rand)) : new Chess().fen();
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
    if (kind === "tuong" && s.opt.liet === "1") {
      // liệt tốt: hai con tốt cùng cột ngoài cùng (trái của đỏ, phải của đen) lên 1 bước, đứng đối mặt, không đi, không bị ăn
      s.board[54] = 0; s.board[45] = 8;
      s.board[27] = 0; s.board[36] = -8;
    }
  }
  if (kind === "bai" || kind === "sam" || kind === "phom") {
    const deck = range(52);
    for (let i = 51; i; i--) {
      let j = rand(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const truoc = dau >= 0 && dau < count ? dau : rand(count);
    if (kind === "phom") { startPhom(s, deck, truoc); return s; }
    const la = kind === "sam" ? 10 : 13;
    s.hands = range(count).map((i) =>
      deck.slice(i * la, (i + 1) * la).sort((a, b) => a - b),
    );
    if (kind === "sam") { startSam(s, truoc); return s; }
    s.turn = s.hands.reduce((best, h, i) => (h[0] < s.hands[best][0] ? i : best), 0);
    s.table = [];
    startCards(s, count);
  }
  if (kind === "ngua") {
    s.horseRules = 2;
    s.horses = range(count).map(() => Array(Number(s.opt.so)).fill(-1));
  }
  if (kind === "dat") { Object.assign(s, startDat(count, map, s.opt)); if (s.opt.chia === "1") chiaDat(s, rand); }
  if (kind === "up") startUp(s);
  if (kind === "caro") Object.assign(s, startCaro(s.opt));
  if (kind === "oaq") Object.assign(s, startOAQ(s.opt));
  return s;
}
// Chấp quân khi đấu với máy: bỏ bớt quân của một bên trước nước đầu. s.thieu để bảng quân đã ăn không tính nhầm.
export const CHAP = { vua: { ma: ["n", 1], xe: ["r", 1], hau: ["q", 1] }, tuong: { ma: [2, 1], xe: [1, 1], xema: [1, 1, 2, 1] } };
export function chapQuan(s, ben, muc) {
  const q = CHAP[s.kind]?.[muc];
  if (!q) return s;
  s.thieu = { ben, q: [] };
  for (let k = 0; k < q.length; k += 2) s.thieu.q.push(q[k]);
  if (s.kind === "vua") { // bỏ quân bên cánh hậu, mất xe thì mất quyền nhập thành phía đó
    const c = new Chess(s.fen), o = [..."abcdefgh"].map((x) => x + (ben ? 8 : 1)).find((x) => c.get(x)?.type === q[0]);
    c.remove(o);
    const f = c.fen().split(" ");
    if (q[0] === "r") f[2] = f[2].replace(ben ? "q" : "Q", "") || "-";
    s.fen = f.join(" ");
  } else for (const v of s.thieu.q) s.board[s.board.indexOf(ben ? -v : v)] = 0;
  return s;
}
// Ván kế tiếp trong cùng bàn: điểm các trò bài cộng dồn, người vừa thắng đi trước (sâm lốc, phỏm).
export function vanMoi(cu) {
  const s = start(cu.kind, cu.count, cu.map, cu.opt, cu.win);
  if (s.tally && cu.tally) s.tally = s.tally.map((v, k) => v + cu.tally[k]);
  return s;
}
export const river = (i) => i >= 21 && i < 42 && [1, 2, 4, 5].includes(i % 7);
export const trap = (i) => [2, 4, 10, 52, 58, 60].includes(i);
export function pseudo(b, side, animal) {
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
      if (!animal && Math.abs(b[j]) === 8) return; // tốt liệt: không ai ăn được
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
// Nhìn trước 1 nước của đối thủ: điểm = quân ăn được − quân có thể mất ngay sau đó; cờ thú cộng thêm khi tiến gần hang địch.
function lookAhead(b, side, animal, list) {
  const w = animal ? 7 : 9, den = side === 1 ? 3 : 59;
  return list.map((m) => {
    if (m[2] >= 100) return m;
    const after = moved(b, m);
    const risk = Math.max(0, ...pseudo(after, -side, animal).map((r) => Math.min(r[2], 99)));
    const dist = (i) => Math.abs((i % w) - (den % w)) + Math.abs(Math.floor(i / w) - Math.floor(den / w));
    const toward = animal ? (dist(m[0]) - dist(m[1])) * 0.15 : 0;
    return [m[0], m[1], m[2] - 0.9 * risk + toward, ...m.slice(3)];
  });
}
function moved(b, [i, j]) {
  const copy = b.slice();
  copy[j] = copy[i];
  copy[i] = 0;
  return copy;
}
export const card = (c) => "3456789TJQKA2"[c >> 2] + "♠♣♦♥"[c % 4];
const tenLa = (b) => b?.map(card).join(" ").replace(/T/g, "10");
export function type(h) {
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
// Máy Tiến lên: xả nhiều lá nhỏ trước, giữ heo và bom để chặt, chặn hết sức khi đối thủ sắp hết bài.
export function cardScore(s, p, set) {
  const left = s.hands[p].length - set.length, danger = s.hands.some((h, k) => k !== p && !s.done?.includes(k) && h.length <= 2);
  let v = set.length * 60 - set.at(-1);
  if (!left) return 1e4;
  if (danger) return v + set.at(-1) * 2;
  const bomb = type(set) === 4 || type(set) >= 36;
  const same = (r) => s.hands[p].filter((c) => c >> 2 === r).length;
  if (set.length === 1 && same(set[0] >> 2) >= 2 && set[0] >> 2 < 12) v -= 200; // tách đôi
  if (bomb && !s.table.some((c) => c >> 2 === 12)) v -= 300;
  return v;
}
export function beats(h, t) {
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
const theVua = (fen) => fen.split(" ").slice(0, 4).join(" "); // bỏ hai số đếm nước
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
        .map((m) => {
          const c = chess(s), V = { q: 9, r: 5, n: 3, b: 3, p: 1 };
          // trừ quân có thể bị ăn lại ngay sau nước này
          c.move(m);
          const risk = Math.max(0, ...c._moves({ legal: true }).map((r) => V[r.captured] || 0)); // _moves: không dựng tên nước, nhanh hơn nhiều
          c.undo();
          return [m.from, m.to,
            (V[m.captured] || 0) - 0.9 * risk +
              (m.san.includes("#") ? 100 : m.san.includes("+") ? 0.6 : 0) +
              (m.promotion === "q" ? 8 : 0),
            m.promotion];
        });
    case "thu":
      return lookAhead(s.board, side, true, pseudo(s.board, side, true));
    case "tuong":
      return lookAhead(s.board, side, false, pseudo(s.board, side, false).filter((m) => {
        const b = moved(s.board, m);
        return !pseudo(b, -side, false).some(([, j]) => b[j] === 5 * side);
      }));
    case "up":
      return upMoves(s);
    case "bai": {
      const h = s.hands[p],
        a = s.table.length ? [["pass"]] : [];
      for (let mask = 1; mask < 1 << h.length; mask++) {
        if (!s.ply && !(mask & 1)) continue;
        const set = h.filter((_, i) => (mask >> i) & 1);
        if (beats(set, s.table)) a.push(["play", set, cardScore(s, p, set)]);
      }
      return a;
    }
    case "sam":
      return samMoves(s);
    case "phom":
      return phomMoves(s);
    case "ngua":
      return s.die ? (s.horseRules === 2 ? classicHorseMoves(s) : horseMoves(s)) : [["roll"]];
    case "dat":
      return datMoves(s);
    case "caro":
      return caroMoves(s);
    case "oaq":
      return oaqMoves(s);
  }
}
export function bot(list, level = 1200) {
  let noise = 1;
  if (typeof level === "number") {
    noise = Math.max(0.05, (2400 - Math.min(2400, Math.max(400, level))) / 250);
  } else if (level === "easy") {
    noise = 12;
  } else if (level === "medium") {
    noise = 1.5;
  } else if (level === "hard") {
    noise = 1.2;
  } else if (level === "super" || level === "vodoi") {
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
// Cờ tướng: người p có đang chiếu tướng bên kia không.
const chieuTuong = (b, p) => pseudo(b, p ? -1 : 1, false).some(([, j]) => b[j] === (p ? 5 : -5));
// Cờ tướng: đi nước m thì ván có dừng vì lặp thế không (null là chưa, 2 là hoà, 0 hoặc 1 là người thắng).
export const xuLap = (s, m) => { const b = moved(s.board, m); return lapThe(s, b, s.turn, chieuTuong(b, s.turn), duoiDai).win; };
// Đuổi dai, theo luật châu Á như bộ não Fairy-Stockfish: mọi nước trong vòng lặp đều doạ ăn đúng một quân chạy trốn.
// Các ô có quân địch bị phe side doạ ăn nhờ nước vừa đi (bàn truoc thành bàn sau, quân đi từ ô tu tới ô toi).
function biDuoi(truoc, sau, side, tu, toi) {
  const an = (b, phe, o) => pseudo(b, phe, false).filter(([i, j]) => j === o && !chieuTuong(moved(b, [i, j]), phe === 1 ? 1 : 0)); // nước ăn ở ô o mà không hở tướng mình
  const cu = new Set(pseudo(truoc, side, false).map(([i, j]) => i * 90 + j)), ra = new Set();
  for (const [i, j] of pseudo(sau, side, false)) {
    const q = Math.abs(sau[i]), t = Math.abs(sau[j]);
    if (!t || t === 5 || q === 5 || q === 7 || ra.has(j) || cu.has((i === toi ? tu : i) * 90 + j)) continue; // tướng, tốt được đuổi thoải mái; doạ sẵn từ trước không tính
    if (t === 7 && (side === 1 ? j < 45 : j > 44)) continue; // tốt chưa qua sông
    const b = moved(sau, [i, j]);
    if (chieuTuong(b, side === 1 ? 1 : 0)) continue;
    const hon = ((q === 2 || q === 6) && t === 1) || ((q === 3 || q === 4) && [1, 2, 6].includes(t)); // doạ quân mạnh hơn thì có bảo vệ vẫn là đuổi
    if (!hon && ((q === t && an(sau, -side, i).some(([k]) => k === j)) || an(b, -side, j).length)) continue; // mời đổi quân, hoặc có quân bảo vệ
    ra.add(j);
  }
  return ra;
}
// Những người đuổi dai trong một vòng lặp. the: các thế liên tiếp, dạng chữ như s.seen.
function duoiDai(the) {
  const ban = the.map((x) => x.match(/^(.*,-?\d)(-?1)$/)), bi = [null, null]; // bi[p]: ô của các quân bị người p đuổi ở mọi nước tới giờ
  for (let k = 1; k < ban.length; k++) {
    const truoc = ban[k - 1][1].split(",").map(Number), sau = ban[k][1].split(",").map(Number), p = ban[k][2] === "1" ? 1 : 0;
    const toi = sau.findIndex((v, i) => v && v !== truoc[i]), tu = truoc.findIndex((v, i) => v && !sau[i]);
    if (bi[1 - p]?.delete(tu)) bi[1 - p].add(toi); // quân bị đuổi chạy sang ô khác
    const moi = biDuoi(truoc, sau, p ? -1 : 1, tu, toi);
    bi[p] = bi[p] ? new Set([...bi[p]].filter((o) => moi.has(o))) : moi;
  }
  return [0, 1].filter((p) => bi[p]?.size);
}
export function play(s, m) {
  const count = s.count || 2,
    p = s.turn,
    [a, b] = m;
  const nextTurn = (tu = p) => {
    let k = (tu + 1) % count;
    while (s.out?.[k] && k !== tu) k = (k + 1) % count;
    return k;
  };
  let next = nextTurn();
  s.ply++;
  if (s.kind === "ngua" && s.horseRules === 2) return playClassicHorse(s, m, () => rand(6) + 1);
  if (s.kind === "caro") return playCaro(s, m);
  if (s.kind === "oaq") {
    playOAQ(s, m);
    if (s.ply >= 500 && s.win === null) s.win = 2;
    return;
  }
  if (s.kind === "vua") {
    const c = chess(s);
    s.note = c.move({ from: a, to: b, promotion: m[3] }).san;
    s.last = [a, b];
    s.seen = [...(s.seen || []).slice(-60), s.fen]; // thế cờ đã qua, để AI tránh lặp nước thành hoà
    s.fen = c.fen();
    if (c.isCheckmate()) s.win = p;
    else if (c.isDraw() || s.seen.filter((f) => theVua(f) === theVua(s.fen)).length > 1) s.win = count; // c quên các thế đã qua khi mở lại ván hoặc đi lại
  } else if (s.kind === "up") playUp(s, m);
  else if (s.board) {
    const beast = s.kind === "thu";
    if (beast ? [3, 59].includes(b) : Math.abs(s.board[b]) === 5) s.win = p;
    const sau = moved(s.board, m);
    if (beast) s.seen = [...(s.seen || []).slice(-60), sau.join() + (p ? 1 : -1)]; // để AI tránh lặp nước
    else {
      if (s.board[b]) s.seen = []; // ăn quân thì thế cũ không lặp lại được nữa
      const lap = lapThe(s, sau, p, chieuTuong(sau, p), duoiDai, true);
      s.seen = lap.seen.slice(-60); s.lien = lap.lien;
      if (s.win === null) { s.win = lap.win; s.note = lap.note || ""; }
    }
    s.board = sau;
    s.last = [a, b];
  } else if (s.kind === "sam") next = playSam(s, a, b, tenLa(b));
  else if (s.kind === "phom") next = playPhom(s, a, b, (c) => tenLa([c]));
  else if (s.hands) {
    if (!s.done) Object.assign(s, { lead: -1, passed: Array(count).fill(false), done: [], tally: Array(count).fill(0) }); // ván lưu theo luật cũ
    next = playCards(s, b, tenLa(b), (h, t) => t.length > 0 && type(h) !== type(t));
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
  } else next = playDat(s, m, rand, nextTurn);
  s.turn = next;
  if (s.board && s.win === null && !moves(s).length) s.win = p;
  if (s.ply >= 500 && s.kind !== "dat" && s.win === null) s.win = count; // tỉ phú tự dừng theo số lượt
}
