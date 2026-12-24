const test = require("node:test"),
  assert = require("node:assert/strict"),
  D = require("./du-lieu/tat-ca.js"),
  VM = require("./luat.js");
test("một cây đi trọn vòng: gieo, tưới, bắt bọ, hái", () => {
  const v = VM.moi(0, 7),
    k = "tao";
  v.tang[0].o[0].c = "meo";
  assert.equal(VM.cham(v, 0, 0, null, 0), null);
  assert.equal(VM.cham(v, 0, 0, k, 0).viec, "gieo");
  assert.equal(VM.gieo(v, 0, 0, k, 0), null);
  const cu = v.tang[0].o[0].xong;
  assert.equal(VM.cham(v, 0, 0, k, 1).viec, "tuoi");
  assert.ok(v.tang[0].o[0].xong < cu);
  assert.equal(VM.cham(v, 0, 0, k, 1), null, "chỉ tưới được một lần");
  assert.equal(VM.cham(v, 0, 0, k, 20).n, 2);
  assert.equal(VM.hai(v, 0, 0, 20), null);
  assert.equal(VM.cham(v, 0, 0, k, 100).viec, "hai");
  assert.equal(v.kho.tao, 2);
  assert.equal(v.tang[0].o[0].k, null);
});
test("món nào cũng làm được, bán lời hơn nguyên liệu; hàng chờ nối đuôi nhau", () => {
  for (const k in D.MON) {
    const [, c, , g, , , m] = D.MON[k],
      v = VM.moi(0);
    Object.assign(v.kho, c);
    v.tang[0].m = m;
    if (c.hong) v.kho.hong = c.hong;
    assert.ok(VM.lam(v, 0, k, 0), k);
    assert.equal(VM.lam(v, 0, k, 0), null, "hết nguyên liệu");
    for (const x in c) assert.equal(v.kho[x], undefined);
    const von = Object.entries(c).reduce((s, [x, n]) => s + VM.gia(x) * n, 0);
    assert.ok(g > von * 1.2, `${k}: ${g} so với ${von}`);
  }
  const v = VM.moi(0);
  v.kho.hong = 99;
  for (let i = 0; i < D.CHO; i++) assert.ok(VM.lam(v, 0, "ddhong", 0));
  assert.equal(VM.lam(v, 0, "ddhong", 0), null);
  assert.equal(VM.lay(v, 0, 39), null);
  assert.equal(VM.lay(v, 0, 81).ds.length, 2);
  assert.equal(VM.doiMay(v, 0, "ep"), null, "đang làm thì không đổi máy");
});
test("đơn, khí cầu, việc ngày: đủ đồ mới giao được, trả thưởng một lần", () => {
  const v = VM.moi(0, 3);
  assert.equal(v.don.length, 5);
  v.kho = {};
  assert.equal(VM.giao(v, 0, 0), null);
  for (const [k, n] of v.don[0].c) v.kho[k] = n;
  const g = v.don[0].v,
    cu = v.vang;
  assert.equal(VM.giao(v, 0, 0).vang, g);
  assert.equal(v.vang, cu + g);
  assert.deepEqual(v.kho, {});
  assert.equal(v.don.length, 5);
  for (const [k, n] of v.don[0].c) v.kho[k] = n;
  assert.equal(VM.giao(v, 0, 1), null, "khách mới chưa tới");
  v.kho = {};
  const ds = v.khi.c.map((c) => [...c]);
  assert.equal(ds.length, 6);
  let r;
  ds.forEach(([k, n], i) => {
    v.kho[k] = n;
    r = VM.chat(v, i, 5);
  });
  assert.equal(r.bay, 1);
  assert.ok(v.khi.c.every((c) => !c[2]));
  v.viec.dem.hai = 40;
  assert.ok(VM.nhanViec(v, 0));
  assert.equal(VM.nhanViec(v, 0), null);
  VM.sangNgay(v, 9);
  assert.equal(v.viec.qua, 0);
});
test("bản lưu hỏng chỗ nào bỏ chỗ đó, không sinh số xấu", () => {
  const v = VM.moi(1000, 5);
  VM.gieo(v, 0, 0, "lan", 1000);
  const l = VM.doc(JSON.parse(JSON.stringify(v)), 1500);
  assert.deepEqual(l, JSON.parse(JSON.stringify(v)));
  for (const x of [
    null,
    5,
    {},
    {
      v: 1,
      tang: [null, { o: [{ k: "__proto__" }], m: "x" }],
      kho: { constructor: 5, tao: -3 },
      don: [{ c: [["a", 1]] }],
      canh: { may: 99 },
      vang: NaN,
    },
  ]) {
    const y = VM.doc(x, 50);
    assert.equal(y.don.length, 5);
    assert.ok(y.vang >= 0 && y.tang.length >= 1 && y.tang[0].o.length === 6 && y.canh.may === 0);
    assert.ok(!Object.hasOwn(y.kho, "constructor") && !y.kho.tao);
  }
});
test("thăm vườn: bạn thấy đúng cây, giờ hai máy lệch vẫn đúng; làm hộ không lấy được quả", () => {
  const v = VM.moi(1000, 5);
  v.tang[1].o[2].c = "meo";
  VM.gieo(v, 1, 2, "cam", 1000);
  const x = VM.moAnh(JSON.parse(JSON.stringify(VM.chup(v, 1200))), 999999);
  assert.equal(VM.giaiDoan(x.tang[1].o[2], 999999), VM.giaiDoan(v.tang[1].o[2], 1200));
  assert.equal(VM.moAnh({ g: "x" }, 1), null);
  assert.equal(VM.giupHo(v, "hai", 1, 2, 9999), null);
  assert.ok(VM.giupHo(v, "bo", 1, 2, 1200));
  assert.ok(VM.giupHo(v, "tuoi", 1, 2, 1200));
  assert.equal(VM.giupHo(v, "tuoi", 1, 2, 1200), null);
});
test("chơi thử nửa giờ: máy chăm vườn giao được nhiều đơn", () => {
  let t = 0;
  const v = VM.moi(0, 11);
  let giao = 0;
  while (t < 1800) {
    t += 5;
    for (let i = 0; i < 3; i++) {
      VM.lay(v, i, t);
      for (const k in D.MAY[v.tang[i].m][3])
        if (v.don.some((d) => d.c.some((c) => c[0] === k && (v.kho[k] || 0) < c[1]))) VM.lam(v, i, k, t);
      for (let j = 0; j < 6; j++) {
        const can = v.don
          .flatMap((d) => d.c)
          .map((c) => c[0])
          .flatMap((k) => (D.CAY[k] ? [k] : Object.keys(D.MON[k][1])))
          .filter((k) => (v.kho[k] || 0) < 7);
        VM.cham(v, i, j, can[(i * 6 + j) % (can.length || 1)] || "hong", t);
      }
    }
    for (let i = 0; i < 5; i++) if (VM.giao(v, i, t)) giao++;
  }
  assert.ok(giao >= 15, `giao ${giao} đơn`);
});
test("đồ bày: có tác dụng cho cả tầng; bạn nhỏ và hộp quà phải chờ mới có tiếp", () => {
  const v = VM.moi(0, 9);
  v.tang[0].d = ["den", "gieng"];
  assert.ok(VM.doiDo(v, 0, 0, "dai"));
  assert.equal(VM.doiDo(v, 0, 0, "constructor"), null);
  assert.equal(VM.doiDo(v, 0, 5, "den"), null);
  VM.gieo(v, 0, 0, "tao", 0);
  assert.equal(v.tang[0].o[0].w, 1, "đài phun nước tưới hộ");
  v.tang[0].d = ["coi", "coi"];
  v.tang[0].m = "dau";
  v.kho.hong = 3;
  VM.lam(v, 0, "ddhong", 0);
  assert.ok(Math.abs(v.tang[0].h[0].xong - 24) < 1e-9);
  assert.ok(VM.vuotThu(v, 1));
  assert.equal(VM.vuotThu(v, 2), null);
  assert.equal(VM.nhatQua(v, 1), null);
  assert.ok(VM.nhatQua(v, 61));
  assert.equal(VM.nhatQua(v, 62), null);
  assert.deepEqual(VM.moAnh(VM.chup(v, 5), 5).tang[0].d, ["coi", "coi"]);
});
