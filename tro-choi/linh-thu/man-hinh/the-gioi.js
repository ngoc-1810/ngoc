// Linh Thú: thế giới.

const tg = TheGioi.tao($("c"), { nhe, khoa: { goc: 0, ngh: 0.86, xa: 17, fov: 28 } }),
  DAU = LTTran.tao(tg);
let ban = true,
  dung = null,
  ngua = null,
  hoanDau = 0,
  cau = null,
  phong = null,
  choMoi = null,
  hangTin = [],
  choTin = null,
  dichDau = null;
const dk = NhapVai.dieuKhien(tg, { lam: (ma) => phim(ma) });
async function taoTa() {
  const cu = tg.ta,
    m = await tg.them({ mo: G.nv, ...mac(G.nv), cao: 1.25, x: cu?.x ?? 0, z: cu?.z ?? 0, h: cu?.h ?? 0, giu: true });
  tg.ta = m;
  if (cu) tg.bo(cu);
}
async function taoTheo() {
  const cu = dung;
  dung = null;
  if (cu) tg.bo(cu);
  const o = G.doi[0];
  if (!o || G.cuoi) return;
  const e = await tg.them({
    mo: LT.L(o.l).mo,
    cao: Math.min(1.7, LT.L(o.l).cao),
    mau: SAC(o),
    x: tg.ta.x - 0.9,
    z: tg.ta.z + 0.3,
    theo: tg.ta,
  });
  if (!e) return;
  if (dung || G.cuoi) return tg.bo(e);
  dung = e;
}
const caoNgua = (l) => Math.max(1.35, Math.min(2.2, LT.L(l).cao)),
  CHIM = 0.4, // thú dưới nước chìm bao nhiêu phần thân
  duoiNuoc = (e = tg.ta) => tg.L.loai(e.x, e.z) === 3;
// Đang ở giữa nước mà không còn cưỡi thú hệ Nước thì về mép bờ gần nhất.
function lenBo() {
  const t = tg.ta;
  if (t.boi || !tg.L?.chan(t.x, t.z)) return;
  const di = tg.L.toi(...cho(G.vung));
  let gan = 1e9,
    o = cho(G.vung);
  for (let z = 0.5; z < tg.L.H; z++)
    for (let x = 0.5; x < tg.L.W; x++) {
      const d = Math.hypot(x - t.x, z - t.z);
      if (d < gan && di(x, z) && !tg.L.chan(x, z)) {
        gan = d;
        o = [x, z];
      }
    }
  [t.x, t.z] = o;
}
async function taoNgua() {
  if (ngua) {
    tg.bo(ngua);
    ngua = null;
  }
  tg.ta.cuoi = false;
  tg.ta.y = 0;
  tg.tocDo = 1;
  tg.ta.boi = !!G.cuoi && LT.L(G.cuoi).he.includes("nuoc");
  lenBo();
  veCuoi();
  if (!G.cuoi) return taoTheo();
  if (dung) {
    tg.bo(dung);
    dung = null;
  }
  const l = LT.L(G.cuoi),
    cao = caoNgua(G.cuoi),
    e = await tg.them({ mo: l.mo, cao, mau: l.mau, x: tg.ta.x, z: tg.ta.z, h: tg.ta.h });
  if (!e || !G.cuoi) {
    if (e) tg.bo(e);
    return;
  }
  if (ngua) tg.bo(ngua);
  ngua = e;
  tg.ta.cuoi = true;
  tg.ta.y = cao * 0.42;
  tg.tocDo = 1.65;
  veCuoi();
}

async function vaoVung(ma, x, z) {
  ban = true;
  thuCan();
  tg.dich(null);
  const v = V[ma];
  G.vung = ma;
  for (const e of [...tg.vat])
    if (e === dung) dung = null;
    else if (e === ngua) ngua = null;
  if (!(await tg.vao(v))) return;
  Nhac.nen(v.nhac);
  if (!tg.ta) await taoTa();
  if (!Number.isFinite(x) || tg.L.chan(x, z, 0.28, !!G.cuoi && LT.L(G.cuoi).he.includes("nuoc"))) [x, z] = cho(ma);
  Object.assign(tg.ta, { x, z, cong: tg.L.loai(x, z) === 6 });
  tg.nhay();
  await Promise.all([
    taoNgua(),
    ...(v.npc || [])
      .filter((n) => !(n.thu && G.than.includes(n.thu)))
      .map((n) =>
        tg.them(
          n.thu
            ? { ...n, mo: LT.L(n.thu).mo, mau: LT.L(n.thu).mau, cao: 2.5, chan: true, lop: "than", nhan: `✦ ${n.ten}` }
            : { ...n, cao: 1.25, chan: true, lop: n.dau ? "dau-si" : "", h: 0.3 },
        ),
      ),
    ...Array.from({ length: nhe ? 5 : 8 }, () => thaThu(true)),
    ...Array.from({ length: SO_BOI }, thaBoi),
  ]);
  for (const [id, o] of phong?.nguoi || []) nguoiMoi(id, o);
  nho.ve();
  veHud();
  xetTroi();
  const t = $("ten-vung");
  t.textContent = v.ten;
  t.classList.add("hien");
  setTimeout(() => t.classList.remove("hien"), 2200);
  hoanDau = 1;
  ban = false;
  luu();
}
const sang = (ma, x, z) => man(() => vaoVung(ma, x, z), V[ma].ten);
tg.khiCong = (c) => {
  if (!ban) sang(c.den, ...toi(G.vung, c.den));
};

