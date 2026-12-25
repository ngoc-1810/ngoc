// Pháo Mây: trạng thái.

let s = null,
  dat = null,
  V = new Map(),
  dan = [],
  kich = null,
  hang = [],
  demo = true,
  khach = false,
  cauHinh = null,
  het = 0; // khach: ván do máy chủ phòng khác tính
let minh = null,
  goc = 45,
  lucNay = 0,
  chieuLuc = 1,
  dangGiu = false,
  kn = "thuong",
  hoiDo = "",
  dongHo = 0,
  daBan = 0,
  may = null,
  keo = null,
  camTuDo = 0,
  tuXa = null,
  treLan = 0,
  daNem = 0,
  vet = null;
let cot = null;
let truocDay = null; // cú kéo lần trước { goc, luc, huong }, để so mà chỉnh
const hen = new Map(); // trứng hẹn giờ đang hiện
const thung = new Map(); // kn: ô bắn đang chọn; hoiDo: đạo cụ đã bấm một lần, bấm lần nữa thì dùng. cot: cột trời đang đứng. vet: đường đạn phát trước của mình; thung: thùng tiếp tế đang hiện
const giu = new Set(),
  dangDi = () => (giu.has("phai") ? 1 : 0) - (giu.has("trai") ? 1 : 0),
  luotToi = () => !!(s && minh && s.win === null && !kich && s.luot === minh.id && !daBan);
const TTAI = Object.keys(D.TT),
  chepTT = (v, o) => {
    for (const k of TTAI) v[k] = o[k];
    return v;
  };
const hinhMoi = (o) =>
  chepTT(
    {
      x: o.x,
      y: o.y,
      hp: o.hp,
      hien: o.hp,
      huong: o.huong,
      goc: o.goc,
      vk: o.vk,
      khien: o.khien,
      lua: o.lua,
      doc: o.doc,
      pose: "dung",
      ne: 0,
      giat: 0,
      vy: 0,
      yd: o.y,
      het: 0,
    },
    o,
  );
function dongBo() {
  for (const o of s.ng) {
    const v = V.get(o.id);
    if (!v) V.set(o.id, hinhMoi(o));
    else
      Object.assign(chepTT(v, o), {
        x: o.x,
        yd: o.y,
        hp: o.hp,
        huong: o.huong,
        goc: o.goc,
        vk: o.vk,
        khien: o.khien,
        lua: o.lua,
        doc: o.doc,
      });
  }
  for (const [m, ds] of [
    [thung, s.thung],
    [hen, s.hen],
  ]) {
    for (const k of m.keys()) if (!ds.some((c) => c.id === k)) m.delete(k);
    for (const c of ds) m.set(c.id, { ...c, yd: c.y, y: m.get(c.id)?.y ?? c.y });
  }
}

