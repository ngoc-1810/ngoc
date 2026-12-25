const test = require("node:test"), assert = require("node:assert"), fs = require("node:fs"), { QUA, chuan, thuongTran, diemDanh, muaKim, doiXu, vi, coKim, conThieu, TIEM, KIM } = require("./kho-do.js");
test("mỗi trò một ví; thắng đầu ngày được thêm một lần ở từng trò; bản lưu hỏng thì như người mới", () => {
  const h = chuan({ xu: "hỏng", co: 5, vi: [1], ngay: "2026-12-24" });
  assert.equal(vi(h, "solo"), QUA);
  assert.deepEqual([[false, "a"], [true, "a"], [true, "a"], [true, "b"]].map(([t, n]) => thuongTran(h, t, 1, n, "solo")), [10, 100, 40, 100]);
  assert.equal(thuongTran(h, true, 1, "a", "ba-vo"), 100);
  assert.deepEqual([vi(h, "solo"), vi(h, "ba-vo"), vi(h, "dua-xe"), h.web], [QUA + 250, QUA + 100, QUA, 0]);
});
test("ví chung hồi trước: trò nào cũng bắt đầu bằng số đó, sau đó tách riêng", () => {
  const h = chuan({ xu: 500, ngay: "2026-12-24" });
  thuongTran(h, false, 1, "a", "solo");
  const sau = chuan(JSON.parse(JSON.stringify(h)));
  assert.deepEqual([vi(sau, "solo"), vi(sau, "ba-vo")], [510, 500]);
});
test("điểm danh: mỗi ngày một lần, liền ngày thì tăng, bỏ ngày thì về đầu", () => {
  const h = chuan({});
  assert.deepEqual(["2026-12-30", "2026-12-31", "2026-12-31", "2027-01-01", "2027-01-03"].map((d) => diemDanh(h, d)), [20, 25, 0, 30, 20]);
  assert.equal(h.web, 95);
});
test("tiệm: đủ xu web mới mua được, mỗi món một lần, chỉ hơn 4%, món nào cũng có thật trong trò", () => {
  const h = chuan({ web: 350, xu: 9999 });
  assert.deepEqual([["solo", "vs", "anh"], ["solo", "vs", "lan"], ["solo", "vs", "lan"], ["solo", "vs", "bịa"]].map((x) => muaKim(h, ...x)), [0, 300, 0, 0]);
  assert.equal(h.web, 50);
  assert.ok(h.co["solo/vs/lan"]);
  assert.equal(KIM, 1.04);
  assert.deepEqual([doiXu(h, "solo"), doiXu(h, "la"), doiXu(h, "solo"), doiXu(h, "solo"), h.web, vi(h, "solo") - 9999], [80, 0, 80, 0, 10, 160]);
  const tuan = chuan({}); for (let i = 1; i <= 7; i++) diemDanh(tuan, "2027-01-0" + i);
  assert.ok(TIEM.every((t) => t[3].every((m) => m[3] >= tuan.web)), "món rẻ nhất cũng cần một tuần điểm danh");
  const NOI = { solo: "du-lieu/vo-si.js", "ba-vo": "du-lieu/chien-xa.js", "phao-may": "du-lieu/sung.js", "dua-xe": "xe.js", "loan-chien": "sim.js", "chien-si": "sim.js", "ky-hiep": "du-lieu/trang-bi.js", "linh-thu": "du-lieu/vat-giu.js", "dao-sinh-ton": "du-lieu/loai.js" };
  for (const [tro, , , ds] of TIEM) {
    const chu = fs.readFileSync(`${__dirname}/${tro}/${NOI[tro]}`, "utf8");
    for (const [, k, ten] of ds) { const i = chu.search(new RegExp(`\\b${k}"?: `)); assert.ok(i >= 0 && chu.slice(i, i + 120).includes(ten.replace("Bộ ", "")), `${tro} ${k} ${ten}`); }
  }
});
test("tài khoản đủ đồ: có mọi bản Ánh Kim, cờ còn nguyên sau khi lưu; người thường thì không", () => {
  const h = chuan(JSON.parse(JSON.stringify(chuan({ du: 1 }))));
  assert.ok(TIEM.every(([tro, , , ds]) => ds.every(([l, k]) => coKim(h, tro, l, k))));
  assert.ok(!coKim(h, "solo", "vs", "hac") && !coKim(chuan({ du: true }), "solo", "vs", "lan"));
});
test("trò nào khai giá cũng có tên tiền riêng; Cổ Chiến và Bàn chơi: món có giá đều có thật, vẫn còn món cho sẵn", () => {
  const khai = {}, nguon = fs.readFileSync(__dirname + "/kho-do.js", "utf8"), dong = nguon.match(/const TIEN = (\{.*?\});/)[1], TIEN = new Function("return " + dong)();
  for (const t of ["ban", "co-chien"]) new Function("KhoDo", fs.readFileSync(`${__dirname}/${t}/gia.js`, "utf8"))({ khai: (k, g) => (khai[k] = g) });
  for (const t of fs.readdirSync(__dirname)) {
    const tep = `${__dirname}/${t}/gia.js`, k = fs.existsSync(tep) && fs.readFileSync(tep, "utf8").match(/^\s*KhoDo\.khai\("([\w-]+)"/m)?.[1];
    if (k) assert.ok(TIEN[k], k);
  }
  assert.equal(new Set(Object.values(TIEN)).size, Object.keys(TIEN).length, "tên tiền không trùng nhau");
  const luat = fs.readFileSync(__dirname + "/co-chien/rules.js", "utf8"), civ = [...luat.matchAll(/^  (\w+): civ\(/gm)].map((m) => m[1]);
  assert.deepEqual(civ.filter((k) => !khai["co-chien"].civ[k]).sort(), ["daiviet", "egypt", "rome"]);
  assert.ok(Object.keys(khai["co-chien"].civ).every((k) => civ.includes(k)));
  const mau = fs.readFileSync(__dirname + "/ban/tuy-chinh.mjs", "utf8");
  for (const [l, ds] of Object.entries(khai.ban)) { const d = mau.split("\n").find((x) => x.includes(`["mau", "${l}"`)); for (const k in ds) assert.ok(d.includes(`${k}: [`), l + "/" + k); }
});
test("còn thiếu bao nhiêu tới món kế: lấy món rẻ nhất chưa mở, đủ tiền là 0, mở hết hay đủ đồ là null", () => {
  const gia = { a: { x: 300, y: 500, z: 0 } }, h = (o) => chuan({ vi: { solo: 90 }, ...o });
  assert.equal(conThieu(h(), "solo", gia), 210);
  assert.equal(conThieu(h({ co: { "solo/a/x": 1 } }), "solo", gia), 410);
  assert.equal(conThieu(h({ vi: { solo: 300 } }), "solo", gia), 0);
  assert.equal(conThieu(h({ co: { "solo/a/x": 1, "solo/a/y": 1 } }), "solo", gia), null);
  assert.equal(conThieu(h({ du: 1 }), "solo", gia), null);
});
test("cửa hàng không cho không: đồ độ Phố Việt và đồ thú cưng, y phục Bắc Nam đều có giá", () => {
  const vm = require("node:vm"), nap = (tep, them = {}) => {
    const g = {}, c = vm.createContext({ console, KhoDo: { khai: (_, x) => Object.assign(g, x), giuCu() {} }, ...them });
    vm.runInContext(tep.map((t) => fs.readFileSync(`${__dirname}/${t}`, "utf8")).join("\n") + "\n;globalThis.DO_ = typeof DO === 'undefined' ? null : DO;", c);
    return [g, c];
  };
  const [xe, c] = nap(["dua-xe/xe.js", "dua-xe/gia.js"]);
  for (const [n, d] of Object.entries(c.DO_)) if (n !== "baiMay") d.chon.forEach((m, i) => assert.equal(xe.do[`${n}-${i}`] >= 300, i > 0 && m.ten !== "Tháo", `${n}-${i}`));
  const [kh, k] = nap([...["trang-bi", "chieu", "thu-cung"].map((t) => `ky-hiep/du-lieu/${t}.js`), "ky-hiep/gia.js"]);
  assert.deepEqual(Object.keys(k.KHD.TU_CHAT).filter((x) => !kh.tuchat[x]), ["deu"]);
  assert.ok(Object.keys(k.KHD.TRANG).every((x) => kh.yphuc[x] >= 300) && Object.keys(k.KHD.NHUOM).every((x) => kh.nhuom[x] >= 300));
  assert.equal(Object.keys(kh.chieuthu).length, 7);
});


test("tài khoản mở toàn bộ kho không bị trừ xu khi mua lại bản Ánh Kim", () => {
  const h = chuan({ du: 1, web: 10000 });
  for (const [tro, , , ds] of TIEM) for (const [l, k] of ds) {
    assert.ok(coKim(h, tro, l, k));
    assert.equal(muaKim(h, tro, l, k), 0);
  }
  assert.equal(h.web, 10000);
});

test("tiền thắng và thưởng leo tháp được lưu trước khi kết thúc hoạt cảnh", () => {
  const vm = require("node:vm"), timers = [], mem = new Map();
  const el = { append() {}, setAttribute() {} };
  const ctx = {
    location: { pathname: "/tro-choi/ban/" },
    document: { head: el, createElement: () => ({}), addEventListener() {}, querySelectorAll: () => [] },
    localStorage: { getItem: k => mem.get(k), setItem: (k, v) => mem.set(k, v) },
    setTimeout: (fn, ms) => timers.push(ms), addEventListener() {}
  };
  ctx.document.createElement = () => ({ ...el });
  vm.runInNewContext(fs.readFileSync(__dirname + "/kho-do.js", "utf8"), ctx);
  const k = ctx.KhoDo;
  k.khai("ban", {});
  const truoc = k.xu;
  k.cong(300, " vì qua tầng 1", 3700);
  const them = k.tran(true, 1, 900);
  assert.ok(them > 0);
  assert.equal(JSON.parse(mem.get("ngoc.kho-do")).vi.ban, truoc + 300 + them);
  assert.deepEqual(timers, [3700, 900]);
});
