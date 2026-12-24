// Linh Thú: chơi chung.

const banDoi = () =>
  G.doi.map((c) => ({
    l: c.l,
    c: 50,
    ch: c.ch,
    iv: c.iv,
    ev: c.ev,
    tn: c.tn,
    dt: c.dt,
    ...(c.g ? { g: c.g } : {}),
    ...(c.s === undefined ? {} : { s: c.s }),
  }));
const boBan = (e) => {
  for (const x of [e.pet, e.ngua, e]) if (x) tg.bo(x);
};
// Bạn lên, xuống hay đổi thú cưỡi thì thấy đúng con đó.
async function nguaBan(e, l) {
  if (e.cu === l) return;
  e.cu = l;
  if (e.ngua) tg.bo(e.ngua);
  Object.assign(e, { ngua: null, cuoi: false, y: 0 });
  if (!l) return;
  const n = await tg.them({ mo: LT.L(l).mo, cao: caoNgua(l), mau: LT.L(l).mau, x: e.x, z: e.z, h: e.h });
  if (!n) return;
  if (!tg.vat.has(e) || e.cu !== l || e.ngua) return tg.bo(n);
  Object.assign(e, { ngua: n, cuoi: true });
}
function nguoiMoi(id, o) {
  const e = [...tg.vat].find((e) => e.id === id),
    nv = NV.includes(o.nv) ? o.nv : NV[0],
    cung = o.vg === G.vung;
  if (e && (!cung || e.mo !== nv)) {
    boBan(e);
  }
  if (!cung || (ban && !tg.ta)) return;
  if (e && e.mo === nv) {
    e.toi = [o.x, o.z];
    const cuoi = Object.hasOwn(LT.LOAI, o.cu) ? o.cu : "",
      l = !cuoi && Object.hasOwn(LT.LOAI, o.l) ? o.l : "";
    nguaBan(e, cuoi);
    if (e.l !== l) {
      e.l = l;
      if (e.pet) {
        tg.bo(e.pet);
        e.pet = null;
      }
      if (l)
        tg.them({ mo: LT.L(l).mo, cao: Math.min(1.7, LT.L(l).cao), mau: LT.L(l).mau, x: e.x, z: e.z, theo: e }).then((p) => {
          if (!p) return;
          if (!tg.vat.has(e) || e.pet) tg.bo(p);
          else e.pet = p;
        });
    }
    return;
  }
  if (dangTao.has(id)) return;
  dangTao.add(id);
  tg.them({ mo: nv, ...mac(nv), cao: 1.25, x: o.x, z: o.z, id, noi: "ban", ten: o.ten, lop: "ban" }).then(() => dangTao.delete(id));
}
const dangTao = new Set(),
  nguoiDi = (id) => {
    for (const e of [...tg.vat])
      if (e.id === id) {
        boBan(e);
      }
    huyDoi(id);
    dangTang.delete(id);
    if (dichDau === id) nhanTin({ k: "thua" });
    roiKL(id);
  };
const nhanTin = (d) => {
    hangTin.push(d);
    choTin?.();
  },
  choKieu = (kieu) =>
    new Promise((r) => {
      const xet = () => {
          const i = hangTin.findIndex((d) => d.k === kieu || d.k === "thua");
          if (i < 0) return;
          choTin = null;
          clearTimeout(het);
          r(hangTin.splice(i, 1)[0]);
        },
        het = setTimeout(() => {
          choTin = null;
          r(null);
        }, 70000);
      choTin = xet;
      xet();
    });
async function voiBan(id) {
  const o = phong.nguoi.get(id);
  if (!o) return;
  const c = await thoai(o.ten, "Muốn làm gì cùng bạn này?", { chon: ["Thách đấu", "Đổi linh thú", "Thôi"] });
  if (c === 1) {
    moDoi();
    return bao(`Bấm vào con muốn đưa rồi bấm Đổi với ${o.ten}`);
  }
  if (c) return;
  if (!G.doi.length) return bao("Bạn chưa có linh thú nào.");
  choMoi = id;
  phong.gui(id, { k: "moi" });
  bao(`Đã gửi lời thách đấu tới ${o.ten}`);
}
async function dauBan(id, b, toiLa, hat) {
  dichDau = id;
  hangTin = [];
  const ds = (Array.isArray(b) ? b : [])
      .slice(0, 6)
      .map(LT.chuan)
      .filter(Boolean)
      .map((c) => LT.chuan({ ...c, c: 50, hp: undefined })),
    o = phong.nguoi.get(id);
  if (!ds.length || !o) {
    dichDau = null;
    return;
  }
  dongBang();
  const r = await danh({
    a: banDoi().map(LT.chuan),
    b: ds,
    kieu: "pvp",
    ten: o.ten,
    toi: toiLa,
    hat,
    nhac: "trum",
    mang: { gui: (d) => phong.gui(id, d), cho: choKieu },
  });
  dichDau = null;
  bao(r.thang ? `Bạn đã thắng ${o.ten}!` : `${o.ten} đã thắng.`, r.thang ? "vui" : "");
  await xong(r);
}
async function rieng(id, d) {
  const o = phong.nguoi.get(id);
  if (!o || !d || typeof d !== "object") return;
  if (/^kl/.test(d.k)) return riengKL(id, d);
  if (["lenh", "thay", "thua"].includes(d.k)) {
    if (dichDau === id) nhanTin(d);
    return;
  }
  if (d.k === "moi") {
    if (ban || doiCho || NhapVai.dangThoai() || !G.doi.length) return phong.gui(id, { k: "ban" });
    dongBang();
    dk.tha();
    const c = await thoai(o.ten, "Đấu với mình một trận nhé! Hai bên đều được tính cấp 50.", { chon: ["Nhận lời", "Để sau"] });
    phong?.gui(id, c === 0 ? { k: "nhan", doi: banDoi() } : { k: "ban" });
    return;
  }
  if (d.k === "ban") {
    if (choMoi === id) {
      choMoi = null;
      bao(`${o.ten} đang bận`);
    }
    return;
  }
  if (d.k === "nhan" && choMoi === id) {
    choMoi = null;
    if (ban) return phong.gui(id, { k: "ban" });
    const hat = ngauN(2 ** 31);
    phong.gui(id, { k: "bat", doi: banDoi(), hat });
    return dauBan(id, d.doi, 0, hat);
  }
  if (d.k === "bat" && !ban) return dauBan(id, d.doi, 1, Number(d.hat) | 0);
  if (d.k === "tang" || d.k === "tangOk") return nhanTang(id, d);
  if (/^d(Moi|Tra|Xong|Huy)$/.test(d.k)) return riengDoi(id, d);
}
phong = NhapVai.phong({
  g: "lt",
  tenGame: "Linh Thú Phiêu Lưu",
  rieng,
  chat: NhapVai.chat,
  moi: nguoiMoi,
  di: nguoiDi,
  doi: () => vePhong(),
  toi: () => ({
    vg: G.vung,
    x: +(tg.ta?.x || 0).toFixed(2),
    z: +(tg.ta?.z || 0).toFixed(2),
    nv: G.nv,
    l: G.doi[0]?.l || "",
    cu: G.cuoi,
    gt: [G.giai.so, G.giai.kl],
  }),
});
const vePhong = () =>
  NhapVai.vePhong(phong, V, (m) => {
    if (!ban) batDau().then(() => sang(m.vg, m.x, m.z));
  });

NhapVai.nutPhong(phong);
