const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  vm = require("node:vm");
const D = require("./du-lieu/tat-ca.js"),
  K = require("./luat.js"),
  { V, toi, cho, keTiep, THU_TU, BUOC } = require("./vung.js"),
  { luoi } = require("../the-gioi.js");
const tep = (p) => path.join(__dirname, p),
  co = (m) => fs.existsSync(tep(`../mo-hinh/${m}.glb`)),
  DOI = ["kiem", "tang", "phap", "y", "cung"];
const boDo = (b, p, c) => K.chuanDo(Object.fromEntries(Object.keys(D.O).map((o) => [o, { b, p, c }]))),
  doi = (ds, c, d) => {
    const t = K.congDo(d);
    return ds.flatMap((p, i) => [K.taoNguoi(K.chuanNguoi({ p }), c, t, i ? {} : { coThu: 1 }), ...(i ? [] : [K.taoThu("cao", c, t)])]);
  }; // người chơi có thú cưng, bốn trợ thủ thì không
const danh = (s, rn, gioi = 1) => {
  let n = 0;
  while (s.win === null && n++ < 400) K.hiep(s, {}, rn, (u) => (u.phe ? 0.8 : gioi));
  assert.notEqual(s.win, null, "trận kẹt");
  for (const u of s.u) for (const v of [u.hp, u.nl, u.no]) assert.ok(Number.isFinite(v) && v >= 0, `${u.ten} ${v}`);
  return s;
};

