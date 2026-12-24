// Khu Vườn: bạn bè.

const phong = NhapVai.phong({
  g: "vuon-may",
  tenGame: "Khu Vườn Thiên Đường",
  nhip: 1,
  toi: () => ({ x: 0, z: 0, vg: "vuon", a: VM.chup(v, gio()) }),
  moi(id, o) {
    if (xem?.id === id) {
      const m = VM.moAnh(o.a, gio());
      if (m) {
        xem.v = m;
        xem.giup = xem.giup.filter((g) => gio() - g.t < 4);
        for (const g of xem.giup) VM.giupHo(m, g.viec, g.i, g.j, gio());
        veVuon();
      }
    }
    veBan();
  },
  di(id) {
    if (xem?.id === id) {
      bao("Bạn đã rời phòng.");
      veNha();
    }
    veBan();
  },
  rieng(tu, d) {
    const ten = phong.nguoi.get(tu)?.ten || "Bạn";
    if (d.k === "g" && Number.isInteger(d.i) && Number.isInteger(d.j) && VM.giupHo(v, d.viec, d.i, d.j, gio())) {
      bao(`${ten} vừa ${d.viec === "bo" ? "bắt bọ" : "tưới cây"} hộ bạn`, "vui");
      doi();
      if (!xem) veVuon();
    }
    if (d.k === "q" && typeof d.m === "string" && VM.laMon(d.m)) {
      v.kho[d.m] = (v.kho[d.m] || 0) + 1;
      v.st[d.m] = (v.st[d.m] || 0) + 1;
      Nhac.phat("hoi");
      bao(`${ten} tặng bạn ${VM.ten(d.m)}`, "vui");
      doi();
      veSan();
    }
  },
  chat(t, c) {
    bao(`${t}: ${c}`);
  },
  doi() {
    if (!phong.net && xem && xem.id !== "xom") veNha();
    veBan();
  },
});
const doiMan = () => {
  document.body.classList.toggle("xem-ban", !!xem);
  $("khay").hidden = !!xem;
  $("xem").hidden = !xem;
  dangVe = "";
  datTroi();
  veHet();
  xuongDat();
};
function tham(id) {
  const o = phong.nguoi.get(id),
    m = VM.moAnh(o?.a, gio());
  if (!m) return bao("Vườn bạn chưa tải xong, thử lại sau một giây.");
  xem = { id, v: m, giup: [] };
  $("xem").firstChild.textContent = `Vườn của ${o.ten}`;
  $("choi-mang").close();
  Nhac.phat("mo");
  doiMan();
}
function veNha() {
  const xom = xem?.id === "xom";
  xem = null;
  doiMan();
  if (xom) moHoi("xom");
}
$("xem").lastChild.onclick = veNha;
let banCu = "";
function veBan() {
  const n = phong.net,
    h = $("trong-phong");
  $("tao").hidden = $("ma").parentElement.hidden = !!n;
  h.hidden = !n;
  if (!n) {
    h.innerHTML = banCu = "";
    return;
  }
  const ds = [...phong.nguoi].map(([id, o]) => [id, o.ten, VM.capCua(Number.isFinite(o.a?.d) && o.a.d > 0 ? o.a.d : 0)]),
    k = JSON.stringify([n.ma, ds]);
  if (k === banCu) return;
  banCu = k;
  $("nv-phong").textContent = ds.length ? "Bấm Thăm vườn để sang chơi." : "Phòng đã mở. Gửi link mời cho bạn.";
  h.innerHTML = `<div class="hang s-moi"><span>Mã phòng <b>${an(n.ma)}</b> · ${phong.dong}/8 người</span></div><ul class="ban-ds">${ds.map(([id, t, c]) => `<li><span>${an(t)} · cấp ${c}</span><button type="button" class="phu" data-id="${id}">Thăm vườn</button></li>`).join("")}</ul><div class="hang"><button type="button" class="roi">Rời phòng</button></div>`;
  phong.moi(h.querySelector(".s-moi"));
  for (const b of h.querySelectorAll("[data-id]")) b.onclick = () => tham(+b.dataset.id);
  h.querySelector(".roi").onclick = () => phong.ra("Bạn đã rời phòng.");
}
NhapVai.nutPhong(phong);
Phong.sanSang();
