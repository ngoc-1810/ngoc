// Người chơi: máy quay xoay tự do quanh con vật, đi lại, tìm món ăn trước mặt, đánh hơi, lên giai đoạn, chết và sống tiếp.
const mq = { ngang: 0.6, doc: 0.22, xa: 1, x: 0, y: 0, z: 0, kc: 6, rung: 0, co: false };
const lenhT = { goc: null, v: 0, len: 0 };
const phim = new Set();
let hoiT = 0,
  hoiHoi = 0,
  monGan = null,
  timT = 0,
  luuT = 0,
  muiDs = [];
const rungMay = (k) => (mq.rung = Math.min(0.8, Math.max(mq.rung, k)));
const rungGan = (c, k) => tg.toi && rungMay(kep(k * (1 - xa2(c, tg.toi) / 45), 0, 0.6));

function dat0(c) {
  // máy quay đứng ngay sau lưng con vật
  Object.assign(mq, { ngang: c.goc + Math.PI, doc: 0.24, co: false });
}
function xoayMay(dx, dy, k = 0.0045) {
  mq.ngang = goc_(mq.ngang - dx * k);
  mq.doc = kep(mq.doc + dy * k * 0.8, -0.32, 1.35);
}
const mauNuoc = new T.Color();
let dangLan = false;
// Nhìn trong nước: chỉ thấy gần, mọi thứ ngả xanh, mặt nước ở trên đầu.
function duoiNuoc(co) {
  if (co) {
    mauNuoc.set(0x12545a).multiplyScalar(laDem() ? 0.35 : 1);
    scene.fog.color.copy(mauNuoc);
    scene.fog.near = 1;
    scene.fog.far = 24;
  }
  if (co === dangLan) return;
  dangLan = co;
  st.vom.visible = !co;
  scene.background = co ? mauNuoc : null;
  bien.material.side = co ? T.DoubleSide : T.FrontSide;
  bien.material.needsUpdate = true;
  if (co) hat.dat(null);
  else troiCu = ""; // trả lại sương và mưa theo trời
}
const vMat = new T.Vector3(),
  vNhin = new T.Vector3();
function buocMay(dt, c) {
  c.cs ||= Luat.chiSo(c);
  const co = c.cs.co,
    dinh = c.L.kt[4] * co,
    dai = (c.L.kt[1] + (ran(c) ? c.L.kt[2] * 0.5 : c.L.kt[2])) * co;
  const muon = (0.75 + dai * 0.62 + dinh * 0.75) * mq.xa * (innerWidth < innerHeight ? 1.35 : 1) * (c.bay ? 1.35 : 1);
  mq.kc = mq.co ? mq.kc + (muon - mq.kc) * Math.min(1, dt * 3) : muon;
  const y = c.y + Math.min(dinh * 0.72, caoCua(c) * 1.5) + 0.12,
    m = mq.co ? Math.min(1, dt * 14) : 1;
  mq.x += (c.x - mq.x) * m;
  mq.z += (c.z - mq.z) * m;
  mq.y += (y - mq.y) * Math.min(1, m * 0.7 + (mq.co ? 0 : 1));
  mq.co = true;
  const k = Math.cos(mq.doc) * mq.kc;
  vMat.set(mq.x + Math.sin(mq.ngang) * k, mq.y + Math.sin(mq.doc) * mq.kc, mq.z + Math.cos(mq.ngang) * k);
  // không chui xuống đất, không chìm dưới nước
  let ha = 0;
  for (let i = 1; i <= 4; i++) {
    const t = i / 4,
      h = Math.max(0.12, caoDat(tron(mq.x, vMat.x, t), tron(mq.z, vMat.z, t)) + 0.22 + 0.1 * co);
    ha = Math.max(ha, (h - tron(mq.y, vMat.y, t)) / t);
  }
  vMat.y += Math.max(0, ha);
  if (c.lan) {
    // lặn thì máy quay cũng ở dưới nước, chỗ cạn thì tiến sát con vật
    for (let t = 1; t > 0.2; t -= 0.15) {
      vMat.x = tron(mq.x, vMat.x, t);
      vMat.z = tron(mq.z, vMat.z, t);
      if (caoDat(vMat.x, vMat.z) < -0.9) break;
    }
    vMat.y = Math.min(Math.max(vMat.y, caoDat(vMat.x, vMat.z) + 0.25), -0.45);
  }
  duoiNuoc(!!c.lan);
  mq.rung = Math.max(0, mq.rung - dt * 1.6);
  const r = mq.rung ** 2 * 0.5 * (0.4 + co);
  camera.position.copy(vMat).add(vNhin.set(rd(-r, r), rd(-r, r), rd(-r, r)));
  vNhin.set(mq.x, mq.y + Math.max(0, ha) * 0.3, mq.z);
  camera.lookAt(vNhin);
  camera.near = Math.min(0.12, mq.kc * 0.04);
  if (DD.G.uGan) DD.G.uGan.value = mq.kc * 0.8; // lá nằm giữa máy quay và con vật thì tan bớt
}