test("dữ liệu đủ mô hình, biểu tượng, ảnh; trang kê đủ tệp để mất mạng vẫn chơi được", () => {
  const w = {};
  vm.runInNewContext(fs.readFileSync(tep("../bieu-tuong.js"), "utf8"), { window: w });
  const bt = (k) => assert.ok(!w.BT(k).includes('d=""'), "thiếu biểu tượng " + k),
    html = fs.readFileSync(tep("index.html"), "utf8"),
    ke = (m) => assert.ok(co(m) && html.includes(`/${m}.glb`), "thiếu mô hình " + m),
    anh = (a) => assert.ok(fs.existsSync(tep(`anh/${a}.webp`)) && html.includes(`anh/${a}.webp`), "thiếu ảnh " + a);
  for (const k in D.CHIEU) if (k !== "thuong") bt(D.CHIEU[k].bt);
  for (const o in D.O) bt(o);
  for (const p of D.PHUOC) bt(p[2]);
  for (const t in D.TRAN) bt(D.TRAN[t][2]);
  for (const q in D.QUAI) {
    ke(D.QUAI[q].mo);
    anh(q);
    for (const c of D.QUAI[q].ch) assert.ok(D.CHIEU[c], `${q} ${c}`);
  }
  for (const k in D.PET) {
    ke(D.PET[k][1]);
    anh("pet-" + k);
  }
  for (const k in D.THU) {
    ke(D.THU[k][1]);
    anh("thu-" + k);
  }
  const nguoi = fs.readFileSync(tep("../nhan-vat.js"), "utf8"),
    ao = (k) => assert.ok(nguoi.match(/const AO = \{[^]*?\n  \};/)[0].match(new RegExp(`\\b${k}: `)), "thiếu y phục " + k);
  for (const n of D.NV) assert.ok(nguoi.includes(n + ": { "), "thiếu người " + n);
  for (const p in D.PHAI) ao(p);
  for (const m in V) for (const n of V[m].npc || []) if (n.ao) ao(n.ao);
  for (const p in D.PHAI) {
    assert.equal(D.PHAI[p].ch.length, 5);
    assert.ok(D.CHIEU[D.PHAI[p].x]);
  }
  assert.equal(Object.keys(D.O).length, 18);
  for (const p of D.PHUBAN) for (const d of p.dot) for (const q of d) assert.ok(D.QUAI[q], q);
});
test("mọi vùng đi lại được: cổng hai chiều, nhà, người, trùm, cỏ", () => {
  for (const ma of THU_TU) {
    const v = V[ma],
      L = luoi(v),
      di = L.toi(...cho(ma));
    for (const [, , d] of v.lien) {
      assert.ok(
        V[d].lien.some(([, , x]) => x === ma),
        ma + d,
      );
      assert.ok(di(...toi(d, ma)), `${d} sang ${ma}`);
    }
    for (const n of v.nha || []) if (n.noi) assert.ok(di(n.x + (n.r >> 1) + 0.5, n.z + n.s + 0.5), ma + n.ten);
    for (const n of [...(v.npc || []), ...(v.trum ? [v.trum] : [])]) assert.ok(di(n.x, n.z) && !L.chan(n.x, n.z), ma + (n.ten || n.q));
    for (const q in v.quai || {}) assert.ok(D.QUAI[q], q);
    if (ma !== "thanh") assert.ok(keTiep("thanh", ma), ma);
  }
  for (const b of BUOC) {
    if (b.k === "noi")
      assert.ok(
        V[b.v].npc.some((n) => n.noi === "chuyen"),
        b.v,
      );
    if (b.k === "pb") assert.ok(D.PHUBAN[b.p]);
    if (b.k === "trum") assert.ok(V[b.v].trum);
  }
});
test("chiêu nào cũng ra được, trận nào cũng kết thúc", () => {
  const rn = K.ngau(5),
    P = Object.keys(D.PHAI),
    B = Object.keys(D.BO);
  for (const k in D.CHIEU) {
    const s = K.vanMoi({ phe0: doi(DOI, 50, boDo("huyetlong", 3, 8)), phe1: doi(DOI, 50, boDo("kimo", 3, 8)) });
    const u = s.u[0];
    u.ch = [k];
    u.x = k;
    u.no = 100;
    u.nl = 999;
    u.nhanh = 9999;
    u.td = [];
    const kb = K.hiep(s, { 0: { ch: k, m: K.nham(s, u, k)[0].id } }, rn);
    assert.equal(kb.find((e) => e.k === "chieu" && e.i === 0)?.ch, k);
    for (const x of s.u) assert.ok(Number.isFinite(x.hp) && x.hp <= x.max, k);
  }
  for (let i = 0; i < 40; i++) {
    const r = () => [0, 1, 2, 3, 4].map(() => P[Math.floor(rn() * P.length)]);
    danh(K.vanMoi({ phe0: doi(r(), 100, boDo(B[i % 9], 5, 16)), phe1: doi(r(), 100, boDo(B[(i * 4 + 1) % 9], 5, 16)), kieu: "pvp" }), rn);
  }
});
test("truyện chơi tới cùng được: phụ bản mức Thường thắng bằng đồ thưởng nhiệm vụ; Tháp và Hầm Mộ khó dần", () => {
  const rn = K.ngau(2),
    do_ = (c) => boDo("huyetlong", Math.min(5, Math.floor(c / 17)), Math.floor(c * 0.16));
  D.PHUBAN.forEach((p, i) => {
    let t = 0;
    for (let k = 0; k < 5; k++) {
      const [a, ...dot] = K.doPhuBan(i, 0, p.cap, 0.5, 5);
      t += danh(K.vanMoi({ phe0: doi(DOI, p.cap, do_(p.cap)), phe1: a, dot }), rn).win === 0;
    }
    assert.ok(t >= 3, `${p.ten} ${t}/5`);
  });
  const suc = (ds) => ds.reduce((t, u) => t + u.max * u.cong, 0);
  assert.ok(suc(K.doThap(41, 5)) > suc(K.doThap(1, 5)) * 4);
  assert.ok(suc(K.doHam(21, 50, 0.5, 5)) > suc(K.doHam(1, 50, 0.5, 5)) * 2);
});
test("dữ liệu lạ từ bản lưu và máy khác không làm hỏng", () => {
  for (const x of [
    null,
    5,
    "a",
    [],
    { p: "__proto__", ch: ["__proto__", "constructor", 3], nv: "../x", ten: {} },
    { p: "kiem", ch: "abc" },
  ]) {
    const n = K.chuanNguoi(x);
    assert.ok(Object.hasOwn(D.PHAI, n.p) && D.NV.includes(n.nv) && n.ch.length === 5);
    K.taoNguoi(n, 10, K.congDo(K.chuanDo(x)));
  }
  const d = K.chuanDo({ vukhi: { b: "__proto__", p: 99, c: "x" }, pet: { b: "toString" } });
  assert.deepEqual(d.vukhi, { b: Object.keys(D.BO)[0], p: 5, c: 0, n: [null, null], pm: null, l: null, k: null });
  assert.ok(Object.hasOwn(D.PET, d.pet.b));
  const rn = K.ngau(1),
    s = K.vanMoi({ phe0: doi(DOI, 20, null), phe1: doi(DOI, 20, null) });
  for (const l of [null, {}, { ch: "__proto__", m: "x" }, { ch: "danX", m: -1 }, { ch: 7, m: {} }])
    assert.ok(Array.isArray(K.hiep(s, { 0: l, 1: l, x: l }, rn)));
});
test("trận pháp: cộng đúng hàng, tên lạ thì coi như không có, trận nào cũng kết thúc", () => {
  const rn = K.ngau(8),
    d = boDo("huyetlong", 5, 16),
    lap = (p, tp) => K.taoNguoi(K.chuanNguoi({ p }), 100, K.congDo(d, [], tp)),
    thuong = lap("kiem"),
    sau = Object.keys(D.PHAI).find((p) => D.PHAI[p].hang === 1),
    truoc = Object.keys(D.PHAI).find((p) => D.PHAI[p].hang === 0);
  assert.deepEqual(lap("kiem", "__proto__").max, thuong.max);
  assert.ok(Math.abs(lap(truoc, "thietbich").thu / lap(truoc).thu - 1.35) < 1e-9);
  assert.equal(lap(sau, "thietbich").thu, lap(sau).thu);
  assert.ok(lap(sau, "hacduc").cong > lap(sau).cong * 1.2);
  assert.equal(lap(truoc, "batquai").ne, lap(truoc).ne + 9);
  for (const tp in D.TRAN) for (const x of [3, 4]) for (const c in D.TRAN[tp][x]) assert.ok(Number.isFinite(D.TRAN[tp][x][c]), tp);
  for (const tp in D.TRAN) {
    const t = K.congDo(d, [], tp),
      dd = () => DOI.map((p) => K.taoNguoi(K.chuanNguoi({ p }), 100, t));
    danh(K.vanMoi({ phe0: dd(), phe1: dd(), kieu: "pvp" }), rn);
  }
});
test("săn trùm ngày: cùng ngày thì cùng trùm, ngày kế trùm khác, trụ hết lượt là thắng, điểm là máu trùm đã mất", () => {
  assert.deepEqual(K.trumNgay(20810), K.trumNgay(20810));
  assert.equal(new Set(Array.from({ length: 10 }, (_, i) => K.trumNgay(20810 + i).q)).size, 10);
  const rn = K.ngau(4),
    d = boDo("huyetlong", 5, 16),
    t = K.trumNgay(20810),
    [a, ...dot] = t.dot,
    s = danh(
      K.vanMoi({
        phe0: DOI.map((p) => K.taoNguoi(K.chuanNguoi({ p }), 100, K.congDo(d, [t.phuoc[1]]))),
        phe1: a,
        dot,
        kieu: "ngay",
        han: K.HAN_NGAY,
      }),
      rn,
    );
  assert.ok(s.lan <= K.HAN_NGAY + 1);
  assert.equal(s.win, K.song(s, 0).length ? 0 : 1);
  assert.ok(K.diemTrum(s) > 1e4);
  if (s.dot) assert.ok(K.diemTrum(s) > a[0].max);
});
test("đánh theo hiệp: ai cũng ra tay một lần, thủ thì thủ trước, thú cưng đứng trước mặt chủ và đỡ đòn thay", () => {
  const rn = K.ngau(6),
    van = () => K.vanMoi({ phe0: doi(DOI, 50, boDo("huyetlong", 3, 8)), phe1: doi(DOI, 50, boDo("huyetlong", 3, 8)) }),
    s = van(),
    [chu, thu] = s.u;
  assert.equal(thu.cua, chu.id);
  assert.equal(chu.o, thu.o + 5);
  assert.equal(new Set(s.u.filter((u) => !u.phe).map((u) => u.o)).size, 6);
  for (const u of s.u) {
    u.td = [];
    u.khang = 100;
  }
  const kb = K.hiep(s, { 2: { ch: "thu" } }, rn),
    di = kb.filter((e) => e.k === "luot").map((e) => e.i);
  assert.equal(s.hiep, 2);
  assert.ok(s.cho);
  for (const u of K.song(s)) assert.ok(di.includes(u.id), u.ten);
  assert.equal(di[0], 2);
  const t = van();
  for (const u of t.u) {
    u.td = [];
    u.ne = 0;
    u.ch = u.ch.filter((k) => k === "hochu");
    u.x = null;
  }
  const lenh = { 1: { ch: "hochu" } };
  for (const u of t.u) if (u.phe) lenh[u.id] = { ch: "thuong", m: 0 };
  K.hiep(t, lenh, rn);
  assert.equal(t.u[0].hp, t.u[0].max);
  assert.ok(t.u[1].hp < t.u[1].max);
  const h = K.vanMoi({ phe0: doi(DOI, 50, null), phe1: doi(DOI, 50, null), han: 3 });
  for (const u of h.u) {
    u.max = u.hp = 1e7;
    u.hoiLuot = 0;
  }
  while (h.win === null) K.hiep(h, {}, rn);
  assert.equal(h.hiep, 4);
});
test("tiềm năng, kỹ năng, chiêu tự động: tự chia vừa hết điểm, cộng thì mạnh lên, số lạ thì về mặc định", () => {
  const t = K.congDo(null),
    nguoi = (x) => K.taoNguoi(K.chuanNguoi({ p: "kiem", ...x }), 100, t);
  for (const p in D.PHAI)
    for (const c of [1, 37, 100]) {
      const n = K.chuanNguoi({ p });
      assert.equal(K.tong(K.tnCua(n, c)), K.diemTn(c));
      const kn = Object.values(K.knCua(n, c));
      assert.equal(K.tong(kn), K.diemKn(c));
      assert.ok(Math.max(...kn) <= K.CAP_KN);
      assert.ok(
        K.tdCua(n).some((k) => k),
        p,
      );
    }
  const khong = nguoi({ tn: [0, 0, 0, 0, 0], kn: {} }),
    suc = nguoi({ tn: [400, 0, 0, 0, 0], kn: {} }),
    the = nguoi({ tn: [0, 400, 0, 0, 0], kn: { cuongthan: 10 } });
  assert.ok(suc.cong > khong.cong * 1.3 && suc.max === khong.max);
  assert.ok(the.max > khong.max * 1.4 && the.cong === khong.cong);
  assert.equal(nguoi({ tn: [0, 0, 0, 400, 0], kn: {} }).cong, khong.cong);
  assert.equal(nguoi({ tn: [400, 400, 400, 400, 400] }).cong, nguoi({}).cong);
  assert.deepEqual(K.chuanNguoi({ td: ["kiem1", "__proto__", "kiem4"], kn: { __proto__: 5, toString: 9, kiem1: 99 } }), {
    ...K.chuanNguoi({}),
    td: [null, null, "kiem4"],
    kn: { kiem1: 10 },
  });
  const s = K.vanMoi({ phe0: [nguoi({ td: ["kiem4", null, null] })], phe1: doi(DOI, 100, null) }),
    kb = K.hiep(s, { 0: { ch: "thuong", m: 1 } }, K.ngau(3)),
    ra = kb.filter((e) => e.k === "chieu" && e.i === 0).map((e) => e.ch);
  if (ra.length) assert.deepEqual(ra.slice(0, 2), ["kiem4", "thuong"]);
});

