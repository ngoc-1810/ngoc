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
    assert.match(fs.readFileSync(goi[0], "utf8"), /mang: \(\)/.test(fs.readFileSync(goi[0], "utf8")) ? /mang: \(\)/ : /di-tich-rong|vuon-may/, t); // hai trò nuôi trồng không đấu trực tiếp với ai
  }
});
test("bảng MIS không chỉnh được xu web", () => assert.doesNotMatch(fs.readFileSync(path.join(__dirname, "mis.js"), "utf8"), /K\.web|datWeb/));
