// Di Tích Rồng: phòng chơi cùng bạn. Sang đảo bạn, cho rồng bạn ăn, đấu rồng thật với nhau.

const anhToi = () => JSON.parse(JSON.stringify(DR.chup(v)));
let loiMoi = null; // mình vừa mời ai đấu: { id, luc }
const phong = NhapVai.phong({
  g: "di-tich-rong",
  tenGame: "Di Tích Rồng",
  nhip: 1.5,
  toi: () => ({ x: 0, z: 0, vg: "dao", a: DR.chup(v) }),
  moi(id, o) {
    if (xem?.id === id) {
      const m = DR.moAnh(o.a);
      if (m) xem.m = m;
    }
    veBan();
  },
  di(id) {
    if (xem?.id === id) veNha();
    veBan();
  },
  rieng(tu, d) {
    const ten = phong.nguoi.get(tu)?.ten || "Bạn";
    if (d.k === "an") {
      const r = v.rong.find((x) => x.dao === v.dao && DR.doNo(x, gio()) <= 95);
      if (!r) return;
      DR.choAn(
        v,
        r,
        Object.keys(D.AN).find((k) => D.AN[k].thich === D.LOAI[r.loai].toc),
        gio(),
      );
      bao(`${ten} vừa cho ${DR.tenCua(r)} ăn`, "vui");
      Nhac.phat("hoi");
      doi();
    }
    if (d.k === "moi" && !tran && !chuyen) {
      const m = DR.moAnh(d.a);
      if (!m?.doi.length) return;
      // Hộp thoại nằm dưới bảng đang mở, không đóng bảng thì bấm không tới.
      NhapVai.dongBang();
      $("choi-mang").close();
      NhapVai.thoai(ten, "Đấu rồng với mình không?", { chon: ["Nhận lời", "Để sau"] }).then((c) => {
        const ta = DR.moAnh(anhToi());
        if (c || !ta.doi.length || tran || chuyen) return phong.gui(tu, { k: "thoi" });
        const hat = (Math.random() * 1e9) | 0;
        phong.gui(tu, { k: "dau", hat, a: anhToi() });
        dauBan(ten, m.doi, ta.doi, hat, true);
      });
    }
    if (d.k === "thoi" && loiMoi?.id === tu) {
      loiMoi = null;
      bao(`${ten} hẹn lúc khác`);
    }
    if (d.k === "dau" && loiMoi?.id === tu && Number.isInteger(d.hat) && !tran && !chuyen) {
      const m = DR.moAnh(d.a);
      if (m?.doi.length) dauBan(ten, loiMoi.doi, m.doi, d.hat, false);
      loiMoi = null;
    }
  },
  chat(t, c) {
    bao(`${t}: ${c}`);
  },
  doi() {
    if (!phong.net && xem) veNha();
    veBan();
  },
});
// Hai máy cùng tính một trận từ cùng hạt số. moi: đội người mời, nhan: đội người nhận lời.
function dauBan(ten, moi, nhan, hat, lat) {
  NhapVai.huyThoai();
  $("choi-mang").close();
  dauTran({
    ten: "Đấu với " + ten,
    nen: "lua",
    ta: lat ? nhan : moi,
    dich: lat ? moi : nhan,
    hat,
    lat,
    banBe: true,
    xong(kq, thang) {
      if (thang) {
        v.vang += 300;
        v.cup += 10;
      }
      doi();
      baoKq(thang, 0, thang ? ["300 vàng", "10 cúp"] : [], { ve: veVeBanDo });
    },
  });
}
function choBanAn(r, c) {
  if (gio() - (xem.luc || 0) < 8) return bao("Rồng đang nhai, chờ chút nhé.");
  xem.luc = gio();
  phong.gui(xem.id, { k: "an" });
  hatBay.push({ t: 0, x: c.x, y: c.y - lon(r) * 0.8, chu: "♥", mau: "#ff7d9c" });
  Nhac.phat("hoi");
  v.vang += 20;
  doi();
}
function tham(id) {
  const o = phong.nguoi.get(id),
    m = DR.moAnh(o?.a);
  if (!m) return bao("Đảo bạn chưa tải xong, thử lại sau một giây.");
  for (const k of di.keys()) if (typeof k === "string") di.delete(k);
  xem = { id, ten: o.ten, m };
  $("xem").hidden = false;
  $("xem").firstChild.textContent = `Đảo của ${o.ten}`;
  document.body.classList.add("xem-ban");
  $("choi-mang").close();
  Nhac.phat("mo");
}
function veNha() {
  xem = null;
  $("xem").hidden = true;
  document.body.classList.remove("xem-ban");
}
$("xem-ve").onclick = veNha;
$("xem-dau").onclick = () => {
  const a = anhToi(),
    ta = DR.moAnh(a);
  if (!sanSang()) return;
  loiMoi = { id: xem.id, doi: ta.doi };
  phong.gui(xem.id, { k: "moi", a });
  bao(`Đã mời ${xem.ten} đấu rồng`);
};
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
  const ds = [...phong.nguoi].map(([id, o]) => [id, o.ten, DR.capCua(Number.isFinite(o.a?.d) && o.a.d > 0 ? o.a.d : 0)]),
    k = JSON.stringify([n.ma, ds]);
  if (k === banCu) return;
  banCu = k;
  $("nv-phong").textContent = ds.length ? "Bấm Sang đảo để thăm bạn, cho rồng ăn và đấu rồng." : "Phòng đã mở. Gửi link mời cho bạn.";
  h.innerHTML = `<div class="hang s-moi"><span>Mã phòng <b>${an(n.ma)}</b> · ${phong.dong}/8 người</span></div><ul class="ban-ds">${ds.map(([id, t, c]) => `<li><span>${an(t)} · cấp ${c}</span><button type="button" class="phu" data-id="${id}">Sang đảo</button></li>`).join("")}</ul><div class="hang"><button type="button" class="roi">Rời phòng</button></div>`;
  phong.moi(h.querySelector(".s-moi"));
  for (const b of h.querySelectorAll("[data-id]")) b.onclick = () => tham(+b.dataset.id);
  h.querySelector(".roi").onclick = () => phong.ra("Bạn đã rời phòng.");
}
