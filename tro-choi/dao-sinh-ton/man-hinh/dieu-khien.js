// Phím, chuột và nút cảm ứng.
const doNhay = () => (Number($("cd-nhay").value) || 100) / 100;
canDi = CamUng.tao({ lop: $("touch"), can: $("joy"), nhin: (dx, dy) => xoayMay(dx, dy, 0.0062 * doNhay()) });
const dangChoi = () => tg.che === "choi" && !tg.dung && !document.querySelector("dialog[open]");
const VIEC = {
  danh: () => dungKy(-1),
  k1: () => dungKy(0),
  k2: () => dungKy(1),
  k3: () => dungKy(2),
  an: batAn,
  hoi: danhHoi,
  nghi: batNghi,
  nap: batNap,
  keu: () => ($("tieng").hidden ? moTieng() : keuGoi("goi")),
  bay: () => (tg.toi.L.bay ? batBay() : batNhay()),
};
for (const [id, f] of Object.entries(VIEC)) {
  const n = $(id);
  if (!["k1", "k2", "k3", "an"].includes(id))
    n.innerHTML = svg(id === "danh" ? "don" : id) + `<small>${n.getAttribute("aria-label")}</small><kbd>${n.dataset.phim}</kbd>`;
  let giu = 0;
  const xuong = () => {
      if (!dangChoi()) return;
      f();
      if (id === "danh") giu = setInterval(() => dangChoi() && dungKy(-1), 120);
      if (id === "bay") nutBay.len = true;
    },
    len = () => {
      clearInterval(giu);
      if (id === "bay") nutBay.len = false;
    };
  canDi.nut(n, xuong, len);
  n.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    if (e.button === 0) xuong();
  }); // máy tính vẫn bấm được bằng chuột
  addEventListener("mouseup", len);
}
const PHIM = { KeyE: "an", KeyQ: "hoi", KeyZ: "nghi", KeyC: "nap", KeyV: "keu", Digit1: "k1", Digit2: "k2", Digit3: "k3", KeyF: "bay" };
addEventListener("keydown", (e) => {
  if (e.target.closest?.("input, select, textarea") || e.ctrlKey || e.metaKey) return;
  if (tg.che !== "choi" || document.querySelector("dialog[open]")) return;
  if (["Space", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  phim.add(e.code);
  if (e.repeat) return;
  if (e.code === "KeyC" && tg.toi.bay) return;
  const tieng = !$("tieng").hidden && Object.keys(TIENG)[["Digit1", "Digit2", "Digit3"].indexOf(e.code)];
  if (tieng) keuGoi(tieng);
  else if (PHIM[e.code]) VIEC[PHIM[e.code]]();
  else if (e.code === "Space" && tg.toi.L.bay && !tg.toi.bay) batBay();
  else if (e.code === "Space" && !tg.toi.L.bay) batNhay();
  else if (e.code === "KeyM") moBanDo();
  else if (e.code === "Tab" || e.code === "KeyL") moLoTrinh();
  else if (e.code === "KeyN") batNhinDem();
  else if (e.code === "KeyR") tg.tuChay = !tg.tuChay;
  else if (e.code === "KeyP") moCaiDat();
});
addEventListener("keyup", (e) => phim.delete(e.code));
addEventListener("blur", () => phim.clear());
let giuChuot = 0;
$("c").addEventListener("mousedown", (e) => {
  if (cham || !dangChoi()) return;
  if (!document.pointerLockElement)
    return void $("c")
      .requestPointerLock?.()
      ?.catch?.(() => {});
  if (e.button === 0) {
    dungKy(-1);
    clearInterval(giuChuot);
    giuChuot = setInterval(() => dangChoi() && dungKy(-1), 120);
  }
  if (e.button === 2) dungKy(0);
});
addEventListener("mouseup", () => clearInterval(giuChuot));
$("c").addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("mousemove", (e) => {
  if (document.pointerLockElement && tg.che === "choi")
    xoayMay(kep(e.movementX, -200, 200), kep(e.movementY, -200, 200), 0.0024 * doNhay());
});
document.addEventListener("pointerlockchange", () => {
  if (document.pointerLockElement && document.querySelector("dialog[open]")) document.exitPointerLock();
});
addEventListener(
  "wheel",
  (e) => {
    if (dangChoi()) mq.xa = kep(mq.xa * Math.exp(e.deltaY * 0.001), 0.6, 2.2);
  },
  { passive: true },
);
$("n-lt").onclick = moLoTrinh;
$("the-toi").onclick = moLoTrinh;
$("nho").onclick = moBanDo;
$("n-dem").onclick = batNhinDem;
$("n-cd").onclick = $("d-cd").onclick = moCaiDat;
$("chet-dau").onclick = veDau;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    ghiLuu();
    if (tg.che === "choi" && !$("cai-dat").open) moCaiDat();
  }
});
