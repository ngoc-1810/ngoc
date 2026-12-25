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
// Tài khoản mạng: hai máy thật sự nói chuyện với mã máy chủ, chỉ kho và đường truyền là giả.
async function mayChu() {
  const { default: cua, TaiKhoan } = await import("../may-chu-tai-khoan/index.mjs"), ds = new Map();
  const ngan = () => { const m = new Map(); return { m, get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { for (const [a, b] of typeof k === "string" ? [[k, v]] : Object.entries(k)) m.set(a, structuredClone(b)); }, deleteAll: async () => m.clear(), setAlarm: async () => {} }; };
  const env = { TEP: { fetch: async () => new Response("tệp") }, TK: { idFromName: (t) => t, get: (t) => { if (!ds.has(t)) { const s = ngan(); ds.set(t, { s, o: new TaiKhoan({ storage: s }) }); } return { fetch: (a, b) => ds.get(t).o.fetch(new Request(a, b)) }; } } };
  const gui = (duong, o, h = {}) => { const body = typeof o === "string" ? o : JSON.stringify(o); return cua.fetch(new Request("https://w" + duong, { method: "POST", body, headers: { "Content-Length": Buffer.byteLength(body), "CF-Connecting-IP": "1.1.1.1", ...h } }), env); };
  return { ds, gui, goi: async (ten, viec, o) => { const r = await gui(`/api/tk/${ten}/${viec}`, o); return { ...(await r.json()), ma: r.status }; } };
}
const K = "a".repeat(64), K2 = "b".repeat(64);
test("hai máy chung một tài khoản: tự đồng bộ, lệch bản thì hỏi và không mất bản nào", async () => {
  const { goi, ds } = await mayChu(), k1 = kho(), k2 = kho(), a = tao(k1, goi), b = tao(k2, goi);
  k1.setItem("solo-luu", "của An ✦"); k1.setItem("ngoc.hinh", "sieu");
  k2.setItem("solo-luu", "người khác"); k2.setItem("ngoc.hinh", "thap");
  const cu = b.doc().dang;
  assert.equal(await a.taoMang("anh", K), "moi");
  assert.ok(![...ds.get("anh").s.m.values()].some((v) => JSON.stringify(v).includes(K)), "kho không giữ khoá gốc");
  await b.vaoMang("anh", K);
  assert.equal(k2.getItem("solo-luu"), "của An ✦");
  assert.equal(k2.getItem("ngoc.hinh"), "thap", "mức hình là của từng máy");
  assert.equal(await b.dongBo(true), "moi");
  k2.setItem("solo-luu", "chơi tiếp ở máy hai");
  assert.equal(await b.dongBo(), "moi");
  assert.equal(await a.dongBo(true), "ve");
  assert.equal(k1.getItem("solo-luu"), "chơi tiếp ở máy hai");
  assert.equal(k1.getItem("ngoc.hinh"), "sieu");
  k1.setItem("solo-luu", "A"); k2.setItem("solo-luu", "B");
  assert.equal(await a.dongBo(true), "moi");
  assert.equal(await b.dongBo(true), "lech");
  assert.equal(await b.dongBo(), "lech");
  assert.equal(await b.chon(false), "moi");
  assert.equal(await a.dongBo(true), "ve");
  assert.equal(k1.getItem("solo-luu"), "B");
  // Đóng trang trước khi nghe trả lời: lần sau vẫn nhận ra bản của chính mình.
  let dut = true;
  const c = tao(k1, async (...x) => { const r = await goi(...x); if (dut && x[1] === "luu") throw Error("đứt"); return r; });
  k1.setItem("solo-luu", "B1");
  await assert.rejects(c.dongBo());
  k1.setItem("solo-luu", "B2"); dut = false;
  assert.equal(await c.dongBo(), "moi");
  assert.equal(await b.dongBo(true), "ve");
  assert.equal(k2.getItem("solo-luu"), "B2");
  await b.raMang();
  assert.ok(!b.doc().ds.some((x) => b.mang(x.id)), "đăng xuất là gỡ khỏi máy");
  b.doi(cu);
  assert.equal(k2.getItem("solo-luu"), "người khác");
  await a.doiMk(K, K2);
  assert.equal(await a.dongBo(true), "moi");
  await assert.rejects(b.vaoMang("anh", K), /Sai tên/);
});
test("máy chủ tài khoản: chặn dò mật khẩu, tên trùng, trang lạ, bản quá lớn; tên lạ không để lại rác", async () => {
  const { gui, goi, ds } = await mayChu();
  assert.equal((await goi("anh", "tao", { khoa: K })).ma, 200);
  assert.equal((await goi("anh", "tao", { khoa: K2 })).ma, 409);
  assert.equal((await goi("anh", "xem", { the: "bịa", v: 0 })).ma, 401);
  assert.equal((await goi("anh", "luu", { the: "bịa", v: 0, luu: "[]" })).ma, 401);
  assert.equal((await goi("khongco", "vao", { khoa: K })).ma, 401);
  assert.equal(ds.get("khongco").s.m.size, 0);
  for (const [d, o, h, ma] of [["/api/tk/anh/dem", {}, {}, 404], ["/api/tk/ip:1/vao", {}, {}, 404], ["/api/tk/anh/vao", "hỏng", {}, 400], ["/api/tk/anh/vao", "null", {}, 400], ["/api/tk/anh/vao", { khoa: K }, { Origin: "https://la" }, 403], ["/api/tk/anh/luu", {}, { "Content-Length": "9999999" }, 413]]) assert.equal((await gui(d, o, h)).status, ma, d);
  for (let i = 0; i < 10; i++) assert.equal((await goi("anh", "vao", { khoa: K2 })).ma, 401);
  assert.equal((await goi("anh", "vao", { khoa: K })).ma, 429);
  assert.equal((await gui("/api/tk/anh/vao", { khoa: K }, { "CF-Connecting-IP": "2.2.2.2" })).status, 200, "máy khác vẫn vào được");
  for (let i = 0; i < 18; i++) await goi("t" + i + "_x", "tao", { khoa: K });
  assert.equal((await goi("thua", "tao", { khoa: K })).ma, 429);
});
test("đăng nhập nhiều máy không máy nào bị đẩy ra; trình duyệt xoá sạch bản lưu thì cookie đưa vào lại, đăng xuất rồi thì thôi", async () => {
  const { gui, goi } = await mayChu();
  // Một trình duyệt: giữ cookie như thật, kho localStorage thay được.
  const may = () => { let banh = ""; return async (ten, viec, o) => { const r = await gui(`/api/tk/${ten}/${viec}`, o, { Cookie: "a=1; " + banh }), c = r.headers.get("Set-Cookie"); if (c) { assert.match(c, /HttpOnly; Secure; SameSite=Strict/); banh = c.split(";")[0]; } return { ...(await r.json()), ma: r.status }; }; };
  const g = may(), k = kho(), a = tao(k, g);
  k.setItem("solo-luu", "của An");
  await a.taoMang("anh", K);
  for (let i = 0; i < 40; i++) await goi("anh", "vao", { khoa: K });
  assert.equal(await a.dongBo(true), "moi");
  const k2 = kho(), b = tao(k2, g);
  assert.equal(await b.nhoLai(() => true), true);
  assert.equal(b.mang().ten, "anh");
  assert.equal(k2.getItem("solo-luu"), "của An");
  assert.equal(await b.dongBo(true), "moi");
  await b.raMang();
  assert.equal(await tao(kho(), g).nhoLai(() => true), false);
  assert.equal(await tao(kho(), may()).nhoLai(() => true), false, "máy lạ không có cookie");
});
test("khách: đóng web là mất tiến trình, tải lại hay mở thẻ khác thì còn; giữ cài đặt máy; 15 phút nhắc một lần; có tài khoản thì không đụng", async () => {
  const k = kho(), P = 60000, t = tao(k, async () => ({ ma: 200, the: "the", v: 1 }));
  k.setItem("solo-luu", "cũ"); k.setItem("ngoc.hinh", "cao");
  assert.equal(t.khachVao(false, 0), false, "khách từ trước khi có luật này không mất ngay");
  assert.equal(k.getItem("solo-luu"), "cũ");
  assert.equal(t.khachCon(P, 60), true, "có sẵn tiến trình thì nhắc sớm");
  let nhac = 0;
  for (let i = 0; i < 120; i++) if (t.khachCon(P, 15)) nhac++;
  assert.equal(nhac, 2);
  assert.equal(t.khachVao(false, 2 * P), false, "thẻ khác vẫn đang mở");
  assert.equal(t.khachVao(true, 99 * P), false, "tải lại cùng thẻ");
  assert.equal(k.getItem("solo-luu"), "cũ");
  assert.equal(t.khachVao(false, 110 * P), true);
  assert.equal(k.getItem("solo-luu"), null);
  assert.equal(k.getItem("ngoc.hinh"), "cao");
  k.setItem("solo-luu", "mới");
  await t.taoMang("anh", "khoa");
  assert.equal(t.khachVao(false, 999 * P), false);
  assert.equal(t.khachCon(999 * P, 9999), false);
  assert.equal(k.getItem("solo-luu"), "mới");
});


