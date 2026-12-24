// Pháo Mây: kết thúc.

function ketThuc() {
  if (demo) {
    het = 2.5;
    return;
  }
  $("duoi").hidden = true;
  const phe = minh ? minh.phe : 0,
    thang = s.win === phe,
    hoa = s.win === 2,
    phieu = s.che === "phieu",
    sinh = s.che === "sinh",
    kyLuc = sinh && s.dot > hs.sinh;
  let sao = 0;
  if (kyLuc) {
    hs.sinh = s.dot;
    luu();
  }
  if (minh)
    KhoDo.tran(thang || kyLuc, phieu ? 1 + s.chang * 0.15 : sinh ? 1 + s.dot * 0.1 : { de: 0.6, vua: 1, kho: 1.4, acmong: 1.8 }[hs.may]);
  Nhac.nen("");
  Nhac.phat(thang || kyLuc ? "thang" : "thua");
  for (const o of s.ng) if (o.hp > 0) V.get(o.id).pose = "vui";
  if (thang && minh) {
    hs.thang++;
    if (phieu) {
      sao = 1 + (minh.hp > 0 ? 1 : 0) + (minh.hp > minh.max * 0.5 ? 1 : 0);
      hs.sao[s.chang] = Math.max(hs.sao[s.chang] || 0, sao);
      for (let i = 0; i < D.CHANG.length; i++) hs.sao[i] ||= 0;
    }
    luu();
  }
  const hangMoi = cauHinh?.hang && !khach && !hoa ? ghiHang(thang) : "",
    ds = s.ng
      .filter((o) => !o.quai || o.diem)
      .sort((a, b) => b.diem - a.diem)
      .slice(0, 8),
    xem = phong.net && !phong.net.host;
  bang(
    sinh
      ? kyLuc
        ? `Kỷ lục mới: qua ${s.dot} đợt!`
        : `Qua ${s.dot} đợt, kỷ lục ${hs.sinh}`
      : hoa
        ? "Hoà"
        : !minh
          ? s.win
            ? "Đội đỏ thắng"
            : "Đội xanh thắng"
          : thang
            ? "Thắng rồi!"
            : "Thua mất rồi",
    (h) => {
      h.innerHTML = `${hangMoi}${phieu ? `<p class="sao-to">${[1, 2, 3].map((i) => `<i class="${i <= sao ? "co" : ""}">★</i>`).join("")}</p>` : ""}<ol class="diem">${ds.map((o) => `<li class="${o === minh ? "toi" : ""} p${+o.phe}"><b>${an(o.ten)}</b><span>${(+o.diem || 0).toLocaleString("vi")} sát thương</span></li>`).join("")}</ol><div class="hang"></div>`;
      const hg = h.querySelector(".hang");
      const nut = (t, f, lop = "phu") => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = lop;
        b.textContent = t;
        b.onclick = f;
        hg.append(b);
      };
      if (xem) hg.innerHTML = "<p>Chờ chủ phòng mở ván mới…</p>";
      else {
        if (phieu && thang && s.chang < D.CHANG.length - 1)
          nut(
            "Chặng sau",
            () => {
              const c = s.chang + 1;
              phong.net ? batPhong({ chang: c }) : phieuLuu(c);
            },
            "chinh",
          );
        nut(
          hangMoi ? "Trận hạng tiếp" : "Chơi lại",
          () =>
            cauHinh?.hang && !phong.net
              ? dauHang()
              : phong.net
                ? batPhong()
                : batDau({ ...cauHinh, ds: cauHinh.ds.map((d) => (d.chu === "toi" ? toiMoi() : d)) }),
          phieu && thang && s.chang < D.CHANG.length - 1 ? "phu" : "chinh",
        );
      }
      nut("Đổi trang bị", () => moTrangBi());
      nut(phong.net ? "Về phòng" : "Về menu", () => {
        dongBang();
        veMenu();
      });
    },
  );
  if (sinh && !phong.net) thach.ket($("nv-bang").querySelector(".hang"), { w: 0, g: 0, h: s.dot });
}
function veMenu() {
  chayDemo();
  veToi();
  if (phong.net) $("choi-mang").showModal();
}
