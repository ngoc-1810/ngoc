const test = require("node:test"), assert = require("node:assert/strict"), { quaChu } = require("./mic.js");
// Chủ phòng (0) phe 0; khách 1 phe 0, khách 2 phe 1, khách 3 phe 0. gửi() của chủ đi tới khách theo `to`, hoặc tới tất cả.
function phong() {
  const may = {}, tao = (id, doi) => { const m = (may[id] = { ds: [], nhan: [] }); m.k = quaChu({ id, host: id === 0, doi, ds: (x) => (m.ds = x), nhan: (tu, d) => m.nhan.push([tu, d]),
    gui: (t) => (id === 0 ? Object.keys(may).filter((i) => +i && (t.to === undefined || t.to === +i)).forEach((i) => may[i].k.tin(t)) : may[0].k.tin({ t: "from", id, d: t })) }); };
  tao(0, 0); for (const [id, team] of [[1, 0], [2, 1], [3, 0]]) { tao(id, team); may[0].k.tin({ t: "peer", id, team }); }
  return may;
}
test("mic: ai cũng biết đúng đồng đội cùng phe, rời phòng thì mất tên", () => {
  const m = phong(); assert.deepEqual([m[0].ds, m[1].ds, m[2].ds, m[3].ds], [[1, 3], [0, 3], [], [0, 1]]);
  assert.equal(m[0].k.tin({ t: "left", id: 3 }), false, "game vẫn phải nhận tin rời phòng"); assert.deepEqual([m[0].ds, m[1].ds], [[1], [0]]);
});
test("mic: tên người chơi tới mọi người, ai chưa đặt tên thì gọi theo số", () => {
  const m = phong(); m[0].k.tin({ t: "peer", id: 1, team: 0, name: "Tí" });
  assert.deepEqual([m[3].k.ten(1), m[3].k.ten(2), m[3].k.ten(0), m[0].k.ten(1)], ["Tí", "Người chơi 2", "Chủ phòng", "Tí"]);
});
test("mic: lời chào tới đúng người, không lọt sang phe kia, không giả danh được", () => {
  const m = phong();
  m[1].k.gui(3, "a"); m[1].k.gui(0, "b"); m[0].k.gui(1, "c"); m[1].k.gui(2, "lọt"); m[2].k.gui(0, "lọt"); m[1].k.gui(1, "lọt"); m[1].k.gui(99, "lọt"); m[1].k.gui("0", "lọt");
  m[0].k.tin({ t: "from", id: 1, d: { t: "mic", to: 3, tu: 0, d: "giả" } });
  assert.deepEqual(m[3].nhan, [[1, "a"], [1, "giả"]]); assert.deepEqual(m[0].nhan, [[1, "b"]]); assert.deepEqual(m[1].nhan, [[0, "c"]]); assert.deepEqual(m[2].nhan, []);
  assert.equal(m[0].k.tin({ t: "from", id: 1, d: { t: "me" } }), false); assert.equal(m[1].k.tin({ t: "snap" }), false);
});
test("mic: chủ phòng chia lại phe thì tiếng đi theo phe mới", () => {
  const m = phong(); m[0].k.xep([[0, 1], [1, 0], [2, 1], [3, 0], [9, 0]]);
  assert.deepEqual([m[0].ds, m[1].ds, m[2].ds, m[3].ds], [[2], [3], [0], [1]]);
  assert.deepEqual(m[0].k.bang(), [[0, 1], [1, 0], [2, 1], [3, 0]]); assert.deepEqual(m[3].k.bang(), m[0].k.bang(), "khách thấy cùng danh sách phe");
  m[2].k.gui(0, "a"); m[1].k.gui(0, "lọt"); assert.deepEqual(m[0].nhan, [[2, "a"]]);
});
