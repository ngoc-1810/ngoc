import test, { mock } from "node:test";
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
    a.act({ leave: true });
    if (["bai", "sam", "phom", "ngua", "dat"].includes(kind)) assert.deepEqual(b.data.ghe.map((g) => g.may), [true, false]);
    else assert.ok(b.data.error);
    b.act({ leave: true });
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
  a.act({ leave: true });
  b.act({ leave: true });
});
test("phòng phỏm: giấu bài và nọc tới hết ván, đủ người bấm Ván mới thì chia lại, giữ điểm", () => {
  const a = new Peer(), b = new Peer();
  a.act({ kind: "phom" });
  b.act({ kind: "phom", code: a.data.code });
  a.act({ again: true }); // đang chơi thì không chia lại được
  assert.equal(a.data.again, 0);
  while (a.data.state.win === null) {
    assert.equal(a.data.state.noc, b.data.state.noc);
    assert.equal(typeof a.data.state.noc, "number");
    assert.equal(typeof a.data.state.hands[1], "number");
    const x = a.data.state.turn === a.data.p ? a : b, l = moves(x.data.state);
    x.act({ move: bot(l), revision: x.data.revision });
  }
  assert.ok(Array.isArray(a.data.state.hands[1]));
  const { tally, win } = a.data.state;
  a.act({ again: true }); a.act({ again: true });
  assert.equal(b.data.again, 1);
  assert.notEqual(b.data.state.win, null);
  b.act({ again: true });
  assert.equal(a.data.again, 0);
  if (a.data.state.win === null) {
    assert.deepEqual(a.data.state.tally, tally);
    assert.equal(a.data.state.turn, win);
  }
  a.act({ leave: true });
  b.act({ leave: true });
});
test("phòng cờ: ván mới thì đổi bên", () => {
  const a = new Peer(), b = new Peer();
  a.act({ kind: "caro", opt: { co: "3" } });
  b.act({ kind: "caro", code: a.data.code });
  for (const i of [0, 3, 1, 4, 2]) { const x = a.data.state.turn === a.data.p ? a : b; x.act({ move: moves(x.data.state).findIndex((m) => m[0] === i), revision: x.data.revision }); }
  assert.equal(a.data.state.win, 0);
  a.act({ again: true }); b.act({ again: true });
  assert.equal(a.data.p, 1);
  assert.equal(a.data.state.win, null);
  a.act({ leave: true });
  b.act({ leave: true });
});
const KHOA = "khoa-rieng-cua-may-a";
test("rớt mạng: vào lại đúng ghế bằng khoá, đi tiếp được, người lạ không ngồi vào được", () => {
  const a = new Peer(), b = new Peer(), la = new Peer(), a2 = new Peer();
  a.act({ kind: "caro", key: KHOA, ten: " Lan\u0000 " });
  const { code } = a.data;
  a.close(); // chủ phòng sang Zalo gửi mã, trang bị ngủ
  b.act({ kind: "caro", code });
  assert.deepEqual(b.data.ghe, [{ ten: "Lan", may: false, vang: true }, { ten: "", may: false, vang: false }]);
  la.act({ kind: "caro", code });
  assert.ok(la.data.error);
  a2.act({ kind: "caro", code, key: KHOA });
  assert.equal(a2.data.p, 0);
  assert.equal(b.data.ghe[0].vang, false);
  assert.equal(JSON.stringify(b.data).includes(KHOA), false);
  a2.act({ move: 0, revision: 0 });
  assert.equal(b.data.revision, 1);
  const a3 = new Peer(); // mở thêm thẻ khác cùng khoá: thẻ cũ bị mời ra, thẻ mới chơi tiếp
  a3.act({ kind: "caro", code, key: KHOA });
  assert.ok(a2.data.error);
  assert.equal(a3.data.revision, 1);
  assert.equal(b.data.ghe[0].vang, false);
  a3.act({ leave: true });
  assert.ok(b.data.error);
});
test("vắng quá lâu: trò hai người đóng phòng, trò nhiều người máy chơi thay rồi vẫn vào lại được", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1e6 });
  try {
    const a = new Peer(), b = new Peer();
    a.act({ kind: "vua" });
    b.act({ kind: "vua", code: a.data.code });
    a.close();
    mock.timers.tick(119e3);
    assert.equal(b.data.error, undefined);
    mock.timers.tick(2e3);
    assert.ok(b.data.error);

    const c = new Peer(), d = new Peer();
    c.act({ kind: "bai", count: 3, key: KHOA, opt: { trang: "0" } });
    const { code } = c.data;
    c.act({ themMay: true }); // một mình thì chưa thêm máy được
    assert.equal(c.data.ready, false);
    d.act({ kind: "bai", code });
    d.act({ themMay: true });
    assert.equal(d.data.ready, true);
    assert.deepEqual(d.data.ghe.map((g) => g.may), [false, false, true]);
    assert.equal(d.data.nguoi, 2);
    c.close();
    // tới lượt mình thì mình đi, còn lại máy đi: ván phải chạy tới hết
    for (let i = 0; i < 400 && d.data.state.win === null; i++) {
      if (d.data.state.turn === d.data.p) d.act({ move: bot(moves(d.data.state)), revision: d.data.revision });
      else { const r = d.data.revision; mock.timers.tick(20001); assert.ok(d.data.revision > r); }
    }
    assert.notEqual(d.data.state.win, null);
    mock.timers.tick(121e3);
    assert.equal(d.data.ghe[0].may, true);
    const c2 = new Peer();
    c2.act({ kind: "bai", code, key: KHOA });
    assert.equal(d.data.ghe[0].may, false);
    c2.act({ again: true });
    assert.equal(d.data.again, 1);
    c2.act({ leave: true });
    d.act({ again: true }); // còn một người thì một mình bấm là đủ
    assert.equal(d.data.again, 0);
    assert.equal(d.data.state.ply < 5, true);
    d.act({ leave: true });
    const e = new Peer();
    e.act({ kind: "bai", code });
    assert.ok(e.data.error); // hết người thì phòng đóng
  } finally { mock.timers.reset(); }
});
test("biểu cảm: báo cho cả phòng, chặn số lạ và bấm dồn", () => {
  const a = new Peer(), b = new Peer();
  a.act({ kind: "caro" });
  b.act({ kind: "caro", code: a.data.code });
  b.act({ cam: 3 });
  assert.deepEqual(a.data, { cam: [1, 3] });
  a.data = null;
  for (const cam of [4, 99, -1, "1", null]) b.act({ cam });
  assert.equal(a.data, null);
  b.act({ hoi: 1 });
  assert.deepEqual(b.data, { con: true });
  a.act({ leave: true });
});
