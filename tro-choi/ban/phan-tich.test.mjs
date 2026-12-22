import test from "node:test";
import assert from "node:assert/strict";
import { cham } from "./phan-tich.mjs";
import { start, moves, play } from "./rules.mjs";
import { bestMove } from "./ai-co.mjs";

const the = (ply, v, them) => ({ ply, turn: ply % 2, win: null, v, ...them });
test("chấm ván: điểm nhìn từ bên sắp đi, nước sai tính cho bên vừa đi", () => {
  const r = cham([the(0, 20), the(1, -10), the(2, 900), the(3, -890), the(4, undefined)]); // đen mất hậu ở nước 2
  assert.deepEqual(Object.keys(r.loi), ["2"]); assert.equal(r.loi[2].ten, "Sai lầm nặng");
  assert.ok(r.p[2] > 0.9 && r.p[4] === null); assert.ok(r.dung[0] > 95 && r.dung[1] < 30);
});
test("đi đúng nước máy chọn, thua vì đầu hàng, nhảy cóc nước thì không bắt lỗi; tự làm hoà lúc đang thắng thì có", () => {
  assert.deepEqual(cham([the(0, 0), the(1, 600, { trung: true })]).loi, {});
  assert.deepEqual(cham([the(0, 0), { ply: 1, turn: 1, win: 1 }]).loi, {});
  assert.deepEqual(cham([the(0, 500), the(3, 500)]).loi, {});
  assert.equal(cham([the(0, 900), { ply: 1, turn: 1, win: 2 }]).loi[1].muc, 0);
  assert.deepEqual(cham([the(0, undefined)]).dung, [null, null]);
});
test("máy tìm nước thật: cho không con hậu bị bắt lỗi", () => {
  const s = start("vua", 2), ds = [], tinh = () => { const l = moves(s), r = bestMove(s, l, 3000, 3); ds.push({ ply: s.ply, turn: s.turn, win: s.win, v: r.score }); };
  tinh(); for (const [a, b] of [["e2", "e4"], ["e7", "e5"], ["d1", "h5"], ["b8", "c6"], ["h5", "f7"]]) { play(s, moves(s).find((m) => m[0] === a && m[1] === b)); tinh(); }
  const { loi } = cham(ds); assert.equal(loi[5]?.muc, 0); assert.ok(!loi[1] && !loi[2]);
});
