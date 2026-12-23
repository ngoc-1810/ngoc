import assert from "node:assert/strict";
import test from "node:test";
import { start, moves, play, bot } from "./rules.mjs";
import { SQUARES, rent, JAIL } from "./ti-phu.mjs";

test("bàn 40 ô, 22 đất, 4 ga, 2 công ty", () => {
  assert.equal(SQUARES.length, 40);
  const n = (t) => SQUARES.filter((q) => q.t === t).length;
  assert.deepEqual([n("land"), n("station"), n("util")], [22, 4, 2]);
  assert.equal(SQUARES[JAIL].t, "jail");
});
test("tiền thuê: đủ nhóm gấp đôi, nhà theo bảng, ga và công ty", () => {
  const s = start("dat", 2);
  s.owner[1] = 0;
  assert.equal(rent(s, 1, 7), 2);
  s.owner[3] = 0;
  assert.equal(rent(s, 1, 7), 4);
  s.houses[1] = 5;
  assert.equal(rent(s, 1, 7), 250);
  s.owner[5] = s.owner[15] = 1;
  assert.equal(rent(s, 5, 7), 50);
  s.owner[12] = s.owner[28] = 1;
  assert.equal(rent(s, 12, 7), 70);
});
test("chỉ xây khi đủ nhóm và xây đều", () => {
  const s = start("dat", 2);
  s.owner[1] = 0;
  assert.equal(moves(s).some((m) => m[0] === "build"), false);
  s.owner[3] = 0;
  s.houses[1] = 1;
  assert.deepEqual(moves(s).filter((m) => m[0] === "build").map((m) => m[1]), [3]);
});
test("ở tù: nộp 50 để ra", () => {
  const s = start("dat", 2);
  s.jail[0] = 1;
  s.pos[0] = JAIL;
  const i = moves(s).findIndex((m) => m[0] === "bail");
  play(s, moves(s)[i]);
  assert.equal(s.jail[0], 0);
  assert.equal(s.money[0], 1450);
  assert.equal(s.turn, 0);
});
test("máy đấu máy luôn kết thúc, không lỗi", () => {
  let built = 0;
  for (let g = 0; g < 200; g++) {
    const s = start("dat", 2 + (g % 3), g % 2 ? "pho" : "tinh");
    while (s.win === null) {
      const list = moves(s);
      assert.ok(list.length, "còn nước đi");
      play(s, list[bot(list, "hard")]);
      assert.ok(s.ply < 20000);
    }
    built += s.houses.reduce((a, b) => a + b, 0);
  }
  assert.ok(built > 0, "có xây nhà");
});
test("bản đồ đường phố theo bàn in xưa", async () => {
  const { nameOf } = await import("./ti-phu.mjs");
  const s = start("dat", 2, "pho");
  const all = Array.from({ length: 40 }, (_, i) => nameOf(s, i));
  for (const n of ["Nguyễn Tri Phương", "Nguyễn Kiệm", "Nguyễn Tất Thành"]) assert.ok(all.includes(n));
  assert.equal(nameOf(s, 29), "Nguyễn Tất Thành"); // ngay trước ô Vào tù
  assert.equal(nameOf(s, 30), "Vào tù");
  assert.equal(nameOf(start("dat", 2), 39), "TP. Hồ Chí Minh");
  assert.equal(start("dat", 2, "<script>").map, "tinh");
});
test("bàn Đường phố: công ty 200, thuế thu nhập 10% hoặc 200", async () => {
  const { price, playDat } = await import("./ti-phu.mjs");
  const s = start("dat", 2, "pho");
  assert.equal(price(12, s), 200);
  assert.equal(price(12, start("dat", 2)), 150);
  Object.assign(s, { pos: [1, 0], money: [1000, 1500] });
  const dice = [0, 1]; // rand trả 0 và 1 → xúc xắc 1 + 2, từ ô 1 tới ô 4
  playDat(s, ["roll"], () => dice.shift(), () => 1);
  assert.equal(s.pos[0], 4);
  assert.equal(s.money[0], 900); // 10% của 1000 rẻ hơn 200
});
test("thẻ Ra tù miễn phí và thẻ bến xe gần nhất trả gấp đôi", async () => {
  const { playDat } = await import("./ti-phu.mjs");
  const s = start("dat", 2, "pho");
  Object.assign(s, { jail: [1, 0], pos: [10, 0], free: [1, 0] });
  const i = moves(s).findIndex((m) => m[0] === "free");
  play(s, moves(s)[i]);
  assert.deepEqual([s.jail[0], s.free[0], s.money[0]], [0, 0, 1500]);
  // ô 7 Cơ hội, rút lá "bến xe gần nhất" (vị trí 9 trong bộ) tới ô 15 của người 2: thuê 25 gấp đôi
  Object.assign(s, { pos: [4, 0], turn: 0, jail: [0, 0] });
  s.owner[15] = 1;
  const seq = [0, 1, 9];
  playDat(s, ["roll"], () => seq.shift(), () => 1);
  assert.equal(s.pos[0], 15);
  assert.equal(s.money[1], 1550);
});
test("đổ đôi hoặc 1-6 được đi tiếp, 2-5 thì không", async () => {
  const { playDat } = await import("./ti-phu.mjs");
  for (const [a, b, again] of [[0, 5, true], [5, 0, true], [2, 2, true], [1, 4, false]]) {
    const s = start("dat", 2);
    const seq = [a, b, 0];
    playDat(s, ["roll"], () => seq.shift(), () => 1);
    assert.equal(s.again, again);
  }
});
test("ở tù: tung đôi hoặc 1-6 thì ra tù, số khác thì ở lại", async () => {
  const { playDat } = await import("./ti-phu.mjs");
  for (const [a, b, freed] of [[0, 5, true], [5, 0, true], [3, 3, true], [1, 2, false]]) {
    const s = start("dat", 2);
    Object.assign(s, { jail: [1, 0], pos: [10, 0] });
    const seq = [a, b, 0];
    playDat(s, ["roll"], () => seq.shift(), () => 1);
    assert.equal(s.jail[0] === 0, freed);
  }
});
const lam = (s, ten, ...x) => { const m = moves(s).find((m) => m[0] === ten && x.every((v, k) => v === [m[1], m[3], m[4]][k])); assert.ok(m, "có nước " + ten + " " + x); play(s, m); };
test("cầm đất: lấy nửa giá, không thu tiền, chặn xây, chuộc thêm 10%", () => {
  const s = start("dat", 2);
  s.owner[1] = s.owner[3] = 0;
  lam(s, "cam", 1);
  assert.equal(s.money[0], 1530);
  assert.equal(rent(s, 1, 7), 0);
  assert.ok(!moves(s).some((m) => m[0] === "build"));
  lam(s, "chuoc", 1);
  assert.equal(s.money[0], 1497);
  lam(s, "build", 1);
  assert.ok(!moves(s).some((m) => m[0] === "cam"), "nhóm có nhà thì không cầm");
  lam(s, "ban", 1);
  assert.equal(s.money[0], 1497 - 25);
  assert.equal(s.turn, 0);
});
test("đổi đất: người kia trả lời, đồng ý thì sang tên, mỗi lượt hỏi một lần", () => {
  const s = start("dat", 3);
  s.owner[1] = 0; s.owner[6] = 0; s.owner[3] = 2;
  lam(s, "doi", 3, 6, 50);
  assert.equal(s.turn, 2);
  assert.deepEqual(moves(s).map((m) => m[0]), ["dong-y", "tu-choi"]);
  lam(s, "dong-y");
  assert.deepEqual([s.owner[3], s.owner[6], s.money[0], s.money[2], s.turn, s.hoi], [0, 2, 1450, 1550, 0, null]);
  assert.ok(!moves(s).some((m) => m[0] === "doi"));
});
test("đổi đất: máy không nhận lời hỏi thiệt, từ chối thì trả lượt", () => {
  const s = start("dat", 2);
  s.owner[1] = 0; s.owner[3] = 1;
  lam(s, "doi", 3, -1, 50);
  const L = moves(s);
  assert.equal(L[bot(L, "easy")][0], "tu-choi");
  lam(s, "tu-choi");
  assert.deepEqual([s.turn, s.owner[3]], [0, 1]);
});
test("phá sản: đất về tay chủ nợ, tổng tiền không tự sinh ra", () => {
  const s = start("dat", 3);
  s.money = [10, 500, 500];
  s.owner[39] = 1; s.owner[37] = 1; s.houses[39] = 5; s.houses[37] = 5; s.owner[1] = 0;
  s.pos[0] = 39 - 7;
  const r = Math.random; let k = 0;
  Math.random = () => [2 / 6, 3 / 6][k++ % 2]; // tung 3 + 4 = 7, dừng ở ô 39
  try { play(s, ["roll"]); } finally { Math.random = r; }
  assert.equal(s.out[0], true);
  assert.equal(s.owner[1], 1);
  assert.equal(s.cam[1], 1);
  assert.equal(s.money[1], 500 + 10 + 30);
});
test("phá sản vì thẻ trừ tiền: đất về ngân hàng, không về người mình từng nợ", () => {
  const s = start("dat", 3);
  s.money = [10, 500, 500];
  s.owner[1] = 0; s.no = { 0: 1 }; // lần trước nợ Người 2 nhưng đã trả xong
  s.pos[0] = 2 - 3 + 40;
  const r = Math.random; let k = 0;
  // tung 1 + 2 = 3, dừng ở ô Khí vận (ô 2), rút thẻ thứ hai: trả viện phí 100. Cộng 200 qua Xuất phát rồi trừ, nên hạ sẵn tiền.
  s.money[0] = -160;
  Math.random = () => [0, 1.5 / 6, 1.5 / 10][k++ % 3];
  try { play(s, ["roll"]); } finally { Math.random = r; }
  assert.match(s.card, /viện phí/);
  assert.equal(s.out[0], true);
  assert.deepEqual([s.owner[1], s.money[1]], [-1, 500]);
});
test("đấu giá: bỏ mua thì xoay vòng trả giá, người cuối cùng lấy đất, lượt về đúng chỗ", () => {
  const s = start("dat", 3);
  s.pos[0] = 1; s.buy = true;
  lam(s, "pass");
  assert.equal(s.turn, 1);
  play(s, moves(s).find((m) => m[1] === 10));
  play(s, moves(s).find((m) => m[0] === "thoi"));
  assert.equal(s.turn, 0);
  play(s, moves(s).find((m) => m[1] === 60));
  lam(s, "thoi");
  assert.deepEqual([s.owner[1], s.money[0], s.money[1], s.gia, s.turn], [0, 1440, 1500, null, 1]);
});
test("đấu giá: không ai trả thì đất còn trống; tắt luật thì không đấu", () => {
  const s = start("dat", 2);
  s.pos[0] = 1; s.buy = true;
  lam(s, "pass"); lam(s, "thoi"); lam(s, "thoi");
  assert.deepEqual([s.owner[1], s.gia, s.turn], [-1, null, 1]);
  const t = start("dat", 2, null, { gia: "0" });
  t.pos[0] = 1; t.buy = true;
  lam(t, "pass");
  assert.deepEqual([t.gia ?? null, t.turn], [null, 1]);
});
test("kẹt tiền: được tự chọn cầm gì, đủ thì đi tiếp", () => {
  const s = start("dat", 2);
  s.money = [10, 500]; s.owner[1] = 0; s.owner[34] = 0; s.owner[37] = 1; s.houses[37] = 1; // ô 37 thu 175
  s.pos[0] = 30; // tung 3 + 4 = 7
  const r = Math.random; let k = 0;
  Math.random = () => [2 / 6, 3 / 6][k++ % 2];
  try { play(s, ["roll"]); } finally { Math.random = r; }
  assert.equal(s.ket, true);
  assert.deepEqual([s.money[0], s.money[1], s.turn], [-165, 675, 0]);
  lam(s, "cam", 1);
  assert.equal(s.turn, 0);
  lam(s, "cam", 34);
  assert.deepEqual([s.money[0], s.ket, s.turn, s.out[0]], [25, false, 1, false]);
});
