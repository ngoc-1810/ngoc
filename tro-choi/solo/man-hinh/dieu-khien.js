// Bàn phím và nút cảm ứng, đổi thành các nút của luật (N).
const PHIM_NUT = [
    {
      KeyA: "trai",
      KeyD: "phai",
      KeyW: "nhay",
      KeyS: "thu",
      KeyF: "danh",
      KeyG: "c1",
      KeyH: "c2",
      KeyR: "luot",
      KeyT: "tuyet",
      KeyE: "tro",
      KeyY: "hien",
    },
    {
      ArrowLeft: "trai",
      ArrowRight: "phai",
      ArrowUp: "nhay",
      ArrowDown: "thu",
      KeyJ: "danh",
      KeyK: "c1",
      KeyL: "c2",
      KeyU: "luot",
      KeyI: "tuyet",
      KeyO: "tro",
      KeyP: "hien",
    },
  ],
  giuPhim = [0, 0];
let giuCham = 0;
const dangDanh = () => tr && !tr.dung && $("bang").hidden;
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !tr) return;
  if (e.code === "Escape" && !e.repeat && $("bang").hidden) return tamDung();
  if (!dangDanh()) return;
  PHIM_NUT.forEach((p, i) => {
    if (!p[e.code]) return;
    giuPhim[i] |= N[p[e.code]];
    e.preventDefault();
  });
});
addEventListener("keyup", (e) => PHIM_NUT.forEach((p, i) => p[e.code] && (giuPhim[i] &= ~N[p[e.code]])));
const can = CamUng.tao({ lop: $("touch"), can: $("joy"), nhin() {} });
for (const el of document.querySelectorAll("#touch [data-nut]")) {
  const n = N[el.dataset.nut];
  can.nut(
    el,
    () => (giuCham |= n),
    () => (giuCham &= ~n),
  );
}
function thaHet() {
  giuPhim[0] = giuPhim[1] = giuCham = 0;
  can.tha();
}
addEventListener("blur", thaHet);
function nhapCham() {
  let b = giuCham;
  if (can.x > 0.32) b |= N.phai;
  else if (can.x < -0.32) b |= N.trai;
  if (can.y < -0.72) b |= N.nhay;
  else if (can.y > 0.72 && Math.abs(can.x) < 0.55) b |= N.thu;
  return b;
}
