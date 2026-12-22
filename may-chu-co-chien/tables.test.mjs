import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { start, moves, play, bot, names } from "../tro-choi/ban/rules.mjs";
import { HORSE_PLY_LIMIT } from "../tro-choi/ban/ngua.mjs";
import { table } from "./tables.mjs";
class Peer extends EventEmitter {
  readyState = 1;
  close() { this.readyState = 3; this.emit("close"); }
  constructor() {
    super();
    table(this);
  }
  send(raw) {
    this.data = JSON.parse(raw);
  }
  act(msg) {
    this.emit("message", JSON.stringify(msg));
  }
}
for (const kind of Object.keys(names)) {
  test(kind + " · hai người, kiểm tra lượt và mã", () => {
    const a = new Peer(),
      b = new Peer(),
      extra = new Peer();
    // tắt tới trắng: bài chia ngẫu nhiên đôi khi tới trắng làm ván xong ngay, test đi nước sẽ hỏng
    a.act({ kind, opt: { trang: "0" } });
    const code = a.data.code;
    assert.match(code, /^\d{8}$/);
    assert.equal(a.data.ready, false);
    b.act({ kind, code });
    assert.ok(a.data.ready && b.data.ready);
    extra.act({ kind, code });
    assert.ok(extra.data.error);
    const { state } = a.data;
    if (kind === "bai") {
      assert.equal(state.hands[1], 13);
      assert.equal(b.data.state.hands[0], 13);
    }
    const [active, other] = state.turn ? [b, a] : [a, b];
    other.act({ revision: 0, move: 0 });
    active.act({ revision: 0, move: 999999 });
    assert.equal(a.data.revision, 0);
    active.act({ revision: 0, move: 0 });
    assert.equal(b.data.revision, 1);
    assert.equal(a.data.state.turn, b.data.state.turn);
    a.emit("close");
    assert.ok(b.data.error);
  });
  test(kind + " · máy chơi trọn ván", () => {
    const s = start(kind);
    const maxPlies = kind === "ngua" ? HORSE_PLY_LIMIT + 1 : 502;
    while (s.win === null && s.ply < maxPlies) {
      const list = moves(s);
      assert.ok(list.length);
      play(s, list[bot(list)]);
    }
    assert.ok([0, 1, 2].includes(s.win));
  });
}
test("Cờ vua · chiếu hết", () => {
  const s = start("vua");
  for (const move of ["f2f3", "e7e5", "g2g4", "d8h4"])
    play(
      s,
      moves(s).find(([a, b]) => a + b === move),
    );
  assert.equal(s.win, 1);
});
test("Cờ tướng · không được để lộ mặt tướng", () => {
  const s = start("tuong");
  assert.equal(moves(s).length, 44);
  s.board.fill(0);
  s.board[4] = -5;
  s.board[85] = 5;
  s.board[40] = 1;
  assert.ok(!moves(s).some(([i, j]) => i === 40 && j === 41));
});
test("Cờ thú · chuột chặn hổ nhảy sông", () => {
  const s = start("thu");
  s.board.fill(0);
  s.board[15] = 6;
  assert.ok(moves(s).some(([i, j]) => i === 15 && j === 43));
  s.board[22] = -1;
  assert.ok(!moves(s).some(([i, j]) => i === 15 && j === 43));
});
test("phòng cờ online: đồng hồ máy chủ và xin đi lại", () => {
  const a = new Peer();
  a.act({ kind: "vua", opt: { gio: "3" } });
  const b = new Peer();
  b.act({ kind: "vua", code: a.data.code });
  assert.deepEqual(a.data.state.clock, [180000, 180000]);
  const w = a.data.p === a.data.state.turn ? a : b, other = w === a ? b : a;
  w.act({ move: 0, revision: w.data.revision });
  const fen = w.data.state.fen;
  other.act({ undo: "ask" }); // chưa đi nước nào: không được xin
  assert.equal(w.data.undoAsk, null);
  w.act({ undo: "ask" });
  assert.equal(other.data.undoAsk, w.data.p);
  other.act({ undo: "yes" });
  assert.equal(w.data.undoAsk, null);
  assert.notEqual(w.data.state.fen, fen);
  assert.equal(w.data.state.turn, w.data.p);
  a.close();
});
