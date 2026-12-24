// Di Tích Rồng: vườn hoa, chậu hoa, đánh Rồng Hoa cùng cả phòng.

// Số thứ tự của nửa ngày theo giờ máy: đổi lúc 0 giờ và 12 giờ.
const giayDiaPhuong = () => gio() - new Date().getTimezoneOffset() * 60,
  buoi = () => Math.floor(giayDiaPhuong() / 43200),
  // Phần trăm máu Rồng Hoa đã mất hôm nay: của mình cộng của bạn trong phòng.
  gopHoa = () => [...phong.nguoi.values()].map((o) => ({ ten: o.ten || "Bạn", p: DR.stBan(o.a, ngay()) })).filter((x) => x.p > 0),
  tongHoa = () => gopHoa().reduce((s, x) => s + x.p, v.ngay.st);
const MAU_HOA = ["#ff7fae", "#ffd24a", "#ff8a5c", "#b98bff", "#ffffff", "#6fc6ff"];
function hoaHinh(i, no) {
  const m = MAU_HOA[(i * 7) % MAU_HOA.length],
    canh = (x, r) =>
      [0, 72, 144, 216, 288]
        .map((a) => `<ellipse cx="${x}" cy="${26 - r}" rx="${r * 0.72}" ry="${r}" transform="rotate(${a} ${x} 26)"/>`)
        .join("");
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 58V28M32 48q-13 0-15-11q13 0 15 11M32 52q12-1 15-11q-13 0-15 11" fill="#69c04a" stroke="#2c6a2a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${
    no
      ? `<g fill="${m}" stroke="${DRNet.toi(m, 0.5)}" stroke-width="2">${canh(32, 11)}</g><circle cx="32" cy="26" r="6.5" fill="#ffd84a" stroke="#a8650f" stroke-width="2"/>`
      : `<path d="M32 12c10 6 11 18 0 23c-11-5-10-17 0-23z" fill="${m}" stroke="${DRNet.toi(m, 0.5)}" stroke-width="2"/><path d="M23 28q9 12 18 0q0 10-9 11q-9-1-9-11z" fill="#69c04a" stroke="#2c6a2a" stroke-width="2"/>`
  }</svg>`;
}
const CHAU =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 30h36l-5 28H19z" fill="#d9763a" stroke="#6b2c10" stroke-width="3" stroke-linejoin="round"/><path d="M10 22h44v10H10z" fill="#f0964f" stroke="#6b2c10" stroke-width="3" stroke-linejoin="round"/><path d="M32 22V9M32 16q-10 0-12-9q11 0 12 9M32 14q9 0 12-8q-11-1-12 8" fill="#69c04a" stroke="#2c6a2a" stroke-width="2.6" stroke-linejoin="round"/><path d="M22 38l2 13" stroke="#ffd0a0" stroke-width="3" stroke-linecap="round"/></svg>';
// Tên và hình của một món quà lúc chưa nhận.
const TEN_BAC = (a, b) => `Trứng bậc ${a === b ? a : `${a} đến ${b}`}`;
function monHinh(q) {
  if (q.loai) return `<img src="${R.anhTrung(q.loai)}" alt="">Trứng ${D.LOAI[q.loai].ten}`;
  if (q.trung) return `${BI("trung")}${TEN_BAC(...q.trung)}`;
  if (q.ngoc) return `${ngocHinh("danh", q.ngoc)}Một viên ngọc cấp ${q.ngoc}`;
  const ds = [q.vang && `🪙 ${soDep(q.vang)} vàng`, q.kim && `💎 ${q.kim} kim cương`, q.kn && `⭐ ${q.kn} kinh nghiệm cho cả đội`].filter(
    Boolean,
  );
  return ds.join(", ");
}
const mocChu = (q) =>
  [
    q.vang && soDep(q.vang) + " vàng",
    q.kim && q.kim + " kim cương",
    q.ngoc && "ngọc cấp " + q.ngoc,
    q.trung && TEN_BAC(...q.trung).toLowerCase(),
    q.xeng && q.xeng + " xẻng",
    q.phan && q.phan + " phân bón",
  ]
    .filter(Boolean)
    .join(", ");
const vuiQua = (q) => {
  Nhac.phat("batDuoc");
  khoeQua(q);
  doi();
};
let lamMoiVuon = null,
  oChon = -1;
function moVuon(dang = "vuon") {
  bang("Vườn hoa", (h, k, lai) => ({ vuon: veVuon, chau: veChau, rong: veRongHoa })[k](h, lai), {
    the: [
      ["vuon", "Vườn"],
      ["chau", "Chậu hoa"],
      ["rong", "Rồng Hoa"],
    ],
    dang,
    dong: () => {
      lamMoiVuon = null;
      oChon = -1;
    },
  });
}
function veVuon(h, lai) {
  const V = v.vuon,
    cap = DR.capVuon(v),
    n = DR.buoiCho(v, buoi()),
    het = cap >= D.CAP_VUON.length,
    tu = D.CAP_VUON[cap - 1],
    den = D.CAP_VUON[cap],
    o = D.O_DAT[oChon],
    con = () => "Hoa nở sau " + lauGio(43200 - (giayDiaPhuong() % 43200));
  h.innerHTML = `<div class="vuon-hoa"><div class="vuon-dat">${D.O_DAT.map((x, i) => {
    const roi = V.o.includes(i),
      khoa = !roi && cap < x.cap;
    return `<button type="button" class="${roi ? "roi" : khoa ? "khoa" : ""} ${x.free ? "vang" : ""}" data-o="${i}" aria-pressed="${i === oChon}" aria-label="Ô ${i + 1}${roi ? ", đã trồng hoa" : khoa ? `, cần vườn cấp ${x.cap}` : ", chưa xới"}">${roi ? hoaHinh(i, n > 0) : khoa ? `<small>Cấp ${x.cap}</small>` : `<b>${x.free ? "Tặng" : "?"}</b>`}</button>`;
  }).join("")}</div>
    <div class="vuon-ben"><p class="vuon-cap"><b>Vườn cấp ${cap}</b><span class="thanh"><i style="width:${het ? 100 : ((V.kn - tu) / (den - tu)) * 100}%"></i></span></p>
    <p class="vuon-do"><span>⛏️ <b>${V.xeng}</b> xẻng</span><span>🌱 <b>${V.phan}</b> phân bón</span><span>🌸 <b>${V.hoa}</b> bông hoa</span></p>
    ${
      o && !V.o.includes(oChon)
        ? `<h3>Ô số ${oChon + 1}</h3><p class="ghi-chu">${cap < o.cap ? `Vườn cấp ${o.cap} mới xới được. Thu hoạch hoa để vườn lên cấp.` : o.qua.length > 1 ? "Ô này có nhiều món, chọn một món rồi xới." : o.free ? "Ô vàng, xới không tốn xẻng." : "Xới tốn một xẻng, nhận quà rồi trồng hoa luôn."}</p><div class="vuon-mon">${o.qua.map((q, i) => `<button type="button" class="o" data-xoi="${i}" ${cap < o.cap ? "disabled" : ""}>${monHinh(q)}</button>`).join("")}</div>`
        : `<p class="ghi-chu">${V.o.length ? `${V.o.length}/${D.O_DAT.length} ô có hoa. Hôm nay thu hoạch được thêm ${V.ngay * 10}% kinh nghiệm vườn${V.bon ? `, phân bón thêm ${V.bon * 20}%` : ""}.` : "Chạm một ô đất để xem quà bên dưới."}</p>`
    }
    <div class="hang"><button type="button" class="chinh" data-gat ${n ? "" : "disabled"}>${n ? "Thu hoạch" : V.o.length ? con() : "Chưa trồng hoa"}</button><button type="button" class="phu" data-bon ${V.o.length ? "" : "disabled"}>Bón phân ${V.bon}/${DR.BON_MAX}</button></div></div></div>`;
  lamMoiVuon = () => {
    if (DR.buoiCho(v, buoi()) !== n) return lai(true);
    if (!n && V.o.length) h.querySelector("[data-gat]").textContent = con();
  };
  h.onclick = (e) => {
    const b = e.target.closest("button")?.dataset;
    if (!b) return;
    if (b.o) {
      oChon = +b.o;
      Nhac.phat("bam");
    } else if (b.xoi) {
      const q = DR.xoi(v, oChon, +b.xoi, buoi());
      if (q.loi) return loi(q.loi);
      vuiQua(q.qua);
    } else if ("gat" in b) {
      const q = DR.gatHoa(v, buoi());
      if (q.loi) return loi(q.loi);
      vuiQua([`${q.hoa} bông hoa`, `${q.kn} kinh nghiệm vườn`, ...q.qua]);
      if (q.len) bao(`Vườn lên cấp ${DR.capVuon(v)}, có thêm ô đất để xới`, "vui");
    } else if ("bon" in b) {
      const q = DR.bonPhan(v);
      if (q) return loi(q);
      Nhac.phat("hoi");
      doi();
    }
    lai(true);
  };
}
const lauGio = (s) => `${Math.floor(s / 3600)} giờ ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")} phút`;
function veChau(h, lai) {
  const V = v.vuon,
    thay = V.chau.includes(V.quy);
  lamMoiVuon = null;
  h.innerHTML = `<p class="ghi-chu">Vườn chậu thứ ${V.lan}. Chín chậu, một chậu giấu món đặc biệt: trứng Mẫu Đơn, Lam Ngọc, Cốt Cổ, ngọc cấp 5 hoặc 80 kim cương. Mở một chậu tốn ${D.GIA_CHAU} bông hoa, bạn có <b>${V.hoa}</b>.</p>
    <div class="chau-hoa">${Array.from({ length: D.SO_CHAU }, (_, i) => {
      const mo = V.chau.includes(i);
      return `<button type="button" class="${mo ? (i === V.quy ? "quy" : "mo") : ""}" data-c="${i}" ${mo ? "disabled" : ""} aria-label="Chậu ${i + 1}${mo ? (i === V.quy ? ", có món đặc biệt" : ", đã mở") : ""}">${mo ? hoaHinh(i, true) : CHAU}</button>`;
    }).join("")}</div>
    <div class="hang giua"><button type="button" class="${thay ? "chinh" : "phu"}" data-ke ${thay ? "" : "disabled"}>${thay ? "Sang vườn chậu kế tiếp" : "Tìm ra món đặc biệt thì sang vườn mới"}</button></div>`;
  h.onclick = (e) => {
    const b = e.target.closest("button")?.dataset;
    if (!b) return;
    if (b.c) {
      const q = DR.moChau(v, +b.c);
      if (q.loi) return loi(q.loi);
      vuiQua(q.qua);
      if (q.quy) {
        Nhac.phat("thang");
        bao("Đúng chậu có món đặc biệt!", "vui");
      }
    } else if ("ke" in b) {
      const q = DR.vuonKe(v);
      if (q) return loi(q);
      Nhac.phat("mo");
      doi();
    } else return;
    lai(true);
  };
}
function veRongHoa(h, lai) {
  const b = DR.rongHoa(v, ngay()),
    ban = gopHoa(),
    tong = tongHoa(),
    con = D.LUOT_HOA - v.ngay.luotHoa,
    cho = DR.mocCho(v, tong).length;
  h.innerHTML = `<div class="rong-hoa"><div class="rong-hoa-hinh"><img src="${R.anh(b.loai, 2)}" alt=""><h3>${b.ten}</h3><p>${tocChu(b.loai)} Cấp ${b.cap}</p></div><div>
    <p class="mau-hoa"><span class="thanh"><i style="width:${Math.max(0, 100 - tong)}%"></i></span><b>${tong >= 100 ? "Đã hạ!" : `Còn ${+(100 - tong).toFixed(1)}% máu`}</b></p>
    <p class="ghi-chu">Mỗi ngày một con rồng khác, đánh năm lượt. ${phong.net ? "Sức cả phòng cộng lại." : "Vào phòng cùng bạn thì sức cả phòng cộng lại."}</p>
    <p class="gop-hoa"><span>Mình <b>${v.ngay.st}%</b></span>${ban.map((x) => `<span>${an(x.ten)} <b>${x.p}%</b></span>`).join("")}</p>
    <div class="hang"><button type="button" class="${con ? "chinh" : "phu"}" data-danh ${con ? "" : "disabled"}>${con ? `Đánh (còn ${con} lượt)` : "Mai đánh tiếp nhé"}</button>${cho ? `<button type="button" class="chinh" data-nhan>Nhận quà ${cho} mốc</button>` : ""}<button type="button" class="phu" data-doi>Đổi đội hình</button></div>
    <ul class="moc-hoa">${D.MOC_HOA.map((m) => `<li class="${v.ngay.moc.includes(m.p) ? "nhan" : tong >= m.p ? "duoc" : ""}"><b>${m.p}%</b><span>${mocChu(m.qua)}</span></li>`).join("")}</ul></div></div>`;
  lamMoiVuon = () => tongHoa() !== tong && lai(true);
  h.onclick = (e) => {
    const x = e.target.closest("button")?.dataset;
    if (!x) return;
    if ("doi" in x) return moDoi(() => moVuon("rong"));
    if ("danh" in x) return danhRongHoa();
    if ("nhan" in x) {
      vuiQua(DR.nhanMoc(v, tongHoa()));
      Nhac.phat("thang");
      lai(true);
    }
  };
}
function danhRongHoa() {
  if (v.ngay.luotHoa >= D.LUOT_HOA) return loi("Hôm nay hết lượt đánh Rồng Hoa rồi.");
  if (!sanSang()) return;
  const b = DR.rongHoa(v, ngay());
  dauTran({
    ten: b.ten,
    nen: "co",
    ta: DR.doiCua(v).map(DR.gonRong),
    dich: [b],
    he: D.HE_HOA,
    xong(kq) {
      const q = DR.xongHoa(v, kq);
      doi();
      baoKq(true, 0, q.qua, { ten: `Trừ ${q.p}% máu ${b.ten}`, ve: () => moVuon("rong") });
    },
  });
}
