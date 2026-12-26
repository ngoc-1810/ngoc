// Bắc Nam Truyền Kỳ: trận đấu.

// Nhận lệnh của một người bạn cho hiệp đang chờ. Trả về false nếu chưa tới lúc.
function nhanLenh(t, id, d) {
  if (d.lan !== t.s.lan || !t.thieu.has(id)) return false;
  for (const u of t.s.u) if (u.chu === id && d.l?.[u.id]) t.lenh[u.id] = { ch: d.l[u.id].ch, m: d.l[u.id].m };
  return t.thieu.delete(id);
}
// Máy mình tính cả trận, gửi kịch bản cho bạn trong phòng. ban_: danh sách id người chơi khác, mac: đồ theo số hiệu nhân vật.
async function danh(s, { mac = {}, ten = "", nhac = "dau", ban_ = [], gioi = 0.6 } = {}) {
  ban = true;
  dk.tha();
  dongBang();
  if ($("choi-mang").open) $("choi-mang").close();
  $("nv-man").textContent = "";
  $("nv-man").classList.add("toi");
  await new Promise((r) => setTimeout(r, 240));
  const minh = toiId(),
    t = (tran = { chu: true, s, ban_, thieu: new Set(), lenh: {}, som: new Map(), du: null, thoat: false, mac, ten, nhac });
  if (!ban_.length && MIS.bat("khoe"))
    for (const u of s.u) if (u.phe === 0) Object.assign(u, { max: u.max * 10, hp: u.hp * 10, cong: u.cong * 10 });
  for (const u of s.u) if (u.p && u.phe === 0 && !mac[u.id]) mac[u.id] = macU(u, G.do);
  const cam = s.u.filter((u) => u.chu === minh).map((u) => u.id),
    phat = (kb) => {
      for (const id of t.ban_) phong.gui(id, { k: "sk", kb, s });
    };
  $("k-lenh").hidden = ban_.length > 0; // chơi chung thì đội là của mọi người, không ai ra lệnh thay
  veLenh();
  try {
    for (const id of ban_) phong.gui(id, { k: "bd", s, mac, ten, nhac });
    await DAU.mo(s, { phe: 0, doMac: mac, ten, nhac, minh: cam, auto: treo });
    while (s.win === null && !t.thoat) {
      // mỗi vòng một hiệp: gom lệnh của mình và của bạn, tính cả hiệp, gửi đi rồi diễn
      t.lenh = {};
      t.thieu = new Set(t.ban_.filter((id) => s.u.some((u) => u.chu === id && u.hp > 0)));
      // Bạn diễn xong trước mình thì lệnh của bạn đã tới từ lúc mình còn đang diễn: lấy ra dùng.
      for (const [id, d] of t.som) nhanLenh(t, id, d);
      t.som.clear();
      let het = 0;
      const khach = new Promise((r) => {
        t.du = () => {
          if (!t.thieu.size || t.thoat) {
            clearTimeout(het);
            r();
          }
        };
        if (t.thieu.size) het = setTimeout(r, (GIO + 30) * 1000);
        else r();
      });
      const l = await DAU.lenh(s, cam, ban_.length ? GIO : 0);
      if (t.thoat) break;
      if (t.thieu.size) DAU.nhan("Chờ bạn ra lệnh…");
      await khach;
      if (t.thoat) break;
      s.ql = t.ban_.length || G.ql === "tuy" ? null : { k: G.ql, m: l?.[cam[0]]?.m ?? DAU.dang?.ngam };
      const kb = KH.hiep(
        s,
        { ...t.lenh, ...l },
        Math.random,
        (u) => (u.phe === 0 || u.chu != null || s.kieu === "pvp" || gioi === 1 ? 2 : u.trum ? 1 : gioi), // 2: đánh thử vài nước rồi mới chọn
      );
      phat(kb);
      await DAU.dien(kb, s);
    }
    if (t.thoat) {
      s.win = 1;
      for (const id of t.ban_) phong.gui(id, { k: "thoi" });
    }
    if (!t.thoat) soYeu(s);
    await ketMan(s.win === 0, t.thoat, s, 0);
  } catch (e) {
    s.win ??= 1;
    console.error(e);
    bao("Trận đấu gặp lỗi, về lại bản đồ.");
  } finally {
    tran = null;
  }
  return s.win === 0;
}
// Quân lệnh: nút trên đầu màn đấu, bấm là đổi vòng. Có hiệu lực từ hiệp kế.
function veLenh() {
  const b = $("k-lenh"),
    [ten, ngan] = D.QUAN_LENH[G.ql];
  b.innerHTML = `<small>Lệnh</small>${ngan}`;
  b.setAttribute("aria-label", `Quân lệnh: ${ten}. Bấm để đổi`);
  b.classList.toggle("bat", G.ql !== "tuy");
}
$("k-lenh").onclick = () => {
  const ds = Object.keys(D.QUAN_LENH);
  G.ql = ds[(ds.indexOf(G.ql) + 1) % ds.length];
  Nhac.phat("mo");
  bao(D.QUAN_LENH[G.ql][2]);
  veLenh();
  luu();
};
// Bảng kể công cuối trận: ai gây nhiều sát thương, chữa nhiều, đỡ nhiều.
function bangCong(s, phe, thang) {
  const ds = s.u.filter((u) => u.phe === phe && (u.p || u.tc)),
    lon = (k) => Math.max(1, ...ds.map((u) => u[k] || 0)),
    [a, b, c] = ["diem", "cuu", "chiu"].map(lon),
    cong_ = (u) => (u.diem || 0) + (u.cuu || 0) * 0.9 + (u.chiu || 0) * 0.35,
    nhat = ds.reduce((x, y) => (cong_(y) > cong_(x) ? y : x)),
    cot = (v, m, lop) => `<i class="${lop}"><u style="width:${((v || 0) / m) * 100}%"></u><em>${soVn(Math.round(v || 0))}</em></i>`;
  return `<h2>${thang ? "Chiến thắng!" : "Thất bại"}<small>${s.lan - 1} hiệp</small></h2><div class="kc-dau"><span></span><span>Sát thương</span><span>Hồi máu</span><span>Chịu đòn</span></div>${ds
    .map(
      (u) =>
        `<div class="kc${u.hp > 0 ? "" : " nga"}"><span><img src="${KHTran.anhU(u)}" alt=""><b>${an(u.ten)}${u === nhat ? "<small>Công đầu</small>" : ""}</b></span>${cot(u.diem, a, "sat")}${cot(u.cuu, b, "cuu")}${cot(u.chiu, c, "chiu")}</div>`,
    )
    .join("")}<button class="chinh" type="button">Tiếp tục</button>`;
}
async function ketMan(thang, thoat, s, phe) {
  if (thoat) return;
  Nhac.nen("");
  Nhac.phat(thang ? "thang" : "thua");
  for (const x of DAU.dang?.con.values() || []) if (x.u.hp > 0) x.m.choi("vui");
  $("k-chu").textContent = "";
  DAU.sd.nhin({ x: thang ? 1.6 : 0, xa: 8.5, cao: 2.6, goc: 0.1 });
  await DAU.chay(0.5);
  // Chờ người chơi bấm. Đang treo máy hay bật Auto thì tự qua sau ít giây, đếm theo giờ của trận nên bỏ trận là hết.
  const h = $("k-ket");
  h.innerHTML = bangCong(s, phe, thang);
  h.hidden = false;
  h.classList.toggle("thua", !thang);
  let xong = false;
  const bam = new Promise((r) => {
    h.querySelector(".chinh").onclick = () => {
      Nhac.phat("bam");
      xong = true;
      r();
    };
  });
  h.querySelector(".chinh").focus({ preventScroll: true });
  const nhip = async () => {
    for (let i = 0; i < (treo || DAU.tuDong ? 5 : 60) && !xong; i++) await DAU.chay(1);
  };
  await Promise.race([bam, nhip()]);
  xong = true;
  h.hidden = true;
  h.innerHTML = "";
}
// Máy người khác tính, mình chỉ diễn lại và gửi lệnh của các nhân vật mình cầm.
const vanDung = (s) =>
  Array.isArray(s?.u) &&
  s.u.length > 0 &&
  s.u.length <= 60 &&
  s.u.every((u) => u && (u.q ? co(D.QUAI, u.q) : u.tc ? co(D.PET, u.tc) : D.NV.includes(u.nv) && co(D.PHAI, u.p)));
