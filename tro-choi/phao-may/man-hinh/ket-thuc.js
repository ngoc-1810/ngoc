// Pháo Mây: kết thúc.

const THUONG_SAO = 60; // hồng ngọc cho mỗi sao mới ở Thử tài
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
    thu = s.che === "thu",
    kyLuc = sinh && s.dot > hs.sinh;
  let sao = 0;
  if (kyLuc) {
    hs.sinh = s.dot;
    luu();
  }
  let them = 0;
  if (thu && thang) {
    // mỗi ngôi sao mới của Thử tài chỉ thưởng một lần
    sao = 1 + Math.min(2, Math.max(0, s.dan));
    them = Math.max(0, sao - (hs.tai[s.chang] || 0));
    for (let i = 0; i < D.THU_TAI.length; i++) hs.tai[i] ||= 0;
    hs.tai[s.chang] = Math.max(hs.tai[s.chang], sao);
    luu();
    if (them) KhoDo.cong(them * THUONG_SAO, `, ${them} sao mới`);
  }
  if (minh && !thu)
    KhoDo.tran(thang || kyLuc, phieu ? 1 + s.chang * 0.15 : sinh ? 1 + s.dot * 0.1 : { de: 0.6, vua: 1, kho: 1.4, acmong: 1.8 }[hs.may]);
  Nhac.nen("");
  Nhac.phat(thang || kyLuc ? "thang" : "thua");
  for (const o of s.ng) if (o.hp > 0) V.get(o.id).pose = "vui";
  if (thang && minh && !thu) {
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
    thu
      ? thang
        ? "Giải được rồi!"
        : "Hết đạn mất rồi"
      : sinh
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
      h.innerHTML = `${hangMoi}${phieu || thu ? `<p class="sao-to">${[1, 2, 3].map((i) => `<i class="${i <= sao ? "co" : ""}">★</i>`).join("")}</p>` : ""}${thu ? `<p class="ghi-chu">${thang ? (sao < 3 ? `Dùng ít hơn ${3 - sao} phát là đủ ba sao.` : "Ba sao tròn trịa!") : an(D.THU_TAI[s.chang].mo)}</p>` : ""}<ol class="diem"${thu ? " hidden" : ""}>${ds.map((o) => `<li class="${o === minh ? "toi" : ""} p${+o.phe}"><b>${an(o.ten)}</b><span>${(+o.diem || 0).toLocaleString("vi")} sát thương${o.phat ? ` · trúng ${+o.trung || 0}/${+o.phat} phát` : ""}</span></li>`).join("")}</ol><div class="hang"></div>`;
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
        if (thu && thang && s.chang < D.THU_TAI.length - 1) nut("Bài sau", () => thuTai(s.chang + 1), "chinh");
        if (thu) nut("Chọn bài", () => (dongBang(), veMenu(), moThu()));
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
            thu
              ? thuTai(s.chang)
              : cauHinh?.hang && !phong.net
                ? dauHang()
                : phong.net
                  ? batPhong()
                  : batDau({ ...cauHinh, ds: cauHinh.ds.map((d) => (d.chu === "toi" ? toiMoi() : d)) }),
          (phieu && thang && s.chang < D.CHANG.length - 1) || (thu && thang) ? "phu" : "chinh",
        );
      }
      if (!thu) nut("Đổi trang bị", () => moTrangBi());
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
