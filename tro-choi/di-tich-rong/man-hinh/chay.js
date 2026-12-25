// Di Tích Rồng: khung nút quanh màn, chọn tộc lúc đầu, tập chơi, vòng chạy. Nạp sau cùng.

// Thu vàng và cho ăn cả đàn trên đảo đang đứng.
function thuHet() {
  const n = rongDao().reduce((s, r) => s + thuCua(r), 0);
  if (!n) return loi("Rồng chưa có vàng, chờ thêm chút nữa.");
  Nhac.phat("tien");
  bao(`Thu ${soDep(n)} vàng`, "vui");
  doi();
}
function choHet() {
  let n = 0;
  for (const r of rongDao()) {
    const m = Object.keys(D.AN).find((k) => D.AN[k].thich === D.LOAI[r.loai].toc);
    if (DR.choAn(v, r, m, gio()).loi) continue;
    n++;
    const c = choCua(r);
    hatBay.push({ t: 0, x: c.x, y: c.y - lon(r) * 0.8, chu: "♥", mau: "#ff7d9c" });
  }
  if (!n) return loi("Cả đàn đang no.");
  Nhac.phat("hoi");
  bao(`Cho ${n} rồng ăn`, "vui");
  doi();
}
function xepDo() {
  bayDo = !bayDo;
  document.body.classList.toggle("bay-do", bayDo);
  bao(bayDo ? "Chạm một chỗ trên đảo để bày hay đổi đồ. Bấm búa lần nữa là xong." : "Đã xếp xong.");
}
// [mã, tên, hình, việc, có chấm đỏ không]
const NUT = {
  duoi: [
    ["qua", "Quà ngày", "qua", nhanQua, () => !v.ngay.qua],
    ["kiem", "Viễn chinh", "danh", moBanDo],
    ["doi", "Đội hình", "tham", () => moDoi()],
    [
      "lo",
      "Ấp trứng",
      "trung",
      moLo,
      () => v.lo.some((o) => gio() >= o.xong) || (v.lo.length < DR.SO_LO && Object.keys(v.trung).length > 0),
    ],
    ["lai", "Lai tạo", "timLon", moLai],
    ["hoa", "Tiến hoá", "tienHoa", () => moDsRong("hoa", "Tiến hoá"), () => v.rong.some((r) => r.cap >= (D.DOAN[r.doan + 1]?.cap || 99))],
    ["sach", "Sách", "sachPhep", () => moDsRong("sach", "Học sách")],
    ["dau", "Đấu trường", "cup", moDau],
    ["so", "Sổ rồng", "sach", moSo],
    ["bua", "Trang trí", "bua", xepDo],
  ],
  tren: [
    [
      "vuon",
      "Vườn hoa",
      "vuon",
      () => moVuon(),
      () => DR.buoiCho(v, buoi()) > 0 || v.ngay.luotHoa < D.LUOT_HOA || DR.mocCho(v, tongHoa()).length > 0,
    ],
    ["quay", "Quay may mắn", "quay", moQuay, () => v.ngay.quay < DR.LUOT_QUAY],
    ["thuyen", "Thám hiểm", "thuyen", moThuyen, () => !!v.thuyen && gio() >= v.thuyen.xong],
    ["mang", "Bạn bè", "nhom", () => $("choi-mang").showModal()],
    ["cai", "Cài đặt", "cai", moCaiDat],
  ],
  trai: [
    ["thu", "Thu vàng", "ngocQuy", thuHet, () => rongDao().some((r) => DR.vangCua(r, gio()) > 30)],
    ["bay", "Đua bay", "bay", moBay, () => v.ngay.luotBay < D.BAY.luot],
    ["an", "Cho ăn", "thuoc", choHet, () => rongDao().some((r) => DR.doNo(r, gio()) < 30)],
  ],
  goc: [
    [
      "viec",
      "Nhiệm vụ",
      "cuon",
      moViec,
      () => D.VIEC.some((x) => (v.ngay.d[x.k] || 0) >= x.n && !v.ngay.nhan.includes(x.k)) || DR.xongTT(v).length > 0,
    ],
    ["shop", "Shop", "shop", () => moShop()],
    ["balo", "Balo", "balo", moBalo],
  ],
};
for (const [cho, ds] of Object.entries(NUT))
  for (const [ma, ten, hinh, viec] of ds) {
    const b = el(
      `<button type="button" id="n-${ma}" class="${cho === "duoi" ? "o-vang" : "tron-vang"}" aria-label="${ten}">${BI(hinh)}<small>${ten}</small></button>`,
    );
    b.onclick = () => {
      Nhac.mo();
      viec();
    };
    $(cho).append(b);
  }