test("khảm ngọc, ép chiêu, chiêu và tư chất của thú cưng", () => {
  const d0 = boDo("kimo", 5, 16),
    lap = (d) => {
      const t = K.congDo(d);
      return [K.taoNguoi(K.chuanNguoi({ p: "kiem" }), 100, t), K.taoThu("cao", 100, t)];
    },
    [n0, th0] = lap(d0),
    sua = (f) => {
      const d = structuredClone(d0);
      f(d);
      return lap(K.chuanDo(d));
    };
  for (const [x, k] of [
    ["hong", "cong"],
    ["luc", "max"],
    ["lam", "thu"],
    ["hoang", "nhanh"],
    ["tu", "chi"],
    ["bach", "ne"],
  ]) {
    const [n] = sua((d) => {
      for (const o of K.O_BO) d[o].n = [x, x];
    });
    assert.ok(n[k] > n0[k], x);
  }
  const [e] = sua((d) => {
    d.vukhi.k = "kiem1";
    d.ao.k = "kiem1";
    d.mu.k = "cuongthan";
  });
  assert.equal(e.cap.kiem1, n0.cap.kiem1 + 2 * D.EP);
  assert.ok(e.max > n0.max);
  const [y] = lap(K.chuanDo({ ...structuredClone(d0), vukhi: { b: "kimo", p: 0, c: 0, k: "kiem1" } }));
  assert.equal(y.cap.kiem1, n0.cap.kiem1); // món yếu thì chưa ép ra cấp nào
  const [, th] = sua((d) => {
    d.pet.ch = ["thuDung", "thuGoi", "thuRu", "thuVo"];
    d.pet.tc = "lilom";
  });
  assert.deepEqual(th.ch, ["hochu", "thuDung", "thuGoi", "thuRu"]);
  assert.ok(th.max > th0.max && th.cong < th0.cong);
  const xau = K.chuanDo({
    vukhi: { n: ["__proto__", {}], k: "constructor" },
    mu: { k: "hochu" },
    pet: { ch: ["kiemX", "toString"], tc: "__proto__" },
  });
  assert.deepEqual([xau.vukhi.n, xau.vukhi.k, xau.mu.k, xau.pet.tc], [[null, null], null, null, "deu"]);
  assert.ok(xau.pet.ch.every((k) => D.HOC_THU.includes(k)));
  const rn = K.ngau(6);
  for (const k of D.HOC_THU) {
    const d = structuredClone(d0);
    d.pet.ch = [k];
    const t = K.congDo(K.chuanDo(d)),
      dd = () => [K.taoNguoi(K.chuanNguoi({ p: "y" }), 100, t, { coThu: 1 }), K.taoThu("cao", 100, t)];
    danh(K.vanMoi({ phe0: dd(), phe1: dd(), kieu: "pvp" }), rn);
  }
});

