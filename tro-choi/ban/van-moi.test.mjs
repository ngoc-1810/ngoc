// Các kiểu ván mới: máy chấp quân, cá ngựa 2 ngựa, Tỷ phú chia sẵn đất, đếm bài đã ra.
import test from "node:test";
import assert from "node:assert/strict";
import { CHAP, bot, chapQuan, moves, play, start } from "./rules.mjs";
import { Chess } from "./chess.mjs";
import { bestMove } from "./ai-co.mjs";
import { SQUARES } from "./ti-phu.mjs";
import { classicHorseMoves, playClassicHorse, GATE } from "./ngua.mjs";

test("chấp quân: chỉ bên chấp thiếu đúng quân đó, ván vẫn đi được, máy vẫn nghĩ được", () => {
  for (const kind of ["vua", "tuong"]) for (const muc of Object.keys(CHAP[kind])) for (const ben of [0, 1]) {
    const goc = start(kind), s = chapQuan(start(kind), ben, muc), so = (x, b) => (kind === "vua" ? x.fen.split(" ")[0].match(b ? /[a-z]/g : /[A-Z]/g).length : x.board.filter((v) => (b ? v < 0 : v > 0)).length);
    assert.equal(so(s, ben), so(goc, ben) - s.thieu.q.length, kind + muc); assert.equal(so(s, 1 - ben), so(goc, 1 - ben));
    if (kind === "vua") { new Chess(s.fen); assert.equal(s.fen.split(" ")[2], muc !== "xe" ? "KQkq" : ben ? "KQk" : "Kkq"); }
    const l = moves(s); assert.ok(l.length > 10); play(s, l[bestMove(s, l, 60, 2).index]); assert.equal(s.win, null); assert.ok(moves(s).length > 10);
  }
  assert.equal(chapQuan(start("vua"), 1, "").thieu, undefined); assert.equal(chapQuan(start("vua"), 1, "xema").thieu, undefined);
});
test("cá ngựa ván nhanh: hai ngựa về ô 5 và 6 là thắng, bốn ngựa vẫn như cũ", () => {
  const s = start("ngua", 3, null, { so: "2" }); assert.deepEqual(s.horses, [[-1, -1], [-1, -1], [-1, -1]]);
  s.horses[0] = [GATE + 6, GATE + 4]; s.die = 5; assert.deepEqual(classicHorseMoves(s).map((m) => m.slice(0, 2)), [[1, GATE + 5]]);
  playClassicHorse(s, [1, GATE + 5]); assert.equal(s.win, 0);
  const b = start("ngua", 2); b.horses[0] = [GATE + 6, GATE + 5, GATE + 4, GATE + 2]; b.die = 3; playClassicHorse(b, [3, GATE + 3]); assert.equal(b.win, 0);
  let buoc = 0; const t = start("ngua", 4, null, { so: "2" }); while (t.win === null && buoc++ < 3000) { const l = moves(t); play(t, l[bot(l, "hard")]); } assert.ok(t.win < 4);
});
test("Tỷ phú chia sẵn đất: mỗi người 4 lô khác nhóm màu, tiền giữ nguyên, ván chạy tới cùng", () => {
  for (let lan = 0; lan < 40; lan++) for (const n of [2, 3, 4]) {
    const s = start("dat", n, "tinh", { chia: "1" });
    for (let p = 0; p < n; p++) { const lo = SQUARES.filter((q, i) => s.owner[i] === p); assert.equal(lo.length, 4); assert.equal(new Set(lo.map((q) => q.g)).size, 4); assert.ok(lo.every((q) => q.t === "land")); assert.equal(s.money[p], 1500); }
  }
  assert.ok(start("dat", 2).owner.every((o) => o === -1));
  const s = start("dat", 3, "tinh", { chia: "1", luot: "20" }); let k = 0; while (s.win === null && k++ < 9000) { const l = moves(s); play(s, l[bot(l, "hard")]); } assert.notEqual(s.win, null);
});
test("bài đã ra: cộng với bài trên tay luôn đủ bộ, không lá nào đếm hai lần", () => {
  for (const [kind, la] of [["bai", 13], ["sam", 10]]) for (let lan = 0; lan < 20; lan++) {
    const s = start(kind, 4, null, { trang: "0" });
    for (let k = 0; s.win === null && k < 400; k++) { const l = moves(s); play(s, l[bot(l, "hard")]); const ds = [...(s.ra || []), ...s.hands.flat()]; assert.equal(ds.length, la * 4); assert.equal(new Set(ds).size, la * 4); }
  }
});