// Thả một linh thú hoang vào bụi cỏ, xa người chơi một chút.
async function thaThu(dau) {
  const v = V[G.vung];
  if (!v.thu) return;
  const o = v.co[ngauN(v.co.length)],
    dan = danNay(),
    loai = Object.entries(LTV.thuCo(G.vung, laDem(Date.now()), dan, (l) => LT.TROI[troiNay()]?.keo.some((h) => LT.L(l).he.includes(h))));
  let t = Math.random() * loai.reduce((a, [, n]) => a + n, 0);
  const l = loai.find(([, n]) => (t -= n) < 0)?.[0] || loai[0][0];
  let x,
    z,
    k = 0;
  do {
    const a = Math.random() * 6.3,
      r = Math.sqrt(Math.random());
    x = o[0] + Math.cos(a) * r * o[2];
    z = o[1] + Math.sin(a) * r * (o[3] || o[2]);
  } while (++k < 20 && (tg.L.loai(x, z) !== 2 || (tg.ta && Math.hypot(x - tg.ta.x, z - tg.ta.z) < (dau ? 4 : 8))));
  if (k >= 20) return;
  const c = v.cap[0] + ngauN(v.cap[1] - v.cap[0] + 1),
    s = Math.random() < (dan.v === G.vung && dan.l === l ? 1 / 20 : 1 / 60) ? ngauN(360) : undefined,
    i = LT.L(l);
  await tg.them({
    mo: i.mo,
    cao: Math.min(1.7, i.cao),
    mau: SAC({ l, s }),
    x,
    z,
    h: Math.random() * 6,
    lang: { x: o[0], z: o[1], r: Math.min(o[2], o[3] || o[2]), loai: 2, toc: 0.9 },
    nhan: `${s === undefined ? "" : "✦ "}${i.ten} · ${c}`,
    lop: "thu" + (G.bat.includes(l) ? " co" : ""),
    hoang: { l, c, s },
  });
}
// Thả một con đang bơi dưới nước, xa người chơi một chút.
const SO_BOI = nhe ? 2 : 4;
async function thaBoi() {
  const v = V[G.vung];
  if (!v.nuoc?.length) return;
  let l = LTV.boc(LUOT, Math.random()),
    o,
    x,
    z,
    k = 0;
  do {
    o = v.nuoc[ngauN(v.nuoc.length)];
    const a = Math.random() * 6.3,
      r = Math.sqrt(Math.random());
    x = o[0] + Math.cos(a) * r * o[2];
    z = o[1] + Math.sin(a) * r * (o[3] || o[2]);
  } while (++k < 20 && (tg.L.loai(x, z) !== 3 || tg.L.chan(x, z, 0.28, true) || (tg.ta && Math.hypot(x - tg.ta.x, z - tg.ta.z) < 4)));
  if (k >= 20) return;
  const cap = v.cap || CAP_CAU[G.vung],
    c = cap[0] + ngauN(cap[1] - cap[0] + 1),
    s = Math.random() < 1 / 60 ? ngauN(360) : undefined;
  while (LT.L(l).tien && c >= LT.L(l).tien.cap) l = LT.L(l).tien.l;
  const i = LT.L(l),
    cao = Math.min(1.7, i.cao);
  await tg.them({
    mo: i.mo,
    cao,
    mau: SAC({ l, s }),
    x,
    z,
    y: -cao * CHIM * 0.6,
    boi: true,
    h: Math.random() * 6,
    lang: { x: o[0], z: o[1], r: Math.min(o[2], o[3] || o[2]), loai: 3, toc: 0.8 },
    nhan: `${s === undefined ? "" : "✦ "}${i.ten} · ${c}`,
    lop: "thu" + (G.bat.includes(l) ? " co" : ""),
    hoang: { l, c, s, nuoc: true },
  });
}
