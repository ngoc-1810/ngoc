const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const PM = require("./luat.js"),
  D = require("./du-lieu/tat-ca.js");
const nguoi = (phe, vk = "tao", them = {}) => ({ phe, vk, ban: "", nv: "mini_male_a", ...them });
const van = (them = {}) => PM.vanMoi({ map: "doi", hat: 3, ds: [nguoi(0), nguoi(1)], ...them });
const di = (s, dat, m) => {
  const o = PM.nguoiDi(s);
  for (let i = 0; i < Math.abs(m.di || 0); i++) PM.buocDi(dat, o, Math.sign(m.di));
  return m.chieu ? PM.chieuTrum(s, dat, m.chieu) : m.dung ? PM.dungDo(s, dat, m.dung) : PM.ban(s, dat, m.lenh);
};

test("dữ liệu: hình nào khai cũng có tệp, chặng nào cũng có trùm", () => {
  const co = (f) => fs.existsSync(path.join(__dirname, f));
  for (const n of D.NHAN_VAT) assert.ok(co(`anh/${n}.webp`), n);
  for (const q of Object.values(D.QUAI)) {
    assert.ok(co(`anh/${q.mo}.webp`), q.mo);
    assert.ok(D.SUNG[q.vk]);
    for (const c of q.chieu || []) if (c.startsWith("goi:")) assert.ok(D.QUAI[c.slice(4)], c);
  }
  for (const b of Object.keys(D.BAN)) assert.ok(co(`../linh-thu/anh/${b}.webp`), b);
  for (const c of D.CHANG) {
    assert.ok(D.BAN_DO[c.map]);
    assert.ok(c.dot.flat().every((q) => D.QUAI[q]));
    assert.ok(c.dot.at(-1).some((q) => D.QUAI[q].trum));
  }
});
test("bản đồ nào cũng có chỗ đứng cho 8 người, cùng hạt thì ra cùng một bản đồ", () => {
  for (const map of Object.keys(D.BAN_DO))
    for (const hat of [1, 77, 4242]) {
      const { s, dat } = PM.vanMoi({ map, hat, ds: [0, 0, 0, 0, 1, 1, 1, 1].map((p) => nguoi(p)) });
      for (const o of s.ng) assert.ok(o.y < PM.H && PM.co(dat, o.x, o.y) && !PM.co(dat, o.x, o.y - 40), `${map} ${hat} ${o.x},${o.y}`);
      assert.deepEqual(PM.dungDat(map, hat), dat);
    }
});
test("bắn trúng thì trừ máu, khoét đất, nổ có trong kịch bản; máy khách dựng lại được đất từ danh sách hố", () => {
  const { s, dat } = van(),
    rn = PM.rung(4);
  for (const o of s.ng) o.may = "acmong";
  let mat = 0;
  for (let i = 0; i < 6 && s.win === null; i++) {
    const kb = di(s, dat, PM.mayNghi(s, dat, rn));
    assert.ok(kb.some((e) => e.k === "dan" || e.k === "do"));
    mat += kb.filter((e) => e.k === "mau").length;
    assert.ok(JSON.stringify({ kb, s }).length < 60000);
  }
  assert.ok(mat > 2);
  const lai = PM.dungDat(s.map, s.hat);
  for (const [x, y, r] of s.ho) PM.dao(lai, x, y, r);
  let lech = 0;
  for (let i = 0; i < lai.length; i++) lech += lai[i] !== dat[i];
  assert.ok(lech < 1500, `lệch ${lech} điểm`);
});
const dan = (kb) => kb.filter((e) => e.k === "dan").length,
  chuan = (them) => {
    const v = van(them),
      o = v.s.ng[0],
      b = v.s.ng[1];
    v.s.luot = o.id;
    o.cho = 0;
    b.cho = 5000;
    v.s.gio = 0;
    return { ...v, o, b, tru: () => 5000 - b.cho };
  };