test("giữ tiến độ mới phát sinh trong khi chờ bản mạng", async () => {
  const { goi } = await mayChu(), k = kho(), khac = kho();
  const a = tao(k, goi), b = tao(khac, goi);
  await a.taoMang("testsync", K);
  await b.vaoMang("testsync", K);
  khac.setItem("solo-luu", "máy kia");
  await b.dongBo();
  const cho = a.dongBo(true);
  k.setItem("solo-luu", "vừa thắng");
  assert.equal(await cho, "lech");
  assert.equal(k.getItem("solo-luu"), "vừa thắng");
});

test("đổi người khi đang chọn bản lưu không lấy hoặc gửi nhầm dữ liệu", async () => {
  for (const trenMang of [true, false]) {
    const { goi } = await mayChu(), k = kho(), a = tao(k, goi);
    k.setItem("solo-luu", "An");
    await a.taoMang("testchon", K);
    const khach = a.them("Bình"), cho = a.chon(trenMang);
    a.doi(khach);
    k.setItem("solo-luu", "Bình");
    await assert.rejects(cho, /thay đổi/);
    assert.equal(a.doc().dang, khach);
    assert.equal(k.getItem("solo-luu"), "Bình");
    const k2 = kho();
    await tao(k2, goi).vaoMang("testchon", K);
    assert.equal(k2.getItem("solo-luu"), "An");
  }
});

