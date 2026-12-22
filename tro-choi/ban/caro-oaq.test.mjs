import test from "node:test";
import assert from "node:assert/strict";
import { start, moves, play } from "./rules.mjs";
import { sow } from "./o-an-quan.mjs";

test("caro: 5 quân liền hàng thì thắng, bị chặn 2 đầu thì không (khi bật luật)", () => {
  const s = start("caro", 2, null, { chan: "1" });
  s.cells[7 * 15 + 0] = -1; // chặn đầu trái
  s.cells[7 * 15 + 6] = -1; // chặn đầu phải
  for (const x of [1, 2, 3, 4]) s.cells[7 * 15 + x] = 1;
  const i = moves(s).findIndex((m) => m[0] === 7 * 15 + 5);
  play(s, moves(s)[i]);
  assert.equal(s.win, null);
  const t = start("caro", 2, null, { chan: "0" });
  for (const x of [1, 2, 3, 4]) t.cells[x] = 1;
  play(t, moves(t).find((m) => m[0] === 5));
  assert.equal(t.win, 0);
});

test("caro: máy chặn ngay hàng 4 của đối thủ", () => {
  const s = start("caro");
  for (const x of [3, 4, 5, 6]) s.cells[15 * 7 + x] = -1;
  s.cells[15 * 7 + 2] = 1;
  const l = moves(s);
  const best = l.reduce((a, b) => (b[2] > a[2] ? b : a));
  assert.equal(best[0], 15 * 7 + 7);
});

test("ô ăn quan: rải xong gặp ô trống thì ăn ô sau nó", () => {
  const p = { pits: [0, 1, 0, 0, 4, 5, 0, 5, 5, 5, 5, 5], quan: [1, 1], score: [0, 0] };
  assert.equal(sow(p, 0, 1, 1), 4); // rải vào ô 2, ô 3 trống, ăn ô 4 (4 sỏi)
  assert.equal(p.pits[4], 0);
});

test("ô ăn quan: ván chơi ngẫu nhiên luôn kết thúc, tổng điểm bảo toàn", () => {
  for (let g = 0; g < 30; g++) {
    const s = start("oaq");
    while (s.win === null) {
      const l = moves(s);
      play(s, l[Math.floor(Math.random() * l.length)]);
    }
    const left = s.pits.reduce((a, b) => a + b, 0) + (s.quan[0] + s.quan[1]) * 10;
    assert.equal(s.score[0] + s.score[1] + left, 70);
  }
});

test("caro 3×3: máy Siêu khó không bao giờ thua", async () => {
  const { bot } = await import("./rules.mjs");
  for (let g = 0; g < 40; g++) {
    const s = start("caro", 2, null, { co: "3" });
    assert.equal(s.cells.length, 9);
    while (s.win === null) {
      const l = moves(s);
      play(s, l[s.turn ? bot(l, "super") : Math.floor(Math.random() * l.length)]);
    }
    assert.notEqual(s.win, 0);
  }
});
