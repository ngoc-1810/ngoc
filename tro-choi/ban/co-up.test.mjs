import test from "node:test";
import assert from "node:assert/strict";
import { start, moves, play, xuLap } from "./rules.mjs";
import { bestMove } from "./ai-co.mjs";
import { giauUp, xaoUp } from "./co-up.mjs";
import { upAI } from "./co-up-may.mjs";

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

test("cờ úp: máy tự đánh trọn đoạn đầu ván, nước nào cũng hợp lệ và không sửa bàn cờ đưa vào", () => {
  const s = start("up");
  for (let k = 0; k < 60 && s.win === null; k++) {
    const l = moves(s);
    if (!l.length) break;
    const truoc = JSON.stringify(s), r = upAI({ ...s, that: undefined }, l, 15);
    assert.equal(JSON.stringify(s), truoc);
    assert.ok(r === null || (l[r.index] && Number.isFinite(r.score)));
    play(s, l[r ? r.index : 0]);
  }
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

// Chạy vòng nước đi cho tới khi xử xong, tối đa n nước.
const vong = (s, ds, n = 16) => { for (let k = 0; k < n && s.win === null; k++) di(s, ...ds[k % ds.length]); return s; };
const tuong = (quan, turn = 0) => {
  const s = start("tuong", 2, null, { liet: "0", gio: "0" });
  s.board = Array(90).fill(0); s.turn = turn;
  for (const [i, v] of Object.entries(quan)) s.board[i] = v;
  return s;
};
const DUOI = [[22, 23], [5, 4], [23, 22], [4, 5]]; // xe đỏ đuổi chiếu tướng đen qua lại
for (const [ten, ban] of [["cờ úp", trong], ["cờ tướng", tuong]])
  test(`${ten}: xử lặp thế đúng cả khi bên bị chiếu là người đi nước lặp thứ ba`, () => {
    const s = vong(ban({ 5: -5, 84: 5, 22: 1 }), DUOI);
    assert.equal(s.win, 1); assert.equal(s.ply, 8); assert.match(s.note, /Người 1 chiếu dai/);
    const xen = ban({ 5: -5, 84: 5, 22: 1 }); // mỗi vòng có một nước không chiếu thì hoà
    vong(xen, [[22, 23], [5, 4], [23, 32], [4, 13], [32, 23], [13, 4], [23, 22], [4, 5]], 20);
    assert.equal(xen.win, 2);
  });
test("cờ tướng: lặp thế không chiếu thì hoà, ăn quân thì đếm lại, đen chiếu dai cũng thua", () => {
  const nen = { 4: -5, 84: 5, 45: 1, 0: -1 }, qua = [[45, 54], [0, 9], [54, 45], [9, 0]];
  const s = vong(tuong(nen), qua);
  assert.equal(s.win, 2); assert.equal(s.ply, 8); assert.match(s.note, /Lặp thế/);
  const an = vong(tuong({ ...nen, 47: -7 }), qua, 4);
  di(an, 45, 47); assert.equal(an.seen.length, 1); assert.equal(an.win, null);
  assert.equal(vong(tuong({ 5: -5, 85: 5, 66: -1 }, 1), [[66, 67], [85, 84], [67, 66], [84, 85]]).win, 0);
});
// Đuổi dai. Mỗi dòng: tên, quân trên bàn, bên đi trước, vòng nước đi, kết quả (2 là hoà).
const TUONG = { 3: -5, 85: 5 }, NGANG = [[18, 19], [72, 73], [19, 18], [73, 72]]; // pháo đen chạy qua lại, xe đỏ bám theo cột
const DUOI_DAI = [
  ["xe đuổi pháo không có bảo vệ", { 72: 1, 18: -6 }, 1, NGANG, 1],
  ["pháo có xe bảo vệ thì không tính là đuổi", { 72: 1, 18: -6, 26: -1 }, 1, NGANG, 2],
  ["xe với xe là mời đổi quân", { 72: 1, 18: -1 }, 1, NGANG, 2],
  ["mã đuổi xe thì có bảo vệ vẫn thua", { 40: 2, 23: -1, 5: -1 }, 1, [[23, 32], [40, 51], [32, 23], [51, 40]], 1],
  ["đen đuổi thì đen thua", { 17: -1, 71: 6 }, 0, [[71, 70], [17, 16], [70, 71], [16, 17]], 0],
  ["tốt chưa qua sông được đuổi", { 72: 1, 27: -7, 29: -7, 8: -1 }, 1, [[8, 7], [72, 74], [7, 8], [74, 72]], 2],
  ["quân đứng yên bị doạ sẵn, xe đi chỗ khác rồi về: vòng có nước không đuổi thì hoà", { 72: 1, 18: -6 }, 1, [[18, 19], [72, 73], [19, 20], [73, 82], [20, 19], [82, 73], [19, 18], [73, 72]], 2],
];
for (const [ten, quan, turn, ds, kq] of DUOI_DAI)
  test("cờ tướng đuổi dai: " + ten, () => {
    const s = vong(tuong({ ...TUONG, ...quan }, turn), ds, 24);
    assert.equal(s.win, kq, s.note);
    assert.match(s.note, kq === 2 ? /Lặp thế/ : /đuổi dai, xử thua/);
  });
test("cờ tướng đuổi dai: lặp lần hai có lời nhắc, ván lưu rồi mở lại vẫn xử đúng, máy tránh nước thua", () => {
  let s = vong(tuong({ ...TUONG, 72: 1, 18: -6 }, 1), NGANG, 4);
  assert.match(s.note, /Người 1 đang đuổi dai/);
  s = JSON.parse(JSON.stringify(s));
  vong(s, NGANG, 3);
  assert.equal(s.win, null);
  assert.equal(xuLap(s, [73, 72]), 1);
  const l = moves(s), r = bestMove(s, l, 1000, 2);
  assert.notDeepEqual(l[r.index].slice(0, 2), [73, 72]);
});
test("máy không đi nước chiếu dai bị xử thua, bị chiếu dai thì đi nước lặp để thắng", () => {
  for (const ban of [trong, tuong]) {
    const thua = vong(ban({ 5: -5, 84: 5, 22: 1 }), DUOI, 7); // đen đi 4 → 5 là đỏ thua
    if (ban === tuong) assert.equal(xuLap(thua, [4, 5]), 1);
    let l = moves(thua), r = bestMove(thua, l, 1500, 2);
    assert.deepEqual(l[r.index].slice(0, 2), [4, 5]);
    const chieu = ban({ 4: -5, 84: 5, 26: 1, 9: -1, 11: -1 }); // đỏ đang kém xe, muốn hoà, nhưng 23 → 22 lần nữa là thua
    di(chieu, 26, 22); vong(chieu, [[4, 5], [22, 23], [5, 4], [23, 22]], 7);
    assert.equal(chieu.win, null);
    l = moves(chieu); r = bestMove(chieu, l, 1500, 2);
    assert.notDeepEqual(l[r.index].slice(0, 2), [23, 22]);
  }
});

test("cờ úp: đi lại thì xáo lại quân úp, vẫn đủ loại", () => {
  const s = start("up"), cu = s.that.join(), dem = (t) => [...t].sort().join();
  let doi = false;
  for (let k = 0; k < 5; k++) { const truoc = dem(s.that); xaoUp(s); assert.equal(dem(s.that), truoc); doi ||= s.that.join() !== cu; }
  assert.ok(doi);
});
