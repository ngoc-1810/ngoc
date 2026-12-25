// Pháo Mây: vòng chạy.

let truoc = performance.now(),
  guiHoi = 0;
function khung(nay) {
  requestAnimationFrame(khung);
  const dt = Math.min(0.05, (nay - truoc) / 1000);
  truoc = nay;
  if (!s) return;
  const n = dt * 60;
  phong.buoc(dt);
  if (tRon > 0 && (tRon -= dt) <= 0) $("bang-ron").className = "";
  if (kich) chayKich(n);
  else if (het > 0) {
    if ((het -= dt) <= 0) chayDemo();
  } else if (s.win === null) {
    if (may && (demo || phong.net || !$("nv-bang").open)) luotMay(dt);
    if (luotToi()) {
      const v = V.get(minh.id),
        h = dangDi();
      v.pose = "dung";
      if (h && !dangGiu && !keo?.ngam) {
        if (PM.buocDi(dat, minh, h)) {
          if (buocNhat(minh)) veDuoi();
          v.pose = "di";
          camTuDo = 0;
        }
        v.x = minh.x;
        v.yd = minh.y;
        v.huong = minh.huong;
        if (!camTuDo) nhin(minh);
        $("di-con").querySelector("i").style.width = (Math.max(0, minh.di) / PM.quangDi(minh)) * 100 + "%";
      }
      const g = (giu.has("len") ? 1 : 0) - (giu.has("xuong") ? 1 : 0);
      if (g) datGoc(goc + g * dt * 34);
      if (dangGiu) {
        lucNay += chieuLuc * dt * 46;
        if (lucNay >= 100) {
          lucNay = 100;
          chieuLuc = -1;
        }
        if (lucNay <= 0) {
          lucNay = 0;
          chieuLuc = 1;
        }
      }
      document.body.classList.toggle("giu-luc", dangGiu);
      $("luc").querySelector("i").style.width = lucNay + "%";
    }
    if (s.che !== "thu" && (phong.net || !$("nv-bang").open)) dongHo -= dt;
    const o = PM.nguoiDi(s); // một mình thì mở bảng là dừng giờ
    if (dongHo <= 0 && luotToi()) {
      if (dangGiu || (keo?.ngam && lucNay)) banNgay(lucNay);
      else boNgay();
    } else if (dongHo < -8 && !khach && o?.chu && o !== minh) thucHien(PM.boLuot(s, dat)); // bạn kia đứt mạng hoặc bỏ máy
    if (daBan?.gui && (daBan.t += dt) > 2.5) {
      daBan.t = 0;
      daBan.gui();
    }
    if (khach && treLan && treLan > s.lan && (guiHoi += dt) > 3) {
      guiHoi = 0;
      phong.gui(chuPhong(), { k: "xin" });
    }
    if (camTuDo > 0 && !keo) camTuDo -= dt;
  }
  for (const o of s.ng) {
    const v = V.get(o.id);
    if (!v) continue;
    if (v.y !== v.yd) {
      if (v.yd > v.y + 3) {
        v.vy = Math.min(22, v.vy + 0.7 * n);
        v.y = Math.min(v.yd, v.y + v.vy * n);
      } else {
        v.y = v.yd;
        v.vy = 0;
      }
    } else v.vy = 0;
    if (v.het > 0 && (v.het -= n) <= 0) v.pose = "dung";
    const q = PM.co(dat, v.x, v.y) && !o.bay ? 1 : 0;
    let a = 0;
    if (q) {
      const m = (x) => {
        let y = v.y - 14;
        while (y < v.y + 16 && !PM.co(dat, x, y)) y++;
        return y;
      };
      a = Math.atan2(m(v.x + 13) - m(v.x - 13), 26);
    }
    v.nghieng = (v.nghieng || 0) + (Math.max(-0.5, Math.min(0.5, a)) - (v.nghieng || 0)) * 0.2;
  }
  $("dong-ho").textContent = s.che === "thu" ? Math.max(0, s.dan) : kich ? "" : Math.max(0, Math.ceil(dongHo)); // Thử tài: số phát còn lại
  $("dong-ho").classList.toggle("gap", !kich && dongHo < 6);
  for (const c of [...thung.values(), ...hen.values()]) if (c.y < c.yd) c.y = Math.min(c.yd, c.y + 5 * n);
  let ngam = null;
  if (luotToi()) {
    const vk = D.SUNG[minh.vk],
      r = PM.thu(s, dat, minh, vk, goc, lucNay ? Math.max(8, lucNay) : minh.lucTruoc || 60, {
        diem: true,
        gio: MIS.bat("ngam"),
        max: MIS.bat("ngam") ? 420 : lucNay ? 80 : 40,
      });
    ngam = r.ds;
  }
  ve.ve(
    {
      ng: s.ng,
      V,
      cot,
      dan,
      ngam,
      thung,
      hen,
      truoc: luotToi() ? truocDay : null,
      vet: luotToi() ? vet : null,
      luot: kich || s.win !== null ? -1 : s.luot,
      toi: minh?.id,
      mu: !!(minh && V.get(minh.id)?.mu > 0 && minh.hp > 0),
      phe: minh ? minh.phe : 0,
      keo: keo?.ngam && lucNay ? { luc: lucNay, truoc: minh.lucTruoc, dai: keoHet() } : null,
      gio: s.gio,
      tam: luotToi() ? keoHet() : 0,
      le: demo ? 0 : $("duoi").hidden ? 0 : $("duoi").offsetHeight,
    },
    dt,
  );
}
