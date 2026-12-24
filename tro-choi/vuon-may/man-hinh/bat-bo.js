// Khu Vườn: trò nhỏ Bắt bọ đêm. Bọ bay ngang màn, chạm để bắt trong 40 giây. Ba ván đầu mỗi ngày có thưởng, chơi thêm thì chỉ tính kỷ lục.

// Mỗi loài: [điểm, tốc độ (phần bề ngang mỗi giây), độ lượn, tỉ lệ gặp], thứ tự như D.BO; con cuối là ong vò vẽ, chạm vào bị trừ
const BO_DEM = [
  [1, 0.13, 0.05, 5],
  [2, 0.17, 0.12, 3],
  [1, 0.16, 0.06, 4],
  [2, 0.24, 0.04, 3],
  [3, 0.2, 0.14, 2],
  [-3, 0.15, 0.08, 3],
];
let vanDem = null;
const conBo = (i) =>
  i < 5
    ? V.bo(i)
    : '<ellipse cx="-7" cy="-7" rx="7" ry="4" fill="#fff" opacity=".8" stroke="#6b4430"/><ellipse cx="7" cy="-7" rx="7" ry="4" fill="#fff" opacity=".8" stroke="#6b4430"/><ellipse rx="8" ry="10" fill="#e2352c" stroke="#6b4430" stroke-width="2.200"/><path d="M-7 1H7M-6 5H6" stroke="#3a1620" stroke-width="2.600"/><path d="M-5-6-1-4M5-6 1-4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M0 10V14" stroke="#3a1620" stroke-width="2.500"/>';