async function theo(chu, d) {
  if (!vanDung(d.s)) return;
  const u0 = d.s.u;
  const minh = toiId(),
    cam = u0.filter((u) => u.chu === minh).map((u) => u.id),
    phe = u0[cam[0]]?.phe ?? 0,
    mac = Object.fromEntries(Object.entries(d.mac || {}).map(([i, x]) => [i, KH.chuanDo(x)]));
  ban = true;
  dk.tha();
  dongBang();
  if ($("choi-mang").open) $("choi-mang").close();
  $("nv-man").textContent = "";
  $("nv-man").classList.add("toi");
  $("k-lenh").hidden = true;
  const t = (tran = { chu: false, chuTran: chu, hang: [], tin: null, thoat: false });
  let s = d.s,
    im = 0;
  const lay = () =>
    new Promise((r) => {
      if (t.hang.length || t.thoat) return r(t.hang.shift() ?? null);
      const het = setTimeout(() => {
        t.tin = null;
        r(null);
      }, 30000);
      t.tin = () => {
        clearTimeout(het);
        t.tin = null;
        r(t.hang.shift() ?? null);
      };
    });
  try {
    await DAU.mo(s, { phe, doMac: mac, ten: String(d.ten || "").slice(0, 40), nhac: d.nhac === "trum" ? "trum" : "dau", minh: cam });
    while (s.win === null && !t.thoat) {
      if (s.cho && !t.hang.length) {
        const l = await DAU.lenh(s, cam, GIO);
        if (t.thoat) break;
        if (l) {
          phong.gui(chu, { k: "lenh", lan: s.lan, l });
          DAU.nhan("Chờ cả đội ra lệnh…");
        }
      }
      const m = await lay();
      if (t.thoat) break;
      if (!m) {
        if (++im > 3) {
          bao("Mất liên lạc với chủ trận.");
          t.thoat = true;
        } else phong.gui(chu, { k: "xin" });
        continue;
      }
      im = 0;
      if (!Array.isArray(m.kb) || !vanDung(m.s)) continue;
      s = m.s;
      await DAU.dien(m.kb, s);
    }
    if (!t.thoat && phe === 0) soYeu(s);
    await ketMan(s.win === phe, t.thoat, s, phe);
  } catch (e) {
    console.error(e);
    bao("Trận đấu gặp lỗi, về lại bản đồ.");
  } finally {
    tran = null;
  }
  return { thang: s.win === phe && !t.thoat, s };
}
$("k-thoat").onclick = () => {
  if (!tran) return;
  const t = tran;
  bang("Thoát trận?", (h) => {
    h.innerHTML =
      '<p class="ghi-chu">Trận này sẽ tính là thua.</p><div class="hang"><button class="chinh" type="button">Thoát</button><button class="phu" type="button" data-dong>Đánh tiếp</button></div>';
    h.querySelector(".chinh").onclick = () => {
      dongBang();
      t.thoat = true;
      if (!t.chu) phong?.gui(t.chuTran, { k: "roi" });
      t.du?.();
      t.tin?.();
      DAU.dang?.huy?.();
    };
  });
};
const veBanDo = () =>
  man(async () => {
    DAU.dong();
    Nhac.nen(V[G.vung].nhac);
    hoanDau = 1.4;
    ban = false;
    veHud();
    luu();
  });
