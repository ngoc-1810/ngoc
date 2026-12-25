// Pháo Mây: chơi cùng bạn.

// Chủ phòng tính mọi phát bắn rồi gửi kịch bản; khách chỉ gửi góc, lực, đồ dùng. Mỗi lượt có số thứ tự (s.lan) nên tin lỡ thì xin lại được cả ván.
const cp = { che: "dau", map: "", so: 2, may: "vua", chang: 0, dong: 0, muc: 1 };
let pheToi = 0,
  caiPhong = null,
  xinLuc = 0;
const chuPhong = () => [...phong.nguoi].find(([, x]) => x.cp)?.[0] ?? 0;
const phong = NhapVai.phong({
  g: "phao-may",
  tenGame: "Pháo Mây",
  toiDa: 8,
  toi: () => {
    const v = minh && V.get(minh.id),
      r = {
        x: v ? Math.round(v.x) : 0,
        z: v ? Math.round(v.yd) : 0,
        h: v?.huong || 1,
        g: Math.round(goc),
        vg: demo ? "sanh" : "tran",
        nv: hs.nv,
        vk: hs.vk,
        ban: hs.ban,
        mac: hs.mac,
        kn: hs.kn,
        dc: hs.dc,
        phe: pheToi,
      };
    if (phong.net?.host) {
      r.cp = cp;
      r.lan = !demo && s ? s.lan : 0;
      r.het = s?.win !== null;
    }
    return r;
  },
  moi(id, x) {
    if (x.cp && !phong.net?.host) {
      caiPhong = x.cp;
      treLan = Number(x.lan) || 0;
      if (treLan && !x.het && demo && !$("nv-bang").open && performance.now() - xinLuc > 3000) {
        xinLuc = performance.now();
        phong.gui(id, { k: "xin" });
      }
    }
    if (!demo && s && !kich) {
      const q = PM.nguoiDi(s),
        v = q && V.get(q.id);
      if (q && q.chu === id && v && q !== minh) {
        if (Math.abs(x.x - v.x) > 1) v.pose = "di";
        else v.pose = "dung";
        v.x = x.x;
        v.yd = x.z;
        v.huong = x.h < 0 ? -1 : 1;
        v.goc = x.g;
      }
    }
    veSanh();
  },
  di(id) {
    if (s && !demo) {
      if (khach && caiPhong && !phong.nguoi.size) return;
      const q = s.ng.find((o_) => o_.chu === id);
      if (q && !khach) {
        q.chu = null;
        q.may = "kho";
        if (s.luot === q.id && !kich) vaoLuot();
      }
    }
    veSanh();
  },
  rieng(tu, d) {
    if (phong.net.host) {
      if (d.k === "xin" && !demo && s) phong.gui(tu, { k: "bd", s });
      if ((d.k === "ban" || d.k === "bo" || d.k === "dung") && !demo && s && d.lan === s.lan) {
        if (kich) tuXa = { tu, ...d };
        else nhanBan(tu, d);
      }
      return;
    }
    if (d.k === "bd" && hopLe(d.s)) {
      khach = true;
      demo = false;
      guiHoi = 0;
      moVan(d.s);
    }
    if (d.k === "kb" && Array.isArray(d.kb) && hopLe(d.s) && !demo) {
      if (kich) hang.push(d);
      else nhanKich(d);
    }
  },
  chat(ten, chu) {
    bao(`${ten}: ${chu}`);
    const o_ = s?.ng.find((x) => x.ten === ten),
      v = o_ && V.get(o_.id);
    if (v && !demo) ve.bay(v.x, v.y - 100, chu.slice(0, 26), "khien");
    Nhac.phat("bam");
  },
  doi() {
    if (!phong.net) {
      caiPhong = null;
      treLan = 0;
      if (khach && !demo) {
        khach = false;
        dongBang();
        chayDemo();
      } else if (!demo && s)
        for (const o_ of s.ng)
          if (o_.chu && o_.chu !== "toi") {
            if (o_ === minh) o_.chu = "toi";
            else {
              o_.chu = null;
              o_.may = "kho";
            }
          }
    }
    veSanh();
  },
});
const hopLe = (x) =>
  x &&
  x.che !== "thu" &&
  Object.hasOwn(D.BAN_DO, x.map) &&
  Array.isArray(x.ng) &&
  Array.isArray(x.ho) &&
  Array.isArray(x.thung) &&
  x.thung.every((c) => c && Number.isFinite(c.x + c.y) && Object.hasOwn(D.THUNG, c.l)) &&
  Array.isArray((x.hen ??= [])) && // chủ phòng còn bản cũ thì chưa có
  x.hen.every((c) => c && Number.isFinite(c.x + c.y + c.con) && Object.values(D.SUNG).some((v) => v.dan === c.dan)) &&
  Number.isInteger(x.lan) &&
  x.ng.every(
    (o_) =>
      Number.isFinite(o_.x + o_.y + o_.hp + o_.max + o_.R) &&
      Object.hasOwn(D.SUNG, o_.vk) &&
      (!o_.quai || Object.hasOwn(D.QUAI, o_.quai)) &&
      (!o_.nv || D.NHAN_VAT.includes(o_.nv)) &&
      (!o_.ban || Object.hasOwn(D.BAN, o_.ban)) &&
      Object.keys(D.MAC).every((k) => !o_.mac?.[k] || Object.hasOwn(D.MAC[k], o_.mac[k])) &&
      o_.nguoi &&
      Array.isArray(o_.kn) &&
      o_.kn.every((k) => D.KY_CHON.includes(k)) &&
      Array.isArray(o_.dc) &&
      o_.dc.every((k) => Object.hasOwn(D.DO, k)),
  );