$("dao-sau").innerHTML = BI("phai");
$("dao-truoc").innerHTML = BI("trai");
$("dao-sau").onclick = () => sangDao(1);
$("dao-truoc").onclick = () => sangDao(-1);
$("toi").onclick = moSo;
function veKhung() {
  const cap = DR.capCua(v.d),
    moc = (c) => 25 * (c - 1) ** 2,
    t = $("toi"),
    r = DR.doiCua(v)[0] || v.rong[0];
  if (r) t.querySelector("img").src = R.anh(r.loai, r.doan, r.mac);
  t.querySelector(".sao").textContent = cap;
  t.querySelector(".thanh i").style.width = ((v.d - moc(cap)) / (moc(cap + 1) - moc(cap))) * 100 + "%";
  const ds = v.rong.filter((x) => x.dao === v.dao);
  t.querySelector(".no i").style.width = (ds.length ? ds.reduce((s, x) => s + DR.doNo(x, gio()), 0) / ds.length : 0) + "%";
  $("vang").textContent = soDep(v.vang);
  $("kim").textContent = soDep(v.kim);
  if (!xem)
    for (const ds of Object.values(NUT)) for (const [ma, , , , cham] of ds) if (cham) $("n-" + ma).classList.toggle("cham-do", !!cham());
}
// ---------- Lần đầu: nghe chuyện rồi chọn tộc ----------
function chonToc() {
  const h = $("chon-toc");
  h.hidden = false;
  document.body.classList.add("trong-tran");
  h.innerHTML = `<h1>Di Tích Rồng</h1><p>Hắc Long sắp phá phong ấn. Chọn một tộc rồng để bắt đầu, sau này nuôi tộc nào cũng được.</p><div class="ds-toc">${Object.entries(
    D.TOC,
  )
    .map(([k, T]) => {
      const l = Object.keys(D.LOAI).find((x) => D.LOAI[x].toc === k);
      return `<button type="button" data-t="${k}" style="--m:${T.mau}"><img src="${R.anh(l, 1)}" alt=""><b>${T.ten}</b><small>${T.ta}</small></button>`;
    })
    .join("")}</div>`;
  h.onclick = (e) => {
    const t = e.target.closest("[data-t]")?.dataset.t;
    if (!t) return;
    Nhac.mo();
    Nhac.phat("hoa");
    DR.batDau(v, t, gio());
    h.hidden = true;
    document.body.classList.remove("trong-tran");
    doi();
    hienTenDao();
  };
}
let truoc = performance.now(),
  nhip = 0;
