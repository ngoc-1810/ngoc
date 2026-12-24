// Bá Vô: bắt đầu và kết thúc.

const toiMoi = () => ({
  ten: $("ten-toi").value.trim() || "Bạn",
  xe: hs.xe,
  son: hs.son,
  phu: hs.phu,
  dao: hs.dao,
  do: hs.do,
  vet: hs.vet,
});
function doMay(ds, so, che) {
  const ten = [...D.TEN_MAY].sort(() => Math.random() - 0.5); // xáo một lần để hai máy không trùng tên
  for (const phe of che === "trum" ? [0] : [0, 1])
    for (let i = ds.filter((d) => d.phe === phe).length; i < so; i++)
      ds.push({
        phe,
        ten: ten.pop() || "Máy",
        xe: ngau(XE),
        son: 0,
        phu: [...PHU].sort(() => Math.random() - 0.5).slice(0, 3),
        dao: ngau(DAO),
        do: ngau(Object.keys(D.DO)),
        vet: ngau(Object.keys(D.VET)),
        chu: null,
      });
  return ds;
}
function moVan(ch, { d = false, k = false } = {}) {
  cauHinh = ch;
  demo = d;
  khach = k;
  s = BV.vanMoi(ch);
  ve.xoa();
  tich = [];
  het = 0;
  daBao = null;
  lenhKhach.clear();
  daXem.clear();
  timMinh();
  document.body.classList.toggle("o-dau", demo);
  $("dau").hidden = !demo;
  $("tran").hidden = demo;
  $("touch").hidden = demo;
  $("nut").hidden = demo;
  $("noi-mo").hidden = !phong.net;
  $("tin").innerHTML = "";
  bam = [0, 0, 0, 1];
  ngam = guc_ = null;
  xemDiem = false;
  $("mo-man").hidden = $("nguy").hidden = $("bang-tran").hidden = true;
  if (!demo && ch.che !== "sinh") moMan(D.CHE[ch.che].ten, `${D.BAN_DO[ch.map].ten} · ${D.CHE[ch.che].viec}`);
  Nhac.nen(demo ? "duong" : ch.che === "trum" ? "trum" : "dau");
  if (!demo) {
    dongBang();
    if ($("choi-mang").open) $("choi-mang").close();
    veNut();
    if (minh) {
      lenh.n = minh.n;
      Object.assign(ve.cam, { x: minh.x, y: minh.y });
    }
  }
}
// Dòng chữ lớn giữa màn: mở trận, đếm hiệp. Tự tắt bằng hiệu ứng CSS, không hẹn giờ.
function moMan(to, nho = "") {
  const h = $("mo-man"),
    a = document.createElement("b"),
    b = document.createElement("span");
  a.textContent = to;
  b.textContent = nho;
  h.replaceChildren(a, b);
  h.hidden = true;
  void h.offsetWidth; // cho hiệu ứng chạy lại từ đầu
  h.hidden = false;
}
$("mo-man").onanimationend = () => ($("mo-man").hidden = true);
const timMinh = () => {
  minh = demo ? null : s.u.find((u) => u.loai === "xe" && u.chu === (phong.net ? phong.net.id : 0)) || null;
};
const hatMoi = () => 1 + Math.floor(Math.random() * 1e9),
  mapMoi = (m) => m || ngau(MAP);