test("bang hội: mười thành đánh được, thành bị vây và việc mỗi ngày cố định, dữ liệu lạ không làm hỏng", () => {
  assert.deepEqual(
    Object.keys(D.THANH).sort(),
    Object.keys(V)
      .filter((k) => k !== "thanh")
      .sort(),
  );
  const w = {};
  vm.runInNewContext(fs.readFileSync(tep("../bieu-tuong.js"), "utf8"), { window: w });
  for (const k of [...D.CO_BANG.hinh, ...Object.values(D.TAM_PHAP).map((x) => x[2])]) assert.ok(!w.BT(k).includes('d=""'), k);
  const rn = K.ngau(9),
    d = boDo("huyetlong", 5, 16);
  let thang = 0;
  for (const ma in D.THANH) {
    const { ds, mac } = K.doThanh(ma),
      t = K.congDo(d, [D.THANH[ma][6]]);
    assert.equal(ds.length, 6);
    assert.deepEqual(K.chuanDo(mac), mac);
    assert.ok(Object.hasOwn(D.TRAN, D.THANH[ma][4]));
    const phe0 = DOI.flatMap((p, i) => {
      const n = K.taoNguoi(K.chuanNguoi({ p }), 100, t, i ? {} : { coThu: 1 });
      return i ? [n] : [n, K.taoThu("cao", 100, t)];
    });
    thang += danh(K.vanMoi({ phe0, phe1: ds, kieu: "pvp" }), rn).win === 0;
  }
  assert.ok(thang >= 4, `thắng ${thang}/10`);
  for (let n = 20000; n < 20030; n++) {
    const v = K.viecBang(n);
    assert.equal(new Set(v).size, 3);
    assert.deepEqual(v, K.viecBang(n));
    assert.ok(["sa", "ma"].includes(K.vayThanh(n, ["ma", "sa"])));
    assert.equal(K.vayThanh(n, ["ma", "sa"]), K.vayThanh(n, ["sa", "ma"]));
  }
  assert.equal(K.vayThanh(1, []), null);
  for (const x of [
    null,
    5,
    [],
    { ten: {}, mau: -3, hinh: 99, cong: "x", tp: ["__proto__", {}, "luc"], giu: ["thanh", "ma", "ma", 4], ngay: { v: 3 } },
  ]) {
    const b = K.chuanBang(x);
    assert.ok(
      b.ten.length &&
        D.CO_BANG.mau[b.mau] &&
        D.CO_BANG.hinh[b.hinh] &&
        b.tp.every((k) => Object.hasOwn(D.TAM_PHAP, k)) &&
        b.giu.every((k) => Object.hasOwn(D.THANH, k)),
    );
    assert.deepEqual(K.chuanBang(b), b);
  }
  assert.deepEqual(K.chuanBang({ tp: [] }).tp, []);
});

test("món đồ nào, bộ nào, phẩm nào, vũ khí nào cũng có hình riêng", () => {
  const P = require("./vat-pham.js"),
    sach = (s) => s.replace(/vp\d+/g, "");
  const o = Object.keys(D.O).filter((k) => k !== "pet" && k !== "thu");
  for (const k of o) {
    const co_ = new Set();
    for (const b in D.BO)
      for (let p = 0; p < 6; p++) {
        const h = P.hinh(k, { b, p, c: 0 });
        assert.ok(!/undefined|NaN/.test(h), k);
        co_.add(sach(h));
      }
    assert.equal(co_.size, 54, k);
  }
  for (const p in D.PHAI) assert.ok(P.VK[D.PHAI[p].vk], p);
  assert.ok(!/undefined/.test(P.ten("vukhi", { b: "kimo" }, "cung")));
});

