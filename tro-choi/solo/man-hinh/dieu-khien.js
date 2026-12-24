// Bàn phím và nút cảm ứng, đổi thành các nút của luật (N).
// Chơi một mình thì hai bộ phím cộng lại: A D S W đi với J K L U I O. Hai người chung máy: trái dùng F G H R T Y, phải dùng mũi tên với J K L U I O.
const PHIM_NUT = [
    {
      KeyA: "trai",
      KeyD: "phai",
      KeyW: "w",
      KeyS: "thu",
      KeyF: "danh",
      KeyG: "nhay",
      KeyH: "luot",
      KeyR: "c1",
      KeyT: "tuyet",
      KeyY: "tro",
    },
    {
      ArrowLeft: "trai",
      ArrowRight: "phai",
      ArrowUp: "w",
      ArrowDown: "thu",
      KeyJ: "danh",
      KeyK: "nhay",
      KeyL: "luot",
      KeyU: "c1",
      KeyI: "tuyet",
      KeyO: "tro",
      Numpad1: "danh",
      Numpad2: "nhay",
      Numpad3: "luot",
      Numpad4: "c1",
      Numpad5: "tuyet",
      Numpad6: "tro",
    },
  ],
  giuPhim = [0, 0];
let giuCham = 0,
  vuaCham = 0; // chạm rồi nhả ngay trong một khung vẫn được tính một lần bấm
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
    () => ((giuCham |= n), (vuaCham |= n)),
    () => (giuCham &= ~n),
  );
}
function thaHet() {
  giuPhim[0] = giuPhim[1] = giuCham = vuaCham = 0;
  can.tha();
}
addEventListener("blur", thaHet);
function nhapCham() {
  let b = giuCham | vuaCham;
  vuaCham = 0;
  if (can.x > 0.32) b |= N.phai;
  else if (can.x < -0.32) b |= N.trai;
  // đẩy cần lên là W, kéo xuống là S (đỡ): giữ rồi bấm nút thì ra chiêu khác
  if (can.y < -0.55) b |= N.w;
  else if (can.y > 0.55 && Math.abs(can.x) < 0.6) b |= N.thu;
  return b;
}
