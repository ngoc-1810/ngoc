// Pháo Mây: lượt.

const datGio = (v) => {
  $("gio-so").querySelector("b").textContent = Math.abs(v).toFixed(1);
  $("gio-so").querySelector("i").style.cssText = `--g:${v}`;
};
function vaoLuot() {
  const c = PM.cot(s);
  if (c && !cot) ron(`${D.COT[c.l][0]}: ${D.COT[c.l][1]}`, "dai");
  cot = c;
  dongBo();
  veHang();
  daBan = 0;
  may = null;
  kn = "thuong";
  hoiDo = "";
  dangGiu = false;
  thoiKeo();
  lucNay = 0;
  datGio(s.gio);
  $("gio-so").setAttribute("aria-label", `Gió ${s.gio > 0 ? "sang phải" : "sang trái"} ${Math.abs(s.gio)}`);
  for (const v of V.values()) v.pose = v.hp > 0 ? "dung" : "chet";
  if (s.win !== null) return ketThuc();
  const o = PM.nguoiDi(s);
  dongHo = GIO_LUOT;
  camTuDo = 0;
  if (!anKhuat(o)) nhin(o);
  const ta = luotToi();
  $("duoi").hidden = !ta;
  if (ta) {
    const k = D.SUNG[o.vk].goc;
    goc = Math.max(k[0], Math.min(k[1], o.goc));
    Nhac.phat("len");
    if (s.che !== "thu") ron("Tới lượt bạn!");
    veDuoi();
  }
  if (ta ? MIS.bat("tuDanh") : !khach && !(o.chu && o.chu !== "toi" && phong.nguoi.has(o.chu))) may = { t: 0, m: null, n: 0 };
  if (tuXa?.lan === s.lan) {
    const x = tuXa;
    tuXa = null;
    nhanBan(x.tu, x);
  }
}
const anKhuat = (o) => !!o && o.an > 0 && !!minh && o.phe !== minh.phe; // địch đang tàng hình: đừng để máy quay chỉ chỗ
const nhin = (o) => {
  if (!o) return;
  if (s.che === "thu") {
    // Thử tài: đứng giữa mình và bia để thấy hết
    const giua = (k) => {
      const ds = s.ng.filter((x) => x.hp > 0).map((x) => x[k]);
      return (Math.min(...ds) + Math.max(...ds)) / 2;
    };
    ve.cam.dx = giua("x");
    ve.cam.dy = giua("y") - 30 - 44 / ve.tl; // chừa chỗ cho dòng gợi ý phía trên
    return;
  }
  ve.cam.dx = o.x;
  ve.cam.dy = PM.giua(o) - 40;
};
function banNgay(luc) {
  dangGiu = false;
  thoiKeo();
  minh.lucTruoc = luc;
  truocDay = { goc, luc, huong: minh.huong };
  rungTay(12);
  daBan = 1;
  $("duoi").hidden = true;
  const lenh = { goc, luc: Math.round(luc * 10) / 10, vk: minh.vk, kn, huong: minh.huong, x: minh.x };
  if (khach) {
    const lan = s.lan;
    daBan = { t: 0, gui: () => phong.gui(chuPhong(), { k: "ban", lan, lenh }) };
    daBan.gui();
  } else thucHien(PM.ban(s, dat, lenh));
}
function dungNgay(k) {
  // dùng đạo cụ là hết lượt
  if (!luotToi() || !PM.san(minh, k)) return Nhac.phat("loi");
  daBan = 1;
  $("duoi").hidden = true;
  if (khach) {
    const lan = s.lan,
      x = minh.x;
    daBan = { t: 0, gui: () => phong.gui(chuPhong(), { k: "dung", lan, lenh: { dung: k, x } }) };
    daBan.gui();
  } else thucHien(PM.dungDo(s, dat, k));
}
function boNgay() {
  if (!luotToi()) return;
  daBan = 1;
  $("duoi").hidden = true;
  if (khach) {
    const lan = s.lan;
    daBan = { t: 0, gui: () => phong.gui(chuPhong(), { k: "bo", lan }) };
    daBan.gui();
  } else thucHien(PM.boLuot(s, dat));
}
const rungTay = (n) => {
  try {
    if (Nhac.am > 0) navigator.vibrate?.(n);
  } catch {
    /* máy không cho rung thì thôi */
  }
};
const kbVet = (kb) => kb.some((e) => e.k === "ban" && e.i === minh?.id) && kb.find((e) => e.k === "dan" && e.h !== "bay")?.p;
function thucHien(kb) {
  if (!kb) return;
  if (phong.net?.host && !demo) for (const id of phong.nguoi.keys()) phong.gui(id, { k: "kb", kb, s });
  phat(kb);
}
function phat(kb) {
  vet = kbVet(kb) || vet;
  dan = [];
  may = null;
  $("duoi").hidden = true;
  kich = {
    kb: [...kb].sort((a, b) => a.t - b.t),
    i: 0,
    t: 0,
    du: 14,
    soTrung: 0,
    toi: !!minh && kb[0]?.i === minh.id,
    toc: s.ng.find((o) => o.id === kb[0]?.i)?.may || kb[0]?.k === "pow" ? 1.35 : 1,
  };
} // lượt máy chiếu nhanh hơn cho đỡ chờ
const tua = () => (hs.tua && !demo && !phong.net ? 2.2 : 1); // tua nhanh lượt người khác
// Máy nghĩ ở luồng riêng, khung hình không khựng. Không mở được luồng thì nghĩ ngay tại đây.
let tho = null,
  soHoi = 0;
try {
  tho = new Worker(new URL("may-nghi.js", location.href));
  tho.onmessage = ({ data }) => may?.hoi === data.hoi && nghiXong(data.m);
  tho.onerror = () => (tho = null);
} catch {
  /* như trên */
}
function nghiXong(m) {
  may.m = m;
  may.n = m.di || 0;
  may.t = Math.min(may.t, 0.5);
}
function luotMay(dt) {
  // máy nghĩ, đi vài bước, chỉnh nòng rồi bắn; đếm theo giờ của ván
  const o = PM.nguoiDi(s),
    v = V.get(o.id);
  may.t += dt * tua();
  if (tho && !may.hoi) tho.postMessage({ hoi: (may.hoi = ++soHoi), s, dat, ho: o === minh });
  if (may.t < 0.5) return;
  if (!may.m) {
    if (!tho || may.t > 6) nghiXong(PM.mayNghi(s, dat, Math.random, o === minh)); // quá lâu không trả lời thì tự nghĩ
    return;
  }
  if (may.n) {
    if (PM.buocDi(dat, o, Math.sign(may.n))) buocNhat(o);
    may.n -= Math.sign(may.n);
    Object.assign(v, { x: o.x, yd: o.y, huong: o.huong, pose: "di" });
    if (!anKhuat(o)) nhin(o);
    may.t = 0.5;
    return;
  }
  v.pose = "dung";
  const l = may.m.lenh;
  if (l) {
    v.huong = l.huong;
    v.goc += (l.goc - v.goc) * Math.min(1, dt * 7);
  }
  if (may.t < 1.1) return;
  if (khach) {
    // tự đánh hộ khách: chỉ gửi lệnh, chủ phòng tính
    const { dung, lenh } = may.m;
    may = null;
    if (dung) return dungNgay(dung);
    ({ goc, kn } = lenh);
    minh.huong = lenh.huong;
    return banNgay(lenh.luc);
  }
  thucHien(may.m.chieu ? PM.chieuTrum(s, dat, may.m.chieu) : may.m.dung ? PM.dungDo(s, dat, may.m.dung) : PM.ban(s, dat, l));
}