test("phù ma, chỉ số riêng, đồ của đồng đội", () => {
  const d0 = boDo("kimo", 5, 16),
    t0 = K.congDo(d0),
    sua = (f) => {
      const d = structuredClone(d0);
      f(d);
      return K.chuanDo(d);
    };
  for (const k in D.PHU_MA) {
    const t = K.congDo(
      sua((d) => {
        for (const o of K.O_BO) d[o].pm = k;
      }),
    );
    for (const c in D.PHU_MA[k][3]) assert.ok(Math.abs(t[c] - t0[c] - 16 * D.PHU_MA[k][3][c]) < 1e-9, k);
  }
  for (const o of K.O_BO)
    for (const b in D.BO) {
      const l = K.dongCua(o, { b });
      assert.equal(new Set(l).size, 3);
      assert.ok(l.every((k) => D.DONG[k]));
    }
  const l = K.congDo(
    sua((d) => {
      d.mu.l = ["cong", "cong", "cong"];
    }),
  );
  assert.ok(l.cong > t0.cong);
  const xau = K.chuanDo({ mu: { pm: "__proto__", l: ["cong", "toString", "mau"] }, ao: { pm: 4, l: "abc" } });
  assert.deepEqual([xau.mu.pm, xau.mu.l, xau.ao.pm, xau.ao.l], [null, null, null, null]);
  const d = sua((x) => {
      for (const o of K.O_BO) {
        x[o].n = ["bach", null];
        x[o].pm = "loi";
      }
      x.vukhi.k = "kiem1";
    }),
    y = K.chuanNguoi({ p: "y" }),
    b = K.doBan(y, d);
  assert.equal(b.ao.b, D.DO_PHAI.y[0]);
  assert.deepEqual([b.ao.p, b.ao.c, b.ao.n, b.ao.pm, b.vukhi.k], [5, 16, [D.DO_PHAI.y[1], null], D.DO_PHAI.y[2], "cuongthan"]);
  assert.deepEqual(K.chuanDo(b), b);
  assert.equal(K.sucDo(b), K.sucDo(d));
  assert.equal(K.chuanNguoi({ p: "y", bo: "__proto__" }).bo, D.DO_PHAI.y[0]);
  for (const p in D.DO_PHAI) assert.ok(D.PHAI[p] && D.BO[D.DO_PHAI[p][0]] && D.NGOC[D.DO_PHAI[p][1]] && D.PHU_MA[D.DO_PHAI[p][2]]);
});
test("thời trang: lọc dữ liệu lạ, không đổi chỉ số, đồng đội không mặc theo", () => {
  const d = K.chuanDo({ thoitrang: { y: "longbao", nh: "ngoc" } }),
    d0 = K.chuanDo({});
  assert.deepEqual([d.thoitrang.y, d.thoitrang.nh], ["longbao", "ngoc"]);
  assert.deepEqual(K.congDo(d), K.congDo(d0));
  const xau = K.chuanDo({ thoitrang: { y: "__proto__", nh: ["do"] } }).thoitrang;
  assert.deepEqual([xau.y, xau.nh], [null, null]);
  assert.equal(K.doBan(K.chuanNguoi({ p: "tang" }), d).thoitrang.y, null);
});

test("quốc chiến: đường nối hai chiều, chiến dịch luôn kết thúc, đánh thì thắng được, ngồi yên thì thua, bản lưu hỏng không gãy", () => {
  for (const [k, c] of Object.entries(D.CU_DIEM)) for (const x of c[6]) assert.ok(D.CU_DIEM[x][6].includes(k), `${k} ${x}`);
  const d = boDo("huyetlong", 5, 16),
    chay = (hat, thang, danhDi) => {
      const rn = K.ngau(hat + 1),
        n = hat % 2,
        t = K.qcMoi(n, rn, thang);
      let l = 0;
      while (t.xong === null) {
        assert.ok(++l < 20, "chiến dịch kẹt");
        let viec = null;
        if (danhDi && t.mau > 0.5) {
          const k = K.qcTuoi(t, n).sort((a, b) => t.cu[a][1] - t.cu[b][1])[0],
            phe0 = doi(DOI, 100, d);
          for (const u of phe0) u.hp = Math.max(1, Math.round(u.max * t.mau));
          const s = danh(K.vanMoi({ phe0, phe1: K.qcDich(t, k, n, 5, rn).ds, kieu: "pvp" }), rn),
            m = s.u.filter((u) => u.phe === 0);
          viec = { k, thang: s.win === 0, mau: m.reduce((a, u) => a + u.hp / u.max, 0) / m.length };
        }
        K.qcQua(t, n, viec, rn);
        for (const [chu, quan] of Object.values(t.cu)) assert.ok([-1, 0, 1].includes(chu) && quan > 0 && quan <= 100);
        if (t.xong === null) {
          assert.ok(K.qcTuoi(t, n).length && t.nham, "luôn có nơi để đánh");
          assert.deepEqual(K.chuanQc(JSON.parse(JSON.stringify({ nuoc: n, t }))).t, t, "lưu rồi đọc lại phải y nguyên");
        }
      }
      return t.xong;
    };
  const thang = (kho, di) => Array.from({ length: 16 }, (_, h) => chay(h, kho, di)).filter((x) => x > 0).length,
    de = thang(0, true),
    gat = thang(10, true);
  console.log(`quốc chiến: mới chơi thắng ${de}/16, đã thắng 10 lần thì ${gat}/16`);
  assert.ok(de >= 12 && gat >= 3 && gat < de + 1);
  assert.equal(thang(0, false), 0);
  for (const x of [null, 3, {}, { nuoc: 5, t: {} }, { nuoc: 1, t: { cu: { bac: 1 } } }, { nuoc: "0", cong: -4 }]) {
    const q = K.chuanQc(x);
    assert.equal(q.t, null);
    assert.ok(q.cong >= 0);
  }
});

