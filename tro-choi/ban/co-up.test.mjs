import test from "node:test";
import assert from "node:assert/strict";
import { start, moves, play } from "./rules.mjs";
import { upAI, giauUp, xaoUp } from "./co-up.mjs";

const trong = (quan, that = {}, turn = 0) => {
  const s = start("up");
  s.board = Array(90).fill(0); s.that = Array(90).fill(0); s.turn = turn;
  for (const [i, v] of Object.entries(quan)) s.board[i] = v;
  for (const [i, v] of Object.entries(that)) s.that[i] = v;
  return s;
};
const di = (s, i, j) => { const m = moves(s).find((x) => x[0] === i && x[1] === j); assert.ok(m, `đi được ${i} → ${j}`); play(s, m); };
const den = (s, i) => moves(s).filter((m) => m[0] === i).map((m) => m[1]).sort((a, b) => a - b);

test("cờ úp: mỗi bên 15 quân úp đủ loại, tướng ngửa, 44 nước đầu như cờ tướng", () => {
  const s = start("up");
  assert.deepEqual([s.board[4], s.board[85]], [-5, 5]);
  for (const side of [1, -1]) {
    const o = [...s.board.keys()].filter((i) => s.board[i] * side > 10);
    assert.deepEqual(o.map((i) => s.that[i]).sort(), [1, 1, 2, 2, 3, 3, 4, 4, 6, 6, 7, 7, 7, 7, 7]);
  }
  assert.equal(moves(s).length, moves(start("tuong", 2, null, { liet: "0" })).length);
});

test("cờ úp: quân úp đi theo ô, đi xong lật; sĩ tượng đã lật qua sông được, sĩ còn úp chỉ vào cung", () => {
  const s = trong({ 3: -5, 85: 5, 81: 11, 84: 14, 0: -1 }, { 81: 4, 84: 1 });
  assert.deepEqual(den(s, 84), [76]);
  di(s, 81, 36); // xe úp đi thẳng, lật ra sĩ
  assert.equal(s.board[36], 4);
  assert.ok(s.lat && s.note.includes("Lật ra Sĩ"));
  const t = trong({ 3: -5, 85: 5, 40: 4, 38: 3 });
  assert.deepEqual(den(t, 40), [30, 32, 48, 50]);
  assert.deepEqual(den(t, 38), [18, 22, 54, 58]);
});

test("cờ úp: ăn quân úp thì chỉ người ăn biết mặt, bàn gửi đi không có mặt quân úp", () => {
  const s = trong({ 4: -5, 84: 5, 9: 1, 0: -11, 8: -11 }, { 0: 6, 8: 2 });
  s.board[3] = -4;
  di(s, 9, 0);
  assert.deepEqual(s.an, [[16], []]);
  assert.deepEqual(giauUp(s, 0).an, [[16], []]);
  assert.deepEqual(giauUp(s, 1).an, [[10], []]);
  assert.ok(!JSON.stringify(giauUp(s, 0)).includes('"that"'));
});

test("cờ úp: máy không cần mặt quân úp vẫn tính được, thấy chiếu bí thì đi", () => {
  const s = trong({ 4: -5, 84: 5, 9: 1, 20: 1, 8: -11 }, { 8: 7 }), l = moves(s);
  const r = upAI({ ...s, that: undefined }, l, 2000, 4);
  play(s, l[r.index]);
  assert.equal(s.win, 0);
  const d = start("up"), r2 = upAI({ ...d, that: undefined }, moves(d), 500, 2);
  assert.ok(moves(d)[r2.index]);
});

test("cờ úp: chiếu dai thì thua, lặp thế không chiếu thì hoà", () => {
  const s = trong({ 4: -5, 84: 5, 45: 1, 0: -1 });
  const chieu = trong({ 4: -5, 84: 5, 26: 1 });
  di(chieu, 26, 22);
  for (let k = 0; k < 9 && chieu.win === null; k++) { const [a, b] = [[4, 5], [22, 23], [5, 4], [23, 22]][k % 4]; di(chieu, a, b); }
  assert.equal(chieu.win, 1);
  for (let k = 0; k < 12 && s.win === null; k++) { const [a, b] = [[45, 54], [0, 9], [54, 45], [9, 0]][k % 4]; di(s, a, b); }
  assert.equal(s.win, 2);
});

test("cờ úp: đi lại thì xáo lại quân úp, vẫn đủ loại", () => {
  const s = start("up"), cu = s.that.join(), dem = (t) => [...t].sort().join();
  let doi = false;
  for (let k = 0; k < 5; k++) { const truoc = dem(s.that); xaoUp(s); assert.equal(dem(s.that), truoc); doi ||= s.that.join() !== cu; }
  assert.ok(doi);
});
