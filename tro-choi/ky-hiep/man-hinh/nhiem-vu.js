// Bắc Nam Truyền Kỳ: nhiệm vụ.

const quaiGan = () => {
  const xa = (e) => Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z);
  return [...tg.vat].filter((e) => e.quai).sort((a, b) => xa(a) - xa(b))[0];
};
function mucTieu() {
  if (G.moi) return { chu: "Nói chuyện với <b>Quản Gia Trầm</b>", v: "thanh", x: 21.4, z: 23.6 };
  if (theoKn !== null) {
    const [ma, ten] = D.KY_NGO[theoKn],
      e = [...tg.vat].find((e) => e.kn === theoKn);
    return { chu: `Kỳ ngộ: tới <b>${V[ma].ten}</b> gặp <b>${ten}</b>`, v: ma, x: e?.x, z: e && e.z + 0.8 };
  }
  const b = BUOC[G.b];
  if (!b) return { chu: `Truyện chính đã xong. <b>Tháp</b> tầng ${G.thap}, <b>Hầm Mộ</b> tầng ${G.ham}, tỷ thí thắng ${G.thang}` };
  const v = V[b.v],
    ten = `<b>${v.ten}</b>`;
  if (b.k === "noi") {
    const n = v.npc.find((n) => n.noi === "chuyen");
    return { chu: `Tới ${ten} gặp <b>${n.ten}</b>`, v: b.v, x: n.x, z: n.z + 0.8 };
  }
  if (b.k === "quai") {
    const q = (b.v === G.vung && quaiGan()) || { x: v.co[0][0], z: v.co[0][1] };
    return { chu: `Hạ quái trong cỏ ở ${ten} (${G.dem}/${b.n} nhóm)`, v: b.v, x: q.x, z: q.z };
  }
  if (b.k === "trum") return { chu: `Hạ <b>${D.QUAI[v.trum.q].ten}</b> ở ${v.ten}`, v: b.v, x: v.trum.x, z: v.trum.z };
  const n = v.nha.find((n) => n.noi === "phuban");
  return {
    chu: `Qua phụ bản <b>${D.PHUBAN[b.p].ten}</b>, vào Điện Phụ Bản ở Thiên Phong Thành`,
    v: b.v,
    x: n.x + (n.r >> 1) + 0.5,
    z: n.z + n.s + 0.5,
  };
}
// Xong một bước: k là loại việc, dung_ so với bước đang chờ. Thưởng cấp và nâng đồ vừa đủ để đi tiếp.
async function buocXong(k, dung_ = () => true) {
  const b = BUOC[G.b];
  if (!b || G.moi || b.k !== k || !dung_(b)) return;
  if (b.n && ++G.dem < b.n) {
    veHud();
    return luu();
  }
  G.b++;
  G.dem = 0;
  const [a, z] = V[CHUYEN[b.i].v].cap,
    ds = BUOC.filter((x) => x.i === b.i),
    cap = Math.round(a + ((z - a) * (ds.indexOf(b) + 1)) / ds.length);
  if (k !== "noi") {
    const p = Math.min(5, Math.floor(cap / 17)),
      c = Math.floor(cap * 0.16);
    if (G.c < cap) {
      G.c = cap;
      G.xp = KH.canXp(cap);
      Nhac.phat("len");
      bao(`Thưởng nhiệm vụ: cả đội lên cấp ${cap}`, "vui");
    }
    if (Object.values(G.do).some((m) => m.p < p || m.c < c)) {
      for (const m of Object.values(G.do)) {
        m.p = Math.max(m.p, p);
        m.c = Math.max(m.c, c);
      }
      macTa();
      bao(`Thưởng nhiệm vụ: đồ lên phẩm ${D.PHAM[p][0]}, cường hoá +${c}`);
    }
  }
  veHud();
  luu();
  if (ds.at(-1) === b) {
    const n = V[CHUYEN[b.i].v].npc.find((n) => n.noi === "chuyen");
    await thoai(n.ten, CHUYEN[b.i].ket, { anh: anhNv(n.mo, n.ao) });
    if (G.b === BUOC.length)
      await thoai(
        "Quản Gia Trầm",
        [
          "Bắc và Nam đã yên. Tên bạn được khắc trên cổng Thiên Phong Thành.",
          "Còn Tháp Thông Thiên và Hầm Mộ thì không có điểm cuối. Thử xem đi được tới đâu nhé.",
        ],
        { anh: anhNv("mini_male_a") },
      );
  }
}
function veHud() {
  const m = mucTieu(),
    xp = KH.canXp(G.c),
    sau = KH.canXp(Math.min(100, G.c + 1));
  $("the-toi").innerHTML =
    `<img src="${anhNv(G.doi[0].nv, G.doi[0].p, G.do)}" alt="">${coTa()}<span><b>${D.PHAI[G.doi[0].p].ten}</b><span class="vach"><i style="width:${G.c >= 100 ? 100 : Math.max(0, Math.min(100, ((G.xp - xp) / (sau - xp)) * 100))}%"></i></span><small>Cấp ${G.c} · Lực chiến <b>${lucChien().toLocaleString("vi")}</b></small></span>`;
  $("muc").innerHTML = m.chu;
  $("muc").classList.toggle("vao-pb", !G.moi && theoKn === null && BUOC[G.b]?.k === "pb");
  let d = null;
  if (m.v === G.vung) d = Number.isFinite(m.x) ? [m.x, m.z] : null;
  else if (m.v) {
    const k = keTiep(G.vung, m.v),
      c = V[G.vung].cong.find((c) => c.den === k);
    d = c ? [c.x + c.r / 2, c.z + c.s / 2] : null;
  }
  nho.dich(d);
}