test("trùm vận công: phá được thì mất lượt, để yên thì bung đòn, Phòng thủ chịu một nửa", () => {
  const rn = K.ngau(3),
    van = (sucTa) => {
      const s = K.vanMoi({
        phe0: doi(DOI, 100, boDo("huyetlong", 5, 16)),
        phe1: [
          K.taoQuai(
            Object.keys(D.QUAI).find((q) => D.QUAI[q].mau > 5),
            100,
            1,
            50,
            1,
          ),
        ],
      });
      for (const u of s.u) if (!u.phe) Object.assign(u, { cong: sucTa, max: 1e7, hp: 1e7, td: [], ne: 0, hut: 0 });
      return s;
    },
    danhThuong = (s) => Object.fromEntries(s.u.filter((u) => !u.phe).map((u) => [u.id, { ch: "thuong", m: s.u.find((x) => x.trum).id }]));
  const yeu = van(1),
    hai = [K.hiep(yeu, danhThuong(yeu), rn), K.hiep(yeu, danhThuong(yeu), rn)];
  assert.ok(!hai[0].some((e) => e.k === "van") && hai[1].some((e) => e.k === "van"));
  const trung = (lenh) => {
    const s = structuredClone(yeu),
      kb = K.hiep(s, { ...danhThuong(s), ...lenh }, K.ngau(9));
    return kb.slice(kb.findIndex((e) => e.ch === "vanCong")).find((e) => e.k === "mat" && e.i === 0 && !e.tt).v;
  };
  assert.ok(trung({ 0: { ch: "thu" } }) < trung({}) * 0.6);
  const s3 = K.hiep(yeu, { ...danhThuong(yeu), 0: { ch: "thu" } }, rn),
    no = s3.findIndex((e) => e.k === "chieu" && e.ch === "vanCong"),
    mat = (i) => s3.slice(no).find((e) => e.k === "mat" && e.i === i && !e.tt);
  assert.ok(no > 0 && mat(0).v + mat(0).do > 0);
  assert.ok(yeu.u.every((u) => !u.van));
  const manh = van(1);
  K.hiep(manh, danhThuong(manh), rn);
  K.hiep(manh, danhThuong(manh), rn);
  manh.u.find((u) => u.trum).van = 1;
  const kb = K.hiep(manh, danhThuong(manh), rn);
  assert.ok(kb.some((e) => e.k === "pha"));
  assert.ok(!kb.some((e) => e.k === "chieu" && manh.u[e.i].trum));
});
test("liên kích: đánh nối theo tương sinh thì đau thêm, sai thứ tự thì không", () => {
  const lien = (a, b) => {
    const s = K.vanMoi({ phe0: doi(["kiem", "tang"], 50, null), phe1: doi(["y"], 50, null) }),
      dich = s.u.find((u) => u.phe && u.p),
      ta = s.u.filter((u) => !u.phe && u.p);
    for (const u of s.u) Object.assign(u, { td: [], ne: 0, max: 1e7, hp: 1e7, hanh: null });
    ta[0].hanh = a;
    ta[1].hanh = b;
    ta[0].nhanh = 9999;
    ta[1].nhanh = 5000;
    for (const u of s.u) if (!ta.includes(u)) u.tt.choang = 9;
    return K.hiep(s, Object.fromEntries(ta.map((u) => [u.id, { ch: "thuong", m: dich.id }])), K.ngau(2)).filter((e) => e.lien).length;
  };
  for (const [a, b] of Object.entries(D.SINH)) {
    assert.ok(lien(a, b) > 0, a + b);
    assert.equal(lien(a, a), 0);
  }
});
test("kỳ ngộ: đủ người, quái, chỗ đứng; danh hiệu nào cũng lấy được", () => {
  const nguoi = fs.readFileSync(tep("../nhan-vat.js"), "utf8");
  assert.equal(
    Object.keys(V)
      .filter((m) => m !== "thanh")
      .every((m) => D.KY_NGO.filter((k) => k[0] === m).length === 2),
    true,
  );
  D.KY_NGO.forEach(([ma, ten, mo, ao, loi, chon], i) => {
    assert.ok(D.NV.includes(mo) && nguoi.includes(`${ao}: [`), ten);
    assert.ok(loi.length && chon.length === 3 && require("./vung.js").choKyNgo(ma, luoi(V[ma]), i), ten);
    assert.deepEqual(
      chon.map((c) => c[1]),
      ["nghia", "tri", "dung"],
    );
    for (const c of chon) for (const q of c[3] || []) assert.ok(D.QUAI[q], ten + q);
  });
  for (const k in D.DANH_HIEU) {
    const het = [1, 2, 3].map((c) => D.KY_NGO.map(() => c)).concat([D.KY_NGO.map((_, i) => (i % 3) + 1)]);
    assert.ok(
      het.some((kn) => K.coHieu(k, kn)),
      k,
    );
  }
  assert.ok(
    !K.coHieu(
      "nghia1",
      D.KY_NGO.map(() => 0),
    ) && !K.coHieu("__proto__", []),
  );
});

test("phái nào cũng có màn diễn tuyệt kỹ, bộ nào cũng có dáng vũ khí riêng", () => {
  const nhip = fs.readFileSync(tep("tuyet-ky.js"), "utf8"),
    dang = fs.readFileSync(tep("tran-ve.js"), "utf8").match(/DANG_BO = \{([\s\S]*?)\n  \}/)[1];
  for (const p in D.PHAI) assert.ok(nhip.includes(`async ${D.PHAI[p].x}(`), "thiếu màn diễn " + D.PHAI[p].x);
  for (const b in D.BO) assert.ok(dang.includes(`${b}: [`), "thiếu dáng vũ khí " + b);
});

