import test from "node:test";
import assert from "node:assert/strict";
import { THE, banTuong } from "./co-the.mjs";
import { start, moves, play } from "./rules.mjs";
import { bestMove } from "./ai-co.mjs";
import { xqFen, xqSq } from "./engine.mjs";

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
