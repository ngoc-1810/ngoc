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
  for (const phe of che === "trum" ? [0] : [0, 1])
    for (let i = ds.filter((d) => d.phe === phe).length; i < so; i++)
      ds.push({
        phe,
        ten: D.TEN_MAY[(i + phe * 5 + Math.floor(Math.random() * 3)) % 12],
        xe: ngau(XE),
        son: 0,
        phu: [0, 4, 8].map((k) => PHU[k + Math.floor(Math.random() * 4)]),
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
  ngam = null;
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
function ketThuc() {
  const p = minh?.phe ?? 0,
    thang = s.win === p,
    hoa = s.win === 2,
    cd = cauHinh?.cd ?? -1;
  let sao = 0;
  Nhac.nen("");
  Nhac.phat(thang ? "thang" : "thua");
  if (!khach || minh) {
    hs.tran++;
    if (thang) hs.thang++;
    if (thang && cd >= 0) hs.cd[cd] = Math.max(hs.cd[cd], (sao = minh.guc ? (minh.guc <= 3 ? 2 : 1) : 3));
    luu();
    KhoDo.tran(thang, { de: 0.6, vua: 1, kho: 1.4, acmong: 1.8 }[cauHinh?.muc] || 1);
  }
  const ds = s.u.filter((u) => u.loai === "xe").sort((a, b) => a.phe - b.phe || b.ha - a.ha || b.gay - a.gay);
  bang(
    hoa ? "Hoà!" : thang ? "Chiến thắng!" : s.che === "trum" ? `Trụ được ${Math.max(0, s.dot - 1)} đợt` : "Thua trận",
    (h) => {
      h.innerHTML = `${sao ? `<p class="ke-cd">${SAO(sao)} ${D.CHIEN_DICH[cd].xong}</p>` : ""}<table class="bang-diem"><thead><tr><th>Chiến xa</th><th>Hạ</th><th>Gục</th><th>Sát thương</th></tr></thead><tbody>${ds.map((u) => `<tr class="p${u.phe}${u === minh ? " toi" : ""}"><td>${an(u.ten)} · ${D.XE[u.xe].ten}</td><td>${u.ha}</td><td>${u.guc}</td><td>${Math.round(u.gay).toLocaleString("vi")}</td></tr>`).join("")}</tbody></table><div class="hang"></div>`;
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
