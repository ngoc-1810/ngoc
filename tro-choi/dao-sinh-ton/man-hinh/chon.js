// Màn chọn loài: con vật thật đứng giữa đồng cỏ, máy quay lượn quanh, kéo để xoay.
const CHO_DUNG = [222, -62];
let chonLoai = "raptor",
  mau = null,
  locNhom = "";
const NHOM = { "": "Tất cả", long: "Khủng long", thu: "Thú rừng", bo: "Bò sát" },
  AN = { thit: "Ăn thịt", co: "Ăn cỏ", tap: "Ăn tạp" };
const loaiMo = () => Object.keys(LOAI).filter((k) => !locNhom || LOAI[k].nhom === locNhom);
function veChon() {
  const kl = kyLuc();
  $("loc").replaceChildren(
    ...Object.entries(NHOM).map(([k, t]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t;
      b.setAttribute("aria-pressed", k === locNhom);
      b.onclick = () => {
        locNhom = k;
        veChon();
      };
      return b;
    }),
  );
  $("ds-loai").replaceChildren(
    ...loaiMo().map((k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.loai = k;
      b.setAttribute("aria-pressed", k === chonLoai);
      b.innerHTML = `<img src="anh/${k}.webp" alt="" loading="lazy" width="96" height="72"><span>${LOAI[k].ten}</span>`;
      if (!KhoDo.co("loai", k)) b.classList.add("chua");
      if (KhoDo.kim("loai", k) > 1) b.classList.add("kim");
      if (kl[k]?.g >= 3) b.classList.add("xong"); // đã từng nuôi tới Đầu đàn
      b.onclick = () => chon(k);
      return b;
    }),
  );
}
function chon(k) {
  chonLoai = k;
  try {
    localStorage.setItem("dst-chon", k);
  } catch {
    /* máy cấm lưu */
  }
  for (const b of $("ds-loai").children) b.setAttribute("aria-pressed", b.dataset.loai === k);
  const L = LOAI[k],
    c = Luat.chiSo(Luat.taoCon(k, 1)),
    thanh = (t, v, chu) => `<li>${t}<b>${chu}</b><i style="--n:${kep(v, 0.03, 1) * 100}%"></i></li>`;
  $("l-ten").textContent = L.ten;
  $("l-an").textContent =
    `${AN[L.an]}, ${L.dan > 1 ? "sống theo đàn" : "sống một mình"}${L.bay ? ", biết bay" : L.boi ? ", bơi giỏi" : ""}`;
  $("l-mo").textContent = L.mo;
  $("l-so").innerHTML =
    thanh("Cân nặng", Math.log10(L.nang) / 4.45, L.nang >= 1000 ? (L.nang / 1000).toFixed(1) + " tấn" : L.nang + " kg") +
    thanh("Máu", Math.sqrt(c.mau / 3500), c.mau) +
    thanh("Sức cắn", Math.sqrt(c.can / 205), Math.round(c.can)) +
    thanh("Tốc độ", (L.bay || L.chay) / 17, Math.round((L.bay || L.chay) * 3.6) + " km/giờ");
  const khoa = !KhoDo.co("loai", k);
  $("vao").textContent = khoa ? `Mở khoá: ${KhoDo.chu(KhoDo.gia("loai", k))}` : "Nở từ trứng";
  $("vao").onclick = () =>
    khoa
      ? KhoDo.mua("loai", k, L.ten, () => {
          veChon();
          chon(k);
        })
      : batDauDoi();
  if (mau) boCon(mau);
  mau = themCon(k, 1, ...CHO_DUNG, { goc: 0.6, da: daCua(k) });
  mau.cs = Luat.chiSo(mau);
  mau.hien = 0;
  Object.assign(mq, { ngang: 0.6 + 0.75, doc: 0.12, co: false, xa: 1 });
}
function batDauDoi() {
  const cu = docLuu();
  if (cu && cu.lon > 0.05 && !confirm(`Bỏ con ${LOAI[cu.loai].ten} đang nuôi (lớn ${Math.floor(cu.lon * 100)}%) để bắt đầu con mới?`))
    return;
  vao(Object.assign(Luat.taoCon(chonLoai, 0), { doi_: 1, dao: daoChon() }));
}
function vao(con) {
  Tieng3.mo();
  if (mau) boCon(mau);
  mau = null;
  mq.xa = 1;
  if (cham) document.documentElement.requestFullscreen?.({ navigationUI: "hide" })?.catch(() => {});
  vaoDoi(con);
}
function veDau() {
  for (const b of tg.con.filter((x) => x.may?.riengTu && x.theo === tg.toi)) boCon(b);
  if (tg.toi) boCon(tg.toi);
  boChua();
  if (tg.nhinDem) batNhinDem();
  Object.assign(tg, { toi: null, che: "dau", dung: false, gio: 9 });
  $("dau").hidden = false;
  $("hud").hidden = true;
  $("touch").hidden = true;
  $("chet").hidden = true;
  const cu = docLuu(),
    n = $("tiep");
  n.hidden = !cu;
  if (cu) {
    n.textContent = `Chơi tiếp ${LOAI[cu.loai].ten} ${Math.floor(cu.lon * 100)}%`;
    n.onclick = () => vao(cu);
  }
  $("vao").classList.toggle("chinh", !cu);
  $("vi").replaceChildren(KhoDo.vi());
  veChon();
  veDao();
  chon(chonLoai);
}
// Con mẫu thỉnh thoảng gầm, đi vài bước tại chỗ để thấy dáng.
function buocMau(dt) {
  if (!mau) return;
  mau.hien += dt;
  if (mau.hien > 7) {
    mau.hien = 0;
    mau.gamT = Math.max(1.2, mau.L.keu.dai);
    Tieng3.keu(mau, 0.6);
  }
  mau.gamT = Math.max(0, mau.gamT - dt);
  if (!keoMau) mq.ngang += dt * 0.12;
  buocMay(dt, mau);
  // máy tính: bảng thông tin nằm bên trái nên đẩy con vật sang phải; điện thoại dọc: đẩy lên trên
  const doc = innerWidth < innerHeight,
    W = innerWidth,
    H = innerHeight;
  camera.setViewOffset(W, H, doc ? 0 : -W * 0.1, doc ? H * 0.2 : H * 0.07, W, H);
}
let keoMau = null;
$("dau-canh").addEventListener("pointerdown", (e) => {
  keoMau = [e.clientX, e.clientY];
  $("dau-canh").setPointerCapture(e.pointerId);
});
$("dau-canh").addEventListener("pointermove", (e) => {
  if (!keoMau) return;
  xoayMay(e.clientX - keoMau[0], e.clientY - keoMau[1], 0.008);
  keoMau = [e.clientX, e.clientY];
});
for (const k of ["pointerup", "pointercancel"]) $("dau-canh").addEventListener(k, () => (keoMau = null));
$("xem-lt").onclick = () => {
  $("lt-ten").textContent = `Lộ trình của ${LOAI[chonLoai].ten}`;
  veLoTrinh($("lt-than"), chonLoai);
  moBang("lo-trinh");
};
