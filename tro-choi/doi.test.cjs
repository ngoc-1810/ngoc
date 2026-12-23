const test = require("node:test"), assert = require("node:assert/strict"), { quaHieu } = require("./doi.js");
// Chủ phòng 0 và khách 1 phe xanh, khách 2 phe đỏ, khách 3 phe xanh.
function phong() {
  const phe = { 0: 0, 1: 0, 2: 1, 3: 0 }, may = {}; let gio = 0;
  const cungPhe = (id) => Object.keys(phe).map(Number).filter((i) => i !== id && phe[i] === phe[id]);
  for (const id of [0, 1, 2, 3]) { const m = (may[id] = { nhan: [] }); m.k = quaHieu({ id, host: id === 0, cungPhe, gio: () => gio, nhan: (...x) => m.nhan.push(x), gui: (t) => (id === 0 ? may[t.to].k.tin(t) : may[0].k.tin({ t: "from", id, d: t })) }); }
  return { may, qua: (ms) => (gio += ms), het: () => Object.values(may).map((m) => m.nhan.splice(0)) };
}
test("ra hiệu: tới đồng đội và chính mình, không lọt sang phe kia", () => {
  const p = phong(), x = [1, 0, [1, 2, 3]];
  p.may[1].k.gui(0, [1, 2, 3]); assert.deepEqual(p.het(), [[x], [x], [], [x]]);
  p.may[2].k.gui(5); assert.deepEqual(p.het(), [[], [], [[2, 5, null]], []]);
  p.may[0].k.gui(3, [0, 0, 0]); assert.deepEqual(p.het()[1], [[0, 3, [0, 0, 0]]]);
});
test("ra hiệu: bỏ tin sai và tin gửi dồn", () => {
  const p = phong();
  for (const [i, d] of [[9, [1, 2, 3]], [0, [1, 2]], [0, [1, "x", 3]], [0], ["0", [1, 2, 3]]]) p.may[1].k.gui(i, d);
  assert.deepEqual(p.het().flat(), []);
  p.may[1].k.gui(5); p.may[1].k.gui(5); assert.equal(p.het()[0].length, 1);
  p.qua(1000); p.may[1].k.gui(5); assert.equal(p.het()[0].length, 1);
  assert.equal(p.may[0].k.tin({ t: "from", id: 1, d: { t: "me" } }), false); assert.equal(p.may[1].k.tin({ t: "snap" }), false);
});