const bam = (...ds) => ds.some((k) => phim.has(k));
const tuMay = { viec: null, nghi: 0, cha: null };
// Menu MIS "Tự đánh": mượn đầu óc thú máy trong một nhịp để lái con của mình.
function tuDanh(c, dt, o) {
  const ke = c.keDanhT > 0 && !c.keDanh?.chet ? c.keDanh : null;
  c.may = tuMay;
  c.anGi = null;
  if (ke && tuMay.viec?.m !== ke) biDanh(c, ke);
  const m = tuMay.viec?.k === "an" && tuMay.viec.m,
    truoc = m && m.thit;
  try {
    mayLai(c, dt, o);
  } finally {
    c.may = undefined;
  }
  if (m && truoc > m.thit) Mang.an(m, truoc - m.thit);
}
function nguoiSong(c, dt) {
  c.cs ||= Luat.chiSo(c);
  const o = lenhT;
  let x = (bam("KeyD", "ArrowRight") ? 1 : 0) - (bam("KeyA", "ArrowLeft") ? 1 : 0),
    y = (bam("KeyS", "ArrowDown") ? 1 : 0) - (bam("KeyW", "ArrowUp") ? 1 : 0),
    chay = bam("ShiftLeft", "ShiftRight"),
    nhe = false;
  if (y > 0 || (canDi && (canDi.x || canDi.y))) tg.tuChay = false;
  if (tg.tuChay && !y) {
    y = -1;
    chay = true;
  }
  if (canDi && !x && !y) {
    x = canDi.x;
    y = canDi.y;
    chay = canDi.chay || canDi.khoa;
    nhe = canDi.nhe;
  }
  const di = Math.hypot(x, y) > 0.1;
  if (chay && c.suc < 1) c.het = true; // kiệt sức: phải thở một lúc mới chạy lại được
  if (c.suc > 14) c.het = false;
  if (MIS.bat("suc")) {
    c.suc = c.cs.suc;
    c.het = false;
  }
  chay &&= !c.het;
  o.goc = null;
  o.v = 0;
  o.len = 0;
  o.lan = c.muonLan;
  if (di) {
    o.goc = goc_(mq.ngang + Math.PI - Math.atan2(x, -y));
    o.v = chay ? c.cs.chay : nhe ? c.cs.di : tron(c.cs.di, c.cs.chay, 0.42);
    if (c.an || c.nghi) {
      c.an = 0;
      c.nghi = false;
    }
  }
  if (c.bay) {
    o.len =
      (bam("Space") ? 1 : 0) - (bam("KeyC") ? 1 : 0) ||
      (di ? kep((0.2 - mq.doc) * 1.7, -1, 1) * (mq.doc > 0.12 && mq.doc < 0.3 ? 0 : 1) : 0);
    if (nutBay.len) o.len = 1;
    if (c.suc < 1) o.len = -0.7;
    if (!di) {
      o.v = 0;
      o.goc = null;
    }
  }
  if (tg.toc) o.v *= tg.toc;
  const ho = MIS.bat("tuDanh") && !di;
  if (ho) tuDanh(c, dt, o);
  else if (c.an && !c.anGi) c.an = 0; // vừa tắt Tự đánh lúc đang ăn
  if (c.chet) return;
  // ăn, uống đang dở
  if (c.an && c.anGi) {
    const g = c.anGi;
    if (g.k === "uong") {
      if (g.man && !Luat.he(c, "man", 0)) {
        c.khat = Math.max(0, c.khat - 5 * dt);
        if (!g.nhac) {
          g.nhac = 1;
          bao("Nước biển mặn, càng uống càng khát. Tìm sông hoặc hồ.");
        }
      } else Luat.uong(c, dt);
      if (c.khat >= 100) thoiAn(c);
    } else if (g.k === "xac") {
      const kg = Luat.anMon(c, g.o.L.nhom, dt, g.o.thit);
      g.o.thit -= kg;
      Mang.an(g.o, kg);
      if (g.o.thit <= 0.05 || c.doi >= 100) thoiAn(c);
    } else {
      Luat.anMon(c, g.mon, dt);
      if (g.k === "qua") {
        anQua(g.o, dt);
        if (!g.o.con) thoiAn(c);
      }
      if (c.doi >= 100) thoiAn(c);
    }
    if ((c.nhaiT = (c.nhaiT || 0) - dt) < 0) {
      c.nhaiT = 0.55;
      Tieng3.phat(g.k === "uong" ? "uong" : "nhai", c);
    }
  }
  c.trongLa = timT <= 0 ? coLa(c) : c.trongLa;
  const viec = Luat.song(c, dt, {
    chay: (ho ? o.v > c.cs.chay * 0.9 : chay && di) && c.v > c.cs.chay * 0.5 && !c.bay ? 0.9 : 0,
    nghi: c.nghi,
    boi: c.boi,
    lan: c.lan,
    bay: c.bay && (o.v > 0 || o.len > 0),
    doi: daoNay().doi,
    mua: tg.mua > 0,
    nhanh: (MIS.bat("lonNhanh") ? 20 : 1) * (trongDiCu(c) ? 1.5 : 1),
  });
  if (MIS.bat("no")) c.doi = c.khat = 100;
  if (MIS.bat("batTu")) {
    c.mau = c.cs.mau;
    c.chay = c.doc = c.gay = 0;
    c.tho = 100;
  }
  c.tuoi += dt;
  c.keDanhT = Math.max(0, (c.keDanhT || 0) - dt);
  if (viec.includes("doan")) lenDoan(c);
  if (viec.includes("lao")) thanhLao(c);
  if (viec.includes("chet") && !MIS.bat("batTu")) return chetDi(c, c.keDanhT > 0 ? c.keDanh : null);
  // con vật nhìn theo hướng máy quay khi đứng yên
  c.nhin = tg.dichT > 0 && tg.dich && !tg.dich.chet && xa2(tg.dich, c) < 25 ? tg.dich : null;
  c.nhinGoc =
    c.nhin || c.chet
      ? null
      : {
          ngang: kep(goc_(mq.ngang + Math.PI - c.goc), -1.1, 1.1) * (Math.abs(goc_(mq.ngang + Math.PI - c.goc)) > 2.4 ? 0 : 1),
          doc: kep((mq.doc - 0.24) * 0.6, -0.5, 0.3),
        };
  buocCon(c, dt, o);
  if (c.chet) return;
  buocDoiSong(c, dt);
  if (c.muonLan && (c.tho <= 0 || !c.boi)) {
    c.muonLan = false;
    if (c.boi) bao("Hết hơi, phải ngoi lên thở");
  }
  if ((timT -= dt) <= 0) {
    timT = 0.2;
    monGan = timMon(c);
  }
  hoiT = Math.max(0, hoiT - dt);
  hoiHoi = Math.max(0, hoiHoi - dt);
  tg.dichT = Math.max(0, (tg.dichT || 0) - dt);
  if ((luuT += dt) > 8) {
    luuT = 0;
    ghiLuu();
  }
  canhBao(c);
}
let nhacT = {};
const nhacDau = () => {
  if (tg.luc < (nhacT.dau || 0)) return;
  nhacT.dau = tg.luc + 120;
  bao("Dấu chân quanh đây sáng lên. Màu đỏ là của thú dữ.", 4);
};
function canhBao(c) {
  const nhac = (k, dk, chu) => {
    if (dk && tg.luc > (nhacT[k] || 0)) {
      nhacT[k] = tg.luc + 60;
      bao(chu);
    }
  };
  nhac("khat", c.khat < 25, "Khát nước. Bấm Đánh hơi để tìm sông hồ.");
  nhac("doi", c.doi < 25, "Đói bụng. Bấm Đánh hơi để tìm món ăn.");
  nhac("boi", c.boi && !c.L.boi && c.suc < 30, "Sắp kiệt sức, bơi vào bờ ngay kẻo chết đuối.");
  nhac("gay", c.gay > 0 && c.gay < 38, "Chân đang gãy, chạy chậm một nửa. Nằm nghỉ thì lành nhanh gấp ba.");
  nhac("chay", c.chay > c.cs.mau * 0.008, "Đang chảy máu. Đứng yên hoặc nằm nghỉ cho cầm máu.");
}

