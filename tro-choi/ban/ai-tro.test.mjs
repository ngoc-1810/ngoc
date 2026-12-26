import test from "node:test";
import assert from "node:assert/strict";
import { start, moves, play, bot, pseudo } from "./rules.mjs";
import { caroAI } from "./caro-ai.mjs";
import { oaqAI, boBai, baiAI, thuAI, sinhThu, nguaAI } from "./ai-tro.mjs";
import { playOAQ } from "./o-an-quan.mjs";

const caro = (x, o, turn = 0, opt = {}) => { const s = start("caro", 2, null, { co: "15", chan: "0", ...opt }); x.forEach((i) => (s.cells[i] = 1)); o.forEach((i) => (s.cells[i] = -1)); s.turn = turn; return s; };
const o = (h, c) => h * 15 + c;

test("caro: thắng ngay, chặn ngay", () => {
  const bon = [o(7, 3), o(7, 4), o(7, 5), o(7, 6)];
  assert.ok([o(7, 2), o(7, 7)].includes(caroAI(caro(bon, []), 200, 4).i));
  assert.equal(caroAI(caro(bon, [o(7, 2)], 1), 200, 4).i, o(7, 7));
});
test("caro: tìm ra chuỗi tứ, đánh tới cùng thì thắng", () => {
  // hai hàng ba bị chặn một đầu cắt nhau: tạo tứ kép
  const s = caro([o(7, 4), o(7, 5), o(7, 6), o(4, 7), o(5, 7), o(6, 7)], [o(7, 3), o(3, 7), o(0, 0), o(0, 14), o(14, 0)]);
  const r = caroAI(s, 1500, 12);
  assert.equal(r.i, o(7, 7));
  assert.ok(r.score >= 1e6);
});
test("caro: luật chặn hai đầu không tính là thắng", () => {
  const s = caro([o(7, 3), o(7, 4), o(7, 5), o(7, 6)], [o(7, 2), o(7, 8)], 0, { chan: "1" });
  assert.ok(caroAI(s, 200, 3).score < 1e6);
});
test("caro: thấy trước bẫy tam mở, đỡ tam mở, nghĩ xong không làm đổi bàn cờ", () => {
  // hai hàng hai hở cắt nhau ở (7, 7): đặt vào đó thành hai tam mở, không đỡ được
  const s = caro([o(7, 5), o(7, 6), o(5, 7), o(6, 7)], [o(0, 0), o(0, 14), o(14, 0), o(14, 14)]), truoc = s.cells.join(), r = caroAI(s, 3000, 8);
  assert.ok(r.score > 9e5, JSON.stringify(r)); assert.equal(s.cells.join(), truoc);
  const t = caroAI(caro([o(7, 5), o(7, 6), o(7, 7)], [o(3, 3), o(11, 11)], 1), 800, 6).i; assert.ok([o(7, 3), o(7, 4), o(7, 8), o(7, 9)].includes(t), "đỡ ở " + t);
  for (const co of ["15", "10"]) { const v = start("caro", 2, null, { co, chan: "1" }); for (let k = 0; k < 40 && v.win === null; k++) { const L = moves(v), nuoc = caroAI(v, 30, 4).i, i = L.findIndex((m) => m[0] === nuoc); assert.ok(i >= 0, "nước sai luật"); play(v, L[k % 3 ? i : bot(L, "easy")]); } }
});
test("cờ thú: máy sinh nước đúng như luật chơi", () => {
  const s = start("thu"); for (let k = 0; k < 400; k++) {
    if (s.win !== null || k % 80 === 79) Object.assign(s, start("thu")); const ben = s.turn ? -1 : 1, su = new Int32Array(63 * 63), ra = [], luat = pseudo(s.board, ben, true), n = sinhThu(Int8Array.from(s.board), ben, false, ra, su);
    if (n < 0) assert.ok(luat.some((m) => m[2] >= 100)); else assert.deepEqual(ra.map((m) => m & 4095).sort((x, y) => x - y), luat.map((m) => m[0] * 63 + m[1]).sort((x, y) => x - y));
    const L = moves(s); play(s, L[Math.floor(Math.random() * L.length)]);
  }
});
test("ô ăn quan: dân kẹt trong ô quan thì ván vẫn dừng", () => {
  const s = { pits: [2, 0, 0, 0, 0, 0, 0, 2, 0, 2, 0, 1], quan: [0, 0], score: [44, 19], turn: 0, win: null };
  let n = 0;
  while (s.win === null && ++n < 200) { const r = oaqAI(s, 20, 6); playOAQ(s, r.m); }
  assert.ok(n < 100, "dừng sau " + n);
});
test("ô ăn quan: máy mới hơn hẳn máy cũ", () => {
  let hon = 0;
  for (let g = 0; g < 100; g++) { // 10 ván thì hên xui, hỏng oan khoảng 4%
    const s = start("oaq");
    while (s.win === null) { const L = moves(s); play(s, s.turn === g % 2 ? oaqAI(s, 500, 4).m : L[bot(L, "hard")]); }
    hon += s.win === 2 ? 0 : s.win === g % 2 ? 1 : -1;
  }
  assert.ok(hon >= 40, "hơn " + hon);
});
test("tiến lên: các bộ sinh ra đều hợp luật, máy không nhìn bài người khác", () => {
  for (let g = 0; g < 12; g++) {
    const s = start("bai", 2 + (g % 3), null, { trang: "0" });
    while (s.win === null) {
      const L = moves(s), co = new Set(L.map((m) => (m[1] || []).join()));
      if (s.ply) for (const b of boBai(s.hands[s.turn], s.table)) assert.ok(co.has([...b].sort((x, y) => x - y).join()), "bộ lạ " + b);
      if (s.ply === 4) {
        const kin = { ...s, hands: s.hands.map((h, k) => (k === s.turn ? h : { length: h.length })) }; // tay người khác chỉ còn số lá
        assert.ok(L[baiAI(kin, L, 5).index]);
      }
      play(s, L[bot(L, "hard")]);
    }
  }
});
test("ô ăn quan: quan non chưa đủ 5 dân thì không ăn được, đủ thì ăn", () => {
  const the = (dan, non) => ({ non, pits: [dan, 1, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0], quan: [1, 1], score: [0, 0], turn: 0, win: null });
  // ô 2 có 1 sỏi, rải ngược sang ô 1, ô 0 là quan kề; dùng ô 3 → 2, ô 1 trống, ăn ô 0
  const choi = (dan, non) => { const s = the(dan, non); s.pits[1] = 0; s.pits[3] = 1; playOAQ(s, [3, -1]); return s; };
  assert.equal(choi(4, 5).score[0], 0);
  assert.match(choi(4, 5).note, /Quan non/);
  assert.equal(choi(5, 5).score[0], 15);
  assert.equal(choi(4, 0).score[0], 14);
});
test("cờ thú: vào hang ngay khi được, máy sâu thắng máy cũ", () => {
  const s = start("thu");
  s.board = s.board.map(() => 0); s.board[10] = 8; s.board[62] = -7;
  assert.equal(moves(s)[thuAI(s, moves(s), 100, 3).index][1], 3);
  let hon = 0;
  for (let g = 0; g < 4; g++) {
    const t = start("thu");
    while (t.win === null) { const L = moves(t); play(t, L[t.turn === g % 2 ? thuAI(t, L, 400, 3).index : bot(L, 1400)]); }
    hon += t.win === 2 ? 0 : t.win === g % 2 ? 1 : -1;
  }
  assert.ok(hon >= 2, "hơn " + hon);
});
test("cờ cá ngựa: đá con ngựa sắp về của đối thủ, không đụng tới ván thật", () => {
  const s = start("ngua");
  s.horses = [[10, 30, -1, -1], [39, -1, -1, -1]]; s.die = 3; // 39 của đối thủ đứng đúng ô 13 của mình
  const cu = JSON.stringify(s), L = moves(s);
  assert.equal(L[nguaAI(s, L, 100).index][1], 13);
  assert.equal(JSON.stringify(s), cu);
  assert.equal(nguaAI(s, [["roll"]], 100), null);
});
test("phòng online: tay bài người khác chỉ là số lá, máy vẫn nghĩ được", () => {
  for (const kind of ["bai", "sam"]) {
    const s = start(kind, 2), L = moves(s);
    s.hands = s.hands.map((h, p) => (p === s.turn ? h : h.length));
    const r = baiAI(s, L, 40);
    assert.ok(L[r.index]);
    assert.ok(Number.isFinite(r.score), kind);
  }
});
