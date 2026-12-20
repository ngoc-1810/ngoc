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