const thuong = (s, trum) => {
  cong(KH.xpTran(s));
  KhoDo.cong(Math.round((trum ? 40 : 12) * (1 + G.c / 100)));
  // Nhặt đồ: quái thường ba trận được một lần, trùm và phụ bản thì chắc chắn ba lần. Nâng món đang kém nhất trong ba món bất kỳ.
  for (let i = 0; i < (trum ? 3 : Math.random() < 0.35 ? 1 : 0); i++) nhatDo();
};
function nhatDo() {
  const ds = Object.keys(D.O).filter((o) => G.do[o].c < D.CUONG || G.do[o].p < 5);
  if (!ds.length) return;
  const o = [0, 1, 2].map(() => ds[ngauN(ds.length)]).sort((a, b) => KH.diemMon(G.do[a]) - KH.diemMon(G.do[b]))[0],
    m = G.do[o];
  if (m.p < 5 && (m.c >= D.CUONG || (m.c >= m.p * 3 && Math.random() < 0.3)))
    bao(`Nhặt được Tinh Thạch: ${D.O[o][0]} lên phẩm ${D.PHAM[++m.p][0]}`, "vui");
  else bao(`Nhặt được Đá Cường Hoá: ${D.O[o][0]} +${(m.c = Math.min(D.CUONG, m.c + 1))}`, "vui");
}
function cong(xp) {
  const len = KH.themXp(G, xp);
  bao(`+${xp.toLocaleString("vi")} kinh nghiệm`);
  if (len) {
    bao(`Cả đội lên cấp ${G.c}!`, "vui");
    Nhac.phat("len");
  }
}
const quai5 = (c, ds, manh, dau) =>
  ds.map((q) => KH.taoQuai(q, c, KH.gCap(c), (0.35 + G.doi.length * 0.13) * manh, (0.6 + G.doi.length * 0.08) * dau));