function khung(nay) {
  requestAnimationFrame(khung);
  const dt = Math.min(0.1, (nay - truoc) / 1000),
    t = nay / 1000;
  truoc = nay;
  if (tran) return veTran(dt);
  if (chuyen) return veBay(dt);
  if (giuTo) return veTo(dt);
  if (dauNg) return;
  if (!$("man-ban-do").hidden) return veBanDo(t);
  veDao(t, dt);
  // chỗ để khung tập chơi chỉ vào: con rồng đầu tiên
  const r = rongDao()[0],
    c = r && !xem && di.get(r.id);
  if (c) {
    const [x, y] = raMan(c.x, c.y);
    $("cho-chi").style.cssText = `left:${x - 38}px;top:${y - lon(r) * ti - 4}px;width:76px;height:${lon(r) * ti + 8}px`;
  }
}
setInterval(() => {
  DR.sangNgay(v, ngay());
  phong.buoc(1);
  lamMoiLo?.();
  lamMoiThuyen?.();
  lamMoiVuon?.();
  if (!(nhip++ % 2)) veKhung();
}, 1000);
addEventListener("resize", () => {
  coMan();
  coTran();
  coBay();
  coTo();
  coNgoc();
});
$("n-mang").id = "mo-mang";
NhapVai.nutPhong(phong);
Phong.sanSang();
DR.sangNgay(v, ngay());
coMan();
veKhung();
Nhac.nen("dong");
if (!v.toc) chonToc();
const tap = TapChoi.tao({
  ten: "di-tich-rong",
  dang: () => !!v.toc && !dangBan() && !xem && !document.querySelector("dialog[open]") && $("man-ban-do").hidden && $("nv-thoai").hidden,
  buoc: [
    {
      chuot: "Đây là đảo của bạn. Bấm vào rồng để thu vàng hay mở bảng chăm sóc.",
      cham: "Đây là đảo của bạn. Chạm vào rồng để thu vàng hay mở bảng chăm sóc.",
      // khung tập ẩn khi bảng đang mở, nên phải xét dấu vết của bảng sau lúc đóng
      moc: () => delete $("nv-bang").dataset.ten,
      xong: () => !!$("nv-bang").dataset.ten || (v.ngay.d.thu || 0) > 0,
      chi: () => $("cho-chi"),
    },
    {
      cham: "Bấm nút này để cho cả đàn ăn. Rồng ăn là lớn.",
      moc: () => v.ngay.d.an || 0,
      xong: (m) => (v.ngay.d.an || 0) > m || DR.doNo(v.rong[0], gio()) > 90,
      chi: () => $("n-an"),
    },
    {
      cham: "Có một quả trứng trong balo. Mở lò, đặt trứng vào, chín thì gõ vỏ.",
      moc: () => v.lo.length + v.rong.length,
      xong: (m) => v.lo.length + v.rong.length > m,
      chi: () => $("n-lo"),
    },
    {
      cham: "Shop bán trứng bằng vàng. Bạn đủ tiền mua một quả bậc 1, thu vàng và đi viễn chinh để mua tiếp cho đủ đội năm con.",
      moc: () => performance.now(),
      xong: (m) => performance.now() - m > 12000 || $("nv-bang").dataset.ten === "Shop",
      chi: () => $("n-shop"),
    },
    {
      cham: "Bấm kiếm để đi viễn chinh, tìm sáu mảnh phong ấn.",
      moc: () => 0,
      xong: () => !$("man-ban-do").hidden || (v.ngay.d.thang || 0) > 0,
      chi: () => $("n-kiem"),
    },
  ],
});
addEventListener("pointerdown", () => Nhac.mo(), { once: true });
// Phím tắt cho máy tính. Đọc e.code để Shift và bộ gõ tiếng Việt không làm sai.
addEventListener("keydown", (e) => {
  if (
    e.repeat ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    /^(INPUT|TEXTAREA)$/.test(e.target.tagName) ||
    document.querySelector("dialog[open]")
  )
    return;
  if (tran) {
    const lenh = $("tran-lenh").querySelectorAll("button")[["Digit1", "Digit2", "Digit3"].indexOf(e.code)];
    if (lenh) lenh.click();
    else if (e.code === "Space") $("toc-do").click();
    else if (e.code === "KeyX") $("bo-qua").click();
    else return;
    e.preventDefault();
  } else if (giuTo) {
    const i = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5"].indexOf(e.code);
    if (i >= 0) chamThe(i, true);
    else if (e.code === "Space") $("to-toc").click();
    else if (e.code === "Enter") $("to-goi").click();
    else if (e.code === "KeyP") $("to-dung").click();
    else return;
    e.preventDefault();
  } else if (v.toc && !dangBan() && $("man-ban-do").hidden && $("nv-thoai").hidden && /^Arrow(Left|Right)$/.test(e.code))
    sangDao(e.code === "ArrowRight" ? 1 : -1);
});
requestAnimationFrame(khung);
window.diTichRong = {
  v,
  phong,
  doi,
  dauTran,
  moBay,
  vaoTo,
  vaoNgoc,
  get giuTo() {
    return giuTo;
  },
  get dauNg() {
    return dauNg;
  },
  raLenh,
  get chuyen() {
    return chuyen;
  },
  moRong,
  moBanDo,
  tham,
  choCua,
  raMan,
  get tran() {
    return tran;
  },
  get xem() {
    return xem;
  },
}; // cho script thử