test("mỗi lượt tốn điểm hành động theo việc đã làm, kỹ năng và đạo cụ phải chờ mới dùng lại", () => {
  const ton = (kn) => {
    const v = chuan();
    PM.ban(v.s, v.dat, { goc: 45, luc: 5, kn });
    return v.tru() / PM.DIEM;
  };
  assert.equal(ton("thuong"), 3);
  assert.equal(ton("lien"), 4);
  assert.equal(ton("uyluc"), 5);
  assert.equal(ton("troi"), 3, "kỹ năng không mang theo thì thành bắn thường");
  const { s, dat, o } = chuan();
  PM.ban(s, dat, { goc: 45, luc: 5, kn: "uyluc" });
  assert.equal(s.luot, o.id);
  assert.ok(!PM.san(o, "uyluc") && PM.san(o, "lien"));
  o.hp = 500;
  assert.ok(PM.dungDo(s, dat, "hoi"));
  assert.equal(o.hp, 780);
  assert.equal(PM.dungDo(s, dat, "hoi"), null);
  assert.equal(PM.dungDo(s, dat, "an"), null, "đạo cụ không mang theo");
  for (let i = 0; i < 6; i++) PM.boLuot(s, dat);
  assert.ok(PM.san(o, "hoi") && PM.san(o, "uyluc"));
});
test("kỹ năng: số viên, câm lặng, trói, mù, phá giáp, hút máu, đóng băng, dập nộ", () => {
  for (const [kn, n] of [
    ["thuong", 1],
    ["lien", 5],
    ["toa", 3],
  ]) {
    const { s, dat } = chuan();
    assert.equal(dan(PM.ban(s, dat, { goc: 45, luc: 40, kn })), n, kn);
  }
  const ban = (kn, them = {}) => {
    const v = chuan({ ds: [nguoi(0, "tao", { kn: [kn] }), nguoi(1)] }),
      k = PM.tinh(v.s, v.dat, v.o, D.SUNG.tao);
    v.o.hp = 500;
    Object.assign(v.b, { no: 80 }, them);
    v.kb = PM.ban(v.s, v.dat, { goc: k.g, luc: k.l, huong: k.h, kn });
    v.dau = v.kb.find((e) => e.k === "mau" && e.i === v.b.id).v;
    return v;
  };
  assert.ok(ban("cam").b.cam > 0 && !PM.san(ban("cam").b, "lien"));
  const t = ban("troi");
  t.o.cho = 9999;
  t.b.cho = 0;
  PM.boLuot(t.s, t.dat);
  assert.equal(t.s.luot, t.b.id);
  assert.equal(t.b.di, 0);
  assert.ok(!PM.san(t.b, "bay"));
  assert.ok(ban("mu").b.mu > 0);
  assert.ok(ban("yeu").b.yeu > 0);
  assert.ok(ban("uyluc").dau > ban("yeu").dau * 1.7);
  assert.ok(ban("hut").o.hp > 600);
  assert.ok(ban("bang").b.cho > ban("mu").b.cho + 300);
  const thuong = ban("yeu").dau;
  assert.ok(ban("yeu", { an: 9999 }).dau < thuong * 0.8);
  assert.ok(ban("yeu", { phan: 9999 }).o.hp < 500, "phản đòn dội lại");
  const v = chuan({ ds: [nguoi(0, "tao", { ban: "meodien" }), nguoi(1)] }),
    k = PM.tinh(v.s, v.dat, v.o, D.SUNG.tao);
  v.b.no = 100;
  const kb = PM.ban(v.s, v.dat, { goc: k.g, luc: k.l, huong: k.h, kn: "thu" });
  assert.equal(kb.find((e) => e.k === "dan").h, "thu:meodien");
  assert.ok(v.b.no < 90);
  assert.ok(!PM.san(v.o, "thu"));
});
test("đạo cụ nào cũng dùng được; định phong làm lặng gió, khai sáng làm hiện hình", () => {
  for (const k of Object.keys(D.DO)) {
    const { s, dat, o, b } = chuan({ ds: [nguoi(0, "tao", { dc: [k] }), nguoi(1)] });
    b.an = 9999;
    o.hp = 500;
    o.mu = 9999;
    const kb = PM.dungDo(s, dat, k);
    assert.ok(kb.length > 1, k);
    if (k === "lang") {
      assert.equal(s.gio, 0);
      PM.boLuot(s, dat);
      assert.equal(s.gio, 0);
    }
    if (k === "soi") assert.ok(!b.an && !o.mu);
    if (k === "an") assert.ok(o.an > 0);
  }
});
test("lệnh bậy từ máy khách không làm hỏng ván", () => {
  for (const l of [
    {},
    { goc: "x", luc: NaN },
    { goc: 1e9, luc: -5, kn: { length: 9 }, vk: "__proto__", huong: 7 },
    { kn: "__proto__" },
    { kn: "constructor" },
  ]) {
    const { s, dat } = van();
    PM.ban(s, dat, l);
    assert.equal(PM.dungDo(s, dat, "__proto__"), null);
    for (const o of s.ng) assert.ok(Number.isFinite(o.x + o.y + o.hp + o.cho));
  }
});
test("hố sâu dưới chân thì rơi khỏi bản đồ và thua", () => {
  const { s, dat } = van(),
    a = PM.nguoiDi(s),
    b = s.ng.find((o) => o !== a);
  for (let y = 0; y < PM.H; y += 40) PM.dao(dat, b.x, y, 60);
  const kb = PM.ban(s, dat, { goc: 80, luc: 30 });
  assert.ok(kb.some((e) => e.k === "chet" && e.vuc && e.i === b.id));
  assert.equal(s.win, a.phe);
});
test("phiêu lưu: rơi vực thì được mây đưa lên, mất 1/4 máu; quái thường thì bị loại", () => {
  const { s, dat } = PM.vanMoi({ che: "phieu", chang: 0, map: "doi", hat: 3, ds: [nguoi(0), nguoi(0)] }),
    a = s.ng[0],
    q = s.ng.find((o) => o.quai),
    ho = [a.x, q.x];
  for (const x of ho) for (let y = 0; y < PM.H; y += 30) PM.dao(dat, x, y, 40);
  s.luot = s.ng[1].id;
  const kb = PM.ban(s, dat, { goc: 89, luc: 5 });
  assert.ok(kb.some((e) => e.k === "toi" && e.may && e.i === a.id));
  assert.ok(a.hp > 0 && a.hp <= a.max * 0.76 && PM.co(dat, a.x, a.y));
  assert.equal(q.hp, 0);
});
test("đi bộ: không leo vách, không tự bước xuống vực, hết sức thì đứng", () => {
  const { s, dat } = van({ map: "dao" }),
    o = PM.nguoiDi(s);
  let n = 0;
  while (PM.buocDi(dat, o, -1)) n++;
  assert.ok(o.y < PM.H);
  o.di = 9999;
  while (PM.buocDi(dat, o, -1));
  assert.ok(o.y < PM.H && n <= 65);
});
test("súng nào, tuyệt chiêu nào, chiêu trùm nào cũng chạy hết ván không lỗi", () => {
  for (const vk of Object.keys(D.SUNG))
    for (const pow of [false, true]) {
      const { s, dat } = van({ hat: 9 }),
        o = PM.nguoiDi(s);
      o.vk = vk;
      o.no = 100;
      const kb = PM.ban(s, dat, { goc: 45, luc: 62, kn: pow ? "pow" : "lien" });
      assert.ok(dan(kb) >= (pow ? 1 : 5), vk);
      assert.equal(
        kb.some((e) => e.k === "pow"),
        pow,
      );
      assert.ok(
        kb.every((e) => Number.isFinite(e.t)),
        vk,
      );
    }
  for (const [k, q] of Object.entries(D.QUAI))
    for (const c of q.chieu || []) {
      const { s, dat } = PM.vanMoi({
        che: "phieu",
        chang: D.CHANG.findIndex((x) => x.dot[2].includes(k)),
        map: "doi",
        hat: 5,
        ds: [nguoi(0)],
      });
      const o = s.ng[1];
      Object.assign(o, { quai: k, R: q.R });
      s.luot = o.id;
      assert.ok(PM.chieuTrum(s, dat, c).length > 0, `${k} ${c}`);
    }
});
test("phiêu lưu: hạ hết đợt thì ra đợt sau, đợt cuối xong là thắng", () => {
  const { s, dat } = PM.vanMoi({ che: "phieu", chang: 0, map: "doi", hat: 2, ds: [nguoi(0)] });
  for (let d = 0; d < 3; d++) {
    assert.equal(s.dot, d);
    assert.equal(s.win, null);
    for (const o of PM.song(s, 1)) o.hp = 0;
    s.luot = s.ng[0].id;
    PM.boLuot(s, dat);
  }
  assert.equal(s.win, 0);
});
test("thùng tiếp tế: đi chạm hoặc bắn trúng thì được, đất mất thì thùng rơi theo", () => {
  for (const [l, dung] of [
    ["mau", (o) => o.hp === 800],
    ["no", (o) => o.no === 100],
    ["khien", (o) => o.khien === 1],
    ["manh", (o) => o.manh === 1],
  ]) {
    const { s } = van(),
      o = PM.nguoiDi(s),
      kb = [];
    o.hp = 500;
    s.thung.push({ id: 1, x: o.x + 20, y: o.y, l });
    assert.ok(PM.nhat(s, o, kb));
    assert.ok(dung(o), l);
    assert.equal(kb[0].k, "nhat");
    assert.equal(s.thung.length, 0);
    assert.ok(!PM.nhat(s, o, kb));
  }
  const { s, dat } = van({ hat: 9 }),
    o = PM.nguoiDi(s),
    m = PM.thu(s, dat, o, D.SUNG.tao, 45, 50);
  s.thung.push({ id: 2, x: Math.round(m.x), y: Math.round(m.y), l: "no" }, { id: 3, x: 900, y: 100, l: "mau" });
  const kb = PM.ban(s, dat, { goc: 45, luc: 50 });
  assert.ok(kb.some((e) => e.k === "nhat" && e.id === 2 && e.i === o.id));
  assert.ok(kb.some((e) => e.k === "thung" && e.id === 3 && e.y > 100));
});
test("sinh tồn: đợt nối đợt, đợt thứ năm có trùm, hạ trùm thì sang bản đồ mới và người gục đứng dậy", () => {
  const { s, dat } = PM.vanMoi({ che: "sinh", map: "doi", hat: 2, ds: [nguoi(0), nguoi(0)] }),
    map = s.map;
  let kb;
  for (let d = 0; d < 12; d++) {
    assert.equal(s.dot, d);
    assert.equal(
      PM.song(s, 1).some((o) => D.QUAI[o.quai].trum),
      d % 5 === 4,
      `đợt ${d}`,
    );
    if (d === 4) {
      s.ng.find((o) => !o.quai).hp = 0;
      s.ho.push([1, 1, 5]);
    }
    for (const o of PM.song(s, 1)) o.hp = 0;
    s.luot = PM.song(s, 0)[0].id;
    kb = PM.boLuot(s, dat);
    if (d === 4) {
      assert.ok(kb.some((e) => e.k === "map"));
      assert.notEqual(s.map, map);
      assert.equal(PM.song(s, 0).length, 2);
      assert.equal(s.ho.length, 0);
      assert.deepEqual(dat, PM.dungDat(s.map, s.hat));
      for (const o of PM.song(s, 0)) assert.ok(PM.co(dat, o.x, o.y));
    }
  }
  assert.ok(s.ng.length < 16, "xác quái cũ phải được dọn");
  for (const o of s.ng) o.hp = o.phe ? o.hp : 0;
  PM.chonLuot(s, dat);
  assert.equal(s.win, 1);
});
test("khách dựng lại đất từ danh sách hố thì giống hệt đất của chủ phòng", () => {
  for (const vk in D.SUNG) {
    const { s, dat } = van({ ds: [nguoi(0, vk), nguoi(1, vk)] });
    for (let k = 0; k < 6 && s.win === null; k++) PM.ban(s, dat, { goc: 40 + k * 4, luc: 35 + k * 7 });
    const m = PM.dungDat(s.map, s.hat);
    for (const h of s.ho) PM.dao(m, ...h);
    assert.ok(s.ho.length, vk);
    assert.ok(
      m.every((v, i) => v === dat[i]),
      vk,
    );
  }
});
test("cột trời: lốc hất đạn lên, nắng làm đau gấp rưỡi, sét đánh thêm; vệt ngắm khớp đường bay thật", () => {
  const tim = (l) => {
      for (let hat = 1; hat < 400; hat++) {
        const v = van({ map: "dao", hat });
        v.s.vong = 3;
        if (PM.cot(v.s)?.l === l) return v;
      }
    },
    o_ = (s) => {
      const o = s.ng[0];
      s.luot = o.id;
      s.gio = 0;
      o.may = "";
      o.ban = "";
      return o;
    };
  assert.equal(PM.cot(van().s), null, "ba lượt đầu chưa có cột");
  for (const l of Object.keys(D.COT)) {
    const { s, dat } = tim(l),
      o = o_(s),
      c = PM.cot(s);
    dat.fill(0);
    o.x = c.x - 300;
    o.y = 600;
    for (let x = 0; x < PM.W; x++) for (let y = 600; y < PM.H; y++) dat[y * PM.W + x] = 1;
    const dich = s.ng[1];
    dich.x = 1770;
    dich.y = 600;
    const lenh = { goc: 45, luc: 55 },
      m = PM.thu(s, dat, o, D.SUNG.tao, 45, 55),
      xa0 = (() => {
        const v = s.vong;
        s.vong = 0;
        const r = PM.thu(s, dat, o, D.SUNG.tao, 45, 55);
        s.vong = v;
        return r.x;
      })();
    if (l === "loc") assert.ok(Math.abs(m.x - xa0) > 60, "lốc phải làm lệch chỗ rơi");
    else assert.equal(m.x, xa0);
    dich.x = Math.round(l === "set" ? c.x : m.x);
    if (l === "set") {
      lenh.goc = 70;
      lenh.luc = 50;
      const g = PM.tinh(s, dat, o, D.SUNG.tao);
      lenh.goc = g.g;
      lenh.luc = g.l;
    }
    const kb = PM.ban(s, dat, lenh),
      no = kb.find((e) => e.k === "no"),
      dau = kb.filter((e) => e.k === "mau" && e.i === dich.id);
    if (l !== "set") assert.ok(Math.abs(no.x - m.x) < 45, `${l}: ngắm ${m.x} nổ ${no.x}`);
    if (l === "nang") {
      assert.ok(kb.some((e) => e.k === "sang"));
      assert.ok(dau[0].v > D.SUNG.tao.st * 1.05);
    }
    if (l === "set") {
      assert.equal(kb.filter((e) => e.k === "set").length, 1);
      assert.equal(dau.length, 2);
    }
  }
});
test("thú cưỡi, thời trang: đủ hình, công dụng cộng dồn, món lạ thì bỏ", () => {
  for (const k of Object.keys(D.MAC.cuoi)) assert.ok(fs.existsSync(path.join(__dirname, `../linh-thu/anh/${k}.webp`)), k);
  const ve = fs.readFileSync(path.join(__dirname, "ve.js"), "utf8");
  for (const l of ["canh", "kinh", "dau"])
    for (const k of Object.keys(D.MAC[l])) assert.ok(ve.includes(`    ${k}(g) {`), `${l} ${k} chưa có hình`);
  const mac = { cuoi: "huouthan", canh: "thien", kinh: "tim", dau: "vang" },
    { s } = van({ ds: [nguoi(0, "tao", { mac }), nguoi(1, "tao", { mac: { cuoi: "__proto__", canh: 5, dau: "constructor" } })] });
  assert.equal(s.ng[0].max, Math.round(1000 * 1.08 * 1.05 * 1.04 * 1.04));
  assert.deepEqual([s.ng[1].max, s.ng[1].mac], [1000, { cuoi: "", canh: "", kinh: "", dau: "" }]);
  assert.ok(PM.quangDi({ mac: { cuoi: "toclong", dau: "tho" } }) > 300);
});
test("mặc đủ bộ thì mạnh hơn người không mặc, nhưng vẫn thua được", () => {
  const rn = PM.rung(9),
    K = Object.keys(D.MAC),
    bo = () => Object.fromEntries(K.map((k) => [k, Object.keys(D.MAC[k])[Math.floor(rn() * Object.keys(D.MAC[k]).length)]]));
  let thang = 0;
  const N = 40;
  for (let i = 0; i < N; i++) {
    const p = i % 2,
      { s, dat } = PM.vanMoi({
        map: "doi",
        hat: 50 + i,
        ds: [0, 1].map((x) => nguoi(x, "tao", { may: "kho", mac: x === p ? bo() : null })),
      });
    for (let k = 0; k < 200 && s.win === null; k++) di(s, dat, PM.mayNghi(s, dat, rn));
    thang += s.win === p;
  }
  if (process.env.IN) console.log("đủ bộ thắng", thang, "/", N);
  assert.ok(thang >= N * 0.45 && thang <= N * 0.85, `${thang}/${N}`);
});
test("đấu hạng: bốn sao lên bậc, bậc Đồng không mất sao, thắng liền ba trận được hai sao", () => {
  let h = { d: 0, chuoi: 0, cao: 0 };
  h = D.xongHang(h, false);
  assert.deepEqual(h, { d: 0, chuoi: 0, cao: 0 });
  for (let i = 0; i < 3; i++) h = D.xongHang(h, true);
  assert.deepEqual([h, D.bacCua(h.d).ten], [{ d: 4, chuoi: 3, cao: 4 }, "Bạc"]);
  h = D.xongHang(h, false);
  assert.deepEqual([h.d, h.chuoi, h.cao, D.bacCua(h.d).ten], [3, 0, 4, "Đồng"]);
  assert.deepEqual([D.bacCua(100).ten, D.bacCua(100).sao], ["Thách Đấu", 76]);
});
test("loại đạn nào cũng có kiểu nổ riêng, và kịch bản nói rõ viên nào nổ", () => {
  const { NO, kieu } = require("./vu-no.js");
  for (const v of Object.values(D.SUNG)) assert.ok(NO[v.dan], v.dan);
  assert.equal(new Set(Object.values(NO).map((k) => String(k.ve))).size, Object.keys(NO).length);
  assert.equal(kieu("thu:longcon"), NO.thu);
  const { s, dat } = van();
  const no = PM.ban(s, dat, { g: 45, l: 60, h: 1, kn: "thuong" }).filter((x) => x.k === "no");
  assert.ok(no.length);
  assert.ok(no.every((e) => e.h === "apple"));
});
