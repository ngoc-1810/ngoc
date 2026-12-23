import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Chess } from "./chess.mjs";
import { start, moves, play } from "./rules.mjs";
import { timCoTuong } from "./co-tuong.mjs";
import { viTriTuong, viTriVua, xqFen, xqSq } from "./engine.mjs";

const hat = (h) => () => ((h = (h * 16807) % 2147483647) / 2147483647);
test("cờ tướng: gửi cho bộ não đúng thế đầu và các nước đã đi, tốt liệt là ô tường", () => {
  const rn = hat(5);
  for (let van = 0; van < 20; van++) {
    const s = start("tuong"), di = [];
    for (let i = 0; i < 60 && s.win === null; i++) {
      const ds = moves(s), m = ds[Math.floor(rn() * ds.length)];
      if (s.board[m[1]]) di.length = 0;
      di.push(xqSq(m[0]) + xqSq(m[1])); play(s, m);
      if (s.win !== null) break;
      const lenh = viTriTuong(s), [, sau = ""] = lenh.split(" moves "), c = sau ? sau.split(" ") : [];
      assert.deepEqual(c, di.slice(di.length - c.length)); assert.ok(c.length >= Math.min(di.length - 1, 59), lenh);
      assert.equal(lenh.split("*").length, 3);
    }
  }
  assert.equal(xqFen(start("tuong", 2, null, { liet: "0" })), "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1");
});
test("cờ vua: thế cũ cộng các nước đã đi ra đúng thế hiện tại", () => {
  const rn = hat(9);
  for (let van = 0; van < 12; van++) {
    const s = start("vua");
    for (let i = 0; i < 70 && s.win === null; i++) {
      const ds = moves(s); play(s, ds[Math.floor(rn() * ds.length)]);
      if (i % 9) continue;
      const [dau, sau = ""] = viTriVua(s).slice(13).split(" moves "), c = new Chess(dau);
      for (const m of sau.split(" ").filter(Boolean)) c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
      assert.equal(c.fen(), s.fen);
    }
  }
});
test("mạng nơ-ron cờ tướng đúng tệp gốc", () => {
  const f = gunzipSync(readFileSync(new URL("engine/fairy/xiangqi-c07e94a5c7cb.nnue.gz", import.meta.url)));
  assert.ok(createHash("sha256").update(f).digest("hex").startsWith("c07e94a5c7cb"));
});
test("máy cờ tướng dự phòng: nước đi luôn đúng luật, thấy là chiếu bí", () => {
  const rn = hat(3);
  for (let van = 0; van < 12; van++) {
    const s = start("tuong");
    for (let i = 0; i < 80 && s.win === null; i++) {
      const ds = moves(s), r = timCoTuong(s, 1e4, 1);
      assert.ok(ds.some((m) => m[0] === r.from && m[1] === r.to), JSON.stringify(s.board));
      play(s, ds[Math.floor(rn() * ds.length)]);
    }
  }
  // hai xe đỏ dồn tướng đen: chiếu bí trong 1 nước
  const s = start("tuong", 2, null, { liet: "0" }); s.board = Array(90).fill(0);
  Object.entries({ 4: -5, 84: 5, 9: 1, 26: 1 }).forEach(([o, q]) => (s.board[o] = q));
  const r = timCoTuong(s, 2000); play(s, [r.from, r.to]);
  assert.equal(s.win, 0);
});
