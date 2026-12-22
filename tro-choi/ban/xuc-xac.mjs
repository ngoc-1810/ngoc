// Xúc xắc khối lập phương thật bằng CSS 3D: lăn từ mép bàn vào, nảy vài cái rồi ngửa đúng mặt.
import { sound } from "./hieu-ung.mjs";
import { nhip } from "./tuy-chinh.mjs";
const CHAM = [[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const NGUA = [null, [0, 0], [-90, 0], [0, -90], [0, 90], [90, 0], [0, 180]]; // góc xoay để mặt 1..6 quay ra trước

export function xucXac(mat) {
  const o = document.createElement("span");
  o.className = "xx";
  o.setAttribute("role", "img");
  o.setAttribute("aria-label", "Xúc xắc " + mat + " điểm");
  const nghieng = document.createElement("span"), khoi = document.createElement("span");
  nghieng.className = "xx-nghieng";
  khoi.className = "xx-khoi";
  for (let m = 1; m <= 6; m++) {
    const f = document.createElement("span");
    f.className = "xx-mat m" + m;
    for (let i = 0; i < 9; i++) {
      const c = document.createElement("i");
      if (CHAM[m].includes(i)) c.className = "cham";
      f.append(c);
    }
    khoi.append(f);
  }
  khoi.style.transform = `rotateX(${NGUA[mat][0]}deg) rotateY(${NGUA[mat][1]}deg)`;
  nghieng.append(khoi);
  o.append(nghieng);
  return o;
}

// Lăn từ (dx, dy) điểm ảnh lệch so với chỗ nằm. Trả về số mili giây tới khi đứng yên.
export function lan(o, dx, dy, tre = 0) {
  const ms = 950 * nhip();
  if (!ms || !o.animate) return 0;
  const khoi = o.querySelector(".xx-khoi"), [rx, ry] = o.getAttribute("aria-label").match(/\d/).map((m) => NGUA[m])[0];
  const h = Math.max(36, o.offsetWidth * 1.5), doc = (x) => `${dx * x}px ${dy * x}px`;
  const vong = (n) => 360 * (n + Math.floor(Math.random() * 2)) * (Math.random() < 0.5 ? -1 : 1);
  o.animate([
    { translate: `${dx}px ${dy - h}px`, opacity: 0 },
    { translate: `${dx * 0.9}px ${dy * 0.9 - h * 0.8}px`, opacity: 1, offset: 0.06, easing: "ease-in" },
    { translate: doc(0.55), offset: 0.3, easing: "ease-out" },
    { translate: `${dx * 0.36}px ${dy * 0.36 - h * 0.62}px`, offset: 0.44, easing: "ease-in" },
    { translate: doc(0.2), offset: 0.6, easing: "ease-out" },
    { translate: `${dx * 0.1}px ${dy * 0.1 - h * 0.22}px`, offset: 0.7, easing: "ease-in" },
    { translate: doc(0.03), offset: 0.82 },
    { translate: "0 0" },
  ], { duration: ms, delay: tre, fill: "backwards" });
  khoi.animate([
    { transform: `rotateX(${rx + vong(2)}deg) rotateY(${ry + vong(1)}deg)` },
    { transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, offset: 0.9 },
    { transform: `rotateX(${rx}deg) rotateY(${ry}deg)` },
  ], { duration: ms, delay: tre, fill: "backwards", easing: "cubic-bezier(.2,.65,.35,1)" });
  for (const [x, v] of [[0.3, 1], [0.6, 0.6], [0.82, 0.3]]) sound("dice", (tre + ms * x) / 1000, v);
  return ms + tre;
}
