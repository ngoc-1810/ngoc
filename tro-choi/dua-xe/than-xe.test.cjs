const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), vm = require("vm"), path = require("path");
const ma = vm.runInNewContext(fs.readFileSync(path.join(__dirname, "than-xe.js"), "utf8") + ";THAN_XE");

test("số đo thân xe: đúng vật liệu, viền đủ điểm và nằm trong khung xe, mảng dán có mảng nền", () => {
  for (const [id, x] of Object.entries(ma)) {
    assert.ok(x.R.every(r => r > 18 && r < 32) && x.chu.length === 3 && x.bien.length === 2, id);
    for (const ds of [x.p, x.po]) ds.forEach(([m, rong, vien], i) => {
      const o = `${id} mảng ${i}`, p = vien.split(" ").map(q => q.split(",").map(Number));
      assert.match(m, /^[sdxbyklct][~+^]*$/, o);
      if (!i) assert.ok(!m.includes("+"), o);
      assert.ok(p.length >= 3 && p.every(q => q.length === 2 && q[0] > -45 && q[0] < 150 && q[1] > 5 && q[1] < 130), o);
      const w = String(rong).split(",").map(Number); assert.ok(w.every(Number.isFinite) && (w.length === 1 || w.length % 2 === 0), o);
    });
  }
});

test("xe nào trong game cũng có số đo thân", () => {
  const xe = vm.runInNewContext(fs.readFileSync(path.join(__dirname, "xe.js"), "utf8") + ";Object.keys(XE)", { window: {}, localStorage: { getItem() {}, setItem() {} } });
  assert.deepEqual([...xe].filter(k => !ma[k]), []);
});

test("giữ ga bằng nhiều phím hoặc ngón tay, nhả từng nguồn và chuyển ứng dụng", () => {
  const src = fs.readFileSync(path.join(__dirname, "game.js"), "utf8");
  const nut = { dataset: { phim: "ga" }, classList: { toggle() {}, remove() {} }, setPointerCapture() {} };
  const phim = {}, goi = {}, e = (code, pointerId) => ({ code, pointerId, preventDefault() {} });
  vm.runInNewContext(src.slice(src.indexOf("const BAN_PHIM"), src.indexOf("\n}", src.indexOf("n.oncontextmenu", src.indexOf("const BAN_PHIM"))) + 2), {
    phim, document: { querySelectorAll: () => [nut] }, addEventListener: (k, f) => goi[k] = f,
    trangThai: "dua", $: () => ({}), cuaNon: null, am: null, toi: null, nhinSau() {}
  });
  goi.keydown(e("KeyW")); goi.keydown(e("ArrowUp")); goi.keyup(e("ArrowUp"));
  assert.equal(phim.ga, 1);
  nut.onpointerdown(e("", 2)); nut.onpointerdown(e("", 3)); goi.keyup(e("KeyW"));
  nut.onpointercancel(e("", 2)); nut.onlostpointercapture(e("", 2));
  assert.equal(phim.ga, 1);
  nut.onpointerup(e("", 3)); assert.equal(phim.ga, 0);
  goi.keydown(e("KeyW")); goi.blur(); assert.equal(phim.ga, 0);
});

test("phòng đua: mở kết nối nhưng không nhận được phòng thì cho thử lại", () => {
  const ui = {}, hen = new Map(), sockets = [];
  const el = id => ui[id] ||= { value: "", dataset: {}, classList: { remove() {} }, addEventListener(k, f) { this[k] = f; } };
  class Socket {
    static OPEN = 1;
    constructor() { sockets.push(this); this.readyState = 1; this.events = {}; }
    addEventListener(k, f) { this.events[k] = f; }
    send() {}
    close() { this.closed = true; }
  }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "phong.js"), "utf8"), {
    document: { getElementById: el, body: el("body"), addEventListener() {} },
    window: { WEBSHARE_ROOM_SERVER: "wss://example.org/ws" }, location: { search: "" },
    URLSearchParams, URL, crypto, WebSocket: Socket, trangThai: "gara",
    setTimeout(f, ms) { hen.set(ms, f); return ms; }, clearTimeout(ms) { hen.delete(ms); },
    setInterval() {}, addEventListener() {}
  });
  el("phong-ten").value = "An";
  const tao = () => el("phong-ket-noi").submit({ preventDefault() {} });
  tao();
  sockets[0].events.open();
  hen.get(75000)();
  assert.equal(sockets[0].closed, true);
  assert.equal(el("phong-tao").disabled, false);
  assert.equal(el("phong-vao").disabled, false);
  tao();
  sockets[0].events.close();
  assert.equal(el("phong-tao").disabled, true);
  sockets[1].events.open();
  sockets[1].events.message({ data: JSON.stringify({ type: "error", message: "Phòng đầy" }) });
  assert.equal(el("phong-bao").textContent, "Phòng đầy");
  assert.equal(hen.has(75000), false);
});
