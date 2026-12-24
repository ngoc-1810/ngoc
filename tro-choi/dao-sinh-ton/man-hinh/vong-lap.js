// Mỗi khung hình: cho cả đảo sống một nhịp rồi vẽ.
let truoc = 0;
const vTam = new T.Vector3();
function nhip_(dt) {
  tg.luc += dt;
  Mang.buoc(dt);
  buocTroi(dt);
  buocDao(dt);
  buocDiCu(dt);
  buThem(dt);
  buocChua(dt);
  buocSongDong(dt);
  for (let i = tg.con.length - 1; i >= 0; i--) {
    const c = tg.con[i];
    if (c.xa !== undefined) continue;
    if (c.chet) {
      if (!buocXac(c, dt) && c !== tg.toi) boCon(c);
    } else if (c === tg.toi) nguoiSong(c, dt);
    else if (c.may) maySong(c, dt);
  }
  tachNhau();
  buocDau(dt);
  fx.step(dt);
}
function khung(nay) {
  requestAnimationFrame(khung);
  const dt = Math.min(0.05, (nay - truoc) / 1000);
  truoc = nay;
  if (document.hidden || dt <= 0) return;
  if (!tg.dung) nhip_(dt);
  if (tg.che === "dau") buocMau(dt);
  else {
    if (camera.view) camera.clearViewOffset();
    if (tg.toi) {
      buocMay(dt, tg.toi);
      veHud(dt);
    }
    if (tg.che === "chet" && tg.chetT >= 0 && (tg.chetT += dt) > 2.6) {
      tg.chetT = -1;
      hienChet();
    }
  }
  camera.updateMatrixWorld();
  Mang.veTen();
  const c = tg.toi || mau;
  if (!tg.dung) veCacCon(dt);
  st.theo(vTam.set(c.x, c.y, c.z), kep(22 + mq.kc * 2.2, 26, 80));
  rung.capNhat(camera);
  Tieng3.nghe(dt);
  hk.ve(scene, camera);
}