test("máy chủ từ chối đăng xuất thì vẫn giữ phiên và tiến độ", async () => {
  const { goi } = await mayChu(), k = kho();
  const a = tao(k, (ten, viec, d) => viec === "ra" ? { ma: 503 } : goi(ten, viec, d));
  k.setItem("solo-luu", "An");
  await a.taoMang("testra", K);
  await assert.rejects(a.raMang(), /đăng xuất/);
  assert.equal(a.mang().ten, "testra");
  assert.equal(k.getItem("solo-luu"), "An");
});

test("tệp cài app: các mảnh trong thư mục tai nối đúng thứ tự, thiếu mảnh thì báo lỗi", async () => {
  const { default: cua } = await import("../may-chu-tai-khoan/index.mjs"), { readdirSync, statSync } = require("node:fs"), nha = require("node:path").join(__dirname, "../tai/");
  let nang; // Node không có FixedLengthStream của Cloudflare
  globalThis.FixedLengthStream = class extends TransformStream { constructor(n) { super(); nang = n; } };
  const lay = (dc, TEP) => cua.fetch(new Request("https://w/api/tai/" + dc), { TEP: { fetch: TEP } }), manh = async (u) => new Response(u.split("/").pop() + ";"), da = [];
  for (const ten of new Set(readdirSync(nha).map((f) => f.replace(/\.\d$/, "")))) {
    const ds = readdirSync(nha).filter((f) => f.startsWith(ten)).sort();
    da.push(...ds);
    const r = await lay(ten, manh);
    assert.equal(r.status, 200, ten);
    assert.equal(await r.text(), ds.join(";") + ";");
    assert.equal(nang, ds.reduce((t, f) => t + statSync(nha + f).size, 0), ten + ": sửa độ nặng ở TAI");
    for (const f of ds) assert.ok(statSync(nha + f).size < 25 * 2 ** 20, f + " quá nặng, Cloudflare không nhận");
  }
  assert.ok(da.length);
  assert.equal((await lay("QuanLy.apk", async (u) => new Response("", { status: u.endsWith("3") ? 404 : 200 }))).status, 503);
  for (const xau of ["constructor", "la.apk", "QuanLy.apk/x"]) assert.equal((await lay(xau, manh)).status, 404, xau);
});
