import assert from "node:assert/strict";
import test from "node:test";
import { start, moves, play, bot, vanMoi } from "./rules.mjs";
import { boSam, honSam, trangSam } from "./sam.mjs";
import { xep, nut, laAn } from "./phom.mjs";
import { baiAI } from "./ai-tro.mjs";

const C = (so, chat = 0) => "3456789TJQKA2".indexOf(so) * 4 + chat; // C("K", 3): già cơ
const di = (s, a, la) => { const m = moves(s).find((x) => x[0] === a && (!la || x[1].join() === [...la].sort((x, y) => x - y).join())); assert.ok(m, "không có nước " + a + " " + la); play(s, m); };
const co = (s, a, la) => moves(s).some((x) => x[0] === a && (!la || x[1].join() === [...la].sort((x, y) => x - y).join()));

test("sâm: bộ bài và chặn, không phân chất", () => {
  assert.deepEqual(boSam([C("A"), C("2", 1), C("3")]), [13, 0]); // A-2-3 là sảnh nhỏ nhất
  assert.deepEqual(boSam([C("Q"), C("K"), C("A", 2)]), [13, 11]);
  assert.equal(boSam([C("K"), C("A"), C("2")]), null);
  assert.ok(!honSam([C("5", 3)], [C("5", 0)]), "cùng số thì không chặn được");
  const tu = [0, 1, 2, 3].map((x) => C("4", x));
  assert.ok(honSam(tu, [C("2")]) && !honSam(tu, [C("2"), C("2", 1)]) && !honSam(tu, [C("A")]));
  assert.equal(trangSam(["3", "4", "5", "6", "7", "8", "9", "T", "J", "Q"].map((x, i) => C(x, i % 4))), "Sảnh rồng");
});
function sam(hands, opt) {
  const s = start("sam", hands.length, null, { bao: "0", trang: "0", ...opt }, 0);
  return Object.assign(s, { hands: hands.map((h) => h.sort((a, b) => a - b)), turn: 0, win: null });
}
test("sâm: chặt heo, cóng, thối heo, hết bài là xong ván", () => {
  const s = sam([[C("2"), C("5"), C("6")], [...[0, 1, 2, 3].map((x) => C("4", x)), C("9")], [C("2", 1), C("K")]]);
  di(s, "play", [C("2")]);
  di(s, "play", [0, 1, 2, 3].map((x) => C("4", x)));
  assert.deepEqual(s.tally, [-10, 10, 0]);
  di(s, "pass"); di(s, "pass");
  di(s, "play", [C("9")]);
  assert.equal(s.win, 1);
  assert.deepEqual(s.tally, [-12, 10 + 2 + 20, -20]); // người 3 cóng 15 và thối một heo 5
});
test("sâm: không để lại toàn heo, chặn người báo 1 bằng lá to nhất", () => {
  const s = sam([[C("2"), C("5"), C("9")], [C("7")]]);
  assert.ok(!co(s, "play", [C("5")]) && !co(s, "play", [C("9")]) && co(s, "play", [C("2")]));
  di(s, "play", [C("2")]); di(s, "pass");
  assert.ok(!co(s, "play", [C("5")]) && co(s, "play", [C("9")]));
});
test("báo sâm: chặn được thì người báo đền, không ai chặn thì ăn cả bàn", () => {
  const tay = () => [[C("3"), C("K")], [C("4"), C("5")], [C("6"), C("7")]];
  let s = sam(tay(), {}); s.hoi = 0;
  di(s, "khong"); assert.equal(s.turn, 1);
  di(s, "khong"); di(s, "khong"); assert.equal(s.turn, 0); assert.ok(co(s, "play", [C("3")]));
  s = sam(tay(), {}); s.hoi = 0;
  di(s, "sam"); di(s, "play", [C("3")]); di(s, "play", [C("4")]);
  assert.equal(s.win, 1); assert.deepEqual(s.tally, [-40, 20, 20]);
  s = sam(tay(), {}); s.hoi = 0;
  di(s, "sam"); di(s, "play", [C("K")]); di(s, "pass"); di(s, "pass"); di(s, "play", [C("3")]);
  assert.equal(s.win, 0); assert.deepEqual(s.tally, [40, -20, -20]);
});

