// Bắc Nam Truyền Kỳ: thế giới.

for (const k in V) V[k].canhVat = KHCanh.dung;
const dk = NhapVai.dieuKhien(tg, { lam: (ma) => phim(ma) }),
  nho = NhapVai.banNho(tg);
async function taoTa() {
  const cu = tg.ta,
    m = await tg.them({ mo: G.doi[0].nv, ao: G.doi[0].p, cao: 1.25, x: cu?.x ?? 0, z: cu?.z ?? 0, h: cu?.h ?? 0, giu: true });
  tg.ta = m;
  if (cu) {
    tg.bo(cu);
    m.cuoi = cu.cuoi;
    m.y = cu.y;
  }
  veHieu();
  await macTa();
}
const macTa = () => {
  doan.forEach((e, i) => G.doi[i + 1] && KHTran.mac(e.m, G.doi[i + 1].p, KH.doBan(G.doi[i + 1], G.do)));
  return tg.ta && KHTran.mac(tg.ta.m, G.doi[0].p, G.do);
};
// Cả đoàn đi theo ngoài bản đồ: thú cưng bên cạnh, đồng đội phía sau. Máy yếu thì chỉ hiện hai người. Cưỡi thú thì đi một mình.
let lanDoan = 0;
async function taoTheo() {
  const so_ = ++lanDoan;
  for (const e of [dung, ...doan]) if (e) tg.bo(e);
  dung = null;
  doan = [];
  if (G.cuoi) return;
  const [, mo, cao] = D.PET[G.do.pet.b],
    ta = tg.ta;
  const ds = await Promise.all([
    tg.them({ mo, cao, x: ta.x - 0.9, z: ta.z + 0.3, theo: ta }),
    ...G.doi.slice(1, nhe ? 3 : 5).map((o, i) =>
      tg.them({
        mo: o.nv,
        ao: o.p,
        cao: 1.2,
        x: ta.x,
        z: ta.z,
        theo: ta,
        cho: [[-0.75, 0.75, -0.75, 0.75][i], 1.15 + (i >> 1) * 1.05],
      }),
    ),
  ]);
  if (so_ !== lanDoan) {
    for (const e of ds) if (e) tg.bo(e);
    return;
  }
  [dung, ...doan] = ds;
  doan = doan.filter(Boolean);
  doan.forEach((e, i) => KHTran.mac(e.m, G.doi[i + 1].p, KH.doBan(G.doi[i + 1], G.do)));
}
async function taoNgua() {
  if (ngua) {
    tg.bo(ngua);
    ngua = null;
  }
  tg.ta.cuoi = false;
  tg.ta.y = 0;
  tg.tocDo = 1;
  veCuoi();
  await taoTheo();
  if (!G.cuoi) return;
  const [, mo, cao] = D.THU[G.do.thu.b],
    e = await tg.them({ mo, cao, x: tg.ta.x, z: tg.ta.z, h: tg.ta.h });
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
  const v = V[ma];
  G.vung = ma;
  for (const e of [...tg.vat]) {
    if (e === dung) dung = null;
    else if (e === ngua) ngua = null;
  }
  doan = [];
  if (!(await tg.vao(v))) return;
  Nhac.nen(v.nhac);
  if (!tg.ta) await taoTa();
  if (!Number.isFinite(x) || tg.L.chan(x, z)) [x, z] = cho(ma);
  Object.assign(tg.ta, { x, z, cong: tg.L.loai(x, z) === 6 });
  tg.nhay();
  const t = v.trum && D.QUAI[v.trum.q];
  await Promise.all([
    taoNgua(),
    ...(v.npc || []).map((n) =>
      tg.them({
        ...n,
        noi: n.noi || "ke",
        cao: 1.25,
        chan: true,
        lop: n.noi === "chuyen" || n.noi === "quangia" ? "chuyen" : "",
        h: 0.3,
      }),
    ),
    ...(t
      ? [
          tg.them({
            ...v.trum,
            mo: t.mo,
            mau: t.sac,
            cao: Math.min(2.7, t.cao),
            chan: true,
            noi: "trum",
            nhan: `${t.ten} · ${v.cap[1]}`,
            lop: "trum",
            h: 0.3,
          }),
        ]
      : []),
    thaKyNgo(),
    ...Array.from({ length: nhe ? 5 : 8 }, () => thaQuai(true)),
  ]);
  for (const [id, o] of phong?.nguoi || []) nguoiMoi(id, o);
  nho.ve();
  veHud();
  const h = $("ten-vung");
  h.textContent = v.ten;
  h.classList.add("hien");
  setTimeout(() => h.classList.remove("hien"), 2200);
  hoanDau = 1;
  ban = false;
  luu();
}
const sang = (ma, x, z) => man(() => vaoVung(ma, x, z), V[ma].ten);
tg.khiCong = (c) => {
  if (!ban) sang(c.den, ...toi(G.vung, c.den));
};
const chonQuai = (v) => {
  const ds = Object.entries(v.quai);
  let t = Math.random() * ds.reduce((a, [, n]) => a + n, 0);
  return (ds.find(([, n]) => (t -= n) < 0) || ds[0])[0];
};
async function thaQuai(dau) {
  // thả một nhóm quái (hiện một con) đi lang thang trong bãi cỏ, xa người chơi một chút
  const v = V[G.vung];
  if (!v.quai) return;
  const o = v.co[ngauN(v.co.length)],
    q = chonQuai(v),
    i = D.QUAI[q];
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
  const c = v.cap[0] + ngauN(v.cap[1] - v.cap[0] + 1);
  await tg.them({
    mo: i.mo,
    cao: i.cao,
    mau: i.sac,
    x,
    z,
    h: Math.random() * 6,
    lang: { x: o[0], z: o[1], r: Math.min(o[2], o[3] || o[2]), loai: 2, toc: 0.9 },
    nhan: `${i.ten} · ${c}`,
    lop: "quai",
    quai: { q, c },
  });
}
