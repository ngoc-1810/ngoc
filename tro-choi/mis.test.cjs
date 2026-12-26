// Menu MIS: trò nào cũng nạp, tắt thì mọi lệnh coi như không có.
const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), path = require("node:path");
const nap = (bat) => {
  const w = {}, src = fs.readFileSync(path.join(__dirname, "mis.js"), "utf8");
  new Function("window", "localStorage", src)(w, { getItem: (k) => (k === "ngoc.mis" ? bat : null), setItem() {} });
  return w.MIS;
};
test("tắt thì menu không dựng gì và công tắc nào cũng là tắt", () => {
  const M = nap(null);
  assert.equal(M.co, false);
  M.menu({ ten: "thu", muc: [{ k: "a", ten: "A" }] }); // không có document: chạm vào trang là văng lỗi
  assert.equal(M.bat("a"), false);
});
test("trò nào trên trang chủ cũng nạp mis.js và có gọi MIS.menu", () => {
  for (const t of fs.readdirSync(__dirname).filter((t) => fs.existsSync(path.join(__dirname, t, "gioi-thieu.js")))) {
    const html = fs.readFileSync(path.join(__dirname, t, "index.html"), "utf8");
    assert.match(html, /<script src="\.\.\/mis\.js"><\/script>/, t);
    const tep = ["mis.js", "game.js", "client.js", "ui.mjs"].map((f) => path.join(__dirname, t, f)).filter(fs.existsSync);
    const goi = tep.filter((f) => /MIS\.menu\(/.test(fs.readFileSync(f, "utf8")));
    assert.equal(goi.length, 1, t);
    if (goi[0].endsWith("/mis.js")) assert.match(html, /<script src="mis\.js"><\/script>/, t);
    const chu = fs.readFileSync(goi[0], "utf8");
    if (t !== "di-tich-rong") { // trò nuôi rồng không đấu trực tiếp với ai
      assert.match(chu, /mang: \(\)/, t);
      assert.match(chu, /["']khach["']/, t + ": mang phải phân biệt khách");
      assert.match(chu, /k: ["']tuDanh["'],\s*ten: [^\n]*,\s*khach: 1/, t + ": khách cũng dùng được Tự đánh");
    }
    assert.match(chu, /k: ["']tuDanh["']/, t + ": thiếu Tự đánh");
  }
});
test("trong phòng: chủ phòng dùng hết, khách chỉ dùng mục có khach", () => {
  const nut = () => new Proxy(function () {}, { get: (o, k) => (k in o ? o[k] : k === "classList" ? { toggle() {}, contains: () => false } : k === "style" ? {} : k === "querySelectorAll" ? () => [] : () => {}), set: (o, k, v) => ((o[k] = v), true) });
  const w = { KhoDo: null }, src = fs.readFileSync(path.join(__dirname, "mis.js"), "utf8"), nho = { "ngoc.mis": "1", "ngoc.mis.thu": JSON.stringify({ bat: ["a", "b"] }) };
  let nhip = null, vai = false; const da = [];
  new Function("window", "localStorage", "document", "addEventListener", "setInterval", "innerWidth", "innerHeight", src)(w, { getItem: (k) => nho[k] ?? null, setItem() {} }, { createElement: nut, head: nut(), body: nut(), activeElement: null }, () => {}, (f) => (nhip = f), 800, 400);
  w.MIS.menu({ ten: "thu", mang: () => vai, muc: [{ k: "a", ten: "A", khach: 1, moi: () => da.push("a") }, { k: "b", ten: "B", moi: () => da.push("b") }] });
  for (const [v, a, b] of [[false, true, true], ["chu", true, true], ["khach", true, false]]) {
    vai = v; da.length = 0; nhip();
    assert.deepEqual([w.MIS.bat("a"), w.MIS.bat("b")], [a, b], String(v));
    assert.deepEqual(da, b ? ["a", "b"] : ["a"], String(v));
  }
});
test("bảng MIS không chỉnh được xu web", () => assert.doesNotMatch(fs.readFileSync(path.join(__dirname, "mis.js"), "utf8"), /K\.web|datWeb/));