test("phỏm: xếp bài ít điểm lẻ nhất, lá ăn phải nằm trong phỏm", () => {
  assert.deepEqual([nut(C("A")), nut(C("2")), nut(C("3")), nut(C("K"))], [1, 2, 3, 13]);
  const h = [C("7", 0), C("7", 1), C("7", 2), C("8", 2), C("9", 2), C("K", 0)];
  const x = xep(h);
  assert.equal(x.diem, 14 + 13); // 7-8-9 rô, để lẻ hai lá 7 và K
  assert.equal(xep(h, [C("7", 0)]).diem, 8 + 9 + 13); // đã ăn 7 bích thì phải giữ ba lá 7
  assert.equal(xep([C("Q"), C("K"), C("A")]).phom.length, 0); // Q-K-A không phải phỏm
  assert.equal(xep([C("5"), C("6"), C("9")], [C("5")]), null);
});
test("phỏm: ăn thì người đánh mất điểm, không được phá phỏm có lá ăn", () => {
  const s = start("phom", 2, null, null, 0);
  Object.assign(s, { win: null, tally: [0, 0], hands: [[C("7"), C("K"), C("Q", 1)], [C("7", 1), C("7", 2), C("2", 1), C("9", 3)]] });
  di(s, "danh", [C("7")]);
  assert.ok(co(s, "an") && laAn(s) === C("7"));
  di(s, "an");
  assert.deepEqual(s.tally, [-1, 1]);
  assert.ok(!co(s, "danh", [C("7", 1)]) && co(s, "danh", [C("9", 3)]));
  assert.deepEqual(s.rac[0], []);
});
test("phỏm: ù khi chỉ còn dư nhiều nhất một lá", () => {
  const s = start("phom", 3, null, null, 0), ba = (x) => [0, 1, 2].map((k) => C(x, k));
  Object.assign(s, { win: null, tally: [0, 0, 0], turn: 1, buoc: "boc", rac: [[C("9", 3)], [], []], hands: [[C("3")], [...ba("5"), ...ba("8"), C("J"), C("Q"), C("2")], [C("4")]], noc: [C("K")] });
  di(s, "boc");
  assert.equal(s.win, 1);
  assert.deepEqual(s.tally, [-5, 10, -5]);
  assert.equal(s.ha[1].length, 3);
});
for (const kind of ["sam", "phom"]) test(kind + ": máy đánh hết 300 ván, không mất lá, tổng điểm bằng 0, ván sau người thắng đi trước", () => {
  for (let g = 0; g < 300; g++) {
    let s = start(kind, 2 + (g % 3));
    for (let i = 0; s.win === null; i++) {
      const l = moves(s);
      assert.ok(l.length && i < 300);
      play(s, l[bot(l, g % 2 ? "hard" : "easy")]);
      if (kind === "phom") {
        const het = [...s.hands.flat(), ...s.noc, ...s.rac.flat(), ...s.ha.flat(2).filter((c) => c !== null)];
        assert.equal(new Set(het).size, het.length);
        assert.equal(het.length, 9 * s.count + 1 + 4 * s.count - 1);
      }
    }
    assert.equal(s.tally.reduce((a, b) => a + b, 0), 0);
    assert.ok(s.win < s.count);
    const cu = s; s = vanMoi(s);
    if (s.win === null) assert.equal(s.turn, cu.win);
  }
});
test("máy nghĩ kỹ không nhìn trộm bài và luôn trả nước hợp lệ", () => {
  for (let g = 0; g < 9; g++) {
    const s = start("sam", 2 + (g % 3), null, { trang: "0" });
    for (let i = 0; i < 12 && s.win === null; i++) {
      const l = moves(s), kin = structuredClone(s);
      kin.hands = kin.hands.map((h, q) => (q === s.turn ? h : h.map(() => -1)));
      const r = baiAI(kin, l, 5);
      assert.ok(l[r.index]);
      play(s, l[r.index]);
    }
  }
});
test("phỏm, ù khan: chỉ khi bật luật và bài không có cạ nào", async () => {
  const { khongCa, startPhom } = await import("./phom.mjs");
  const la = (n, chat) => ((n + 10) % 13) * 4 + chat, khan = [la(1, 0), la(4, 0), la(7, 0), la(2, 1), la(5, 1), la(8, 1), la(3, 2), la(6, 2), la(9, 2)];
  assert.ok(khongCa(khan));
  assert.ok(!khongCa([la(1, 0), la(3, 0)]) && !khongCa([la(5, 0), la(5, 3)]));
  for (const bat of ["1", "0"]) {
    const con = [...Array(52).keys()].filter((c) => !khan.includes(c)).sort((a, b) => a - b), s = { count: 2, opt: { khan: bat }, win: null };
    startPhom(s, [...con.splice(3, 10), ...khan, ...con], 0);
    if (s.win === 0) continue; // người đi trước tình cờ ù
    assert.equal(s.win, bat === "1" ? 1 : null);
    assert.deepEqual(s.tally, bat === "1" ? [-5, 5] : [0, 0]);
  }
});
