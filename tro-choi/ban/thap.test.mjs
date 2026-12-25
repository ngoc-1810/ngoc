import test from "node:test";
import assert from "node:assert/strict";
import { DOI_THU, tangThap } from "./thap.mjs";
import { names, OPTIONS, CHAP, multiKinds, start, moves, chapQuan, xep960, play, bot } from "./rules.mjs";
import { kyHieuTuong, khaiCuoc, ghiNuoc } from "./bien-ban.mjs";
import { Chess } from "./chess.mjs";

test("Leo tháp: trò nào cũng đủ mười tầng, luật hợp lệ, vào ván là đi được", () => {
  for (const kind of Object.keys(names)) for (let i = 0; i < DOI_THU.length; i++) {
    const t = tangThap(kind, i);
    for (const [k, v] of Object.entries(t.opt)) assert.ok(OPTIONS[kind][k].includes(v), `${kind} ${k}`);
    assert.ok(!t.chap || CHAP[kind][t.chap]);
    assert.ok(t.count === 2 || multiKinds.has(kind));
    const s = chapQuan(start(kind, t.count, "tinh", { trang: "0", ...t.opt }), 1 - t.me, t.chap);
    assert.equal(s.count, t.count);
    assert.ok(s.win !== null || moves(s).length);
  }
});
test("Leo tháp: trò đông người thì tầng trên không ít người hơn tầng dưới", () => {
  for (const kind of multiKinds) for (let i = 1; i < 10; i++) assert.ok(tangThap(kind, i).count >= tangThap(kind, i - 1).count, kind);
});
test("biên bản: nước cuối ván bài vẫn ghi lá vừa đánh", () => {
  for (const [kind, opt] of [["bai", { trang: "0", kieu: "la" }], ["bai", { trang: "0", kieu: "hang" }], ["phom", {}]]) {
    let s = start(kind, 2, null, opt), cu;
    while (s.win === null) { cu = JSON.parse(JSON.stringify(s)); const l = moves(s); play(s, l[bot(l, "hard")]); }
    if (s.cuoi) assert.equal(ghiNuoc(cu, s), s.cuoi);
    assert.doesNotMatch(ghiNuoc(cu, s), /Xếp hạng|còn \d+ lá|điểm lẻ/);
  }
});
test("cờ 960: đủ quân, tượng khác màu, vua giữa hai xe, chơi được và chấp quân được", () => {
  for (let g = 0; g < 200; g++) {
    const h = xep960((n) => Math.floor(Math.random() * n));
    assert.equal([...h].sort().join(""), "bbknnqrr");
    assert.notEqual(h.indexOf("b") % 2, h.lastIndexOf("b") % 2);
    assert.ok(h.indexOf("r") < h.indexOf("k") && h.indexOf("k") < h.lastIndexOf("r"));
  }
  for (const muc of ["ma", "xe", "hau"]) {
    const s = chapQuan(start("vua", 2, null, { xep: "1" }), 1, muc);
    assert.equal(new Chess(s.fen).board().flat().filter(Boolean).length, 31);
    for (let i = 0; i < 20 && s.win === null; i++) { const l = moves(s); play(s, l[bot(l, 1400)]); }
  }
});
test("biên bản: ký hiệu cờ tướng và tên khai cuộc", () => {
  const s = start("tuong", 2, null, { liet: "0" }), di = (a, b) => { const cu = JSON.parse(JSON.stringify(s)); play(s, moves(s).find((m) => m[0] === a && m[1] === b)); return ghiNuoc(cu, s); };
  const o = (x, y) => y * 9 + x, ds = [di(o(7, 7), o(4, 7)), di(o(7, 0), o(6, 2)), di(o(7, 9), o(6, 7)), di(o(8, 0), o(7, 0))];
  assert.deepEqual(ds, ["P2-5", "M8.7", "M2.3", "X9-8"]);
  assert.equal(khaiCuoc("tuong", ds), "Pháo đầu gặp mã");
  assert.equal(khaiCuoc("tuong", ["P2-5", "P8-5"]), "Thuận pháo");
  const b = Array(90).fill(0); b[o(4, 3)] = b[o(4, 6)] = 1;
  assert.equal(kyHieuTuong(b, [o(4, 3), o(4, 1)]), "Xt.2");
  assert.equal(kyHieuTuong(b, [o(4, 6), o(4, 8)]), "Xs/2");
  assert.equal(khaiCuoc("vua", ["e4", "c5", "Nf3"]), "Phòng thủ Sicilia");
  assert.equal(khaiCuoc("vua", ["a3"]), "");
});