function xemThu() {
  moVan({ map: ngau(MAP), che: "diem", muc: "kho", hat: hatMoi(), ds: doMay([], 4, "diem") }, { d: true });
  veToi();
}
function dauMay() {
  Nhac.mo();
  moVan({
    map: mapMoi(hs.map),
    che: hs.che,
    muc: hs.muc,
    hat: hatMoi(),
    ds: doMay([{ ...toiMoi(), phe: 0, chu: 0, kim: KhoDo.kim("xe", hs.xe) }], hs.so, hs.che),
  });
}
const giaTri = (u) => u.ha * 3 + u.tro * 1.5 - u.guc + u.gay / 700; // để chọn xe xuất sắc nhất
// Bảng điểm, dùng chung cho lúc đang đánh (Tab) và lúc hết trận
function bangDiem(xuat = null) {
  const ds = s.u.filter((u) => u.loai === "xe").sort((a, b) => a.phe - b.phe || b.ha - a.ha || b.gay - a.gay);
  return `<table class="bang-diem"><thead><tr><th>Chiến xa</th><th>Hạ</th><th>Góp</th><th>Gục</th><th>Sát thương</th></tr></thead><tbody>${ds.map((u) => `<tr class="p${u.phe}${u === minh ? " toi" : ""}"><td>${u === xuat ? '<i class="xuat">Xuất sắc</i> ' : ""}${an(u.ten)} · ${D.XE[u.xe].ten}</td><td>${u.ha}</td><td>${u.tro}</td><td>${u.guc}</td><td>${Math.round(u.gay).toLocaleString("vi")}</td></tr>`).join("")}</tbody></table>`;
}
// Cộng điểm thành thạo cho xe vừa lái, trả về dòng chữ để hiện ở bảng kết quả
function thanhThao(thang) {
  const k = minh.xe,
    truoc = bacCua(hs.tt[k]),
    them = (thang ? 3 : 1) + Math.min(5, Math.floor(minh.ha / 3));
  hs.tt[k] += them;
  const sau = bacCua(hs.tt[k]);
  let thuong = 0;
  for (let b = truoc + 1; b <= sau; b++) thuong += b * 50;
  if (thuong) KhoDo.cong(thuong, `: ${D.XE[k].ten} lên bậc ${BAC[sau][1]}`);
  const ke = BAC[sau + 1];
  return `<p class="ghi-chu">${D.XE[k].ten} +${them} điểm thành thạo · bậc <b>${BAC[sau][1]}</b>${ke ? ` · còn ${ke[0] - hs.tt[k]} điểm nữa lên ${ke[1]}` : ""}</p>`;
}
function ketThuc() {
  const p = minh?.phe ?? 0,
    thang = s.win === p,
    hoa = s.win === 2,
    cd = cauHinh?.cd ?? -1;
  let sao = 0,
    tt = "";
  Nhac.nen("");
  Nhac.phat(thang ? "thang" : "thua");
  if (!khach || minh) {
    hs.tran++;
    if (thang) hs.thang++;
    if (thang && cd >= 0) hs.cd[cd] = Math.max(hs.cd[cd], (sao = minh.guc ? (minh.guc <= 3 ? 2 : 1) : 3));
    if (minh) tt = thanhThao(thang);
    luu();
    KhoDo.tran(thang, { de: 0.6, vua: 1, kho: 1.4, acmong: 1.8 }[cauHinh?.muc] || 1);
  }
  const xuat = s.u
    .filter((u) => u.loai === "xe" && (s.win > 1 || s.che === "trum" || u.phe === s.win))
    .sort((a, b) => giaTri(b) - giaTri(a))[0];
  $("bang-tran").hidden = $("nguy").hidden = true;
  bang(
    hoa ? "Hoà!" : thang ? "Chiến thắng!" : s.che === "trum" ? `Trụ được ${Math.max(0, s.dot - 1)} đợt` : "Thua trận",
    (h) => {
      h.innerHTML = `${sao ? `<p class="ke-cd">${SAO(sao)} ${D.CHIEN_DICH[cd].xong}</p>` : ""}${bangDiem(xuat)}${tt}<div class="hang"></div>`;
      const nut = (t, l, f) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = l;
        b.textContent = t;
        b.onclick = f;
        h.querySelector(".hang").append(b);
      };
      if (cd >= 0) {
        if (sao && D.CHIEN_DICH[cd + 1]) nut("Màn sau", "chinh", () => vaoChienDich(cd + 1));
        nut("Đánh lại", sao ? "phu" : "chinh", () => vaoChienDich(cd));
      } else if (!phong.net) nut("Đấu lại", "chinh", dauMay);
      else if (phong.net.host) nut("Trận mới", "chinh", batPhong);
      nut(phong.net ? "Về phòng" : "Về menu", "phu", veMenu);
    },
    {
      dong: () => {
        if (het === 2) veMenu();
      },
    },
  );
  het = 2;
}
function veMenu() {
  het = 0;
  if (phong.net?.host) van = 0;
  dongBang();
  xemThu();
  if (phong.net) $("choi-mang").showModal();
}
