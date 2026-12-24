const test = require("node:test"),
  assert = require("node:assert/strict");
const LD = require("./luat.js"),
  { D, N } = LD;
const gieo = (h) => () => {
  h = (h + 0x6d2b79f5) | 0;
  let t = Math.imul(h ^ (h >>> 15), 1 | h);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const dau = (a, b, hat, k0 = 0.8, k1 = 0.8, xem) => {
  const st = LD.tao(a, b),
    m = [LD.taoMay(0, k0, gieo(hat)), LD.taoMay(1, k1, gieo(hat + 999))];
  let n = 0;
  while (st.pha !== "xong" && n++ < 60 * 60 * 9) {
    LD.buoc(st, m[0](st), m[1](st));
    xem?.(st);
  }
  assert.equal(st.pha, "xong", `${a.id} đấu ${b.id} không kết thúc`);
  return st;
};
// Đứng cạnh nhau, đã vào hiệp, để thử từng chiêu.
const san = (id, xa = 80, dich = "thach") => {
  const st = LD.tao({ id, tro: "mai" }, { id: dich, tro: "mai" });
  while (st.pha !== "danh") LD.buoc(st, 0, 0);
  st.ng[0].x = -xa / 2;
  st.ng[1].x = xa / 2;
  return st;
};
test("mọi trận đều kết thúc, số liệu luôn hợp lệ, cùng nút bấm thì cùng kết quả", () => {
  let i = 0;
  for (const a of D.DS)
    for (const b of D.DS) {
      const xem = (st) => {
          for (const f of st.ng) {
            assert.ok(Number.isFinite(f.x + f.y + f.vx + f.vy + f.mau + f.khi), a + b);
            assert.ok(f.mau >= 0 && f.mau <= f.max && f.khi >= 0 && f.khi <= LD.KHI_MAX && Math.abs(f.x) <= LD.SAN && f.y >= 0);
            assert.ok(f.lien <= LD.LIEN_MAX);
          }
          assert.ok(st.vat.length < 40);
        },
        chay = () => dau({ id: a, tro: b }, { id: b, tro: a }, i, 0.8, 0.8, i % 4 ? undefined : xem);
      const x = chay();
      if (i % 9 === 0) assert.deepEqual(JSON.parse(JSON.stringify(chay())), JSON.parse(JSON.stringify(x)));
      i++;
    }
});
test("chiêu nào cũng trúng được địch, đỡ thì đau ít, tuyệt kỹ mạnh hơn chiêu", () => {
  for (const id of D.DS) {
    const mat = {};
    for (const k of ["danh", "c1", "c2", "tuyet"])
      for (const thu of [0, N.thu]) {
        let max = 0;
        for (const xa of [60, 90, 150, 240]) {
          const st = san(id, xa);
          st.ng[0].khi = 100;
          for (let t = 0; t < 170; t++) LD.buoc(st, t === 12 ? N[k] : 0, thu);
          max = Math.max(max, st.ng[1].max - st.ng[1].mau);
        }
        mat[k + (thu ? "thu" : "")] = max;
      }
    for (const k of ["danh", "c1", "c2", "tuyet"]) assert.ok(mat[k] > 20, `${id} ${k} không trúng`);
    // rìu của Thạch quay về, đàn trâu chạy từ sau tới, Tễu và Khói Lam hiện ra sau lưng: các chiêu này có thể trúng lưng nên không so
    for (const k of ["danh", "c1", "tuyet"])
      if (!["thach c1", "trau tuyet", "teu c1", "khoi c1", "khoi tuyet", "anh tuyet"].includes(`${id} ${k}`))
        assert.ok(mat[k + "thu"] < mat[k] * 0.5, `${id} ${k} đỡ mất ${mat[k + "thu"]}/${mat[k]}`);
    assert.ok(mat.tuyet > mat.c1 * 1.5 && mat.tuyet > mat.c2 * 1.3 && mat.tuyet < 420, `${id} ${JSON.stringify(mat)}`);
    if (process.env.IN) console.log(id, Object.values(mat).map(Math.round).join(" "));
  }
});
test("nối đòn, thoát thân, trợ chiến, hiện thân, vỡ thủ", () => {
  let st = san("nguyet", 70);
  const bam = (k, n = 1) => {
    for (let i = 0; i < n; i++) LD.buoc(st, k, 0);
  };
  let max = 0;
  for (let i = 0; i < 90; i++) {
    LD.buoc(st, i % 2 ? N.danh : 0, 0);
    max = Math.max(max, st.ng[1].lien);
  }
  assert.ok(max >= 4, "bốn nhát liền: " + max);
  st = san("nguyet", 70);
  st.ng[1].khi = 100;
  for (let i = 0; i < 14; i++) LD.buoc(st, i === 0 ? N.danh : 0, 0);
  assert.equal(st.ng[1].tt, "trung");
  for (let i = 0; i < 8; i++) LD.buoc(st, 0, i === 0 ? N.tro : 0);
  assert.equal(st.ng[1].khi < 30, true);
  assert.equal(st.ng[0].tt, "trung");
  st = san("nguyet", 260);
  bam(N.tro);
  assert.equal(st.tro.length, 1);
  bam(0, 90);
  assert.equal(st.tro.length, 0);
  bam(N.tro);
  assert.equal(st.tro.length, 0, "chưa hết hồi thì không gọi được");
  st.ng[0].khi = 300;
  bam(0);
  bam(N.hien, 2);
  assert.ok(st.ng[0].hien > 0 && st.ng[0].khi === 0);
  st = san("thach", 60);
  let vo = false;
  for (let i = 0; i < 900 && !vo; i++) {
    LD.buoc(st, i % 2 ? N.danh : N.phai, N.thu);
    vo = st.sk.some((e) => e.l === "vothu");
  }
  assert.ok(vo, "đỡ mãi phải vỡ thủ");
});
test("mười bảy võ sĩ ngang sức, máy khó thắng máy dễ", () => {
  const mon = (k) => [D.DSDO[k % 12], D.DSDO[(k * 5 + 1) % 12]];
  const thang = Object.fromEntries(D.DS.map((k) => [k, 0]));
  let kho = 0,
    n = 0;
  const V = 4;
  for (const a of D.DS)
    for (const b of D.DS) {
      if (a === b) continue;
      for (let v = 0; v < V; v++) {
        const s = dau({ id: a, tro: "dieu", do: mon(n + v * 5) }, { id: b, tro: "dieu", do: mon(n * 3 + v + 4) }, v * 77 + n);
        thang[a] += s.thang === 0 ? 1 : s.thang < 0 ? 0.5 : 0;
        thang[b] += s.thang === 1 ? 1 : s.thang < 0 ? 0.5 : 0;
      }
      kho += dau({ id: a, tro: "mai" }, { id: b, tro: "mai" }, n, 0.95, 0.2).thang === 0;
      n++;
    }
  const p = Object.entries(thang).map(([k, x]) => [k, x / ((D.DS.length - 1) * V * 2)]);
  console.log(
    "# Tỷ lệ thắng (%): " +
      p.map(([k, x]) => `${k} ${(x * 100).toFixed(0)}`).join(", ") +
      `; máy khó thắng máy dễ ${((kho / n) * 100).toFixed(0)}`,
  );
  for (const [k, x] of p) assert.ok(x > 0.33 && x < 0.67, `${k} thắng ${x}`);
  assert.ok(kho / n > 0.8);
});
test("trang bị: có tác dụng đúng, không món nào quá mạnh hay vô dụng", () => {
  const st = LD.tao({ id: "thach", tro: "mai", do: ["toi", "voi"] }, { id: "mai", tro: "mai", do: ["da", "da", "la", "bua"] });
  assert.ok(st.ng[0].max > D.VO_SI.thach.mau && st.ng[0].khi === 100);
  assert.deepEqual(st.ng[1].do, ["da", "bua"], "bỏ món trùng, món lạ, tối đa hai");
  st.ng[1].mau = 5;
  st.ng[0].x = 0;
  st.ng[1].x = 70;
  while (st.pha !== "danh") LD.buoc(st, 0, 0);
  let bua = 0;
  for (let i = 0; i < 40; i++) {
    LD.buoc(st, i === 1 ? N.danh : 0, 0);
    bua += st.sk.filter((e) => e.l === "bua").length;
  }
  assert.ok(bua === 1 && st.ng[1].mau > 0 && st.ng[1].bua === 0);
  const ra = [];
  for (const m of D.DSDO) {
    let x = 0,
      n = 0;
    for (const a of D.DS)
      for (let v = 0; v < 8; v++) {
        const b = D.DS[(v + D.DS.indexOf(a) + 1) % D.DS.length],
          t = v % 2;
        const s = t
          ? dau({ id: b, tro: "gom" }, { id: a, tro: "gom", do: [m] }, n * 13)
          : dau({ id: a, tro: "gom", do: [m] }, { id: b, tro: "gom" }, n * 13);
        x += s.thang === t ? 1 : s.thang < 0 ? 0.5 : 0;
        n++;
      }
    ra.push([m, x / n]);
  }
  console.log("# Đeo một món gặp địch tay không, thắng (%): " + ra.map(([m, x]) => `${m} ${(x * 100).toFixed(0)}`).join(", "));
  for (const [m, x] of ra) assert.ok(x > 0.4 && x < 0.76, `${m} ${x}`);
});
test("đòn lướt hất địch lên, đòn bổ từ trên không trúng địch đang đứng", () => {
  for (const id of D.DS) {
    let st = san(id, 190);
    for (let i = 0; i < 40; i++) LD.buoc(st, i === 0 ? N.luot | N.phai : i === 6 ? N.danh : 0, 0);
    assert.ok(st.ng[1].mau < st.ng[1].max, id + " đòn lướt");
    let co = false;
    for (const xa of [90, 150, 210, 270]) {
      st = san(id, xa);
      for (let i = 0; i < 80; i++) LD.buoc(st, i === 0 ? N.nhay : i === 17 ? N.c1 : 0, 0);
      co ||= st.ng[1].mau < st.ng[1].max;
      assert.equal(st.ng[0].y, 0);
    }
    assert.ok(co, id + " đòn bổ");
  }
});

test("nối đòn trên không: đòn không trúng thì bấm đánh tiếp ra nhát thứ hai, trượt thì không ra", () => {
  for (const id of D.DS)
    for (const [xa, mong] of [
      [70, true],
      [700, false],
    ]) {
      const st = san(id, xa);
      let co = false;
      for (let i = 0; i < 70; i++) {
        LD.buoc(st, i === 0 ? N.nhay : i > 20 && i % 2 ? N.danh : 0, 0);
        co ||= st.ng[0].don === "kh2" && st.ng[0].y > 0;
      }
      assert.equal(co, mong, `${id} ${xa}`);
    }
});

test("giữ S hay W rồi bấm: ra đúng chiêu, trúng được, W một mình không làm gì", () => {
  const KEM = { sj: N.thu | N.danh, wj: N.w | N.danh, c2: N.thu | N.c1, wu: N.w | N.c1, si: N.thu | N.tuyet, wi: N.w | N.tuyet };
  for (const id of D.DS) {
    const mat = {};
    for (const [k, nut] of Object.entries(KEM))
      for (const xa of [60, 90, 150, 240]) {
        const st = san(id, xa);
        st.ng[0].khi = 200;
        let ra = null;
        for (let t = 0; t < 190; t++) {
          const giu = nut & (N.thu | N.w);
          LD.buoc(st, t < 6 ? giu : t < 12 ? nut : 0, 0);
          ra ??= st.ng[0].don;
        }
        assert.equal(ra, k, id);
        mat[k] = Math.max(mat[k] || 0, st.ng[1].max - st.ng[1].mau);
      }
    for (const k in KEM) assert.ok(mat[k] > 20, `${id} ${k} không trúng`);
    assert.ok(mat.wi > mat.si * 1.1 && mat.wi < 460 && mat.si > mat.wj * 1.5, `${id} ${JSON.stringify(mat)}`);
    if (process.env.IN) console.log(id, JSON.stringify(mat));
  }
  const st = san("thach", 300),
    x = st.ng[0].x;
  for (let i = 0; i < 60; i++) LD.buoc(st, N.w, 0);
  assert.deepEqual([st.ng[0].x, st.ng[0].tt, st.ng[0].y], [x, "dung", 0]);
});
test("J cùng K thì biến hình khi đủ ba vạch, chưa đủ thì vẫn nhảy; W+O ra sau lưng; S+O gọi chiêu hai", () => {
  for (const [a, b] of [
    [N.danh, N.nhay],
    [N.nhay, N.danh],
  ])
    for (const khi of [300, 120]) {
      const st = san("dom", 400);
      st.ng[0].khi = khi;
      LD.buoc(st, a, 0);
      LD.buoc(st, a, 0);
      for (let i = 0; i < 20; i++) LD.buoc(st, a | b, 0);
      assert.equal(st.ng[0].hien > 0, khi === 300);
    }
  let st = san("mai", 300);
  st.ng[0].khi = 60;
  for (let i = 0; i < 24; i++) LD.buoc(st, i > 1 ? N.w | N.tro : N.w, 0);
  assert.ok(st.ng[0].x > st.ng[1].x && st.ng[0].h === -1 && st.ng[0].khi < 20);
  st = san("mai", 300);
  for (let i = 0; i < 5; i++) LD.buoc(st, i > 1 ? N.thu | N.tro : N.thu, 0);
  assert.equal(st.tro[0].don, "c2");
});
test("Ảnh Đăng: trúng chiêu thì địch đi ngược hướng, đánh vào lúc tráo bóng thì bị ra sau lưng", () => {
  let st = san("anh", 160);
  for (let i = 0; i < 60; i++) LD.buoc(st, i === 0 ? N.c1 : 0, 0);
  assert.ok(st.ng[1].loan > 0);
  const x = st.ng[1].x;
  for (let i = 0; i < 12; i++) LD.buoc(st, 0, N.phai);
  assert.ok(st.ng[1].x < x, "bấm phải mà đi trái");
  st = san("anh", 70);
  for (let i = 0; i < 16; i++) LD.buoc(st, i === 3 ? N.c2 : 0, i === 5 ? N.danh : 0);
  assert.ok(st.ng[0].x > st.ng[1].x && st.ng[1].loan > 0 && st.ng[0].mau === st.ng[0].max);
});

test("đồng đội 3 đấu 3: gục thì thay người, người thắng giữ máu, hết người là thua", () => {
  const nguoi = (ds) => ({ id: ds[0], tro: "mai", doi: ds.slice(1).map((id) => ({ id, tro: "mai" })) });
  for (let hat = 0; hat < 12; hat++) {
    const ta = D.DS.slice(hat % 9, (hat % 9) + 3),
      dich = [...D.DS].reverse().slice(hat % 9, (hat % 9) + 3);
    let cu = null,
      thay = 0;
    const st = dau(nguoi(ta), nguoi(dich), hat, 0.8, 0.8, (s) => {
      if (cu && s.hiep !== cu.hiep) {
        thay++;
        const t = cu.ket;
        if (t >= 0) {
          assert.equal(s.ng[t].id, cu.id[t]);
          assert.ok(s.ng[t].mau <= Math.min(s.ng[t].max, cu.mau[t] + s.ng[t].max * 0.2) + 1e-6);
          assert.notEqual(s.ng[1 - t].id, cu.id[1 - t]);
          assert.equal(s.ng[1 - t].mau, s.ng[1 - t].max);
        }
      }
      cu = { hiep: s.hiep, ket: s.ket, id: s.ng.map((f) => f.id), mau: s.ng.map((f) => f.mau) };
    });
    assert.ok(thay >= 2 && thay <= 4, String(thay));
    if (st.thang >= 0) assert.equal(st.doi[1 - st.thang].length, 0);
  }
});

// ---------- Đấu hai máy (dong-bo.js) ----------
const DB = require("./dong-bo.js");
const sanMang = () =>
  LD.tao(
    { id: "lan", tro: "mai", do: ["phao"], doi: [{ id: "muc", tro: "to" }] },
    { id: "hac", tro: "to", doi: [{ id: "teu", tro: "mai" }] },
  );
// Hai máy, tin tới trễ từ 4 tới 14 khung và đúng thứ tự như WebSocket. mat: khoảng khung tin mất hết. leo: máy hai chạy chậm hơn.
function dauMang({ mat = [0, 0], leo = 0, hat = 5 } = {}) {
  const r = gieo(hat),
    may = [DB.tao(sanMang(), 0), DB.tao(sanMang(), 1)],
    tri = [LD.taoMay(0, 0.8, gieo(hat + 1)), LD.taoMay(1, 0.8, gieo(hat + 2))],
    duong = [[], []],
    ke = [[], []],
    cho = [0, 0];
  let n = 0;
  while (!(may[0].xong && may[1].xong) && n++ < 60000) {
    for (const i of [0, 1]) {
      while (duong[i].length && duong[i][0][0] <= n) may[i].nhan(JSON.parse(duong[i].shift()[1]));
      if (!(i && leo && n % leo === 0)) may[i].buoc(tri[i](may[i].st), (e) => ke[i].push(e.l + (e.i ?? "")));
      cho[i] = Math.max(cho[i], may[i].cho);
      if (n % 3 === 0 && !(n >= mat[0] && n < mat[1])) {
        const luc = Math.max(duong[1 - i].at(-1)?.[0] || 0, n + 4 + Math.floor(r() * 10));
        duong[1 - i].push([luc, JSON.stringify(may[i].goi())]);
      }
    }
  }
  return { may, ke, cho, n };
}
test("hai máy trễ mạng vẫn ra cùng một trận", () => {
  for (const o of [{ hat: 5 }, { hat: 9, leo: 20 }, { hat: 12, mat: [600, 1400] }]) {
    const { may, ke, cho } = dauMang(o);
    assert.ok(may[0].xong && may[1].xong, "trận phải xong");
    assert.ok(!may[0].lech && !may[1].lech, "hai máy lệch nhau");
    const [a, b] = may.map((m) => m.st);
    assert.deepEqual([a.thang, a.ng.map((f) => [f.id, f.mau, f.x])], [b.thang, b.ng.map((f) => [f.id, f.mau, f.x])]);
    const het = (k) => k.filter((x) => x.startsWith("het"));
    assert.deepEqual(het(ke[0]), het(ke[1]), "báo hạ gục đúng một lần mỗi hiệp");
    if (o.mat) assert.ok(cho[0] > 100, "mất mạng thì phải đứng chờ");
    else assert.ok(Math.max(...cho) < 5, "mạng bình thường không được khựng: " + cho);
  }
});
test("luật khác nhau thì báo lệch, tin hỏng thì bỏ qua", () => {
  const a = DB.tao(sanMang(), 0),
    b = DB.tao(LD.tao({ id: "lan", tro: "mai" }, { id: "gom", tro: "to" }), 1);
  for (let i = 0; i < 300; i++) {
    a.buoc(0);
    b.buoc(0);
    a.nhan(b.goi());
    b.nhan(a.goi());
  }
  assert.ok(a.lech && b.lech);
  const c = DB.tao(sanMang(), 0);
  for (const m of [{}, { f: -1, b: [] }, { f: 0, b: "x" }, { f: 3, b: ["a", null, 1e9], k: 1e9, a: "z", h: 5 }, { f: 1e6, b: [1] }])
    c.nhan(m);
  for (let i = 0; i < 10; i++) c.buoc(1e9);
  assert.equal(c.goi().f, 0);
  assert.ok(Number.isFinite(c.st.ng[0].x));
});
test("truyện leo lôi đài: võ sĩ nào cũng có lời trước và sau trận", () => {
  for (const id of D.DS) assert.equal(D.TRUYEN[id]?.filter((c) => c.length > 10).length, 2, id);
});
test("Tập đánh: võ sĩ nào cũng làm được cả chín bài, đứng yên thì không qua bài nào", () => {
  const BT = require("./bai-tap.js");
  // cách bấm của từng bài: [khoảng cách, hàm trả nút theo trạng thái và khung]
  const dap = (n) => (t) => (t % 4 < 2 ? n : 0),
    J = dap(N.danh),
    noi = (cuoi) => (t, f) => (f.don === "a3" && f.cham && f.t > 8 ? dap(cuoi)(t) : f.don && f.don !== "a1" && f.don !== "a2" ? 0 : J(t));
  const CACH = [
    [70, J],
    [70, () => N.thu],
    [150, (t) => (t < 3 ? N.luot | N.phai : t > 5 && t < 9 ? N.danh : 0)],
    [70, noi(N.c1)],
    [150, (t, f) => (t < 20 ? N.phai | (t < 3 ? N.nhay : 0) : f.vy < 4 && f.y > 40 && t % 4 < 2 ? N.c1 : 0)],
    [
      60,
      (t, f) =>
        t < 4 ? N.thu | (t > 1 ? N.danh : 0) : f.y > 0 ? N.phai | (f.t > 5 ? J(t) : 0) : f.cham && t % 4 < 2 ? N.phai | N.nhay : 0,
    ],
    [70, noi(N.tuyet)],
    [70, (t, f) => (f.tt === "trung" ? dap(N.tro)(t) : 0)],
    [70, (t) => (t < 3 ? N.danh | N.nhay : 0)],
  ];
  assert.equal(CACH.length, BT.BAI.length);
  for (const id of D.DS) {
    BT.BAI.forEach((b, i) => {
      const thu = (bam) => {
        const st = san(id, CACH[i][0]),
          bt = BT.tao(i);
        st.tap = true;
        st.ng[0].khi = LD.KHI_MAX;
        for (let t = 0; t < 500 && bt.bai === i; t++) bt.xem(st, LD.buoc(st, bam(t, st.ng[0]), bt.dich(st)));
        return bt.bai;
      };
      assert.equal(thu(CACH[i][1]), i + 1, `${id} không làm được bài ${b.ten}`);
      assert.equal(
        thu(() => 0),
        i,
        `${id} đứng yên mà qua bài ${b.ten}`,
      );
    });
  }
  assert.equal(BT.tao(BT.BAI.length).xem(san("thach"), []), false);
});