function nhanKich(d) {
  if (d.s.lan <= s.lan) return;
  if (d.s.hat !== s.hat) {
    dat = PM.dungDat(d.s.map, d.s.hat);
    s.ho = [];
  }
  const cuHo = s.ho.length,
    lucCu = minh?.lucTruoc;
  if (d.s.lan > s.lan + 40 || d.s.ho.length < cuHo) return phong.gui(chuPhong(), { k: "xin" });
  s = d.s;
  for (const [x, y, r, dap] of s.ho.slice(cuHo)) PM.dao(dat, x, y, r, dap ? 1 : 0);
  minh = s.ng.find((o_) => o_.chu === phong.net?.id) || null;
  if (minh) minh.lucTruoc = lucCu;
  daBan = 1;
  phat(d.kb);
}
function nhanBan(tu, d) {
  // chủ phòng: lệnh của khách. Đi lại từng bước theo luật nên khách không nhảy cóc được
  const o_ = PM.nguoiDi(s);
  if (!o_ || o_.chu !== tu || s.win !== null) return;
  if (d.k === "bo") return thucHien(PM.boLuot(s, dat));
  const l = d.lenh;
  if (!l || typeof l !== "object") return;
  const dau = [];
  for (let k = 0; k < 200 && Number.isFinite(l.x) && Math.abs(l.x - o_.x) > 1 && PM.buocDi(dat, o_, Math.sign(l.x - o_.x)); k++)
    PM.nhat(s, o_, dau);
  const kb = (d.k === "dung" && PM.dungDo(s, dat, l.dung)) || (d.k === "dung" ? PM.boLuot(s, dat) : PM.ban(s, dat, l));
  thucHien(kb && [...dau, ...kb]);
}
function batPhong(doi = {}) {
  Object.assign(cp, doi);
  const ds = [
    { ...toiMoi(), kim: 1, chu: phong.net.id, phe: pheToi },
    ...[...phong.nguoi].map(([id, x]) => ({
      ten: x.ten,
      nv: D.NHAN_VAT.includes(x.nv) ? x.nv : D.NHAN_VAT[1],
      vk: x.vk,
      ban: x.ban,
      mac: x.mac,
      kn: x.kn,
      dc: x.dc,
      phe: x.phe ? 1 : 0,
      chu: id,
    })),
  ];
  if (cp.che === "phieu") {
    for (const x of ds) x.phe = 0;
    for (let i = 0; i < cp.dong; i++) ds.push(mayMoi(0, i, "kho"));
    return batDau({ che: "phieu", chang: cp.chang, muc: cp.muc, ds });
  }
  if (cp.che === "sinh") {
    for (const x of ds) x.phe = 0;
    return batDau({ che: "sinh", map: "", ds });
  }
  for (const p of [0, 1]) for (let i = ds.filter((x) => x.phe === p).length; i < cp.so; i++) ds.push(mayMoi(p, i, cp.may));
  if (![0, 1].every((p) => ds.some((x) => x.phe === p))) return bao("Mỗi đội cần ít nhất một người");
  batDau({ che: "dau", map: cp.map, ds });
}
let sanhCu = "";
function veSanh() {
  const n = phong.net,
    h = $("trong-phong");
  $("tao").hidden = $("ma").parentElement.hidden = !!n;
  h.hidden = !n;
  if (!n) {
    h.innerHTML = sanhCu = "";
    return;
  }
  $("nv-phong").textContent = n.host
    ? "Phòng đã mở. Gửi link mời, chọn kiểu chơi rồi bấm Bắt đầu."
    : "Đã vào phòng. Chọn đội rồi chờ chủ phòng bắt đầu.";
  const ch = n.host ? cp : caiPhong || cp,
    ds = [[n.id, { ten: $("ten-toi").value.trim() || "Bạn", phe: pheToi, nv: hs.nv }], ...phong.nguoi],
    ma = JSON.stringify([n.ma, ch, ds.map(([i, x]) => [i, x.ten, x.phe, x.nv])]);
  if (ma === sanhCu) return;
  sanhCu = ma;
  const phieu = ch.che !== "dau",
    cot = (p) =>
      `<ul class="p${p}">${
        ds
          .filter(([, x]) => phieu || (x.phe ? 1 : 0) === p)
          .map(([, x]) => `<li>${an(x.ten)}</li>`)
          .join("") || "<li><i>Trống</i></li>"
      }</ul>`;
  h.innerHTML = `<div class="hang s-moi"><span>Mã phòng <b>${an(n.ma)}</b> · ${phong.dong}/8 người</span></div><div class="doi-hinh">${cot(0)}${phieu ? "" : cot(1)}</div><div class="chon"></div>`;
  phong.moi(h.querySelector(".s-moi"));
  const roi = document.createElement("button");
  roi.type = "button";
  roi.className = "phu";
  roi.textContent = "Rời phòng";
  roi.onclick = () => phong.ra("Bạn đã rời phòng.");
  h.querySelector(".s-moi").append(roi);
  const c = h.querySelector(".chon"),
    d = (k) => (v) => {
      cp[k] = v;
      veSanh();
    };
  if (!phieu) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "phu";
    b.textContent = "Đổi đội";
    b.onclick = () => {
      pheToi = 1 - pheToi;
      veSanh();
    };
    c.append(b);
  }
  if (!n.host) {
    const p = document.createElement("p");
    p.textContent =
      ch.che === "sinh"
        ? "Sinh tồn: cùng trụ càng nhiều đợt càng tốt"
        : phieu
          ? `Cùng đánh trùm: ${D.CHANG[ch.chang | 0]?.ten || ""}`
          : `Chia hai đội, bản đồ ${D.BAN_DO[ch.map]?.ten || "ngẫu nhiên"}`;
    c.append(p);
    return;
  }
  c.append(
    nhomNut(
      "Kiểu chơi",
      [
        ["dau", "Hai đội bắn nhau"],
        ["phieu", "Cùng đánh trùm"],
        ["sinh", "Sinh tồn"],
      ],
      cp.che,
      d("che"),
    ),
  );
  if (cp.che === "phieu")
    c.append(
      nhomNut(
        "Chặng",
        D.CHANG.map((x, i) => [i, `${i + 1}. ${x.ten}`]),
        cp.chang,
        d("chang"),
      ),
      nhomNut(
        "Thêm máy đi cùng",
        [0, 1, 2, 3].map((x) => [x, String(x)]),
        cp.dong,
        d("dong"),
      ),
      nhomNut("Độ khó", KHO_PL, cp.muc, d("muc")),
    );
  else if (!phieu)
    c.append(
      nhomNut(
        "Mỗi đội (thiếu thì máy vào)",
        [1, 2, 3, 4].map((x) => [x, String(x)]),
        cp.so,
        d("so"),
      ),
      nhomNut("Máy", MUC, cp.may, d("may")),
      nhomNut("Bản đồ", DS_MAP, cp.map, d("map")),
    );
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chinh to";
  b.textContent = "Bắt đầu";
  b.onclick = () => batPhong();
  c.append(b);
}
$("tao").onclick = () => {
  Nhac.mo();
  phong.vao("");
};
$("vao-phong").onclick = () => {
  const m = $("ma").value.trim();
  Nhac.mo();
  if (/^\d{6}$/.test(m)) phong.vao(m);
  else $("nv-phong").textContent = "Mã phòng gồm 6 chữ số.";
};
$("choi-mang").querySelector(".s-dong").onclick = () => $("choi-mang").close();
$("mo-mang").onclick = () => $("choi-mang").showModal();
Phong.sanSang();
const tapLai = TapChoi.tao({
  ten: "phao-may",
  dang: () => luotToi() && !phong.net && s.che !== "thu" && !$("nv-bang").open,
  buoc: [
    {
      cham: "Đặt ngón tay lên nhân vật, kéo ngược hướng muốn bắn rồi thả. Kéo càng dài bay càng xa.",
      chuot: "Nhấn chuột vào nhân vật, kéo ngược hướng muốn bắn rồi thả. Kéo càng dài bay càng xa.",
      moc: () => daNem,
      xong: (m) => daNem > m,
      chi: () => ve.raMan(minh.x, minh.y - 30),
    },
    {
      cham: "Mỗi người có một thanh hành động. Thanh đầy là tới lượt. Kỹ năng càng tốn điểm thì thanh của bạn đầy lại càng lâu.",
      ...TapChoi.doc(8),
      chi: () => $("hang-luot"),
    },
    {
      cham: "Đây là gió. Gió thổi về bên nào thì đạn bị đẩy về bên đó, số càng lớn càng mạnh.",
      ...TapChoi.doc(6),
      chi: () => $("gio-so"),
    },
    {
      cham: "Vệt đỏ là đường đạn vừa rồi. Bắn hụt thì so với vệt đó: gần quá thì kéo dài hơn, xa quá thì kéo ngắn lại.",
      ...TapChoi.doc(7),
    },
    {
      cham: "Chọn một kỹ năng cho phát này, rồi kéo bắn như thường. Số nhỏ ở góc là điểm hành động phải tốn.",
      xong: () => kn !== "thuong",
      chi: () => $("ky"),
    },
    {
      cham: "Hàng trên là đạo cụ: bấm một lần để xem, bấm lần nữa để dùng. Nút Bỏ lượt chỉ tốn 2 điểm.",
      ...TapChoi.doc(8),
      chi: () => $("dc"),
    },
    {
      chuot: "Thùng rơi từ trời là quà: đi tới nhặt, hoặc bắn trúng là được.",
      cham: "Thùng rơi từ trời là quà: đi chạm vào, hoặc bắn trúng là được.",
      ...TapChoi.doc(6),
    },
  ],
});

