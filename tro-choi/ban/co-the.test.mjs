import test from "node:test";
import assert from "node:assert/strict";
import { THE, banTuong } from "./co-the.mjs";
import { start, moves, play, pseudo } from "./rules.mjs";
import { bestMove } from "./ai-co.mjs";
import { xqFen, xqSq } from "./engine.mjs";

test("cờ tướng, liệt tốt: mỗi bên một con, cùng cột ngoài cùng, đối mặt, không đi, không bị ăn", () => {
  const b = start("tuong", 2, null, { liet: "1", gio: "0" }).board, o = (v) => b.flatMap((x, i) => (x === v ? [i] : []));
  assert.deepEqual([o(8), o(-8)], [[45], [36]]);
  assert.deepEqual([o(7), o(-7)], [[56, 58, 60, 62], [29, 31, 33, 35]]);
  const c = b.slice(); c[37] = 1; c[46] = -1; // hai xe đứng sát bên tốt liệt
  for (const side of [1, -1]) assert.ok(!pseudo(c, side, false).some(([a, d]) => [36, 45].includes(a) || [36, 45].includes(d)));
});

// Giải lại từng thế bằng đúng bộ tìm nước mà game dùng để bắt lỗi: đi nước khoá rồi máy chống hết sức vẫn bị chiếu bí đúng hạn.
for (const kind of ["vua", "tuong"])
  test(`Cờ thế ${kind}: thế nào cũng giải được đúng số nước`, () => {
    assert.equal(new Set(THE[kind].map((t) => t[1])).size, THE[kind].length);
    THE[kind].forEach(([n, fen, khoa], i) => {
      const s = start(kind, 2, null, { liet: "0", gio: "0" });
      if (kind === "vua") s.fen = fen;
      else {
        s.board = banTuong(fen);
        assert.equal(s.board.length, 90);
        assert.equal(xqFen(s).split(" ")[0], fen);
      }
      let m = moves(s).find((x) => (kind === "vua" ? x[0] + x[1] : xqSq(x[0]) + xqSq(x[1])) === khoa);
      assert.ok(m, `thế ${i + 1}: nước khoá không hợp lệ`);
      if (n > 1) assert.ok(bestMove(s, moves(s), 9000, 2 * (n - 1)).score < 1e6 - 2 * (n - 1), `thế ${i + 1}: chiếu bí được sớm hơn ${n} nước`);
      for (let con = n - 1; ; con--) {
        play(s, m);
        if (!con) break;
        assert.equal(s.win, null);
        let l = moves(s), r = bestMove(s, l, 9000, 2 * con + 1);
        assert.ok(r.score <= -1e6 + 2 * con + 1, `thế ${i + 1}: máy thoát được khi còn ${con} nước`);
        play(s, l[r.index]);
        l = moves(s); r = bestMove(s, l, 9000, 2 * con);
        assert.ok(r.score >= 1e6 - 2 * con, `thế ${i + 1}: không tìm ra nước tiếp`);
        m = l[r.index];
      }
      assert.equal(s.win, 0, `thế ${i + 1}: đi hết ${n} nước mà chưa chiếu bí`);
    });
  });

test("cờ vua: lặp thế 3 lần thì hoà, kể cả khi giữa chừng có lưu ván hay đi lại", () => {
  const vong = [["g1", "f3"], ["g8", "f6"], ["f3", "g1"], ["f6", "g8"]];
  let s = start("vua");
  for (let n = 0; n < 8; n++) {
    assert.equal(s.win, null);
    play(s, moves(s).find((m) => m[0] === vong[n % 4][0] && m[1] === vong[n % 4][1]));
    s = JSON.parse(JSON.stringify(s));
  }
  assert.equal(s.win, 2);
});
