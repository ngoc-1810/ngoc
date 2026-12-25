// Pháo Mây: phát lại kịch bản.

const buocNhat = (o) => {
  const kb = [];
  PM.nhat(s, o, kb);
  kb.forEach(viec);
  return kb.length;
};
// Tiếng phụ nghe kèm tiếng nổ, cho mỗi loại đạn một chất riêng.
const TIENG_DAN = {
  ice_cream: "bang",
  crystal: "bang",
  gem_pink: "bang",
  pumpkin: "lua",
  hot_dog: "lua",
  rocket: "dat",
  meteor: "dat",
  durian: "dat",
  rice: "dat",
  taco: "doc",
  watermelon: "nuoc",
  grape: "nuoc",
  apple: "nuoc",
  coin: "tien",
  cake: "hoa",
  cupcake: "hoi",
  baguette: "chem",
  skewer: "chem",
  popcorn: "dat",
  egg: "dat",
  squid: "nuoc",
  noodle: "nuoc",
  cotton: "hoa",
  chili: "lua",
  cookie: "chem",
};
const TIENG_MAU = { lua: "lua", doc: "doc", chi: "manh" };
function viec(e) {
  const v = V.get(e.i),
    o = s.ng.find((x) => x.id === e.i);
  switch (e.k) {
    case "dan":
      dan.push({ e, t0: e.t, h: e.h, to: e.to, x: e.p[0], y: e.p[1], a: 0, j: 0 });
      break;
    case "ban":
      if (v) {
        v.pose = "ban";
        v.het = 26;
        v.giat = 11;
        v.goc = e.g;
        v.huong = e.h;
      }
      if (e.i === minh?.id) daNem++;
      Nhac.phat("ban", 0.9 + Math.random() * 0.25);
      break;
    case "no":
      if (e.ho) ve.khoet(e.x, e.y, e.ho);
      ve.no(e.x, e.y, e.r, e.l, e.h);
      Nhac.phat(e.r > 100 ? "noTo" : "no", 0.85 + Math.random() * 0.3);
      if (TIENG_DAN[e.h]) Nhac.phat(TIENG_DAN[e.h], 0.9 + Math.random() * 0.2);
      if (!camTuDo) {
        ve.cam.dx = e.x;
        ve.cam.dy = e.y - 40;
      }
      kich.nhin = 26;
      break;
    case "khoan":
      ve.khoet(e.x, e.y, e.ho);
      ve.tia(e.x, e.y, "#8a5c3c", 4, 3);
      break;
    case "nay":
      ve.tia(e.x, e.y, "#fff", 8, 3);
      Nhac.phat("trung", 1.5);
      break;
    case "mau":
      if (v) {
        v.hp = e.hp;
        v.ne = 13;
        v.pose = "dau";
        v.het = 24;
        if (e.l === "khien") v.khien = 0;
        ve.bay(v.x, v.y - (o?.R || 24) * 2.2, "-" + e.v, e.l);
        Nhac.phat(TIENG_MAU[e.l] || "trung");
        if (e.i === minh?.id) rungTay(e.v > 200 ? 60 : 25);
        // cộng dồn sát thương của cả loạt để thấy đòn nhiều viên đau tới đâu
        if (minh && o && o.phe !== minh.phe && kich) {
          kich.tong = (kich.tong || 0) + e.v;
          if (++kich.soTrung > 2) $("tong").textContent = `${kich.soTrung} phát trúng · ${kich.tong}`;
        }
      }
      break;
    case "hoi":
      if (v) {
        v.hp = e.hp;
        ve.bay(v.x, v.y - 60, "+" + e.v, "hoi");
        ve.tia(v.x, v.y - 30, "#8df08a", 12, 2.4);
        Nhac.phat("hoi");
      }
      break;
    case "chet":
      if (v) {
        v.hp = 0;
        v.pose = "chet";
        v.het = 999;
        ve.bay(v.x, Math.min(PM.H - 60, v.y - 80), e.vuc ? "Rơi vực!" : "Hạ gục!", "to");
        Nhac.phat("nga");
        // cú kết liễu: chiếu chậm lại một nhịp
        if (s.win !== null && !e.vuc && !kich.kb.slice(kich.i).some((x) => x.k === "chet")) kich.cham = 34;
      }
      break;
    case "dapdat":
      ve.dapDat(e.x, e.y, e.ho);
      Nhac.phat("dat", 1.3);
      break;
    case "dep":
      ve.bay(e.x, e.y - 118, e.ten, "dep");
      if (v) ve.bay(v.x, v.y - 90, "Nộ +10%", "chi");
      Nhac.phat("tien");
      break;
    case "roi":
      if (v) {
        v.x = e.x;
        v.yd = e.y;
      }
      break;
    case "toi":
      if (v) {
        if (e.day) v.x = e.x;
        else if (e.h) {
          v.x = e.x;
          v.huong = e.h;
        } else {
          v.x = e.x;
          v.y = e.y;
          ve.tia(e.x, e.y - 20, "#fff", 18, 4);
          Nhac.phat("truot");
          if (e.may) ve.bay(e.x, e.y - 100, "Mây cứu!", "khien");
        }
        v.yd = e.y;
      }
      break;
    case "dinh":
      if (v) {
        v[e.l] = 1;
        const c = e.l === "giamno" ? "Mất nộ" : D.TT[e.l]?.[0];
        if (c) {
          ve.bay(v.x, v.y - 100, c + "!", "khien");
          Nhac.phat(e.l === "bang" ? "bang" : "loi");
        }
      }
      break;
    case "no+":
      if (v) {
        ve.bay(v.x, v.y - 90, "Nộ +50%", "chi");
        ve.tia(v.x, v.y - 30, "#ff8a3c", 24, 4);
        Nhac.phat("tang");
      }
      break;
    case "soi":
      if (v) {
        ve.tia(v.x, v.y - 30, "#fff2b0", 34, 6);
        for (const k of ["lua", "doc", "cam", "troi", "yeu", "mu"]) v[k] = 0;
        for (const x of s.ng) if (x.phe !== e.phe && V.get(x.id)) V.get(x.id).an = 0;
        Nhac.phat("tang");
      }
      break;
    case "khien":
      if (v) {
        v.khien = 1;
        Nhac.phat("tang");
      }
      break;
    case "thung":
      thung.set(e.id, { ...e, yd: e.y, y: thung.get(e.id)?.y ?? -60 });
      if (e.y >= PM.H) thung.delete(e.id);
      break;
    case "hen":
      hen.set(e.id, { ...e, yd: e.y, y: hen.get(e.id)?.y ?? e.y });
      if (e.con <= 0 || e.y >= PM.H) hen.delete(e.id);
      else Nhac.phat("bam", 1.4);
      break;
    case "nhat":
      if (thung.delete(e.id) && v) {
        Object.assign(v, { hp: e.hp, khien: e.khien });
        ve.bay(e.x, e.y - 70, D.THUNG[e.l][0], "to");
        ve.tia(e.x, e.y - 20, D.THUNG[e.l][1], 26, 4);
        Nhac.phat("tang");
      }
      break;
    case "map":
      thung.clear();
      hen.clear();
      vet = null;
      ve.dungDat(e.map, PM.dungDat(e.map, e.hat), e.hat);
      ron(D.BAN_DO[e.map].ten);
      Nhac.nen(D.BAN_DO[e.map].nhac);
      break;
    case "song":
      if (v) Object.assign(chepTT(v, {}), { hp: e.hp, hien: e.hp, mat: 0, pose: "dung", het: 0 });
      break;
    case "sang":
      ve.tia(e.x, e.y, "#ffe27a", 16, 4);
      ve.bay(e.x, e.y - 20, "×1,5", "to");
      Nhac.phat("trung", 1.8);
      break;
    case "set":
      ve.set(e.x, e.y);
      Nhac.phat("dien");
      break;
    case "gio":
      ron("Lặng gió");
      datGio(0);
      break;
    case "do":
      if (v && !anKhuat(o)) ve.bay(v.x, v.y - 96, e.ten, "khien");
      break;
    case "pow":
      if (v) {
        ron(e.ten + "!", "pow");
        ve.canh(o);
        ve.tia(v.x, v.y - 30, "#ffd23f", 34, 6);
        Nhac.phat("rong");
        if (!camTuDo) {
          ve.cam.dx = v.x;
          ve.cam.dy = v.y - 60;
        }
      }
      break;
    case "dap":
      ve.rung(26);
      Nhac.phat("noTo", 0.8);
      break;
    case "ra":
      V.set(e.o.id, { ...hinhMoi(e.o), y: e.o.bay ? e.o.y : -80 });
      if (D.QUAI[e.o.quai]?.trum) {
        ron(e.o.ten + " xuất hiện!", "pow");
        Nhac.nen("trum");
        ve.cam.dx = e.o.x;
        ve.cam.dy = e.o.y - 80;
        kich.nhin = 60;
      }
      break;
    case "dot":
      ron(`Đợt ${e.v + 1}${s.che === "sinh" ? "" : "/3"}`);
      Nhac.phat("chuong");
      break;
    case "bo":
      if (v) ve.bay(v.x, v.y - 90, "Bỏ lượt");
      break;
  }
}
function chayKich(n) {
  const k = kich;
  n *= k.toc * (k.toi ? 1 : tua());
  if (k.cham > 0) {
    k.cham -= n;
    n *= 0.35;
  }
  k.t += n;
  while (k.i < k.kb.length && k.kb[k.i].t <= k.t) viec(k.kb[k.i++]);
  if (k.nhin > 0) k.nhin -= n;
  for (let i = dan.length - 1; i >= 0; i--) {
    const d = dan[i],
      u = (k.t - d.t0) / 3,
      j = Math.floor(u),
      p = d.e.p;
    if (j * 2 + 3 >= p.length) {
      dan.splice(i, 1);
      continue;
    }
    const f = u - j,
      x = p[j * 2] + (p[j * 2 + 2] - p[j * 2]) * f,
      y = p[j * 2 + 1] + (p[j * 2 + 3] - p[j * 2 + 1]) * f;
    d.a = Math.atan2(p[j * 2 + 3] - p[j * 2 + 1], p[j * 2 + 2] - p[j * 2]);
    d.j = j;
    d.x = x;
    d.y = y;
  }
  if (dan.length && !camTuDo && !(k.nhin > 0)) {
    ve.cam.dx = dan[0].x;
    ve.cam.dy = dan[0].y;
  }
  if (k.i >= k.kb.length && !dan.length && (k.du -= n) <= 0) {
    kich = null;
    $("tong").textContent = "";
    if (hang.length) nhanKich(hang.shift());
    else vaoLuot();
  }
}