test("mỗi trùm một thế vận công, phá được thì cả đội thêm nộ, thế nào cũng có màn diễn", () => {
  const nhip = fs.readFileSync(tep("tuyet-ky.js"), "utf8"),
    trum = Object.keys(D.QUAI).filter((q) => D.QUAI[q].mau > 5);
  for (const q in D.VAN_TRUM) assert.ok(trum.includes(q), q);
  for (const q of trum) {
    const k = K.theVan({ q });
    assert.ok(D.CHIEU[k].hq.don && nhip.includes(`async ${k}(`), q);
    const s = K.vanMoi({ phe0: doi(DOI, 100, boDo("huyetlong", 5, 16)), phe1: [K.taoQuai(q, 100, 1, 50, 0.01)] }),
      tr = s.u.find((u) => u.trum);
    tr.van = tr.the = 1e9;
    for (const u of s.u) Object.assign(u, { td: [], khang: 100 });
    const kb = K.hiep(s, {}, K.ngau(4));
    assert.ok(
      kb.some((e) => e.k === "chieu" && e.i === tr.id && e.ch === k),
      `${q} phải ra ${k}`,
    );
    const p = structuredClone(s);
    p.u.find((u) => u.trum).van = 1;
    for (const u of p.u) u.no = 0;
    const kb2 = K.hiep(p, {}, K.ngau(4)),
      pha = kb2.findIndex((e) => e.k === "pha");
    assert.ok(pha >= 0 && p.u.filter((u) => u.p).every((u) => u.no >= 12), q);
  }
  assert.equal(K.theVan({ q: "__proto__" }), "vanCong");
});
test("quân lệnh: Dồn đòn thì đánh chỗ người chơi nhắm nhiều hơn, Giữ đội thì hồi máu nhiều hơn, địch không nghe theo", () => {
  const chay = (ql) => {
    let trung = 0,
      cuu = 0;
    for (let i = 0; i < 40; i++) {
      const s = K.vanMoi({
          phe0: doi(DOI, 100, boDo("huyetlong", 5, 16)),
          phe1: doi(["hiep", "tang", "kiem"], 100, boDo("huyetlong", 5, 16)),
        }),
        m = s.u.filter((u) => u.phe && u.p).at(-1).id;
      for (const u of s.u) {
        u.td = [];
        if (!u.phe) u.hp = Math.round(u.max * 0.6);
      }
      s.ql = ql && { k: ql, m };
      for (const e of K.hiep(s, {}, K.ngau(i + 1))) if (e.k === "chieu" && !s.u[e.i].phe && e.ds.length === 1 && e.ds[0] === m) trung++;
      cuu += s.u.filter((u) => !u.phe).reduce((t, u) => t + (u.cuu || 0), 0);
    }
    return [trung, cuu];
  };
  const [t0, c0] = chay(null);
  assert.ok(chay("don")[0] > t0 * 1.3);
  assert.ok(chay("giu")[1] > c0);
});
test("sát thương dự kiến sát với đòn thật", () => {
  const s = K.vanMoi({ phe0: doi(["kiem"], 50, null), phe1: doi(["y"], 50, null) }),
    x = s.u.find((u) => u.phe && u.p);
  for (const u of s.u) Object.assign(u, { td: [], ne: 0, chi: 0, max: 1e7, hp: 1e7, phan: 0 });
  s.u.find((u) => u.phe && u.tc).tt.choang = 9;
  const du = K.uocTinh(s, s.u[0], x, "kiem5"),
    that = K.hiep(s, { 0: { ch: "kiem5", m: x.id } }, () => 0.5).find((e) => e.k === "mat" && e.i === x.id).v;
  assert.ok(Math.abs(that / du - 1) < 0.08, `${that} ${du}`);
  assert.equal(K.uocTinh(s, s.u[0], x, "kiem4"), 0);
});
test("cuối trận kể công: sát thương, hồi máu, chịu đòn khớp nhau", () => {
  const s = danh(
      K.vanMoi({ phe0: doi(DOI, 60, boDo("huyetlong", 3, 9)), phe1: doi(DOI, 60, boDo("kimo", 3, 9)), kieu: "pvp" }),
      K.ngau(12),
    ),
    tong = (p, k) => s.u.filter((u) => u.phe === p).reduce((t, u) => t + (u[k] || 0), 0);
  assert.ok(tong(0, "diem") > 0 && tong(0, "cuu") > 0);
  assert.ok(tong(0, "diem") <= tong(1, "chiu") && tong(1, "diem") <= tong(0, "chiu"));
});
test("Võ Đài: lên bậc được thưởng một lần, thua không rớt bậc, đối thủ mạnh dần, dữ liệu lạ không hỏng", () => {
  const vd = K.chuanVoDai(null);
  assert.deepEqual(vd, { d: 0, cao: 0, chuoi: 0 });
  assert.deepEqual(K.quaVoDai(vd, false), { diem: 0, thuong: 0 });
  let tien = 0;
  for (let i = 0; i < 40; i++) tien += K.quaVoDai(vd, true).thuong;
  assert.equal(
    tien,
    D.VO_DAI.reduce((t, b) => t + b[3], 0),
  );
  assert.equal(K.bacVoDai(vd.d), D.VO_DAI.length - 1);
  for (let i = 0; i < 200; i++) K.quaVoDai(vd, false);
  assert.equal(K.bacVoDai(vd.d), D.VO_DAI.length - 1);
  assert.equal(K.quaVoDai({ d: 95, cao: 1, chuoi: 0 }, true).thuong, 0);
  for (const x of [5, "a", { d: -4, cao: 99, chuoi: "x" }, { d: 1e9 }]) {
    const v = K.chuanVoDai(x);
    assert.ok(D.VO_DAI[v.cao] && v.d >= 0 && v.chuoi >= 0);
    assert.deepEqual(K.chuanVoDai(v), v);
  }
  const suc = (d) => K.doVoDai(d, 5, K.ngau(3)).ds.reduce((t, u) => t + u.max * u.cong, 0);
  for (let i = 1; i < D.VO_DAI.length; i++) assert.ok(suc(D.VO_DAI[i][1]) > suc(D.VO_DAI[i - 1][1]));
  const { ds, mac } = K.doVoDai(0, 5, K.ngau(3));
  assert.equal(ds.length, 6);
  assert.deepEqual(K.chuanDo(mac), mac);
});
test("Ngũ Hành Trận: cửa nào cũng đủ quái đúng hành, đi đúng thế khắc thì dễ hơn, Ma Tôn đổi hành mỗi hiệp", () => {
  const rn = K.ngau(21),
    d = boDo("huyetlong", 5, 16),
    HANH = Object.keys(D.HANH);
  for (const h of HANH) {
    const q = K.doCua(h, 0, false, 40, 0.4, 5, rn);
    assert.equal(q.length, 4);
    assert.ok(q.every((u) => u.hanh === h && u.max > 0));
  }
  for (let n = 20800; n < 20860; n++) assert.ok(HANH.includes(K.cuaThinh(n)) && K.cuaThinh(n) === K.cuaThinh(n));
  assert.equal(new Set(Array.from({ length: 60 }, (_, i) => K.cuaThinh(20800 + i))).size, 5);
  assert.ok(K.anKhac(["kim"], "moc") && !K.anKhac(["moc"], "kim") && !K.anKhac([], "moc"));
  const di = (thuTu) => {
      const an = [];
      let mau = null,
        dung = 0;
      for (let b = 0; b < 6; b++) {
        const co_ = b < 5 && K.anKhac(an, thuTu[b]);
        let phe0 = doi(DOI, 100, d);
        if (co_) {
          dung++;
          phe0 = K.themAn(phe0);
        }
        if (mau) phe0.forEach((u, i) => (u.hp = Math.max(1, Math.round(Math.min(1, mau[i] + 0.4) * u.max))));
        const s = danh(K.vanMoi({ phe0, phe1: b < 5 ? K.doCua(thuTu[b], b, false, 100, 1, 5, rn) : K.doMaTon(dung, 100, 1, 5) }), rn);
        if (s.win) return 0;
        an.push(thuTu[b]);
        mau = s.u.filter((u) => !u.phe).map((u) => u.hp / u.max);
      }
      return 1;
    },
    lap = (t) => Array.from({ length: 40 }, () => di(t)).reduce((a, b) => a + b, 0),
    khac = lap(["moc", "tho", "thuy", "hoa", "kim"]),
    nguoc = lap(["tho", "moc", "kim", "hoa", "thuy"]);
  console.log(`ngũ hành trận: đúng thế khắc ${khac}/40, ngược ${nguoc}/40`);
  assert.ok(khac >= 28 && khac > nguoc);
  const s = K.vanMoi({ phe0: doi(DOI, 100, d), phe1: K.doMaTon(0, 100, 1, 5) }),
    m = s.u.at(-1),
    kb = [];
  m.max = m.hp = 1e9;
  m.cong = 1;
  const thay = [m.hanh];
  for (let i = 0; i < 5; i++) {
    kb.push(...K.hiep(s, {}, rn));
    thay.push(m.hanh);
  }
  assert.deepEqual(thay, ["kim", "thuy", "moc", "hoa", "tho", "kim"]);
  assert.equal(kb.filter((e) => e.k === "hanh").length, 5);
  assert.deepEqual(K.chuanNguHanh({ d: "x", qua: -1, kl: {} }), { d: 0, qua: 0, kl: 0 });
});
test("Vạn Yêu Lục: đếm đúng, mốc chỉ thưởng một lần, tên lạ bị bỏ", () => {
  const yeu = {},
    s = {
      u: [
        { phe: 1, q: "vuanhot", hp: 0 },
        ...Array.from({ length: 10 }, () => ({ phe: 1, q: "nhot", hp: 0 })),
        { phe: 1, q: "soi", hp: 5 },
        { phe: 0, p: "kiem", hp: 0 },
      ],
    };
  assert.deepEqual(K.ghiYeu(yeu, s), [
    ["vuanhot", 1, 100],
    ["nhot", 10, 60],
  ]);
  assert.deepEqual(yeu, { vuanhot: 1, nhot: 10 });
  assert.deepEqual(K.ghiYeu(yeu, s), []);
  assert.deepEqual(K.chuanYeu({ nhot: 3, __proto__: 4, toString: 9, soi: -1, nam: "x" }), { nhot: 3 });
  for (const x of [null, 5, "a", []]) assert.deepEqual(K.chuanYeu(x), {});
});
test("tệp nào trong du-lieu, man-hinh cũng được trang nạp", () => {
  const html = fs.readFileSync(tep("index.html"), "utf8");
  for (const t of ["du-lieu", "man-hinh"])
    for (const f of fs.readdirSync(tep(t))) if (f !== "tat-ca.js") assert.ok(html.includes(`"${t}/${f}"`), f);
});
