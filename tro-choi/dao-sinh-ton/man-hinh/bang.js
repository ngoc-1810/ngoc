// Các bảng: lộ trình lớn lên, chọn đột biến, bản đồ lớn, cài đặt. Đang mở bảng thì đảo vẫn sống, chỉ bảng cài đặt là tạm dừng.
const moBang = (id) => {
  document.exitPointerLock?.();
  canDi?.tha();
  phim.clear();
  const d = $(id);
  if (!d.open) d.showModal();
};
for (const d of document.querySelectorAll("dialog.bang")) {
  d.querySelector("[data-dong]").onclick = () => d.close();
  d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  });
}
const SO_TAC = (k) =>
  [
    k.x >= 0.1 && k.kieu !== "gam" && k.kieu !== "the" && `sức đánh ×${k.x}`,
    k.mau && "chảy máu",
    (k.doc || k.docPhan) && "độc",
    k.choang && `choáng ${k.choang} giây`,
    k.day && "hất văng",
    k.cham && "làm chậm",
    k.suc && `tốn ${k.suc} sức`,
    `hồi ${k.hoi} giây`,
  ]
    .filter(Boolean)
    .join(", ");
// Bốn chặng đời của một loài. con: con đang chơi (đánh dấu chặng hiện tại), không có thì chỉ xem trước.
function veLoTrinh(cho, loai, con) {
  const L = LOAI[loai],
    g = con ? Luat.giaiDoan(con.lon) : -1,
    ds = Luat.GIAI_DOAN.map((G, i) => {
      const m = Luat.taoCon(loai, i === 3 ? 1 : (G.tu + Luat.GIAI_DOAN[i + 1].tu) / 2, []),
        c = Luat.chiSo(m),
        k = L.ky[i],
        n = c.nang;
      return `<li class="${i < g ? "qua" : i === g ? "nay" : ""}"><h3>${G.ten}<span>${i === 3 ? "100%" : `${G.tu * 100}% tới ${Luat.GIAI_DOAN[i + 1].tu * 100}%`}</span></h3>
      <p class="so">${n >= 1000 ? (n / 1000).toFixed(1) + " tấn" : n >= 10 ? Math.round(n) + " kg" : n.toFixed(1) + " kg"} · máu ${c.mau} · cắn ${Math.round(c.can)} · chạy ${Math.round(c.chay * 3.6)} km/giờ</p>
      ${k ? `<p><b>${i + 1}. ${k.ten}</b> ${k.mo}<small>${SO_TAC(k)}</small></p>` : "<p><b>Đầu đàn</b> Máu và sức cắn thêm 10%. Được làm tổ: hai con non đi theo, chết thì sống tiếp bằng con của mình.</p>"}
      ${i ? `<p class="dot">Chọn một trong ba đột biến${con?.dot[i - 1] ? `: <b>${DOT_BIEN[con.dot[i - 1]].ten}</b>, ${DOT_BIEN[con.dot[i - 1]].mo.toLowerCase()}` : ""}</p>` : ""}</li>`;
    });
  ds.push(
    `<li class="${con?.gia >= 1 ? "nay" : ""}"><h3>Lão làng<span>${Luat.GIA_HET / 60} phút sau khi thành Đầu đàn</span></h3><p>To thêm 6%, máu thêm 15%, sức cắn thêm 12%, chạy chậm đi 4%. Ăn đủ ba món thì chỉ mất khoảng một nửa thời gian.</p><p class="dot">Chọn thêm một đột biến</p></li>`,
  );
  cho.innerHTML = `${con ? "" : `<p class="ky-luc">${chuKyLuc(loai)}</p>`}<p>${L.mo}</p><p>Ăn đủ ba món <b>${L.mon.map((m) => MON[m].toLowerCase()).join(", ")}</b> thì lớn nhanh gấp đôi. Món nào vừa ăn còn tác dụng ${Luat.NHO_MON / 60} phút.</p><ol class="chang">${ds.join("")}</ol>`;
}
function moLoTrinh() {
  const c = tg.toi;
  $("lt-ten").textContent = `Lộ trình của ${c.L.ten}`;
  veLoTrinh($("lt-than"), c.loai, c);
  const n = document.createElement("div");
  n.className = "hang";
  n.innerHTML = `${c.cho > 0 ? '<button type="button" class="chinh" id="lt-dot">Chọn đột biến</button>' : ""}${Luat.giaiDoan(c.lon) >= 3 && !c.to ? '<button type="button" class="chinh" id="lt-to">Làm tổ ở đây</button>' : ""}`;
  $("lt-than").prepend(n);
  if (c.bn) {
    const b = document.createElement("div"),
      B = BAN_NANG[c.bn.k];
    b.className = "o-bn";
    b.innerHTML = `<p><b>Bản năng</b> ${chuBN(c.bn)}<small>Xong thì được ${KhoDo.chu(thuong(B.tien))} và lớn thêm một chút. Đời này đã xong ${c.bx || 0} việc.</small></p><button type="button">Đổi việc khác</button>`;
    b.lastChild.onclick = () => {
      doiBanNang(c);
      moLoTrinh();
    };
    $("lt-than").prepend(b);
  }
  if ($("lt-dot"))
    $("lt-dot").onclick = () => {
      $("lo-trinh").close();
      hienDotBien();
    };
  if ($("lt-to"))
    $("lt-to").onclick = () => {
      $("lo-trinh").close();
      lamTo();
    };
  moBang("lo-trinh");
  $("lt-than").scrollTop = 0;
}
function hienDotBien() {
  const c = tg.toi;
  if (!c || !(c.cho > 0)) return;
  c.ba ||= Luat.baDotBien(c, Math.random); // đóng ra mở lại vẫn đúng ba món đó
  $("db-ds").replaceChildren(
    ...c.ba.map((d) => {
      const b = document.createElement("button");
      b.type = "button";
      b.innerHTML = `<b>${DOT_BIEN[d].ten}</b><span>${DOT_BIEN[d].mo}</span>`;
      b.onclick = () => {
        const cu = c.cs.mau;
        c.dot = [...c.dot, d];
        c.cho--;
        c.ba = null;
        c.cs = Luat.chiSo(c);
        c.mau += c.cs.mau - cu;
        $("dot-bien").close();
        bao(`Đã có đột biến ${DOT_BIEN[d].ten}`);
        ghiLuu();
        if (c.cho > 0) hienDotBien();
      };
      return b;
    }),
  );
  moBang("dot-bien");
}
function moBanDo() {
  moBang("ban-do");
  veBanDo($("bd-ve"));
}
const moCaiDat = () => {
  moBang("cai-dat");
  if (tg.che === "choi" && !Mang.co) tg.dung = true; // chơi cùng bạn thì đảo không dừng được
  $("cd-ve").hidden = tg.che !== "choi";
};
$("cai-dat").addEventListener("close", () => (tg.dung = false));
MucHinh.hang($("cd-hinh"), {
  dangChoi: () => tg.che === "choi" && Mang.co,
  muc3D: ["net", "rang", "bong", "ao", "tia", "quang", "co", "xa", "hat", "lam", "sang", "mau", "vien", "tu"],
});
{
  const a = $("cd-am"),
    n = $("cd-nen"),
    nhay = $("cd-nhay");
  a.value = Tieng3.am * 100;
  n.value = Tieng3.nen * 100;
  a.oninput = n.oninput = () => Tieng3.dat(a.value / 100, n.value / 100);
  try {
    nhay.value = localStorage.getItem("dst-nhay") || 100;
  } catch {
    /* máy cấm lưu */
  }
  nhay.oninput = () => {
    try {
      localStorage.setItem("dst-nhay", nhay.value);
    } catch {
      /* máy cấm lưu */
    }
  };
}
$("cd-ve").onclick = () => {
  $("cai-dat").close();
  ghiLuu();
  veDau();
};