// Khinh công. Đáp trúng quái là tập kích: vào trận khi địch đã mất một phần tư máu.
function nhay() {
  if (ban || NhapVai.dangThoai() || $("nv-bang").open) return;
  const p = tg.phi(6.2, 2.6);
  if (!p) return;
  tg.tuDi = false;
  Nhac.phat("bay");
  p.then(() => {
    if (ban || !tg.ta) return;
    Nhac.phat("bam");
    const q = [...tg.vat].find((e) => e.quai && Math.hypot(e.x - tg.ta.x, e.z - tg.ta.z) < 1 + e.cao * 0.3);
    if (q) {
      bao("Tập kích! Địch mất một phần tư máu", "vui");
      gapQuai(q, true);
    }
  });
}
async function gapQuai(e, tapKich) {
  const v = V[G.vung],
    { q, c } = e.quai;
  tg.bo(e);
  const ds = [q, ...Array.from({ length: 4 + ngauN(4) }, () => chonQuai(v))],
    s = KH.vanMoi({ phe0: doiTran(), phe1: quai5(c, ds, 2 + c / 40, 6 / ds.length), nen: v.nen, ten: v.ten });
  if (tapKich) for (const u of s.u) if (u.phe === 1) u.hp = Math.ceil(u.hp * 0.75);
  const thang = await danh(s, { ten: v.ten });
  if (thang) thuong(s);
  await veBanDo();
  if (thang) {
    viecXong("quai");
    await buocXong("quai", (b) => b.v === G.vung);
  } else {
    tatTreo();
    await loiKhuyen();
  }
}
async function danhTrum() {
  const v = V[G.vung],
    t = D.QUAI[v.trum.q];
  if (
    await thoai(
      t.ten,
      G.b > BUOC.findIndex((b) => b.k === "trum" && b.v === G.vung)
        ? "Ngươi lại tới à? Lần này ta không nương tay đâu!"
        : "Kẻ nào dám bước vào đất của ta?",
      { chon: ["Thách đấu", "Lùi lại"], anh: `anh/${v.trum.q}.webp` },
    )
  )
    return;
  const linh = Object.keys(v.quai),
    dich = quai5(v.cap[1], [v.trum.q, linh[0], linh[1]], 1.15 + v.cap[1] / 90, 1.4),
    s = KH.vanMoi({ phe0: doiTran(), phe1: dich, nen: v.nen });
  s.linh = dich.slice(1);
  const thang = await danh(s, { ten: t.ten, nhac: "trum" });
  if (thang) thuong(s, true);
  await veBanDo();
  if (thang) {
    viecXong("trum");
    await buocXong("trum", (b) => b.v === G.vung);
  } else await loiKhuyen();
}
const loiKhuyen = () => {
  tg.tuDi = false;
  return thoai(
    "Quản Gia Trầm",
    sucDo() < 0.9
      ? "Đồ của đội còn yếu lắm. Hạ quái dễ ở vùng trước để nhặt đá nâng đồ, rồi dùng KNB cường hoá vũ khí và áo giáp trước nhé."
      : G.c < 100
        ? "Đồ đã tốt rồi, giờ luyện thêm vài cấp nữa. Có KNB thì uống Đan Thăng Cấp trong Đội hình cho nhanh."
        : "Thử đổi phái có hành khắc với địch, hoặc thêm một Y Sư giữ máu cho cả đội nhé.",
    { anh: anhNv("mini_male_a") },
  );
};