// Món ăn, nước uống ngay trước mõm. Món đang thiếu được ưu tiên.
function timMon(c) {
  const L = c.L,
    co = c.cs.co,
    s = Math.sin(c.goc),
    k = Math.cos(c.goc),
    t = (ran(c) ? 0.3 : L.kt[1] * 0.75) * co,
    x = c.x + s * t,
    z = c.z + k * t,
    ra = [];
  if (c.bay) {
    // đang bay sát mặt nước thì chộp được cá
    if (c.y > 3.5) return null;
  }
  const tam = 0.8 + 0.9 * co * Math.min(2.2, L.kt[1] * 0.5),
    an = (m) => Luat.anDuoc(c.loai, m),
    thieu = (m) => (L.mon.includes(m) ? 100 * (1 - (c.mon[m] || 0) / Luat.NHO_MON) : 5) * (c.doi > 96 ? 0.1 : 1);
  for (const b of tg.con)
    if (b.chet && b.thit > 0.05 && !b.chim && b.loai !== c.loai && an(b.L.nhom) && cachThan(x, z, b) < tam)
      ra.push({ k: "xac", o: b, mon: b.L.nhom, chu: "Ăn thịt " + b.L.ten, u: 60 + thieu(b.L.nhom) + (100 - c.doi) });
  if (an("ca"))
    for (const d of dan)
      if (d.con > 0 && Math.hypot(d.x - x, d.z - z) < 3.2 + tam)
        ra.push({ k: "ca", o: d, mon: "ca", chu: "Bắt cá", u: 50 + thieu("ca") + (100 - c.doi) });
  if (!c.bay) {
    const h = caoDat(x + s * 0.3, z + k * 0.3),
      n = c.boi || h < -0.03 ? DH.nuoc(x, z, Math.min(h, -0.1)) : null;
    if (n && c.khat < 97)
      ra.push({
        k: "uong",
        man: n === "man",
        chu: n === "man" ? "Uống nước mặn" : "Uống nước",
        u: (n === "man" ? 0 : 40) + (100 - c.khat) * 2,
      });
    if (L.an !== "thit" && !c.boi && c.doi < 99) {
      const g = { duong: 0, qua: 0, la: 0 };
      for (const o of quanh(x, z)) {
        const d = Math.hypot(o.x - x, o.z - z);
        if (o.k === "duong" && d < o.tam + tam) g.duong = o;
        if (o.k === "qua" && o.con > 0 && d < o.tam + tam) g.qua = o;
        if (o.k === "cay" && L.kt[4] * co > 1.2 && d < o.r + tam + 1.2) g.la = o;
      }
      for (const m in g)
        if (g[m]) ra.push({ k: m, o: g[m], mon: m, chu: "Ăn " + MON[m].toLowerCase(), u: 20 + thieu(m) + (100 - c.doi) * 0.6 });
      if (h > 0.3 && DH.dong(x, z) > 0.4) ra.push({ k: "co", mon: "co", chu: "Ăn cỏ non", u: 10 + thieu("co") + (100 - c.doi) * 0.6 });
    }
  }
  return ra.sort((a, b) => b.u - a.u)[0] || null;
}
const thoiAn = (c) => {
  c.an = 0;
  c.anGi = null;
  timT = 0;
};
function batAn() {
  const c = tg.toi,
    g = monGan;
  if (!c || c.chet || c.don) return;
  if (c.an) return thoiAn(c);
  if (!g) return bao("Chưa có gì để ăn hay uống ở đây. Bấm Đánh hơi để tìm.");
  c.nghi = false;
  if (g.k === "ca") {
    g.o.con = 0;
    g.o.cho = 45;
    toe(g.o.x, g.o.z, 9);
    c.don = { k: { kieu: "don", dt: "can", x: 0, chinh: 1 }, t: 0, T: 0.6, trung: new Set(), lan: 0 };
    Luat.anMon(c, "ca", 2.6);
    if (c.doi > 96) banNang("no");
    Tieng3.phat("toe", c);
    monGan = null;
    return bao("Bắt được cá");
  }
  if (g.k === "xac" && c.bay) haCanh(c);
  c.an = 1;
  c.anGi = g;
  c.ngoi = false;
}
function batNghi() {
  const c = tg.toi;
  if (c.bay || c.boi || c.don) return bao("Xuống đất đã rồi mới nằm được");
  c.nghi = !c.nghi;
  c.an = 0;
  c.ngoi = false;
  if (c.nghi) bao("Nằm nghỉ: hồi máu nhanh gấp ba");
}
function batNap() {
  const c = tg.toi;
  if (c.bay) return;
  if (c.boi && c.L.lan) {
    if (!c.muonLan && c.sau < c.L.kt[4] * c.cs.co + 0.3) return bao("Nước ở đây cạn quá, ra chỗ sâu hơn mới lặn được");
    c.muonLan = !c.muonLan && c.tho > 15;
    return toe(c.x, c.z, 5);
  }
  c.ngoi = !c.ngoi;
  c.nghi = false;
}
function batBay() {
  const c = tg.toi;
  if (!c.L.bay) return;
  if (c.bay) {
    if (c.y - caoDat(c.x, c.z) < 4 && c.sau <= 0) haCanh(c);
    else bao("Nhìn xuống và bay thấp lại để đáp");
  } else if (!catCanh(c)) bao("Hết sức, nghỉ một lúc rồi hãy bay");
}
function batNhay() {
  const c = tg.toi;
  if (c.nhayV || c.boi || c.don || c.choang > 0 || c.biQuan > 0) return;
  if (ran(c)) return bao("Loài rắn không nhảy được");
  if (c.gay > 0) return bao("Chân đang gãy, chưa nhảy được");
  if (c.suc < 8) return bao("Hết sức, nghỉ một lúc rồi hãy nhảy");
  c.suc -= 8;
  c.nhayV = 1;
  c.vy = Luat.nhay(c);
  c.nghi = c.ngoi = false;
  c.an = 0;
  Tieng3.phat("vut", c);
}
function dungKy(i) {
  const c = tg.toi;
  if (!c || c.chet) return;
  if (MIS.bat("hoi")) c.hoi = [0, 0, 0];
  const loi = raDon(c, i, i >= 0 && ["phun", "quan"].includes(c.L.ky[i].kieu) && tg.dichT > 0 ? tg.dich : undefined);
  if (loi && i >= 0) bao(loi);
}

