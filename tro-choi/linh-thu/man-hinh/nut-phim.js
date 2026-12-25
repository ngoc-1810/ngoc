// Linh Thú: nút, phím.

const veCuoi = () => {
    $("cuoi").innerHTML = BT(G.cuoi ? "chay" : "cuoi");
  },
  doiCuoi = () => {
    if (ban) return;
    if (G.cuoi && duoiNuoc()) return bao("Đang ở giữa nước, vào bờ rồi hãy xuống.");
    if (G.cuoi) {
      G.cuoiCu = G.cuoi;
      G.cuoi = "";
    } else G.cuoi = G.cuoiCu || "soixam";
    Nhac.phat("mo");
    taoNgua();
    veHud();
    luu();
  };
const MUC = [
  ["doi", "Đội", () => moDoi()],
  ["tui", "Túi", () => moTui()],
  ["sach", "Sách", moSach],
  ["boss", "Khổng lồ", moKhongLo],
  ["nhiemvu", "Mỗi ngày", () => moViecNgay()],
  ["ban", "Bạn bè", () => $("choi-mang").showModal()],
  ["cai", "Cài đặt", moCaiDat],
];
for (const [k, t, f] of MUC) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "lop";
  b.style.position = "relative";
  b.setAttribute("aria-label", t);
  b.innerHTML = BT(k);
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
$("ban-nho").onclick = () => !ban && moBanDo();
$("muc").onclick = tuDi;
$("cuoi").onclick = doiCuoi;
$("nhay").innerHTML = BT("tocBien");
$("nhay").onclick = nhay;
$("noi-nut").onclick = lam;
function tuDi() {
  if (ban) return;
  thuCan();
  if (!nho.tuDi()) moBanDo();
}
function phim(ma) {
  if (document.body.classList.contains("o-dau")) return;
  if ($("nv-bang").open || $("choi-mang").open) return;
  if (document.body.classList.contains("dang-dau")) {
    const k = /^Digit([1-4])$/.exec(ma)?.[1];
    if (k && !$("d-nut").hidden) $("d-nut").querySelectorAll(".chieu")[k - 1]?.click();
    return;
  }
  if (ma === "Space" && !nutCu && !NhapVai.dangThoai()) return nhay();
  if (ma === "KeyE" || ma === "Space" || ma === "Enter") return lam();
  if (ban || NhapVai.dangThoai()) return;
  ({ KeyQ: () => moDoi(), KeyB: () => moTui(), KeyL: moSach, KeyM: moBanDo, KeyK: moKhongLo, KeyG: tuDi, KeyR: doiCuoi, KeyF: nhay })[
    ma
  ]?.();
}
