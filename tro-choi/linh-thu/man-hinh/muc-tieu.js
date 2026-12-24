// Linh Thú: mục tiêu và chỉ đường.

function mucTieu() {
  if (!G.doi.length) return { chu: "Tới gặp <b>Giáo sư Trầm</b> nhận linh thú đầu tiên", v: "lang", x: 19.8, z: 14 };
  if (G.bat.length < 2) return { chu: "Ra <b>Đồng Xanh</b>, lại gần linh thú trong cỏ rồi bấm Ném ngọc", v: "dong", x: 28, z: 31 };
  const g = GYM.find((v) => !G.huy.includes(v));
  if (!g) return { chu: `Bạn là <b>nhà vô địch hai miền</b>. Sách: ${G.bat.length}/${LT.DS.length}, Tháp: tầng ${G.thap}` };
  const n = V[g].nha.find((n) => n.noi === "gym"),
    k = V[g].gym;
  return {
    chu: `Hạ <b>${k.ten}</b> ở ${V[g].ten} (hệ ${LT.HE[k.he]}, cấp ${k.doi.at(-1)[1]})`,
    v: g,
    x: n.x + (n.r >> 1) + 0.5,
    z: n.z + n.s + 0.5,
  };
}
function veHud() {
  const o = G.doi[0],
    m = mucTieu(),
    h = $("the-toi");
  h.innerHTML = o
    ? `<img src="${anh(o.l)}" alt=""><span><b>${an(ten(o))}${o.s === undefined ? "" : " ✦"}</b>${vach(o.xp - LT.canXp(o.c), LT.canXp(o.c + 1) - LT.canXp(o.c))}<small>Cấp ${o.c} · Đội ${G.doi.length}/6 · Huy hiệu ${G.huy.length}/${GYM.length}</small></span>`
    : `<img src="${anhNV(G.nv)}" alt=""><span><b>Người mới</b><small>Chưa có linh thú</small></span>`;
  $("muc").innerHTML = m.chu;
  let d = null;
  if (m.v === G.vung) d = [m.x, m.z];
  else if (m.v) {
    const k = keTiep(G.vung, m.v),
      c = V[G.vung].cong.find((c) => c.den === k),
      n = V[G.vung].npc?.find((n) => n.noi === "do");
    d = c ? [c.x + c.r / 2, c.z + c.s / 2] : n ? [n.x, n.z] : null;
  }
  nho.dich(d);
}
const nho = NhapVai.banNho(tg);
