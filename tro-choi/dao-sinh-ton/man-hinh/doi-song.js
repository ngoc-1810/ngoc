// Những điều một con thú muốn và làm trong đời: bản năng, tắm bùn, kêu gọi đồng loại, nhìn đêm, gặp thú chúa. Cùng với mức khó, màu da và kỷ lục ở màn chọn loài.
const docO = (k) => {
  try {
    const o = JSON.parse(localStorage.getItem(k));
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
};
const ghiO = (k, o) => {
  try {
    localStorage.setItem(k, JSON.stringify(o));
  } catch {
    /* máy cấm lưu */
  }
};
const daoNay = () => (!Mang.co && Object.hasOwn(DAO, tg.toi?.dao ?? "") ? DAO[tg.toi.dao] : DAO.hoang); // chơi chung thì ai cũng như ai
const thuong = (n) => Math.round(n * daoNay().thuong);
const tenCon = (c) => c.L.ten + (c.chua ? " Sẹo" : "");
// Con chưa trưởng thành nằm trong chỗ trú thì thú dữ không thấy, trừ khi vừa ra đòn.
const duocTru = (c) => c.lon < 0.6 && DH.trongTru(c.x, c.z) && !(c.loRa > tg.luc);

// ---------- Bản năng ----------
const boiBN = () => ({ mang: Mang.co, dem: tg.gio > 15 });
const chuBN = (b) => BAN_NANG[b.k].ten + (BAN_NANG[b.k].can > 1 ? ` (${Math.floor(b.n)}/${BAN_NANG[b.k].can})` : "");
function doiBanNang(c) {
  Luat.banNangMoi(c, Math.random, boiBN());
  ghiLuu();
}
function banNang(k, n = 1, dat = false) {
  const c = tg.toi;
  if (!c || c.chet) return;
  const tien = Luat.ghiBanNang(c, k, n, dat);
  if (!tien) return;
  KhoDo.cong(thuong(tien));
  const len = Luat.lonThem(c);
  doiBanNang(c);
  if (len) lenDoan(c);
  else bao(`Xong bản năng, lớn thêm một chút. Tiếp theo: ${chuBN(c.bn).toLowerCase()}`, 5);
}

// ---------- Mỗi nhịp ----------
const doiSong = { t: 0, san: null, tim: 0, demCu: false };
function buocDoiSong(c, dt) {
  if (!c.bn) doiBanNang(c);
  if (c.an && c.anGi)
    if (c.anGi.k === "uong") !c.anGi.man && c.khat > 96 && banNang("uong");
    else if (c.doi > 96) banNang("no");
  if (c.bn.k === "di") banNang("di", Math.abs(c.v) * dt);
  // nằm nghỉ ở chỗ đất bùn
  if (c.nghi && c.bun < 150 && dangBun(c)) {
    if ((c.bunT = (c.bunT || 0) + dt) > 4) {
      c.bunT = 0;
      c.bun = 180;
      c.chay = 0;
      Tieng3.phat("bun", c);
      bao("Phủ đầy bùn: cầm máu ngay, mau lành, thú khác khó đánh hơi. Bơi hay gặp mưa thì trôi.", 5);
      banNang("bun");
    } else if (Math.random() < dt * 4) bui(c, 1, 0.7);
  } else c.bunT = 0;
  // tim đập khi có con đang săn mình ở gần hoặc sắp gục
  if (doiSong.san || c.mau < c.cs.mau * 0.25) {
    if ((doiSong.tim -= dt) < 0) {
      doiSong.tim = c.mau < c.cs.mau * 0.25 ? 0.62 : 0.85;
      Tieng3.tim();
    }
  }
  if ((doiSong.t -= dt) > 0) return;
  doiSong.t = 0.4;
  banNang("mon", Luat.soMon(c), true);
  const v = DH.vung(c.x, c.z, caoDat(c.x, c.z));
  if (v === "nui" || v === "bai") banNang(v);
  if (DH.trongTru(c.x, c.z)) banNang("tru");
  if (trongDiCu(c)) banNang("dicu");
  const dem = laDem();
  if (doiSong.demCu && !dem) banNang("dem");
  if (dem && !doiSong.demCu) bao(cham ? "Trời tối rồi. Bấm Nhìn đêm ở góc phải để thấy rõ hơn." : "Trời tối rồi. Bấm N để nhìn đêm.", 5);
  doiSong.demCu = dem;
  if (!dem && tg.nhinDem) batNhinDem();
  // ai đang săn mình
  const cu = doiSong.san,
    ke = tg.con.find((b) => !b.chet && b.may?.viec?.k === "san" && b.may.viec.m === c && b.L.an !== "co" && xa2(b, c) < 48);
  doiSong.san = ke || null;
  if (cu && !ke && !cu.chet && tg.con.includes(cu) && cu.may?.viec?.m !== c) banNang("thoat");
}
const dangBun = (c) => {
  const h = caoDat(c.x, c.z),
    v = DH.vung(c.x, c.z, h);
  return !c.boi && !c.bay && (v === "dam" || v === "song") && h < 1.8;
};

// ---------- Kêu gọi ----------
let keuT = 0,
  henTieng;
const dongTieng = () => {
  clearTimeout(henTieng);
  $("tieng").hidden = true;
};
function moTieng() {
  if (!tg.toi || tg.toi.chet) return;
  if (tg.luc < keuT) return bao("Lấy hơi đã rồi kêu tiếp");
  $("tieng").hidden = false;
  clearTimeout(henTieng);
  henTieng = setTimeout(dongTieng, 5000);
}
$("tieng").append(
  ...Object.entries(TIENG).map(([k, x], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `${x.ten}<kbd class="chi-may">${i + 1}</kbd>`;
    b.onclick = () => keuGoi(k);
    return b;
  }),
);
function keuGoi(k) {
  const c = tg.toi;
  dongTieng();
  if (!c || c.chet || tg.luc < keuT) return;
  keuT = tg.luc + 8;
  c.gamT = Math.max(1, c.L.keu.dai);
  Tieng3.keu(c, k === "nguy" ? 0.8 : 1);
  if (k === "doa") rungMay(0.2 + c.cs.co * 0.3);
  if (!Mang.khach) ketTieng(c, k, thuNghe(c, k)); // khách thì chủ phòng tính rồi báo lại
  Mang.keu(k);
}
// Thú máy nghe c kêu. Trả về n: số con làm theo, l: một loài trong số đó, gi: loài nổi giận vì bị doạ.
function thuNghe(c, k) {
  const ra = { n: 0 },
    gan = tg.con.filter((b) => b.may && !b.chet && b.cs && b !== c && xa2(b, c) < TIENG[k].xa).sort((a, b) => xa2(a, c) - xa2(b, c)),
    dan = tg.con.filter((b) => b.theo === c && !b.chet && !b.may?.riengTu);
  const nhan = (b) => {
    ra.n++;
    ra.l ||= b.loai;
  };
  if (k === "goi") {
    for (const b of gan.filter((b) => !b.chua && b.loai === c.loai && !b.theo).slice(0, Math.max(0, 6 - dan.length))) {
      Object.assign(b, { theo: c, theoT: 120 }).may.viec = null;
      if (!ra.n) setTimeout(() => !b.chet && Tieng3.keu(b, 0.9), 900);
      nhan(b);
    }
    if (!ra.n) ra.con = dan.length;
  } else if (k === "doa") {
    c.loRa = tg.luc + 6; // gầm trong chỗ trú thì lộ
    for (const b of gan) {
      if (cungPhe(b, c) || b.may.riengTu) continue;
      const tl = manh(c) / manh(b);
      if (Luat.soDoa(tl, dan.length, b.mau / b.cs.mau)) {
        soHai(b, c, 8);
        nhan(b);
      } else if (!ra.gi && tl < 0.5 && !b.theo && !b.bay && xa2(b, c) < 30 && !conNon(c) && !chanSau(b) && Luat.anDuoc(b.loai, c.L.nhom)) {
        datViec(b, "san", { m: c, het: 12 });
        ra.gi = b.loai;
      }
    }
  } else {
    const ke = tg.con
      .filter((b) => b !== c && !b.chet && b.cs && !cungPhe(b, c) && xa2(b, c) < 70 && (b.L.an !== "co" || b.may?.viec?.m === c))
      .sort((a, b) => xa2(a, c) - xa2(b, c))[0];
    if (!ke) return ra;
    ra.ke = ke.loai;
    for (const b of gan)
      if (b !== ke && !b.may.riengTu && (cungPhe(b, c) || b.L.an === "co")) {
        soHai(b, ke, 7);
        if (!b.bu) Luat.doiThe(b, { t: 7, toc: 1.15 });
        nhan(b);
      }
  }
  return ra;
}
// Báo cho người vừa kêu biết chuyện gì xảy ra.
function ketTieng(c, k, r) {
  const ten = (l) => LOAI[l]?.ten || "";
  if (k === "goi") {
    if (r.n) {
      bao(`${r.n} ${c.L.ten} đáp lại và đi theo bạn. Chúng cùng săn, cùng đánh trong 2 phút.`, 4);
      banNang("dan", r.n);
    } else bao(r.con ? "Đàn vẫn đang đi cùng bạn" : `Không có ${c.L.ten} nào quanh đây đáp lại`);
  } else if (k === "doa") {
    bao(
      r.gi
        ? `${ten(r.gi)} khoẻ hơn bạn nhiều nên nổi giận, đang lao tới!`
        : r.n
          ? `${ten(r.l)}${r.n > 1 ? ` và ${r.n - 1} con nữa` : ""} sợ, bỏ chạy`
          : "Không con nào sợ. Gọi thêm bầy, hoặc doạ con đã bị thương.",
      4,
    );
    if (r.n) banNang("doa");
  } else if (r.ke) {
    if (!c.bu) Luat.doiThe(c, { t: 6, toc: 1.12 });
    bao(`Có ${ten(r.ke)} ở gần! ${r.n ? `${r.n} con nghe thấy, cùng bỏ chạy. ` : ""}Bạn chạy nhanh hơn trong 6 giây.`, 4);
  } else bao("Quanh đây không có thú dữ");
}
// Một người bạn trong phòng vừa kêu.
function banKeu(c, ten, k) {
  const c0 = tg.toi;
  if (!c0 || c0.chet || xa2(c, c0) > 250) return;
  bao(`${ten} ${TIENG[k].ban}, ở phía ${huongToi(c0, c)}, cách ${Math.round(xa2(c, c0))} m`, 4);
}

// ---------- Nhìn đêm ----------
let heDem = 1; // số nhân độ sáng ban đêm: tối hơn thường, bật nhìn đêm thì sáng lên nhưng chỉ rõ ở giữa màn
function batNhinDem() {
  if (!tg.nhinDem && !laDem()) return bao("Trời đang sáng, chưa cần nhìn đêm");
  tg.nhinDem = !tg.nhinDem;
  document.body.classList.toggle("nhin-dem", tg.nhinDem);
  $("n-dem").setAttribute("aria-pressed", tg.nhinDem);
}
const buocDem = (dt) => {
  const m = tg.che === "choi" && laDem() ? (tg.nhinDem ? 1.55 : 0.72) : 1;
  heDem += (m - heDem) * Math.min(1, dt * 2.5);
};

// ---------- Thú chúa ----------
// Khi đã Trưởng thành, vài phút một lần có một con già đầy sẹo tới đảo, ngang sức mình trở lên. Chỉ có khi chơi một mình.
const boChua = () => {
  if (tg.chua) boCon(tg.chua);
  tg.chua = null;
  tg.chuaT = 100;
};
function thaChua(c) {
  const loai = Luat.chonChua(c, Math.random),
    L = LOAI[loai];
  let cho = null;
  for (let i = 0; i < 40; i++) {
    const q = choTha(L, 110);
    if (q && (!cho || Math.hypot(q[0] - c.x, q[1] - c.z) < Math.hypot(cho[0] - c.x, cho[1] - c.z))) cho = q;
  }
  if (!cho) return false;
  const b = themCon(loai, 1, cho[0], cho[1], {
    dan: ++soDan,
    chua: 1,
    da: loai === "ho-mang" ? "bach" : "den",
    may: { viec: null, nghi: 1, cha: null },
  });
  const M = Luat.taoChua(loai);
  Object.assign(b, { gia: 1, dot: M.dot, mau: M.mau, suc: M.suc, doi: 40, khat: 90 });
  tg.chua = b;
  tg.chuaCon = 420;
  bao(`Thú chúa ${tenCon(b)} vừa tới, ở phía ${huongToi(c, b)}, cách ${Math.round(xa2(c, b))} m. Hạ được thì có thưởng lớn.`, 7);
  Tieng3.keu({ ...b, x: c.x + (b.x - c.x) * 0.25, z: c.z + (b.z - c.z) * 0.25, cs: Luat.chiSo(b) }, 1);
  return true;
}
function buocChua(dt) {
  const c = tg.toi;
  if (Mang.co || tg.che !== "choi" || !c) return;
  if (tg.chua) {
    if (tg.chua.chet || !tg.con.includes(tg.chua)) {
      tg.chua = null;
      tg.chuaT = rd(240, 380);
    } else if ((tg.chuaCon -= dt) < 0 && xa2(tg.chua, c) > 120) {
      boChua();
      tg.chuaT = 200;
      bao("Thú chúa đã bỏ đi");
    }
    return;
  }
  if (c.lon < 0.6 || (tg.chuaT -= dt) > 0) return;
  if (!thaChua(c)) tg.chuaT = 20;
}
function haChua(c) {
  KhoDo.cong(thuong(200));
  bao(`Đã hạ thú chúa ${tenCon(c)}!`, 5);
  banNang("chua");
}

// ---------- Kỷ lục ----------
const kyLuc = () => docO("dst-kyluc");
function ghiKyLuc(c) {
  if (c.L == null) return [];
  const so = kyLuc(),
    cu = Number(so[c.loai]?.g) || 0,
    vuot = Luat.ghiKyLuc(so, c);
  ghiO("dst-kyluc", so);
  if (cu < 3 && so[c.loai].g >= 3) KhoDo.cong(200, ` vì lần đầu nuôi ${c.L.ten} thành Đầu đàn`);
  return vuot;
}
function chuKyLuc(loai) {
  const so = kyLuc(),
    k = so[loai],
    xong = Object.keys(LOAI).filter((l) => so[l]?.g >= 3).length;
  return `${k ? `Kỷ lục của bạn: sống ${phutGiay(k.lau)}, hạ ${k.ha} con, tới đời thứ ${k.doi}, lớn tới ${k.g > 3 ? "Lão làng" : Luat.GIAI_DOAN[k.g].ten}. ` : ""}Đã nuôi ${xong} trên ${Object.keys(LOAI).length} loài thành Đầu đàn. Loài nào lần đầu tới đó được thêm ${KhoDo.chu(200)}.`;
}

// ---------- Màu da và mức khó ----------
const daCua = (loai) => {
  const d = docO("dst-da")[loai];
  return typeof d === "string" && Object.hasOwn(MAU_DA, d) && KhoDo.co("da", d) ? d : "goc";
};
function nhuomCon(c, da) {
  c.da = da;
  c.hinhNua?.than?.nhuom(MAU_DA[da] || MAU_DA.goc, c.may ? 0.9 + (c.id % 7) * 0.035 : 1);
}
function veMauDa(xem) {
  const dung = daCua(chonLoai);
  $("da-ds").replaceChildren(
    ...Object.entries(MAU_DA).map(([k, d]) => {
      const b = document.createElement("button"),
        o = [0.62, 0.52, 0.4].map((v, i) => Math.round(255 * kep((0.5 + (v - 0.5) * d.bao) * d.mau[i] + d.nen, 0, 1)));
      b.type = "button";
      b.dataset.da = k;
      b.setAttribute("aria-pressed", k === xem);
      b.innerHTML = `<i style="background:rgb(${o})"></i><b>${d.ten}</b><span>${k === dung ? "Đang dùng" : KhoDo.co("da", k) ? "Đã có" : KhoDo.gia("da", k)}</span>`;
      b.onclick = () => {
        nhuomCon(mau, k);
        veMauDa(k);
      };
      return b;
    }),
  );
  const co = KhoDo.co("da", xem);
  $("da-dung").textContent = co ? (xem === dung ? "Xong" : "Dùng màu này") : `Mở khoá: ${KhoDo.chu(KhoDo.gia("da", xem))}`;
  $("da-dung").onclick = () => {
    const nhan = () => {
      ghiO("dst-da", { ...docO("dst-da"), [chonLoai]: xem });
      veMauDa(xem);
    };
    if (!co) return KhoDo.mua("da", xem, `Màu ${MAU_DA[xem].ten}`, nhan);
    nhan();
    $("mau-da").close();
  };
}
$("n-da").onclick = () => {
  veMauDa(daCua(chonLoai));
  moBang("mau-da");
};
$("mau-da").addEventListener("close", () => mau && nhuomCon(mau, daCua(mau.loai)));

const daoChon = () => {
  const d = docO("dst-dao").k;
  return Object.hasOwn(DAO, d ?? "") ? d : "hoang";
};
function veDao() {
  const nay = daoChon();
  $("n-dao").textContent = DAO[nay].ten;
  $("dao-ds").replaceChildren(
    ...Object.entries(DAO).map(([k, d]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-pressed", k === nay);
      b.innerHTML = `<b>${d.ten}</b><span>${d.mo}</span>`;
      b.onclick = () => {
        ghiO("dst-dao", { k });
        veDao();
        $("muc-dao").close();
      };
      return b;
    }),
  );
}
$("n-dao").onclick = () => {
  veDao();
  moBang("muc-dao");
};
