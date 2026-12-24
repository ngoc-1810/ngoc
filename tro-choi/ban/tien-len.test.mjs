import assert from "node:assert/strict";
import test from "node:test";
import { start, moves, play, bot } from "./rules.mjs";
import { instantWin, pigCost } from "./tien-len.mjs";

const C = (r, suit = 0) => r * 4 + suit; // r: 0 là 3 ... 12 là heo
test("tới trắng", () => {
  assert.equal(instantWin([...Array(12).keys()].map((r) => C(r)).concat(C(12))), "Sảnh rồng");
  assert.equal(instantWin([C(12, 0), C(12, 1), C(12, 2), C(12, 3), C(0), C(1), C(2)]), "Tứ quý heo");
  assert.equal(instantWin([0, 1, 4, 5, 8, 9, 20, 21, 28, 29, 40, 41, 50]), "Sáu đôi");
  assert.equal(instantWin([0, 1, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48]), "");
  assert.equal(pigCost([C(12, 0), C(12, 3), C(5)]), 3);
});
function deal(hands) {
  const s = start("bai", hands.length);
  Object.assign(s, { hands, turn: 0, win: null, ply: 1, table: [], lead: -1, passed: hands.map(() => false), done: [], tally: hands.map(() => 0) });
  return s;
}
const doMove = (s, set) => play(s, set ? moves(s).find((m) => m[1]?.join() === set.join()) : ["pass"]);
test("3 người: bỏ lượt là ra khỏi vòng, người đánh cuối mở vòng mới", () => {
  const s = deal([[C(0), C(5)], [C(1), C(6)], [C(2), C(7)]]);
  doMove(s, [C(0)]);
  doMove(s, [C(1)]);
  doMove(s, null); // người 3 bỏ
  assert.equal(s.turn, 0);
  doMove(s, null); // người 1 bỏ → người 2 mở vòng mới
  assert.equal(s.turn, 1);
  assert.deepEqual(s.table, []);
});
test("chặt heo bằng tứ quý: người bị chặt mất điểm", () => {
  const s = deal([[C(12, 3), C(0)], [C(3, 0), C(3, 1), C(3, 2), C(3, 3), C(9)]]);
  doMove(s, [C(12, 3)]);
  doMove(s, [C(3, 0), C(3, 1), C(3, 2), C(3, 3)]);
  assert.deepEqual(s.tally, [-2, 2]);
});
test("thối heo: người bét còn heo bị trừ", () => {
  const s = deal([[C(5)], [C(0), C(12, 2)]]);
  doMove(s, [C(5)]);
  assert.equal(s.win, 0);
  assert.deepEqual(s.tally, [1 + 2, -1 - 2]);
});
test("máy đánh hết ván, xếp đủ hạng, tổng điểm bằng 0", () => {
  for (let g = 0; g < 300; g++) {
    const n = 2 + (g % 3), s = start("bai", n);
    while (s.win === null) {
      const list = moves(s);
      assert.ok(list.length);
      play(s, list[bot(list, "hard")]);
      assert.ok(s.ply < 500);
    }
    if (!s.note.startsWith("Tới trắng")) assert.equal(s.done.length, n);
    assert.equal(s.tally.reduce((a, b) => a + b, 0), 0);
  }
});
test("đếm lá: có người hết bài là xong, trả theo số lá, cóng gấp đôi, thối heo tính thêm, tổng điểm bằng 0", () => {
  const s = start("bai", 3, null, { kieu: "la", trang: "0" });
  Object.assign(s, { turn: 0, ply: 5, table: [], hands: [[C(5)], [C(1), C(2), C(12, 3)], [...Array(13).keys()].map((r) => C(r, 1)).slice(0, 12).concat(C(3, 2))], win: null, tally: [0, 0, 0] });
  play(s, moves(s).find((m) => m[0] === "play"));
  assert.equal(s.win, 0);
  assert.deepEqual(s.tally, [33, -7, -26]);
  for (let g = 0; g < 40; g++) {
    const v = start("bai", 2 + (g % 3), null, { kieu: "la" });
    for (let i = 0; v.win === null; i++) { assert.ok(i < 300); const l = moves(v); play(v, l[bot(l, "hard")]); }
    assert.equal(v.tally.reduce((a, b) => a + b), 0);
  }
});
