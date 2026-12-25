// Linh Thú: đấu.

async function danh(o) {
  // o: tham số của DAU.dau, thêm b là đội địch
  ban = true;
  dk.tha();
  $("nv-man").classList.add("toi");
  await new Promise((r) => setTimeout(r, 260));
  const a = o.a || G.doi;
  for (const c of a) c.kim = o.mang || o.chung ? 1 : KhoDo.kim("giu", c.g);
  try {
    return await DAU.dau({ nen: V[G.vung].nen, tui: { con: (k) => G.tui[k], dung: dungTui }, ...o, a });
  } finally {
    NhapVai.dongBang();
  }
}
async function xong(r) {
  // trở lại bản đồ sau trận
  await man(async () => {
    DAU.dong();
    troiNgoai.dat(troiNay());
    Nhac.nen(V[G.vung].nhac);
    hoiCa();
    hoanDau = 1.2;
    ban = false;
    await Promise.all([taoNgua()]);
    veHud();
    luu();
  });
  return r;
}
async function thuong(r, nguoi) {
  // điểm kinh nghiệm, tiến hoá
  if (!r.thang) return;
  const xp = r.dich.reduce((t, c) => t + (c.hp <= 0 || r.bat ? LT.xpHa(c.l, c.c, nguoi) : 0), 0),
    tien = [];
  G.doi.forEach((c, j) => {
    const k = LT.them(c, Math.floor(xp * (r.ra.includes(j) ? 1 : 0.6) * (c.la ? 1.5 : 1)));
    if (k.len) {
      bao(`${ten(c)} lên cấp ${c.c}!`, "vui");
      Nhac.phat("len");
    }
    if (k.tien) tien.push([c, k.tien]);
    for (const d of r.dich) if (d.hp <= 0 || r.bat) LT.ren(c, d.l);
  });
  bao(`+${xp} kinh nghiệm`);
  KhoDo.cong(Math.round((nguoi ? 36 : r.bat ? 12 : 7) * (1 + Math.max(...G.doi.map((c) => c.c)) / 100)));
  for (const [c, l] of tien) await tienHoa(c, l);
}
async function tienHoa(c, l) {
  const cu = c.l;
  DAU.dong();
  await DAU.tienHoa(cu, l, c.s);
  LT.tienHoa(c, l);
  thayLoai(l);
  if (!G.bat.includes(l)) G.bat.push(l);
}
const nhay = () => {
  if (ban || cau || NhapVai.dangThoai() || $("nv-bang").open || !tg.phi(3.6, 1.5)) return;
  tg.tuDi = false;
  Nhac.phat("bay");
};