// Phụ bản. ruPhong: rủ mọi người trong phòng cùng đi.
async function phuBan(i, muc, ruPhong) {
  const p = D.PHUBAN[i],
    theo_ = ruPhong ? await ru({ k: "ru", loai: "pb", i, muc }, `Rủ cả phòng vào ${p.ten}`) : [];
  if (!theo_) return;
  const cap = muc ? Math.max(p.cap, G.c) : G.c,
    minh = doiTran([], cap, G.do, !theo_.length),
    khachU = theo_.flatMap((x) => capDoi({ ...x.n, ten: x.ten }, cap, KH.congDo(x.d, [], G.tp), x.d.pet.b, x.id)),
    phe0 = [...minh.slice(0, 2), ...khachU, ...minh.slice(2, Math.max(2, 6 - theo_.length))],
    [a, ...dot] = KH.doPhuBan(i, muc, cap, Math.max(sucDo(), ...theo_.map((x) => KH.sucDo(x.d))), phe0.filter((u) => u.p).length);
  const s = KH.vanMoi({ phe0, phe1: a, dot, nen: p.nen }),
    mac = Object.fromEntries(theo_.map((x, j) => [2 + j * 2, x.d]));
  if (theo_.length) s.u[0].ten = tenToi();
  s.pb = [i, muc];
  const thang = await danh(s, { mac, ten: `${p.ten} · ${MUC[muc]}`, ban_: theo_.map((x) => x.id) });
  await xongPhuBan(s, thang);
}
async function xongPhuBan(s, thang) {
  const [i, muc] = s.pb,
    chet = s.u.filter((u) => u.phe === 0 && u.p && u.hp <= 0).length,
    sao = thang ? (chet ? (chet > 2 ? 1 : 2) : 3) : 0;
  if (thang) {
    G.sao[i][muc] = Math.max(G.sao[i][muc], sao);
    thuong(s, true);
    bao(`${D.PHUBAN[i].ten}: ${"★".repeat(sao)}${"☆".repeat(3 - sao)}`, "vui");
  }
  await veBanDo();
  if (thang) {
    viecXong("pb");
    await buocXong("pb", (b) => b.p === i);
  } else await loiKhuyen();
}
async function leoThap() {
  for (let t = G.thap + 1; ; t++) {
    const s = KH.vanMoi({
      phe0: doiTran(),
      phe1: KH.doThap(t, G.doi.length),
      nen: ["co", "rung", "cat", "nui", "tuyet", "ma", "lua", "bien", "may", "tinh"][Math.floor((t - 1) / 5) % 10],
    });
    s.linh = s.u.filter((u) => u.phe === 1 && !u.trum);
    const thang = await danh(s, { ten: `Tháp Thông Thiên · tầng ${t}`, nhac: t % 5 ? "dau" : "trum", gioi: 0.8 });
    if (thang) {
      G.thap = t;
      thuong(s);
      viecXong("thap");
    }
    await veBanDo();
    if (!thang) {
      await thoai("Người Giữ Tháp", `Bạn dừng trước tầng ${t}. Kỷ lục: tầng ${G.thap}. Lần sau leo tiếp từ đây.`);
      return;
    }
    if (
      await thoai("Người Giữ Tháp", `Qua tầng ${t}!${(t + 1) % 5 ? "" : " Tầng kế tiếp có trùm."}`, {
        chon: [`Lên tầng ${t + 1}`, "Nghỉ"],
      })
    )
      return;
  }
}
async function hamMo() {
  // đi sâu dần, máu giữ nguyên giữa các tầng, mỗi tầng chọn một phước lành
  const them = [];
  let mau_ = null;
  for (let t = 1; ; t++) {
    const phe0 = doiTran(them);
    if (mau_)
      phe0.forEach((u, i) => {
        u.hp = Math.max(1, Math.round(Math.min(1, mau_[i] + 0.25) * u.max));
      });
    const s = KH.vanMoi({ phe0, phe1: KH.doHam(t, G.c, sucDo(), G.doi.length), nen: "ma" });
    s.linh = s.u.filter((u) => u.phe === 1 && !u.trum);
    const thang = await danh(s, { ten: `Hầm Mộ · tầng ${t}`, nhac: t % 4 ? "dau" : "trum", gioi: 0.8 });
    if (!thang) {
      await veBanDo();
      return void (await thoai("Người Canh Mộ", `Bạn xuống được ${t - 1} tầng. Kỷ lục: ${G.ham} tầng.`));
    }
    G.ham = Math.max(G.ham, t);
    thuong(s);
    viecXong("ham");
    mau_ = s.u.filter((u) => u.phe === 0).map((u) => u.hp / u.max);
    luu();
    const ds = [...D.PHUOC].sort(() => Math.random() - 0.5).slice(0, 3);
    let c = ds[0],
      ra_ = false;
    await new Promise((r) =>
      bang(
        `Qua tầng ${t}. Chọn một phước lành`,
        (h) => {
          h.innerHTML = `<div class="luoi phuoc">${ds.map((x) => `<button class="o" type="button">${BT(x[2])}<span>${x[0]}</span></button>`).join("")}</div><p class="ghi-chu">Phước lành cộng dồn tới hết chuyến. Cả đội hồi 25% máu, người đã ngã đứng dậy.</p><div class="hang"><button class="phu" type="button" data-ra>Dừng lại, về thành</button></div>`;
          [...h.querySelectorAll(".o")].forEach((b, i) => {
            b.onclick = () => {
              c = ds[i];
              dongBang();
            };
          });
          h.querySelector("[data-ra]").onclick = () => {
            ra_ = true;
            dongBang();
          };
        },
        { dong: r },
      ),
    );
    if (ra_) return veBanDo();
    them.push(c[1]);
  }
}
// Tỷ thí: mọi người tính cấp 100, đồ Vô Song +16 theo bộ đang mặc.
const doTy = (d) => Object.fromEntries(Object.entries(KH.chuanDo(d)).map(([o, m]) => [o, { ...m, p: 5, c: D.CUONG }])),
  doiTy = (doi, d, chu, tp, them) => caDoi(doi, 100, d, them, tp, chu);
