// Bắc Nam Truyền Kỳ: nút, phím.

const veCuoi = () => {
    $("cuoi").innerHTML = BT(G.cuoi ? "chay" : "cuoi");
  },
  doiCuoi = () => {
    if (ban) return;
    G.cuoi = !G.cuoi;
    Nhac.phat("mo");
    taoNgua();
    luu();
  };
const NUT = [
  ["nhom", "Đội", () => moDoi()],
  ["ao", "Đồ", () => moDo()],
  ["phuban", "Thử thách", () => moThuThach()],
  ["thet", "Bang", () => moBang()],
  ["dongho", "Auto", batTreo],
  ["ban", "Bạn bè", () => $("choi-mang").showModal()],
  ["cai", "Cài đặt", moCaiDat],
];
for (const [k, t, f] of NUT) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "lop";
  b.style.position = "relative";
  b.setAttribute("aria-label", t);
  b.innerHTML = BT(k);
  if (f === batTreo) b.id = "nut-treo";
  b.onclick = () => {
    if (!ban) {
      dk.tha();
      f();
    }
  };
  $("thuc-don").append(b);
}
for (const id of ["the-toi", "muc", "ban-nho"]) $(id).classList.add("cham");
$("the-toi").onclick = () => !ban && moDoi();
$("muc").onclick = tuDi;
$("ban-nho").onclick = () => !ban && moBanDo();
$("cuoi").onclick = doiCuoi;
$("nhay").innerHTML = BT("tocBien");
$("nhay").onclick = nhay;
$("noi-nut").onclick = lam;
$("k-auto").addEventListener("click", () => {
  if (!DAU.tuDong) tatTreo();
});
function tuDi() {
  if (ban) return;
  if ($("muc").classList.contains("vao-pb")) return moThuThach("pb");
  if (!nho.tuDi()) moBanDo();
}
const sanQuai = () => !G.moi && theoKn === null && BUOC[G.b]?.k === "quai" && BUOC[G.b].v === G.vung; // bước hạ quái: tới bãi rồi thì tự đi săn tiếp
// Auto treo máy: tự tìm quái trong vùng, tự đánh, đánh xong đi tìm tiếp. Kéo cần điều khiển, thua trận hay bấm lại là dừng.
function tatTreo() {
  if (!treo) return;
  treo = false;
  tg.tuDi = false;
  nutTreo();
  veHud();
}
function batTreo() {
  if (treo) {
    bao("Đã dừng Auto");
    return tatTreo();
  }
  if (ban || G.moi) return;
  if (!V[G.vung].quai) return bao("Trong thành không có quái. Mở Bản đồ, chọn một vùng rồi bật Auto.");
  treo = true;
  nutTreo();
  bao("Auto: tự tìm quái và tự đánh. Kéo cần để dừng.", "vui");
}
const nutTreo = () => {
  const b = $("nut-treo");
  b.classList.toggle("bat", treo);
  b.setAttribute("aria-pressed", treo);
};
function phim(ma) {
  if (document.body.classList.contains("o-dau") || $("nv-bang").open || $("choi-mang").open) return;
  if (DAU.dang) {
    const k = /^Digit([1-9])$/.exec(ma)?.[1];
    if (k) DAU.dang.phim?.(k - 1);
    if (ma === "KeyA") $("k-auto").click();
    if (ma === "KeyX" && !$("k-lenh").hidden) $("k-lenh").click();
    return;
  }
  if (ma === "Space" && !tg.gan && !NhapVai.dangThoai()) return nhay();
  if (ma === "KeyE" || ma === "Space" || ma === "Enter") return lam();
  if (ban || NhapVai.dangThoai()) return;
  ({
    KeyQ: () => moDoi(),
    KeyB: () => moDo(),
    KeyT: () => moThuThach(),
    KeyH: () => moBang(),
    KeyM: moBanDo,
    KeyG: tuDi,
    KeyR: doiCuoi,
    KeyZ: batTreo,
    KeyF: nhay,
  })[ma]?.();
}