// Thách bạn ở Sinh tồn chơi một mình: cùng số máy đi cùng, ai qua nhiều đợt hơn thì thắng.
const thach = Thach.tao({
  game: "phao-may",
  ten: "Sinh tồn Pháo Mây",
  chu: (k) => `qua ${k.h} đợt`,
  cach: {
    doc: () => ({ dong: cauHinh.ds.length - 1 }),
    hop: (d) => [0, 1, 2, 3].includes(d.dong),
    moTa: (d) => (d.dong ? `Sinh tồn cùng ${d.dong} máy` : "Sinh tồn một mình"),
    dat: (d) => {
      hs.dong = d.dong;
      luu();
      batSinh();
    },
  },
});
window.phaoMay = {
  get s() {
    return s;
  },
  get minh() {
    return minh;
  },
  get kich() {
    return kich;
  },
  get demo() {
    return demo;
  },
  get khach() {
    return khach;
  },
  get dat() {
    return dat;
  },
  get thung() {
    return thung;
  },
  phong,
  hs,
  cp,
  batDau,
  batPhong,
  dauMay,
  phieuLuu,
  thuTai,
  luotToi,
  banNgay,
  datGoc,
  ve,
  get V() {
    return V;
  },
}; // cho script thử
veToi();
chayDemo();
requestAnimationFrame(khung);