// Đánh hơi: 9 giây thấy hướng tới nước, món ăn, bạn cùng loài và thú dữ.
function danhHoi() {
  const c = tg.toi;
  if (hoiHoi > 0 || c.chet) return;
  hoiHoi = 3;
  hoiT = 9;
  const r = 130 * Luat.he(c, "mui"),
    L = c.L;
  muiDs = [];
  // Cả đàn đứng gần nhau thì gộp vào một nhãn. Trả về 1 nếu là nhãn mới.
  const them = (loai, chu, o, xa = Math.hypot(o.x - c.x, o.z - c.z)) => {
    const cu = o.L && !o.chet && muiDs.find((m) => m.loai === loai && m.o.loai === o.loai && !m.o.chet && xa2(m.o, o) < 40);
    if (cu) {
      cu.so++;
      cu.chu = `${chu} ×${cu.so}`;
      return 0;
    }
    muiDs.push({ loai, chu, o, xa, so: 1 });
    return 1;
  };
  if (tg.chua && !tg.chua.chet && tg.con.includes(tg.chua)) them("du", "Thú chúa " + tenCon(tg.chua), tg.chua);
  if (c.lon < 0.6 && !DH.trongTru(c.x, c.z)) {
    const [x, z] = [...DH.TRU].sort((a, b) => Math.hypot(a[0] - c.x, a[1] - c.z) - Math.hypot(b[0] - c.x, b[1] - c.z))[0];
    them("tru", "Chỗ trú", { x, z });
  }
  if (tg.diCu && !trongDiCu(c)) them("la", "Vùng di cư", tg.diCu);
  const n = timNuoc(c.x, c.z, 320);
  if (n) them("nuoc", "Nước ngọt", n);
  const ds = tg.con.filter((b) => b !== c && b.cs && !b.lan && !b.chua && xa2(b, c) < r).sort((a, b) => xa2(a, c) - xa2(b, c));
  let moi = 0,
    du = 0,
    ban = 0;
  for (const b of ds) {
    if (b.chet) {
      if (b.thit > 0.05 && !b.chim && Luat.anDuoc(c.loai, b.L.nhom) && b.loai !== c.loai) them("moi", "Xác " + b.L.ten, b);
    } else if (b.theo === c || b.may?.riengTu) continue;
    else if (b.loai === c.loai) {
      if (ban < 2 || muiDs.some((m) => m.loai === "ban")) ban += them("ban", b.L.ten, b);
    } else if (b.L.an !== "co" && manh(b) > manh(c) * 0.9) {
      if (du < 3) du += them("du", b.L.ten, b);
    } else if (L.an !== "co" && Luat.anDuoc(c.loai, b.L.nhom) && manh(b) < manh(c) * 1.2) {
      if (moi < 4) moi += them("moi", b.L.ten, b);
    }
  }
  if (Luat.anDuoc(c.loai, "ca")) {
    const d = dan.filter((q) => q.con > 0).sort((a, b) => xa2(a, c) - xa2(b, c))[0];
    if (d && xa2(d, c) < r * 2) them("moi", "Đàn cá", d);
  }
  if (L.an !== "thit") {
    const gan = {};
    for (const o of buiQua)
      if (o.con > 0) {
        const d = xa2(o, c);
        if (d < (gan.d || r * 1.5)) Object.assign(gan, { d, o });
      }
    if (gan.o) them("la", "Bụi quả", gan.o);
    if (L.mon.includes("co") && DH.dong(c.x, c.z) < 0.5) {
      let m = null;
      for (let q = 10; q < 330 && !m; q += 12)
        for (let i = 0; i < 14 && !m; i++) {
          const x = c.x + Math.cos(i * 0.449) * q,
            z = c.z + Math.sin(i * 0.449) * q;
          if (DH.dong(x, z) > 0.7 && caoDat(x, z) > 0.4) m = { x, z };
        }
      if (m) them("la", "Đồng cỏ", m);
    }
    if (L.mon.includes("duong")) {
      let m = null,
        dm = 1e9;
      for (const o of quanh(c.x, c.z))
        if (o.k === "duong") {
          const d = xa2(o, c);
          if (d < dm) {
            dm = d;
            m = o;
          }
        }
      if (m) them("la", "Dương xỉ", m);
    }
  }
  Tieng3.phat("ngui", c);
  nhacDau();
}

