import assert from "node:assert/strict";
import test from "node:test";
import { start, moves, play } from "./rules.mjs";
import { GATE, HORSE_TRACK, horseTrack, horseHome } from "./ngua.mjs";

function turn(s, die, mine, opponent, count = 2) {
  Object.assign(s, { turn: 0, die, horses: [mine, opponent || [-1, -1, -1, -1], ...Array.from({length: count - 2}, () => [-1,-1,-1,-1])] });
  return moves(s);
}

test("cờ cá ngựa có đường chữ thập và bốn làn riêng 1–6", () => {
  assert.equal(new Set(HORSE_TRACK.map(String)).size, 52);
  const home = Array.from({length:4}, (_,c) => Array.from({length:6}, (_,i) => horseHome(c, i + 1))).flat();
  assert.equal(new Set(home.map(String)).size, 24);
  assert.equal(home.some(cell => HORSE_TRACK.some(stop => String(stop) === String(cell))), false);
  assert.deepEqual(HORSE_TRACK[horseTrack(0, GATE)], [0,7]);
});
test("1 hoặc 6 mới ra quân và được tung tiếp, không vượt quân", () => {
  const s = start("ngua");
  assert.equal(s.horseRules, 2);
  assert.deepEqual(moves(s), [["roll"]]);
  assert.deepEqual(turn(s, 2, [-1,-1,-1,-1]), [["pass"]]);
  for (const die of [1,6]) {
    const list = turn(s, die, [-1,-1,-1,-1]);
    play(s, list[0]);
    assert.equal(s.turn, 0);
    assert.equal(s.horses[0][0], 0);
  }
  const list = turn(s, 3, [0,2,-1,-1]);
  assert.equal(list.some(m => m[0] === 0), false);
  assert.equal(list.some(m => m[0] === 1 && m[1] === 5), true);
});
test("chặn và đá đúng ô, không nhảy qua cửa chuồng", () => {
  const s = start("ngua"), enemy = [29,-1,-1,-1]; // starts opposite: (26+29) mod 52 = 3
  assert.deepEqual(turn(s, 4, [0,-1,-1,-1], enemy), [["pass"]]);
  play(s, turn(s, 3, [0,-1,-1,-1], enemy)[0]);
  assert.equal(s.horses[0][0], 3);
  assert.equal(s.horses[1][0], -1);
  assert.deepEqual(turn(s, 2, [GATE-1,-1,-1,-1]), [["pass"]]);
});
test("vào 1–6 theo điểm xúc xắc và phải xếp đủ ô 3–6 mới thắng", () => {
  const s = start("ngua");
  assert.equal(turn(s, 4, [GATE,GATE+3,-1,-1]).some(m => m[0] === 0), false);
  play(s, turn(s, 3, [GATE,GATE+4,GATE+5,GATE+6])[0]);
  assert.equal(s.win, 0);
  assert.equal(s.horses[0][0], GATE+3);
  const t = start("ngua");
  assert.deepEqual(turn(t, 3, [GATE+1,-1,-1,-1]), [["pass"]]);
  assert.deepEqual(turn(t, 2, [GATE+1,-1,-1,-1]).map(m => m.slice(0,2)), [[0,GATE+2]]);
});
test("ván lưu nhanh 28 ô giữ luật cũ", () => {
  const s = start("ngua");
  delete s.horseRules;
  assert.deepEqual(turn(s, 1, [-1,-1,-1,-1]), [["pass"]]);
  assert.deepEqual(turn(s, 6, [-1,-1,-1,-1]).map(m => m[1]), [0,0,0,0]);
});

test("tuỳ chọn luật: lọc giá trị lạ, chỉ tung 6 mới ra quân, tiền đầu ván", async () => {
  const { start, moves, cleanOpt } = await import("./rules.mjs");
  assert.deepEqual(cleanOpt("ngua", { ra: "9", x: 1 }), { so: "4", ra: "16", da: "1" });
  const s = start("ngua", 2, null, { ra: "6" });
  s.die = 1;
  assert.deepEqual(moves(s), [["pass"]]);
  s.die = 6;
  assert.ok(moves(s).some((m) => m[1] === 0));
  assert.equal(start("dat", 2, "pho", { tien: "3000" }).money[0], 3000);
});

test("cờ cá ngựa: 60 ván máy đấu máy đều có người thắng trước giới hạn nước", () => {
  let h = 1; const rnd = () => ((h = (h * 48271) % 2147483647) / 2147483647), cu = Math.random; Math.random = rnd;
  try { for (let v = 0; v < 60; v++) { const s = start("ngua"); let n = 0; while (s.win === null && n++ < 4000) play(s, moves(s).reduce((a, b) => ((b[2] || 0) > (a[2] || 0) ? b : a))); assert.ok(s.win === 0 || s.win === 1, `ván ${v}: win=${s.win} sau ${n} nước`); } }
  finally { Math.random = cu; }
});
