// Vùng biến chung của mọi tệp trong man-hinh: khung vẽ, trạng thái ván chơi, bản lưu.
const T = window.Pho3D,
  DD = window.DoHoa,
  DH = window.DiaHinh,
  $ = (id) => document.getElementById(id),
  { kep, muot, tron } = DH;
const cham = matchMedia("(pointer: coarse)").matches,
  muc = DD.chonMuc();
const goc_ = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // góc về khoảng -π..π
const xa2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const rd = (a, b) => a + Math.random() * (b - a);
const lay1 = (ds) => ds[Math.floor(Math.random() * ds.length)];

const renderer = new T.WebGLRenderer({
  canvas: $("c"),
  antialias: !muc.hau && MucHinh.tuy.rang !== 0,
  stencil: false,
  powerPreference: "high-performance",
});
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(58, 1, 0.08, 2600);
scene.add(camera);
let kho = null,
  st = null,
  hk = null,
  fx = null,
  hat = null; // kho ảnh và cây, trời, hậu kỳ, khói bụi, hạt bay: có sau khi tải xong
function doiCo() {
  renderer.setPixelRatio(DD.doNet(muc, MucHinh.giam));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < innerHeight ? 72 : 58;
  camera.updateProjectionMatrix();
  hk?.co();
  if (hk && rung) rung.he = coXanh.he = [1, 0.85, 0.7, 0.5, 0.35][MucHinh.nac]; // máy đuối thì thưa cỏ, thu tầm cây chi tiết
}
addEventListener("resize", doiCo);
// Đổi đồ hoạ giữa ván: cảnh thay ngay, con vật dựng lại dáng theo mức mới ở khung sau (con-vat.js).
MucHinh.khiDoi = async () => {
  if (!kho) return location.reload();
  await DD.doiMuc(kho);
  Thu.quen();
  for (const c of tg.con) boHinh(c);
  doiCo();
};
doiCo();

// che: "dau" (chọn loài), "choi", "chet". con: mọi con vật trên đảo. toi: con của người chơi. gio: giờ trên đảo 0..24. luc: số giây đã trôi. diCu: vùng di cư { x, z, con }.
const tg = {
  che: "dau",
  con: [],
  toi: null,
  gio: 8,
  luc: 0,
  mua: 0,
  muaSau: 260,
  dung: false,
  diCu: null,
  nhinDem: false,
  chua: null,
  chuaT: 100,
}; // chua: thú chúa đang ở trên đảo

const KHOA_LUU = "dst-luu";
function docLuu() {
  try {
    return Luat.docLuu(JSON.parse(localStorage.getItem(KHOA_LUU)));
  } catch {
    return null;
  }
}
function ghiLuu() {
  const c = tg.toi;
  if (tg.che === "choi" && c && c.mau > 0) luuCon(c);
}
function luuCon(c) {
  const { loai, lon, dot, mau, doi, khat, mon, x, z, tuoi, ha, doi_, cho, to, gay, gia, dao, bx, bn } = c;
  try {
    localStorage.setItem(
      KHOA_LUU,
      JSON.stringify({ loai, lon, dot, mau, doi, khat, mon, x, z, tuoi, ha, doi_, cho, to, gay, gia, dao, bx, bn, gio: tg.gio }),
    );
  } catch {
    /* máy cấm lưu thì chơi tới khi đóng trang */
  }
}
const xoaLuu = () => {
  try {
    localStorage.removeItem(KHOA_LUU);
  } catch {
    /* như trên */
  }
};
addEventListener("pagehide", ghiLuu);