function veBatBo(h) {
  const con = D.DEM - v.dem;
  h.innerHTML = `<div class="gt-dem"><svg viewBox="0 0 200 90">${[0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(${22 + i * 31} ${i % 2 ? 30 : 48}) scale(1.500)">${conBo(i)}</g>`).join("")}</svg><p>Đêm xuống, bọ bay khắp vườn. Chạm vào bọ để bắt trong ${D.LAU_DEM} giây. Chuồn chuồn, bướm được 2 điểm, đom đóm 3 điểm. Đừng chạm <b>ong vò vẽ đỏ</b>, bị trừ 3 điểm.</p><p>Bọ dùng để <b>lên sao chậu</b>. Hôm nay còn <b>${con}</b> ván có thưởng. Kỷ lục: <b>${v.tk.dem}</b> điểm.</p><button type="button" class="phu">${con ? "Bắt đầu" : "Chơi lấy kỷ lục"}</button></div>`;
  h.querySelector("button").onclick = () => {
    dongBang();
    batDem();
  };
}
function batDem() {
  thoatDem();
  const m = document.createElement("div");
  m.id = "dem";
  m.className = "lop";
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-label", "Bắt bọ đêm");
  m.innerHTML = `<div class="dem-nen">${V.lang()}${V.tang({ ...v.canh, rao: 0 }, 3)}<div class="hang-cay">${["huongduong", "nam", "hong", "dua", "tulip", "xoai"].map((k, i) => `<svg viewBox="-28 -74 56 100"><g transform="translate(0 -6)">${V.cay(k, 4)}</g>${V.chau(Object.keys(D.CHAU)[(i * 3 + 1) % 11])}</svg>`).join("")}</div></div><div class="dem-san"></div><div class="dem-dau"><b></b><span><i></i></span><button type="button" aria-label="Thoát">✕</button></div>`;
  document.body.append(m);
  const van = (vanDem = {
    m,
    san: m.querySelector(".dem-san"),
    con: [],
    diem: 0,
    bat: D.BO.map(() => 0),
    conLai: D.LAU_DEM,
    cho: 0.4,
    truoc: 0,
    chuoi: 0,
  });
  m.querySelector("button").onclick = thoatDem;
  van.san.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    chamDem(van, e.clientX, e.clientY);
  });
  Nhac.nen("vui");
  veDiemDem(van);
  requestAnimationFrame(function buoc(t) {
    if (vanDem !== van) return;
    const dt = van.truoc ? Math.min(0.1, (t - van.truoc) / 1000) : 0;
    van.truoc = t;
    if (buocDem(van, dt)) requestAnimationFrame(buoc);
    else ketDem(van);
  });
}
function thoatDem() {
  if (!vanDem) return;
  vanDem.m.remove();
  vanDem = null;
  datTroi(); // trả lại nhạc của vườn
}
function buocDem(van, dt) {
  van.conLai -= dt;
  van.cho -= dt;
  const w = innerWidth,
    h = innerHeight - 70;
  if (van.cho <= 0 && van.con.length < 12) {
    van.cho = 0.32 + 0.4 * (van.conLai / D.LAU_DEM);
    const ds = BO_DEM.flatMap((b, i) => Array(b[3]).fill(i)),
      i = ds[Math.floor(Math.random() * ds.length)],
      huong = Math.random() < 0.5 ? 1 : -1,
      e = document.createElement("div");
    e.className = "con-bo" + (i === 4 ? " sang" : "");
    e.innerHTML = `<svg viewBox="-17 -17 34 34">${conBo(i)}</svg>`;
    van.san.append(e);
    van.con.push({ i, e, huong, x: huong > 0 ? -0.08 : 1.08, y: 0.18 + Math.random() * 0.62, pha: Math.random() * 6, tuoi: 0 });
  }
  const nhanh = 1.35 - 0.5 * (van.conLai / D.LAU_DEM); // càng về cuối càng nhanh
  van.con = van.con.filter((c) => {
    const [, toc, luon] = BO_DEM[c.i];
    c.tuoi += dt;
    // màn hẹp thì bay chậm lại để kịp chạm
    c.x += c.huong * toc * nhanh * dt * Math.min(1.25, Math.max(0.85, 700 / w));
    c.px = c.x * w;
    c.py = 60 + (c.y + Math.sin(c.tuoi * 3 + c.pha) * luon) * h * 0.88;
    c.e.style.transform = `translate(${c.px}px,${c.py}px) scaleX(${c.huong})`;
    if (c.x > -0.12 && c.x < 1.12) return true;
    c.e.remove();
    return false;
  });
  van.m.querySelector(".dem-dau i").style.width = Math.max(0, (van.conLai / D.LAU_DEM) * 100) + "%";
  return van.conLai > 0;
}
// Bắt con gần chỗ chạm nhất trong tầm ngón tay
function chamDem(van, x, y) {
  if (van.conLai <= 0) return;
  let gan = null,
    xa = 46;
  for (const c of van.con) {
    const d = Math.hypot(c.px - x, c.py - y);
    if (d < xa) [gan, xa] = [c, d];
  }
  if (!gan) {
    van.chuoi = 0;
    return;
  }
  van.con = van.con.filter((c) => c !== gan);
  const n = BO_DEM[gan.i][0];
  van.chuoi = n > 0 ? van.chuoi + 1 : 0;
  const them = n > 0 && van.chuoi % 5 === 0 ? 2 : 0; // năm con liền không trượt thì thêm 2 điểm
  van.diem = Math.max(0, van.diem + n + them);
  if (gan.i < 5) van.bat[gan.i]++;
  Nhac.phat(n > 0 ? "co" : "loi", 1 + Math.min(van.chuoi, 15) * 0.04);
  rac(gan.e, n > 0 ? [D.BO[gan.i][1], "#fff"] : ["#e2352c", "#3a1620"], 7);
  bay(gan.e, (n > 0 ? "+" : "") + (n + them) + (them ? " liền tay!" : ""), "", n > 0 ? "vang-ra" : "tru");
  gan.e.remove();
  veDiemDem(van);
}
const veDiemDem = (van) => (van.m.querySelector(".dem-dau b").textContent = `${van.diem} điểm`);
function ketDem(van) {
  const cu = v.tk.dem,
    r = VM.xongDem(v, van.bat, van.diem),
    k = document.createElement("div");
  for (const c of van.con) c.e.remove();
  Nhac.phat("thang");
  k.className = "dem-ket";
  k.innerHTML = `<h2>${van.diem > cu ? "Kỷ lục mới!" : "Hết giờ!"}</h2><p><b>${van.diem}</b> điểm, bắt được ${van.bat.reduce((a, b) => a + b, 0)} con</p>${r.het ? "<p>Hôm nay đã nhận đủ thưởng, mai chơi tiếp nhé.</p>" : `<p class="qua">${V.vang}+${soVang(r.vang)}${r.bo.map((n, i) => (n ? `${V.svg(`<g transform="translate(32 36) scale(2)">${V.bo(i)}</g>`)}+${n}` : "")).join("")}</p>`}<div class="hang"><button type="button" class="phu">Chơi lại</button><button type="button" class="chinh">Về vườn</button></div>`;
  van.m.append(k);
  const [a, b] = k.querySelectorAll("button");
  a.onclick = batDem;
  b.onclick = thoatDem;
  mung(r);
  doi();
}
addEventListener("keydown", (e) => {
  if (e.code === "Escape") thoatDem();
});
