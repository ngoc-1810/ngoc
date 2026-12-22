const test = require("node:test"), assert = require("node:assert");
const { MAU, XA } = require("./tieng.js");

test("mọi tiếng đều dựng được: không im lặng, không vỡ, không lỗi số", () => {
  for (const [ten, lam] of Object.entries(MAU)) {
    const d = lam(22050);
    let dinh = 0, nl = 0;
    for (const v of d) { assert.ok(Number.isFinite(v), ten + " có số hỏng"); dinh = Math.max(dinh, Math.abs(v)); nl += v * v; }
    assert.ok(dinh > 0.15 && dinh <= 1.6, `${ten}: đỉnh ${dinh}`);
    assert.ok(Math.sqrt(nl / d.length) > 0.004, ten + " gần như im lặng");
    assert.ok(d.length / 22050 < 7, ten + " quá dài");
  }
  for (const ten in XA) assert.ok(MAU[ten], "XA thừa " + ten);
});

test("tiếng lặp nối liền: đầu và cuối không nhảy vọt", () => {
  for (const ten of ["gio", "mua", "de", "lua", "tang", "canh", "truc", "phanLuc", "xich"]) {
    const d = MAU[ten](22050);
    let lon = 0;
    for (let i = 1; i < d.length; i++) lon = Math.max(lon, Math.abs(d[i] - d[i - 1]));
    assert.ok(Math.abs(d[0] - d[d.length - 1]) <= lon * 1.5 + 0.05, ten);
  }
});
