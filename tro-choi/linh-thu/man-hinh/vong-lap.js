// Linh Thú: vòng lặp.

let truoc = performance.now(),
  demThu = 0,
  demLuu = 0,
  nutCu = "",
  gioCu = "",
  demCu = null;
function khung(gio) {
  requestAnimationFrame(khung);
  const dt = Math.min(0.05, (gio - truoc) / 1000);
  truoc = gio;
  phong.buoc(dt);
  if (DAU.dang) {
    DAU.dang.buoc(dt);
    DAU.dang.ve();
    return;
  }
  if (!tg.ta || !tg.L) return;
  const dau = document.body.classList.contains("o-dau");
  tg.dung = ban || dau || NhapVai.dangThoai() || $("nv-bang").open || $("choi-mang").open;
  const lai = dk.doc();
  if (cau && !tg.dung) buocCau(dt, lai);
  tg.buoc(dt, lai);
  troiNgoai.buoc(dt, tg.ta.x, tg.ta.z);
  if (ngua) {
    const t = tg.ta;
    Object.assign(ngua, { x: t.x, z: t.z, h: t.h, hd: t.hd, dangDi: t.dangDi });
    ngua.nhac = t.nhac;
    ngua.m.g.position.set(t.x, t.nhac || 0, t.z);
    ngua.m.g.rotation.y = t.h;
  }
  const luc = Date.now(),
    dem = laDem(luc),
    chuGio = `${dem ? "☾" : "☀"} ${String(Math.floor(LTV.gio(luc))).padStart(2, "0")}:${String(Math.floor((luc / 1e4) % 6) * 10).padStart(2, "0")}${troiCu?.k ? " " + { nang: "Nắng", mua: "Mưa", cat: "Cát", tuyet: "Tuyết" }[troiCu.k] : ""}`;
  if (chuGio !== gioCu) {
    gioCu = chuGio;
    $("ban-nho").dataset.gio = chuGio;
    tg.dem(LTV.toiTroi(luc));
    if (!ban) xetTroi();
  }
  if (dem !== demCu && !dau) {
    if (demCu !== null) bao(dem ? "Đêm xuống, linh thú ban đêm bắt đầu ra cỏ" : "Trời sáng rồi, linh thú ban đêm về ngủ");
    demCu = dem;
  }
  tg.ve();
  if (dau) return;
  nho.buoc();
  let thu = null;
  const g = tg.dung ? null : tg.gan,
    chu = cau
      ? cau.t < cau.luc
        ? "Đang câu…"
        : "Giật!"
      : g
        ? g.dau
          ? "Đấu"
          : CHU[g.noi] || "Nói chuyện"
        : tg.dung
          ? ""
          : G.doi.length && (thu = thuGan())
            ? sauLung(thu)
              ? "Ném lén ×2"
              : "Ném ngọc"
            : huongNuoc()
              ? "Câu cá"
              : "";
  if (chu !== nutCu) {
    nutCu = chu;
    $("noi-nut").hidden = !chu;
    $("noi-nut").classList.toggle("giat", chu === "Giật!");
    $("noi-nut").innerHTML = chu ? BT(thu ? "ngoc" : !g || cau ? "nuoc" : g.dau || g.noi === "gym" ? "danh" : "noi") + chu : "";
  }
  if (tg.dung) return;
  hoanDau -= dt;
  if ((demThu += dt) > 5) {
    demThu = 0;
    if ([...tg.vat].filter((e) => e.hoang).length < (nhe ? 5 : 8)) thaThu();
  }
  if ((demLuu += dt) > 8) {
    demLuu = 0;
    luu();
  }
  if (hoanDau > 0 || tg.ta.bay) return;
  for (const e of tg.vat) {
    const d = Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z);
    if (e.hoang && !tg.tuDi && d < 0.5 + e.cao * 0.25) {
      gapThu(e);
      return;
    }
    if (e.dau && !e.thoi && d < 1.9 && G.doi.length && !G.ha.includes(G.vung + ":" + e.ten)) {
      dk.tha();
      dauSi(e);
      return;
    }
  }
}
