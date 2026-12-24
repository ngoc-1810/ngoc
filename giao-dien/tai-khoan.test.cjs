// Tài khoản: đổi người không mất, không lẫn bản lưu của ai.
const test = require("node:test"), assert = require("node:assert"), { tao } = require("./tai-khoan.js");
const kho = (day = Infinity) => {
  const m = new Map();
  return { m, get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k),
    setItem(k, v) { if ([...m].reduce((t, [a, b]) => t + (a === k ? 0 : a.length + b.length), 0) + k.length + v.length > this.day) throw Error("đầy"); m.set(k, v); }, day };
};
test("đổi qua lại giữ đúng bản lưu của từng người, mã không trùng", () => {
  const k = kho(), a = tao(k);
  k.setItem("solo-luu", "của An");
  const an = a.doc().dang, binh = a.them("Bình");
  assert.notEqual(an, binh);
  a.doi(binh);
  assert.equal(k.getItem("solo-luu"), null);
  k.setItem("solo-luu", "của Bình");
  k.setItem("kh-luu", "b2");
  a.doi(an);
  assert.equal(k.getItem("solo-luu"), "của An");
  assert.equal(k.getItem("kh-luu"), null);
  a.doi(binh);
  assert.equal(k.getItem("solo-luu"), "của Bình");
  assert.equal(a.doc().dang, binh);
});
test("đổi dở dang thì lần mở sau làm nốt, hết chỗ thì không mất gì", () => {
  const k = kho(), a = tao(k);
  k.setItem("x", "1".repeat(200));
  const an = a.doc().dang, binh = a.them("Bình");
  k.setItem("ngoc.tk." + an, JSON.stringify({ x: "an" }));
  k.setItem("ngoc.tk.dich", binh); // tắt trang ngay sau khi cất bản của An
  a.noi();
  assert.equal(a.doc().dang, binh);
  assert.equal(k.getItem("x"), null);
  a.doi(an);
  assert.equal(k.getItem("x"), "an");
  k.setItem("x", "2".repeat(300));
  k.day = 500;
  assert.throws(() => a.doi(binh));
  assert.equal(k.getItem("x"), "2".repeat(300));
  assert.equal(a.doc().dang, an);
});
test("tệp lưu mang sang máy khác thành tài khoản mới, tệp lạ thì bỏ qua", () => {
  const k = kho(), a = tao(k), k2 = kho(), b = tao(k2);
  k.setItem("solo-luu", "của An");
  k2.setItem("solo-luu", "có sẵn");
  const id = b.vaoTep(a.raTep());
  assert.equal(k2.getItem("solo-luu"), "có sẵn");
  b.doi(id);
  assert.equal(k2.getItem("solo-luu"), "của An");
  assert.equal(b.vaoTep('{"web":"khac"}'), null);
  assert.equal(b.vaoTep("hỏng"), null);
});