async function tyThi(id) {
  const d0 = doTy(G.do);
  let doi1, d1, ten, tp1;
  const nguoi = id !== undefined;
  if (nguoi) {
    const x = await ru({ k: "ru", loai: "pvp" }, "Mời tỷ thí", [id]);
    if (!x) return;
    if (!x.length) return bao("Bạn ấy chưa sẵn sàng.");
    doi1 = x[0].doi;
    d1 = doTy(x[0].d);
    ten = x[0].ten;
    tp1 = x[0].tp;
  } else {
    const bo = Object.keys(D.BO),
      b = bo[ngauN(bo.length)],
      c = bo[ngauN(bo.length)],
      P = Object.keys(D.PHAI).sort(() => Math.random() - 0.5);
    ten = D.TEN_BAN[ngauN(D.TEN_BAN.length)];
    tp1 = Object.keys(D.TRAN)[ngauN(Object.keys(D.TRAN).length)];
    d1 = doTy(Object.fromEntries(Object.keys(D.O).map((o, i) => [o, { b: o === "pet" ? Object.keys(D.PET)[ngauN(12)] : i % 3 ? b : c }])));
    doi1 = P.slice(0, 5).map((p, i) => KH.chuanNguoi({ p, ten: i ? "" : ten, nv: D.NV[ngauN(12)] }));
  }
  const s = KH.vanMoi({ phe0: doiTy(G.doi, d0, toiId(), G.tp), phe1: doiTy(doi1, d1, nguoi ? id : null, tp1), kieu: "pvp", nen: "co" }),
    mac = Object.fromEntries(s.u.map((u) => [u.id, macU(u, u.phe ? d1 : d0)]));
  if (nguoi) {
    s.u[0].ten = tenToi();
    s.u.find((u) => u.phe).ten = ten;
  }
  const thang = await danh(s, {
    mac,
    ten: nguoi ? `${tenToi()} tỷ thí ${ten}` : `Tỷ thí với ${ten}`,
    nhac: "trum",
    ban_: nguoi ? [id] : [],
    gioi: 1,
  });
  if (thang) {
    G.thang++;
    viecXong("ty");
  }
  bao(thang ? `Bạn đã thắng ${ten}!` : `${ten} đã thắng.`, thang ? "vui" : "");
  await veBanDo();
}