// ---------- Lớn lên, chết, đời sau ----------
const THUONG_DOAN = [0, 35, 60, 100]; // hổ phách mỗi lần lên giai đoạn
function lenDoan(c) {
  const g = Luat.giaiDoan(c.lon);
  c.cho = (c.cho || 0) + 1; // số lần còn được chọn đột biến
  KhoDo.cong(thuong(THUONG_DOAN[g]));
  Tieng3.keu(c, 1);
  c.gamT = 1.4;
  bao(`Lên ${Luat.GIAI_DOAN[g].ten}!${c.L.ky[g] ? ` Mở kỹ năng ${c.L.ky[g].ten}` : " Mạnh thêm 10%, được làm tổ"}`, 5);
  if (g > 2) ghiKyLuc(c);
  ghiLuu();
  hienDotBien();
}
function thanhLao(c) {
  c.cho = (c.cho || 0) + 1;
  KhoDo.cong(thuong(130));
  Tieng3.keu(c, 1);
  c.gamT = 1.4;
  bao("Thành Lão làng! To khoẻ nhất đời, được chọn thêm một đột biến.", 6);
  ghiKyLuc(c);
  ghiLuu();
  hienDotBien();
}
function lamTo() {
  const c = tg.toi;
  if (Luat.giaiDoan(c.lon) < 3) return bao("Thành Đầu đàn mới làm tổ được");
  if (c.to) return bao("Bạn đã có tổ rồi");
  if (c.doi < 40) return bao("Ăn no hơn đã (cần ít nhất 40 độ no)");
  if (c.sau > 0 || c.bay) return bao("Tìm chỗ đất khô");
  c.doi -= 30;
  c.to = true;
  thaConCai(2);
  bao("Hai con non đã nở và sẽ đi theo bạn", 5);
  banNang("to");
  ghiLuu();
  capNhatNut();
}
function thaConCai(n, c = tg.toi) {
  if (Mang.khach) return Mang.lamTo(); // chủ phòng nuôi hộ
  for (let i = 0; i < n; i++) {
    const b = themCon(c.loai, 0.06, c.x + rd(-2, 2), c.z + rd(-2, 2), {
      dan: -1,
      theo: c,
      may: { viec: null, nghi: 0.5, cha: null, riengTu: 1 },
    });
    b.dot = [];
  }
}
function toiChet(ai) {
  tg.che = "chet";
  tg.chetT = 0;
  tg.keGiet = ai;
  const c = tg.toi;
  // con nối dõi được lưu ngay lúc này, lỡ đóng trang trước khi bấm nút cũng không mất
  tg.noiDoi =
    c.to || Luat.giaiDoan(c.lon) >= 3 ? Object.assign(Luat.doiSau(c, Math.random), { doi_: c.doi_ + 1, x: c.x, z: c.z, dao: c.dao }) : null;
  if (tg.noiDoi) luuCon(tg.noiDoi);
  else xoaLuu();
  document.exitPointerLock?.();
  canDi?.tha();
}
function hienChet() {
  const c = tg.toi,
    g = Luat.giaiDoan(c.lon),
    con = tg.noiDoi,
    tien = thuong(7 + c.tuoi / 36 + c.ha * 1.3 + g * 8 + c.gia * 20);
  const vuot = ghiKyLuc(c);
  KhoDo.cong(tien);
  const ly = tg.keGiet
    ? `Bị ${tenCon(tg.keGiet)} hạ gục`
    : tg.luc - tg.vuaNga < 5
      ? "Ngã chết"
      : c.boi && c.suc <= 0
        ? "Chết đuối"
        : c.khat <= 0
          ? "Chết khát"
          : c.doi <= 0
            ? "Chết đói"
            : c.doc > 0
              ? "Trúng độc quá nặng"
              : "Mất máu quá nhiều";
  $("chet-ly").textContent = ly;
  $("chet-so").innerHTML = [
    ["Đời thứ", c.doi_],
    ["Sống được", phutGiay(c.tuoi) + (vuot.includes("lau") ? ", kỷ lục mới" : "")],
    ["Lớn tới", c.gia >= 1 ? "Lão làng" : Luat.GIAI_DOAN[g].ten],
    ["Đã hạ", c.ha + " con" + (c.ha && vuot.includes("ha") ? ", kỷ lục mới" : "")],
    ["Bản năng đã xong", c.bx || 0],
    ["Nhận được", KhoDo.chu(tien)],
  ]
    .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
    .join("");
  $("chet-tiep").textContent = con ? "Sống tiếp bằng con của mình" : "Nở lại từ trứng";
  $("chet-tiep").onclick = () => {
    $("chet").hidden = true;
    vaoDoi(con || Object.assign(Luat.taoCon(c.loai, 0), { doi_: 1, dao: c.dao }));
  };
  $("chet-mo").textContent = con
    ? "Con của bạn lớn sẵn 15% và giữ một đột biến của bạn."
    : "Lên Đầu đàn rồi làm tổ thì đời sau được sống tiếp bằng con của mình.";
  $("chet").hidden = false;
  $("hud").hidden = true;
  $("touch").hidden = true;
  $("chet-tiep").focus();
}
const phutGiay = (s) => `${Math.floor(s / 60)} phút ${Math.floor(s % 60)} giây`;

