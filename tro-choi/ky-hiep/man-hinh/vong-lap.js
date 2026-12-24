// Bắc Nam Truyền Kỳ: vòng lặp.

let truoc = performance.now(),
  demThu = 0,
  demLuu = 0,
  demSan = 0,
  nutCu = "",
  dongGio = 0;
function khung(gio) {
  requestAnimationFrame(khung);
  const dt = Math.min(0.05, (gio - truoc) / 1000);
  truoc = gio;
  dongGio += dt;
  phong.buoc(dt);
  if (DAU.dang) {
    DAU.buoc(dt);
    DAU.ve();
    return;
  }
  if (!tg.ta || !tg.L) return;
  const dau = document.body.classList.contains("o-dau");
  tg.dung = ban || dau || NhapVai.dangThoai() || $("nv-bang").open || $("choi-mang").open;
  tg.buoc(dt, dk.doc());
  for (const e of tg.vat) KHTran.vo(e.m, dongGio);
  if (ngua) {
    const t = tg.ta;
    Object.assign(ngua, { x: t.x, z: t.z, h: t.h, hd: t.hd, dangDi: t.dangDi });
    ngua.nhac = t.nhac;
    ngua.m.g.position.set(t.x, t.nhac || 0, t.z);
    ngua.m.g.rotation.y = t.h;
  }
  tg.ve();
  if (dau) return;
  nho.buoc();
  const g = tg.dung ? null : tg.gan,
    chu = g ? CHU[g.noi] || "Nói chuyện" : "";
  if (chu !== nutCu) {
    nutCu = chu;
    $("noi-nut").hidden = !chu;
    $("noi-nut").innerHTML = chu ? BT(g.noi === "trum" ? "danh" : "noi") + chu : "";
  }
  if (tg.dung) return;
  hoanDau -= dt;
  if ((demThu += dt) > 5) {
    demThu = 0;
    if ([...tg.vat].filter((e) => e.quai).length < (nhe ? 5 : 8)) thaQuai();
  }
  if ((demLuu += dt) > 8) {
    demLuu = 0;
    luu();
  }
  if (treo) {
    const c = dk.doc();
    if (c.x || c.y) {
      bao("Đã dừng Auto");
      tatTreo();
    } else {
      if ((demSan += dt) > 0.4) {
        demSan = 0;
        const q = quaiGan();
        if (q) {
          nho.dich([q.x, q.z]);
          tg.tuDi = true;
        }
      }
    }
  } else if (tg.tuDi) {
    if (!sanQuai()) return;
    if ((demSan += dt) > 0.4) {
      demSan = 0;
      const q = quaiGan();
      if (q) nho.dich([q.x, q.z]);
    }
  }
  if (tg.ta.bay || (hoanDau > 0 && !tg.tuDi)) return;
  for (const e of tg.vat)
    if (e.quai && Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z) < 0.5 + e.cao * 0.25) {
      gapQuai(e);
      return;
    }
}
