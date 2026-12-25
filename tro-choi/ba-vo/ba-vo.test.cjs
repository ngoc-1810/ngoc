const test = require("node:test"),
  assert = require("node:assert/strict"),
  D = require("./du-lieu/tat-ca.js"),
  BV = require("./luat.js");
const XE = Object.keys(D.XE),
  PHU = Object.keys(D.PHU),
  DAO = Object.keys(D.DAO),
  doi = (n, hat, chon = (p, i) => XE[(hat * 5 + p * 3 + i * 7) % XE.length]) =>
    [0, 1].flatMap((phe) =>
      Array.from({ length: n }, (_, i) => ({
        phe,
        ten: `${phe}${i}`,
        xe: chon(phe, i),
        phu: [0, 1, 2].map((k) => PHU[(hat + i * 2 + k * 4 + phe) % PHU.length]),
        dao: DAO[(hat + i + phe) % DAO.length],
      })),
    );
const chay = (o, toi = 400) => {
  const s = BV.vanMoi(o);
  while (s.win === null && s.t < toi) {
    BV.buoc(s, 1 / 20);
    for (const u of s.u) assert.ok(Number.isFinite(u.x + u.y + u.hp + u.n), "số hỏng");
  }
  return s;
};

test("bản đồ: hai bên đối xứng, từ nhà này tới được nhà kia không cần phá gạch", () => {
  for (const ma in D.BAN_DO) {
    const o = BV.banDo(ma),
      da = new Set(),
      h = [[1, 7]];
    for (let i = 0; i < o.length; i++) assert.equal(o[i], o[o.length - 1 - i], ma);
    while (h.length) {
      const [x, y] = h.pop(),
        k = y * BV.W + x;
      if (x < 0 || y < 0 || x >= BV.W || y >= BV.H || da.has(k) || BV.chanXe(o[k])) continue;
      da.add(k);
      h.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    for (const p of [0, 1])
      for (let i = 0; i < 4; i++) {
        const [x, y] = BV.CHO(p, i);
        assert.ok(da.has((y | 0) * BV.W + (x | 0)), `${ma} chỗ ${p}${i}`);
      }
  }
});
test("năm chế độ: trận nào cũng có hồi kết, không văng lỗi", () => {
  let i = 0;
  for (const che in D.CHE)
    for (const map of Object.keys(D.BAN_DO).slice(0, 2)) {
      const ds = doi(3, ++i);
      const s = chay({ map, che, muc: "vua", hat: i * 77, ds: che === "trum" ? ds.filter((d) => !d.phe) : ds }, 700);
      assert.notEqual(s.win, null, `${che} ${map}`);
    }
});
test("kỹ năng nào cũng dùng được và có tác dụng", () => {
  for (const xe of XE)
    for (let i = 0; i < 3; i++) {
      const s = BV.vanMoi({
        map: "lang",
        che: "diem",
        hat: 5,
        ds: [
          { phe: 0, ten: "a", xe, phu: [], chu: 1 },
          { phe: 1, ten: "b", xe: "trau", phu: [], chu: 2 },
          { phe: 0, ten: "c", xe: "rua", phu: [], chu: 3 },
        ],
      });
      const [a, b, c] = s.u;
      s.o.fill(".");
      Object.assign(a, { x: 10, y: 10, n: 0, hp: 300 });
      Object.assign(b, { x: 12, y: 10 });
      Object.assign(c, { x: 9, y: 9, hp: 300 });
      a.cd = [0, 0, 0];
      const dau = JSON.stringify([a.x, a.kh, b.hp, c.hp, s.u.length]),
        K = D.XE[xe].ky[i];
      BV.buoc(s, 0.05, new Map([[a.id, { x: 0, y: 0, n: 0, xa: 2 / (K.xa || 2), ky: i + 1 }]]));
      const co = s.min.length || s.vung.length || s.o.includes("g") || a.tt.tang || b.tt.sang;
      for (let t = 0; t < 40; t++) BV.buoc(s, 0.05, new Map());
      assert.ok(co || JSON.stringify([a.x, a.kh, b.hp, c.hp, s.u.length]) !== dau, `${xe} ${K.ten}`);
      assert.ok(a.cd[i] > 2);
    }
});
test("ảnh chụp: khách dựng lại đúng ván, tin hỏng không làm sập", () => {
  const o = { map: "phe", che: "co", muc: "kho", hat: 9, ds: doi(3, 4) },
    a = BV.vanMoi(o),
    b = BV.vanMoi(o);
  for (let i = 0; i < 600; i++) BV.buoc(a, 1 / 20);
  const c = JSON.stringify(BV.chup(a));
  assert.ok(c.length < 9000, `tin dài ${c.length}`);
  BV.nhanChup(b, JSON.parse(c));
  assert.deepEqual(
    b.u.map((u) => u.hp),
    a.u.map((u) => Math.ceil(u.hp)),
  );
  assert.deepEqual(b.o, a.o);
  for (const x of [{}, { x: "a", n: NaN, ky: 9 }, { x: 1e9, y: null }]) {
    const l = BV.sachLenh(x);
    assert.ok(Math.abs(l.x) <= 1 && l.ky === 0 && Number.isFinite(l.n));
  }
});
test("đạo cụ: món nào cũng dùng được và phải chờ hồi", () => {
  for (const dao in D.DAO) {
    const s = BV.vanMoi({
        map: "lang",
        che: "diem",
        hat: 5,
        ds: [
          { phe: 0, ten: "a", xe: "trau", phu: [], dao, chu: 1 },
          { phe: 1, ten: "b", xe: "trau", phu: [], chu: 2 },
        ],
      }),
      [a, b] = s.u;
    s.o.fill(".");
    Object.assign(a, { x: 10, y: 10, n: 0, hp: 300 });
    Object.assign(b, { x: 14, y: 10 });
    a.tt.choang = dao === "coi" ? s.t + 3 : 0;
    const dau = [a.hp, a.kh, a.nhanh, a.tt.an, a.tt.choang, b.hp, s.vung.length].join();
    BV.buoc(s, 0.05, new Map([[a.id, { x: 0, y: 0, n: 0, xa: 0.5, ky: 4 }]]));
    assert.notEqual([a.hp, a.kh, a.nhanh, a.tt.an, a.tt.choang, b.hp, s.vung.length].join(), dau, dao);
    assert.ok(a.cd[3] > 2, dao);
  }
});

const haiXe = (xe, them = {}) => {
  const s = BV.vanMoi({
    map: "lang",
    che: "diem",
    hat: 5,
    ds: [
      { phe: 0, ten: "a", xe, phu: [], chu: 1 },
      { phe: 1, ten: "b", xe: "trau", phu: [], chu: 2 },
    ],
    ...them,
  });
  s.o.fill(".");
  Object.assign(s.u[0], { x: 10, y: 6, n: 0, cd: [0, 0, 0, 0] });
  Object.assign(s.u[1], { x: 14, y: 6, n: Math.PI, cd: [0, 0, 0, 0] });
  return s;
};
const lam = (s, u, l) => BV.buoc(s, 0.05, new Map([[u.id, { x: 0, y: 0, n: 0, xa: 1, ky: 0, ...l }]]));
test("Tráo Chỗ đổi chỗ hai xe, Cuộn Tròn bật đạn về người bắn, Thắp Sáng soi lộ xe trong bụi", () => {
  let s = haiXe("chuon"),
    [a, b] = s.u;
  lam(s, a, { ky: 1 });
  for (let i = 0; i < 12; i++) BV.buoc(s, 0.05);
  assert.deepEqual([a.x, b.x], [14, 10]);

  s = haiXe("te");
  [a, b] = s.u;
  lam(s, a, { ky: 1 });
  lam(s, b, { ban: true, n: Math.PI });
  for (let i = 0; i < 20; i++) BV.buoc(s, 0.05);
  assert.equal(a.hp, a.max);
  assert.ok(b.max - b.hp >= 60, "đạn phải quay lại trúng người bắn");

  s = haiXe("dom");
  [a, b] = s.u;
  s.o[6 * BV.W + 14] = "b";
  assert.equal(BV.pheThay(s, 0, b), false);
  lam(s, a, { ky: 1 });
  assert.equal(BV.pheThay(s, 0, b), true);
  a.hp = 400;
  lam(s, a, { ban: true });
  for (let i = 0; i < 12; i++) BV.buoc(s, 0.05);
  assert.ok(a.hp > 420, "bắn trúng phải hồi máu cho phe mình");
});
test("sáu xe mới: đòn kết liễu, hút máu, đạn vỡ, đạn quay về, vệt lửa, giật lan", () => {
  const troi = (s, n) => {
      for (let i = 0; i < n; i++) BV.buoc(s, 0.05, new Map());
    },
    mat = (xe, l, { hpA, hpB, n = 20, xB = 13 } = {}) => {
      const s = haiXe(xe),
        [a, b] = s.u;
      Object.assign(b, { x: xB, hp: hpB || b.max });
      a.hp = hpA || a.max;
      const truoc = b.hp;
      lam(s, a, l);
      troi(s, n);
      return { s, a, b, mat: truoc - b.hp };
    };
  assert.ok(mat("ga", { ban: true }, { hpA: 98 }).mat > mat("ga", { ban: true }).mat * 1.3, "càng ít máu càng đau");
  assert.ok(mat("ga", { ky: 3 }, { hpB: 700 }).mat > mat("ga", { ky: 3 }).mat + 150, "kết liễu");
  assert.ok(mat("sau", { ban: true }, { hpA: 500 }).a.hp > 510, "cắn trúng phải hồi máu");
  assert.ok(mat("seu", { ban: true }, { n: 40 }).mat >= 190, "lông vũ trúng cả lượt về");

  let s = haiXe("noc");
  Object.assign(s.u[1], { x: 17, y: 7.2 }); // lệch khỏi đường đạn, chỉ mảnh vỡ mới trúng
  lam(s, s.u[0], { ban: true });
  troi(s, 30);
  assert.ok(s.u[1].hp < s.u[1].max && !s.dan.length, "mảnh vỡ phải trúng và phải tan");

  s = mat("rong", { ky: 2 }, { xB: 25, n: 10 }).s;
  assert.ok(s.vung.filter((v) => v.to === 4).length >= 4, "lướt để lại lửa");

  s = haiXe("dien", { ds: ["dien", "trau", "trau"].map((xe, i) => ({ phe: i ? 1 : 0, ten: "x", xe, phu: [], chu: i + 1 })) });
  s.o.fill(".");
  s.u.forEach((u, i) => Object.assign(u, { x: 10 + i * 2, y: 6 + (i === 2 ? 1.5 : 0), n: 0, tt: {} }));
  lam(s, s.u[0], { ban: true });
  troi(s, 8);
  assert.ok(s.u[1].hp < s.u[1].max && s.u[2].hp < s.u[2].max, "phải giật sang xe đứng cạnh");
});
test("bùn làm xe chạy chậm, không cản đạn", () => {
  const di = (o) => {
    const s = haiXe("trau");
    s.o.fill(o);
    for (let i = 0; i < 20; i++) lam(s, s.u[0], { x: -1 });
    return 10 - s.u[0].x;
  };
  assert.ok(Math.abs(di("s") / di(".") - 0.6) < 0.02);
  const s = haiXe("trau");
  s.o.fill("s");
  lam(s, s.u[0], { ban: true });
  for (let i = 0; i < 12; i++) BV.buoc(s, 0.05);
  assert.ok(s.u[1].hp < s.u[1].max);
});
test("Rước Trống: bên đông hơn đẩy được, ngang nhau thì đứng yên, tới vạch là thắng", () => {
  const s = haiXe("trau", { che: "trong" }),
    [a, b] = s.u;
  Object.assign(a, { x: 15, y: 11 });
  Object.assign(b, { x: 17, y: 9 });
  for (let i = 0; i < 20; i++) BV.buoc(s, 0.05);
  assert.equal(s.trong.x, BV.W / 2);
  Object.assign(b, { x: 25, y: 2 });
  for (let i = 0; i < 60; i++) BV.buoc(s, 0.05);
  assert.ok(s.trong.x > BV.W / 2 + 0.8 && s.diem[0] > 0 && !s.diem[1]);
  for (let i = 0; i < 2000 && s.win === null; i++) {
    a.x = s.trong.x - 1.5;
    BV.buoc(s, 0.05);
  }
  assert.equal(s.win, 0);
});

test("hạ liền tay: báo lượt hạ đầu trận, đếm tiếp trong 8 giây, quá thì đếm lại", () => {
  const s = BV.vanMoi({ map: "phe", che: "diem", muc: "de", hat: 3, ds: doi(3, 1) }),
    tu = s.u.find((u) => u.phe === 0),
    dich = s.u.filter((u) => u.phe === 1),
    bao = [];
  const ha = (u) => {
    Object.assign(u, { hp: 1, x: tu.x + 1.2, y: tu.y, chet: 0, tt: {} });
    Object.assign(tu, { hp: tu.max, tt: {}, xe: "trau", chu: 9 });
    tu.cd[0] = 0;
    s.sk = [];
    BV.buoc(s, 1 / 30, new Map([[tu.id, { x: 0, y: 0, n: 0, ky: 1, xa: 1 }]]));
    bao.push(s.sk.filter((e) => e[0] === "lien" && e[3] === tu.id).map((e) => e[4])[0]);
  };
  ha(dich[0]);
  ha(dich[1]);
  s.t += 9;
  ha(dich[2]);
  assert.deepEqual(bao, [1, 2, undefined]);
});
test("chiến dịch: bản đồ, chế độ, mức, xe địch đều có thật", () => {
  for (const m of D.CHIEN_DICH) {
    assert.ok(D.BAN_DO[m.map] && D.CHE[m.che] && D.MUC[m.muc] && m.ke && m.xong, m.ten);
    assert.ok(m.che === "trum" ? !m.dich : m.dich.length > 1 && m.dich.length <= 4 && m.dich.every((x) => D.XE[x]), m.ten);
  }
});

test("thùng pháo: trúng đạn thì nổ trúng cả hai phe, thùng cạnh nổ theo, một lúc sau có thùng mới", () => {
  const s = haiXe("kiem"),
    [a, b] = s.u,
    o = (x, y) => y * BV.W + x;
  s.o[o(14, 6)] = s.o[o(15, 7)] = "p";
  Object.assign(a, { x: 10, y: 6.5 });
  Object.assign(b, { x: 25, y: 15 });
  const c = BV.vanMoi({ map: "kho", che: "diem", ds: [] });
  assert.ok(c.o.includes("p"));
  lam(s, a, { ban: true });
  a.x = 13; // chính người bắn đứng sát cũng dính
  for (let i = 0; i < 24; i++) BV.buoc(s, 0.05, new Map());
  assert.ok(s.o[o(14, 6)] === "." && s.o[o(15, 7)] === ".", "hai thùng phải nổ dây chuyền");
  assert.ok(a.hp < a.max, "nổ trúng cả phe mình");
  assert.equal(a.gay, 0, "tự làm đau mình thì không được tính công");
  s.t += 25;
  BV.buoc(s, 0.05, new Map());
  assert.equal(s.o[o(14, 6)], "p");
});
test("Cóc Nhảy: bay qua tường thép, lúc bay không trúng đạn, không rơi vào tường", () => {
  const s = haiXe("coc"),
    [a, b] = s.u;
  for (let y = 0; y < BV.H; y++) s.o[y * BV.W + 12] = "t";
  lam(s, a, { ky: 1 });
  BV.buoc(s, 0.05, new Map());
  const hp = a.hp;
  s.dan.push({ id: 999, phe: 1, tu: b.id, x: a.x, y: a.y, n: 0, v: 1, con: 1, cong: 100, k: {}, nay: 0, qua: [] });
  BV.buoc(s, 0.05, new Map());
  s.dan = [];
  assert.equal(a.hp, hp);
  for (let i = 0; i < 16; i++) BV.buoc(s, 0.05, new Map());
  assert.ok(a.x > 13 && !a.nhay, `phải sang bên kia tường, đang ở ${a.x}`);
  assert.ok(b.hp < b.max);
  // cả sân phía trước là tường thì đứng nguyên chỗ
  s.o.fill("t");
  s.o[(a.y | 0) * BV.W + (a.x | 0)] = ".";
  a.cd[0] = 0;
  const x = a.x;
  lam(s, a, { ky: 1 });
  for (let i = 0; i < 16; i++) BV.buoc(s, 0.05, new Map());
  assert.equal(a.x, x);
});
test("Mực Khói: màn mực giấu phe mình, Xoáy Nước hút địch vào tâm", () => {
  let s = haiXe("muc"),
    [a, b] = s.u;
  b.x = 17;
  lam(s, a, { ky: 1, xa: 0 });
  for (let i = 0; i < 20; i++) BV.buoc(s, 0.05, new Map());
  assert.equal(BV.pheThay(s, 1, a), false);
  s = haiXe("muc");
  [a, b] = s.u;
  Object.assign(b, { x: 15, y: 8 });
  lam(s, a, { ky: 3, xa: 5 / 7 });
  for (let i = 0; i < 50; i++) BV.buoc(s, 0.05, new Map());
  assert.ok(Math.hypot(b.x - 15, b.y - 6) < 0.8, "phải bị hút lại gần tâm");
});
test("Sinh Tử: đầu hiệp đứng im, gục thì chờ, hết xe là thua hiệp, đủ 3 hiệp là thắng, ngoài vòng mất máu", () => {
  const s = haiXe("trau", { che: "sinh" }),
    [a, b] = s.u;
  const x = a.x;
  lam(s, a, { x: 1 });
  assert.equal(a.x, x);
  s.t = s.hiepT + 60;
  Object.assign(b, { x: 16, y: 10 });
  Object.assign(a, { x: 1.5, y: 1.5, tt: {} });
  BV.buoc(s, 0.05, new Map());
  assert.ok(a.hp < a.max && b.hp === b.max);
  for (let h = 1; h <= 3; h++) {
    assert.equal(s.hiep, h);
    s.t = Math.max(s.t, s.hiepT + 1);
    BV.guc(s, b, a);
    BV.buoc(s, 0.05, new Map());
    assert.equal(s.diem[0], h);
    assert.ok(!BV.song(b));
    for (let i = 0; i < 60 && s.win === null && s.hiep === h; i++) BV.buoc(s, 0.05, new Map());
    if (h < 3) assert.ok(BV.song(b) && b.hp === b.max, "hiệp mới thì sống lại đủ máu");
  }
  assert.equal(s.win, 0);
});
test("góp sức, Dù Cứu Sinh, hiệp phụ", () => {
  const s = haiXe("trau", {
    ds: ["trau", "kiem", "ong"].map((xe, i) => ({ phe: i === 2 ? 1 : 0, ten: xe, xe, phu: i === 2 ? ["du"] : [], chu: i })),
  });
  const [a, c, b] = s.u;
  Object.assign(a, { x: 10, y: 6 });
  Object.assign(c, { x: 10, y: 8 });
  Object.assign(b, { x: 13, y: 6, tt: {} });
  lam(s, a, { ban: true });
  for (let i = 0; i < 10; i++) BV.buoc(s, 0.05, new Map());
  assert.ok(b.hp < b.max);
  b.hp = 300;
  c.nghi = 0;
  lam(s, c, { ban: true, n: Math.atan2(-2, 3) });
  for (let i = 0; i < 8; i++) BV.buoc(s, 0.05, new Map());
  assert.ok(b.kh > 0 && b.daDu, "máu thấp thì khiên phải bung");
  BV.guc(s, b, c);
  assert.deepEqual([a.tro, c.tro, c.ha], [1, 0, 1]);
  s.diem = [4, 4];
  s.t = D.CHE.diem.gio;
  BV.buoc(s, 0.05, new Map());
  assert.equal(s.win, null);
  assert.ok(s.phu > s.t);
  s.diem[1]++;
  BV.buoc(s, 0.05, new Map());
  assert.equal(s.win, 1);
});
test("ảnh chụp: thùng pháo, hiệp, bọ và trùm sang máy khách vẫn đúng", () => {
  for (const [map, che] of [
    ["kho", "sinh"],
    ["sen", "trum"],
  ]) {
    const o = { map, che, muc: "kho", hat: 9, ds: doi(3, 4).filter((d) => che !== "trum" || !d.phe) },
      a = BV.vanMoi(o),
      b = BV.vanMoi(o);
    a.dot = che === "trum" ? 5 : 0;
    for (let i = 0; i < 160; i++) BV.buoc(a, 1 / 20);
    BV.nhanChup(b, JSON.parse(JSON.stringify(BV.chup(a))));
    assert.deepEqual(b.o, a.o);
    assert.equal(b.hiep, a.hiep);
    assert.deepEqual(
      b.u.map((u) => [u.trum || 0, u.kq || 0, u.tro]),
      a.u.map((u) => [u.trum || 0, u.kq || 0, u.tro]),
    );
    if (che === "trum") assert.ok(b.u.some((u) => u.ten === "Rết Thép") && b.u.some((u) => u.kq === 1));
  }
});
test("món mới đều có giá, món tính giá đều có thật", () => {
  let gia;
  globalThis.KhoDo = { khai: (_, g) => (gia = g) };
  require("./gia.js");
  delete globalThis.KhoDo;
  const NOI = { xe: D.XE, phu: D.PHU, dao: D.DAO, do: D.DO, vet: D.VET };
  for (const l in gia) for (const k in gia[l]) assert.ok(NOI[l][k], `${l} ${k}`);
  for (const [l, k] of [
    "xe coc",
    "xe muc",
    "xe ga",
    "xe sau",
    "xe noc",
    "xe rong",
    "xe seu",
    "xe dien",
    "phu du",
    "phu pha",
    "dao namcham",
    "do trang",
    "do tre",
    "do phao",
    "vet tre",
    "vet dem",
  ].map((x) => x.split(" ")))
    assert.ok(gia[l][k] > 0, k);
});