// Bắt đầu hoặc tiếp tục một đời. con: kết quả Luat.taoCon, Luat.doiSau hoặc bản lưu.
function vaoDoi(con) {
  const L = LOAI[con.loai];
  if (tg.toi) boCon(tg.toi);
  tg.toi = null;
  let cho = Number.isFinite(con.x) && Number.isFinite(con.z) ? [con.x, con.z] : null;
  const ban = !cho && Mang.banGan();
  for (let i = 0; ban && !cho && i < 40; i++) {
    // chơi cùng bạn: nở gần một người bạn cho dễ gặp nhau
    const a = rd(0, 6.283),
      q = [ban.x + Math.cos(a) * rd(8, 30), ban.z + Math.sin(a) * rd(8, 30)];
    if (caoDat(...q) > 0.3) cho = q;
  }
  if (!cho && con.lon < 0.01 && L.nhom !== "bo") {
    // mới nở thì ở trong một chỗ trú vắng thú dữ
    const vang = DH.TRU.filter(([x, z]) => !tg.con.some((b) => !b.chet && b.L.an !== "co" && Math.hypot(b.x - x, b.z - z) < 35));
    if (vang.length) cho = lay1(vang).map((v) => v + rd(-1, 1));
  }
  if (!cho || caoDat(...cho) < 0.2) {
    // chỗ nở: gần nước ngọt, đúng vùng của loài, không có thú dữ kề bên
    for (let i = 0; i < 60; i++) {
      const q = choTha(L, 0);
      if (!q || caoDat(...q) < 0.3) continue;
      cho = q;
      if (timNuoc(q[0], q[1], 70) && !tg.con.some((b) => !b.chet && b.L.an !== "co" && Math.hypot(b.x - q[0], b.z - q[1]) < 45)) break;
    }
  }
  cho ||= [120, 60];
  const c = themCon(con.loai, con.lon, cho[0], cho[1]);
  for (const k of ["dot", "mau", "suc", "doi", "khat", "mon", "tuoi", "ha", "doi_", "cho", "to", "gay", "gia", "dao", "bx", "bn"])
    if (con[k] !== undefined) c[k] = con[k];
  Object.assign(c, { tuoi: c.tuoi || 0, ha: c.ha || 0, doi_: c.doi_ || 1, kim: Mang.co ? 1 : KhoDo.kim("loai", c.loai), may: null });
  c.da = daCua(c.loai);
  c.dao ||= daoChon();
  c.cs = Luat.chiSo(c);
  c.mau = Math.min(c.mau, c.cs.mau);
  Object.assign(tg, { toi: c, che: "choi", dich: null, dichT: 0, dung: false, tuChay: false });
  boChua();
  keuT = 0;
  Object.assign(doiSong, { san: null, demCu: laDem() });
  if (Number.isFinite(con.gio)) tg.gio = con.gio;
  hoiT = 0;
  nhacT = {};
  monGan = null;
  muiDs = [];
  dat0(c);
  if (c.to) thaConCai(2);
  $("dau").hidden = true;
  $("chet").hidden = true;
  $("hud").hidden = false;
  $("touch").hidden = false;
  document.body.classList.toggle("ran", ran(c));
  capNhatNut();
  ghiLuu();
  bao(
    c.lon < 0.01
      ? `Bạn vừa nở. Làm theo dòng Bản năng ở góc trái để biết nên làm gì trước.`
      : `Đời thứ ${c.doi_}, ${L.ten} ${Luat.GIAI_DOAN[Luat.giaiDoan(c.lon)].ten.toLowerCase()}`,
    5,
  );
  if (c.cho > 0) hienDotBien();
}