// Săn trùm ngày: 12 hiệp gây càng nhiều sát thương càng tốt. Cùng một ngày thì ai cũng gặp cùng một trùm.
let thach = null,
  vuaSan = null;
const soVn = (n) => n.toLocaleString("vi");
async function sanTrum(ngay = homNay()) {
  const t = KH.trumNgay(ngay, G.doi.length),
    d0 = doTy(G.do),
    [a, ...dot] = t.dot,
    ten = D.QUAI[t.q].ten,
    s = KH.vanMoi({ phe0: doiTy(G.doi, d0, toiId(), G.tp, [t.phuoc[1]]), phe1: a, dot, kieu: "ngay", nen: "lua", han: KH.HAN_NGAY });
  await danh(s, { ten: `Săn trùm ngày · ${ten}`, nhac: "trum", gioi: 1 });
  const diem = KH.diemTrum(s),
    moi = diem > G.ngay.kl;
  if (ngay === homNay()) G.ngay = { d: ngay, diem: Math.max(diem, G.ngay.d === ngay ? G.ngay.diem : 0), kl: G.ngay.kl };
  G.ngay.kl = Math.max(G.ngay.kl, diem);
  viecXong("ngay");
  luu();
  await veBanDo();
  vuaSan = ngay;
  bang("Săn trùm ngày", (h) => {
    h.innerHTML = `<div class="tt-lon"><img src="anh/${t.q}.webp" alt=""><div><b>${soVn(diem)} điểm${moi ? " · Kỷ lục mới!" : ""}</b><p class="ghi-chu">Hạ ${ten} ${s.dot} lần. Kỷ lục của bạn: ${soVn(G.ngay.kl)} điểm.</p></div></div><div class="hang ket-nut"><button class="chinh" type="button">Đánh lại</button><button class="phu" type="button" data-dong>Đóng</button></div>`;
    h.querySelector(".chinh").onclick = () => {
      dongBang();
      sanTrum(ngay);
    };
    thach?.ket(h.querySelector(".ket-nut"), { w: 0, g: 0, h: Math.min(99999, Math.floor(diem / 10)) });
  });
}
