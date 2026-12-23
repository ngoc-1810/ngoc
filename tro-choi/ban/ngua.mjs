// One-die Vietnamese variant: 1 or 6 to start, no overtaking, home slots 1–6.
export const GATE = 50;
export const HORSE_PLY_LIMIT = 3000;
export const HORSE_COLORS = ["Đỏ", "Xanh dương", "Vàng", "Xanh lá"];
export function rotate([x, y], corner) {
  for (let i = 0; i < corner; i++) [x, y] = [14 - y, x];
  return [x, y];
}
const quarter = [[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0]];
export const HORSE_TRACK = HORSE_COLORS.flatMap((_, c) => quarter.map(cell => rotate(cell, c)));
export const horseCorner = (p, count) => count === 2 ? p * 2 : p;
export const horseTrack = (corner, progress) => (corner * 13 + progress) % HORSE_TRACK.length;
export const horseHome = (corner, slot) => rotate([slot, 7], corner);
export const horseBase = corner => [[0,0],[9,0],[9,9],[0,9]][corner];

function enemyAt(s, p, progress) {
  const count = s.horses.length;
  const dest = horseTrack(horseCorner(p, count), progress);
  for (const [o, team] of s.horses.entries()) {
    if (o === p) continue;
    const j = team.findIndex(n => n >= 0 && n <= GATE && horseTrack(horseCorner(o, count), n) === dest);
    if (j >= 0) return [o, j];
  }
  return null;
}

export function classicHorseMoves(s) {
  const p = s.turn, d = s.die, team = s.horses[p], out = [];
  const kick = s.opt?.da !== "0", L = HORSE_TRACK.length;
  const blocked = n => team.includes(n) || (n <= GATE && enemyAt(s, p, n));
  // nguy hiểm: ngựa đối thủ đứng sau ô này 1–6 bước, tung trúng là bị đá
  const danger = n => kick && n <= GATE && s.horses.some((t, o) => o !== p && t.some(m => {
    if (m < 0 || m > GATE) return false;
    const gap = (horseTrack(horseCorner(p, s.horses.length), n) - horseTrack(horseCorner(o, s.horses.length), m) + L) % L;
    return gap >= 1 && gap <= 6;
  }));
  team.forEach((v, i) => {
    let n;
    if (v < 0) {
      if (d !== 6 && (d !== 1 || s.opt?.ra === "6")) return;
      n = 0;
    } else if (v < GATE) {
      n = v + d;
      if (n > GATE) return;
      for (let k = v + 1; k < n; k++) if (blocked(k)) return;
    } else if (v === GATE) {
      n = GATE + d;
      for (let k = GATE + 1; k < n; k++) if (team.includes(k)) return;
    } else {
      n = v + 1;
      if (n > GATE + 6 || d !== n - GATE) return;
    }
    if (team.includes(n) || (!kick && n <= GATE && enemyAt(s, p, n))) return;
    const score = (n <= GATE && enemyAt(s, p, n) ? 60 : 0) + (v < 0 ? 30 : n / 5) + (n > GATE ? 40 : 0)
      + (v >= 0 && danger(v) ? 25 : 0) - (danger(n) ? 30 : 0);
    out.push([i, n, score]);
  });
  return out.length ? out : [["pass"]];
}

export function playClassicHorse(s, move, roll) {
  const [a, n] = move, p = s.turn;
  if (a === "roll") {
    s.die = roll();
    s.lastDie = s.die;
    s.note = "Xúc xắc " + s.die;
    return;
  }
  if (a === "pass") s.note += " · Không có nước";
  else {
    const capture = n <= GATE && s.opt?.da !== "0" && enemyAt(s, p, n);
    if (capture) {
      const [o, i] = capture;
      s.horses[o][i] = -1;
      s.note += " · Đá ngựa!";
    }
    s.horses[p][a] = n;
    if (n > GATE) s.note += " · Vào ô " + (n - GATE);
    if (s.horses[p].every(v => v > GATE + 6 - s.horses[p].length)) s.win = p;
  }
  if (s.die !== 1 && s.die !== 6) s.turn = (p + 1) % s.horses.length;
  s.die = 0;
  if (s.ply >= HORSE_PLY_LIMIT && s.win === null) s.win = s.horses.length;
}