function moVan(st, m) {
  // hiện một ván: ván mới, hoặc vào giữa chừng
  s = st;
  dat = m || PM.dungDat(s.map, s.hat);
  ve.dungDat(s.map, m ? m : dat, s.hat);
  if (!m)
    for (const [x, y, r, dap] of s.ho) {
      PM.dao(dat, x, y, r, dap ? 1 : 0);
      (dap ? ve.dapDat : ve.khoet)(x, y, r);
    }
  V = new Map();
  dan = [];
  kich = null;
  hang = [];
  het = 0;
  tuXa = null;
  vet = null;
  truocDay = null;
  thung.clear();
  hen.clear();
  dongBo();
  minh = demo ? null : s.ng.find((o) => (phong.net ? o.chu === phong.net.id : o.chu === "toi")) || null;
  document.body.classList.toggle("o-dau", demo);
  $("tran").hidden = demo;
  $("dau").hidden = !demo;
  document.body.classList.toggle("thu-tai", s.che === "thu");
  $("noi-mo").hidden = !phong.net;
  $("tua").hidden = !!phong.net || s.che === "thu";
  Nhac.nen(D.BAN_DO[s.map].nhac);
  if (!demo) {
    dongBang();
    $("choi-mang").close();
  }
  vaoLuot();
}
let phongBai = false; // đang thu nhỏ bản đồ cho vừa bài Thử tài
function vuaBai() {
  // thu nhỏ vừa đủ để thấy cả mình lẫn bia, hết bài thì trả lại như cũ
  if (s.che === "thu") {
    const xs = s.ng.map((o) => o.x),
      ys = s.ng.map((o) => o.y),
      rong = Math.max(...xs) - Math.min(...xs) + 260,
      cao = Math.max(...ys) - Math.min(...ys) + 190;
    ve.cam.phong = 1;
    ve.doCo();
    ve.cam.phong = Math.max(0.5, Math.min(1, innerWidth / rong / ve.tl, (innerHeight - $("duoi").offsetHeight - 88) / cao / ve.tl));
    phongBai = true;
  } else if (phongBai) {
    ve.cam.phong = 1;
    phongBai = false;
  } else return;
  ve.doCo();
}
function batDau(ch) {
  // máy mình tính ván: chơi một mình, hoặc là chủ phòng
  cauHinh = ch;
  khacMat(ch.ds);
  khach = false;
  demo = !!ch.demo;
  const { s: st, dat: m } = PM.vanMoi({
    ...ch,
    hat: ch.hat || hatMoi(),
    map: ch.map || (ch.che === "phieu" ? D.CHANG[ch.chang].map : ngau(Object.keys(D.BAN_DO))),
  });
  moVan(st, m);
  vuaBai();
  if (phong.net?.host && !demo) for (const id of phong.nguoi.keys()) phong.gui(id, { k: "bd", s });
}
const ngauBa = (a) => {
  const b = [...a];
  return [0, 1, 2].map(() => b.splice(Math.floor(Math.random() * b.length), 1)[0]);
};
const mayMoi = (phe, i, mu) => ({
  phe,
  ten: D.TEN_MAY[(i * 5 + phe * 3 + 1) % 12],
  nv: D.NHAN_VAT[(i * 3 + phe * 7 + 2) % 12],
  vk: ngau(Object.keys(D.SUNG)),
  ban: ngau(Object.keys(D.BAN)),
  mac: Object.fromEntries(Object.entries(D.MAC).map(([k, x]) => [k, ngau(k === "cuoi" ? Object.keys(x) : ["", ...Object.keys(x)])])),
  kn: ngauBa(D.KY_CHON),
  dc: ngauBa(Object.keys(D.DO)),
  may: mu,
});
const khacMat = (ds) => {
  const doi_ = (k, kho) => {
    const da = new Set(ds.filter((d) => d.chu).map((d) => d[k]));
    for (const d of ds)
      if (!d.chu) {
        while (da.has(d[k])) d[k] = kho[(kho.indexOf(d[k]) + 1) % 12];
        da.add(d[k]);
      }
  };
  doi_("nv", D.NHAN_VAT);
  doi_("ten", D.TEN_MAY);
}; // máy không trùng hình, trùng tên
const toiMoi = () => ({
  phe: 0,
  ten: $("ten-toi").value.trim().slice(0, 14) || "Bạn",
  nv: hs.nv,
  vk: hs.vk,
  ban: hs.ban,
  mac: hs.mac,
  kn: hs.kn,
  dc: hs.dc,
  chu: "toi",
  kim: KhoDo.kim("sung", hs.vk),
});
const chayDemo = () => {
  demo = true;
  batDau({ demo: true, che: "dau", ds: [0, 0, 1, 1].map((p, i) => mayMoi(p, i + Math.floor(Math.random() * 6), "kho")) });
};
const dauMay = () =>
  batDau({
    che: "dau",
    map: hs.map,
    ds: [
      toiMoi(),
      ...Array.from({ length: hs.so - 1 }, (_, i) => mayMoi(0, i, hs.may)),
      ...Array.from({ length: hs.so }, (_, i) => mayMoi(1, i, hs.may)),
    ],
  });
const thuTai = (i) => {
  const b = D.THU_TAI[i];
  dongBang();
  batDau({ che: "thu", chang: i, map: b.map, hat: b.hat, ds: [{ ...toiMoi(), ban: "", mac: null, kim: 1 }] });
  ron(b.mo, "dai lau");
};
const phieuLuu = async (chang) => {
  dongBang();
  const c = D.CHANG[chang];
  if (await NhapVai.thoai(`Chặng ${chang + 1}. ${c.ten}`, c.ke, { chon: ["Lên đường", "Để sau"] })) return moPhieu();
  batDau({ che: "phieu", chang, muc: hs.muc, ds: [toiMoi(), ...Array.from({ length: hs.dong }, (_, i) => mayMoi(0, i, "kho"))] });
};
