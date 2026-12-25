// Pháo Mây: bảng điều khiển.

let tRon = 0;
function ron(c, lop = "") {
  const h = $("bang-ron");
  if (demo) return;
  h.textContent = c;
  h.className = "hien " + lop;
  tRon = lop.includes("lau") ? 4.5 : 1.5;
}
// Mỗi người một thanh hành động như trò gốc: thanh đầy là tới lượt.
function veHang() {
  const h = $("hang-luot"),
    ds = s.ng.filter((o) => o.hp > 0 && !D.QUAI[o.quai]?.im).sort((a, b) => a.phe - b.phe || a.id - b.id),
    ma = ds.map((o) => o.id + o.nv + o.quai).join();
  if (h.dataset.ma !== ma) {
    h.dataset.ma = ma;
    h.replaceChildren(
      ...[0, 1].map((p) => {
        const u = document.createElement("li");
        u.className = "p" + p;
        for (const o of ds)
          if (o.phe === p) {
            const d = document.createElement("div");
            d.dataset.id = o.id;
            d.title = o.ten;
            d.append(PMVe.oHinh("nv", o.quai ? D.QUAI[o.quai].mo : o.nv, 24));
            d.insertAdjacentHTML("beforeend", "<span><i></i></span>");
            u.append(d);
          }
        return u;
      }),
    );
  }
  for (const d of h.querySelectorAll("div")) {
    const o = ds.find((x) => String(x.id) === d.dataset.id);
    d.className = `${o === minh ? "toi" : ""} ${o.id === s.luot ? "luot" : ""} ${o.bang > 0 ? "bang" : ""}`;
    if (o.id !== s.luot && D.QUAI[o.quai]?.trum) d.className += " trum";
    d.querySelector("i").style.width = (o.id === s.luot ? 100 : Math.max(4, 96 * (1 - o.cho / 1000))) + "%";
  }
}
const oNut = (k, x) => `<button type="button" data-k="${k}">${BT(x.hinh)}<b>${an(x.ten)}</b><small>${x.gia}</small><em></em></button>`,
  O_BAN = () => ["thuong", "lien", "toa", ...minh.kn, ...(minh.ban ? ["thu"] : [])];
function veDuoi() {
  if (!minh) return;
  const ma = [minh.kn, minh.dc, minh.ban].join();
  if ($("ky").dataset.ma !== ma) {
    $("ky").dataset.ma = ma;
    $("ky").innerHTML = O_BAN()
      .map((k) => oNut(k, PM.ky(minh, k)))
      .join("");
    $("dc").innerHTML = [...minh.dc, "bay"].map((k) => oNut(k, PM.ky(minh, k))).join("");
    if (minh.ban)
      $("ky")
        .lastChild.querySelector("svg")
        .replaceWith(PMVe.oHinh("ban", minh.ban, 24));
  }
  for (const b of document.querySelectorAll("#ky button, #dc button")) {
    const k = b.dataset.k,
      cho = minh.nguoi[k] || 0;
    b.disabled = !PM.san(minh, k);
    b.setAttribute("aria-pressed", k === kn || k === hoiDo);
    b.querySelector("em").textContent = cho > 0 ? Math.ceil(cho / PM.DIEM) : "";
  }
  const p = $("pow"),
    no = Math.floor(minh.no),
    x = kn === "pow" ? { ten: "POW: " + D.SUNG[minh.vk].pow.ten, gia: 4, mo: "Tuyệt chiêu của khẩu súng." } : PM.ky(minh, hoiDo || kn);
  p.disabled = !PM.san(minh, "pow");
  p.setAttribute("aria-pressed", kn === "pow");
  p.style.setProperty("--no", no + "%");
  p.querySelector("b").textContent = no >= 100 ? "POW" : no + "%";
  $("nhac-keo").innerHTML =
    minh.cam > 0
      ? "<b>Bị câm lặng</b> Chỉ bắn thường được."
      : `<b>${an(x.ten)}</b> <i>${x.gia} điểm</i> ${an(x.mo)}${hoiDo ? " <u>Bấm lần nữa để dùng</u>" : ""}`;
  const u = $("luc").querySelector("u");
  u.hidden = !minh.lucTruoc;
  u.style.left = (minh.lucTruoc || 0) + "%";
  $("di-con").querySelector("i").style.width = (Math.max(0, minh.di) / PM.quangDi(minh)) * 100 + "%";
  if ($("doi-sung").dataset.k !== minh.vk) {
    $("doi-sung").dataset.k = minh.vk;
    $("doi-sung").querySelector("canvas")?.remove();
    $("doi-sung").prepend(PMVe.oHinh("dan", minh.vk, 40));
  }
}
function datGoc(g) {
  const k = D.SUNG[minh.vk].goc;
  goc = Math.max(k[0], Math.min(k[1], g));
  V.get(minh.id).goc = goc;
}
function chonO(k) {
  // chọn ô bắn, hoặc bấm đạo cụ hai lần để dùng
  if (!luotToi()) return;
  if (!PM.san(minh, k)) {
    const cho = minh.nguoi[k];
    if (cho > 0) ron(`Chờ ${Math.ceil(cho / PM.DIEM)} điểm nữa`, "dai");
    return Nhac.phat("loi");
  }
  if (Object.hasOwn(D.DO, k) && minh.dc.includes(k)) {
    if (hoiDo === k) return dungNgay(k);
    hoiDo = k;
  } else {
    hoiDo = "";
    kn = kn === k ? "thuong" : k;
  }
  Nhac.phat("bam");
  veDuoi();
}
const giuNut = (id, ten) => {
  const b = $(id);
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    giu.add(ten);
  });
  for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(k, () => giu.delete(ten));
};
giuNut("trai", "trai");
giuNut("phai", "phai");
const nhanBanNut = () => {
    if (luotToi() && !dangGiu && !keo?.ngam) {
      dangGiu = true;
      lucNay = 0;
      chieuLuc = 1;
    }
  },
  thaBanNut = () => {
    if (!dangGiu) return;
    if (luotToi() && lucNay > 4) banNgay(lucNay);
    dangGiu = false;
  };
$("trai").innerHTML = mui(ba.trai);
$("phai").innerHTML = mui(ba.phai);
$("thoat").innerHTML = BT("thoat");
$("cai").innerHTML = BT("cai");
$("noi-mo").innerHTML = BT("chat");
$("phong").innerHTML =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M7 10h6"/></svg>';
$("ky").onclick = $("dc").onclick = (e) => {
  const b = e.target.closest("[data-k]");
  if (b) chonO(b.dataset.k);
};
$("pow").onclick = () => chonO("pow");
$("bo").onclick = boNgay;
$("tua").setAttribute("aria-pressed", hs.tua);
$("tua").onclick = () => {
  hs.tua = !hs.tua;
  $("tua").setAttribute("aria-pressed", hs.tua);
  Nhac.phat("bam");
  luu();
};
$("phong").onclick = () => {
  ve.cam.phong = ve.cam.phong < 0.9 ? 1 : 0.6;
  ve.doCo();
};
$("doi-sung").onclick = () => s?.che !== "thu" && moTrangBi("sung"); // Thử tài cho sẵn súng
$("cai").onclick = $("nut-cai").onclick = () => moCaiDat();
$("thoat").onclick = () =>
  bang("Thoát trận?", (h) => {
    h.innerHTML = `<p class="ghi-chu">${cauHinh?.hang && !phong.net && s.win === null ? "Thoát trận hạng giữa chừng là tính thua." : s.che === "thu" ? "Bài này chưa xong, sao cũ vẫn giữ." : "Ván đang chơi sẽ mất."}</p><div class="hang"><button class="chinh" type="button">Thoát</button><button class="phu" type="button" data-dong>Chơi tiếp</button></div>`;
    h.querySelector(".chinh").onclick = () => {
      dongBang();
      if (cauHinh?.hang && !phong.net && s.win === null) ghiHang(false);
      if (phong.net) phong.ra();
      veMenu();
    };
  });
$("noi-mo").onclick = () =>
  bang("Nhắn cả phòng", (h) => {
    h.innerHTML = `<div class="hang nhanh">${["Bắn đẹp!", "Cẩn thận!", "Cùng bắn trùm!", "Hehe 😆", "Ôi không 😱", "Cảm ơn ❤️"].map((x) => `<button class="phu" type="button">${x}</button>`).join("")}</div><form class="hang"><input class="o-nhap" maxlength="80" aria-label="Tin nhắn" placeholder="Nhắn gì đó…"><button class="chinh">Gửi</button></form>`;
    h.querySelector(".nhanh").onclick = (e) => {
      if (e.target.tagName === "BUTTON") {
        phong.noi(e.target.textContent);
        dongBang();
      }
    };
    h.querySelector("form").onsubmit = (e) => {
      e.preventDefault();
      phong.noi(h.querySelector("input").value);
      dongBang();
    };
  });
const PHIM = {
  ArrowLeft: "trai",
  KeyA: "trai",
  ArrowRight: "phai",
  KeyD: "phai",
  ArrowUp: "len",
  KeyW: "len",
  ArrowDown: "xuong",
  KeyS: "xuong",
};
addEventListener("keydown", (e) => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || demo || $("nv-bang").open || $("choi-mang").open)
    return;
  if (PHIM[e.code]) {
    giu.add(PHIM[e.code]);
    e.preventDefault();
  }
  if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) nhanBanNut();
  }
  if (e.repeat) return;
  if (e.code === "KeyQ") $("pow").click();
  if (e.code === "KeyE") $("doi-sung").click();
  if (e.code === "KeyP") boNgay();
  if (e.code === "KeyT" && !$("tua").hidden) $("tua").click();
  const n = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus"].indexOf(e.code);
  if (n >= 0) document.querySelectorAll("#ky button, #dc button")[n]?.click();
});
addEventListener("keyup", (e) => {
  if (PHIM[e.code]) giu.delete(PHIM[e.code]);
  if (e.code === "Space") thaBanNut();
});
addEventListener("blur", () => {
  giu.clear();
  dangGiu = false;
});
// Kéo từ nhân vật mình rồi thả để bắn, kéo chỗ khác để ngó bản đồ, lăn chuột hoặc chụm hai ngón để phóng.
const ngon = new Map();
let chum = 0;
const phongTo = (k) => {
  ve.cam.phong = Math.max(0.6, Math.min(1.9, ve.cam.phong * k));
  ve.doCo();
};
// Kéo hết cỡ là lực 100. Đo theo cạnh ngắn của màn hình để máy nhỏ vẫn kéo đủ.
const keoHet = () => Math.min(200, Math.min(innerWidth, innerHeight) * 0.42),
  KEO_IT = 14,
  thoiKeo = () => {
    if (keo?.ngam) {
      keo = null;
      lucNay = 0;
    }
    document.body.classList.remove("dang-keo");
  };
$("c").addEventListener("pointerdown", (e) => {
  if (demo) return;
  ngon.set(e.pointerId, [e.clientX, e.clientY]);
  $("c").setPointerCapture(e.pointerId);
  if (ngon.size === 2) {
    const [a, b] = [...ngon.values()];
    chum = Math.hypot(a[0] - b[0], a[1] - b[1]);
    thoiKeo();
    keo = null;
    return;
  }
  const [x, y] = ve.toi(e.clientX, e.clientY);
  keo = { ngam: luotToi() && !dangGiu && Math.hypot(x - minh.x, y - minh.y + 30) * ve.tl < 95, x: e.clientX, y: e.clientY };
  if (keo.ngam) lucNay = 0;
});
$("c").addEventListener("pointermove", (e) => {
  if (!ngon.has(e.pointerId)) return;
  ngon.set(e.pointerId, [e.clientX, e.clientY]);
  if (ngon.size === 2) {
    const [a, b] = [...ngon.values()],
      d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (chum > 10) phongTo(d / chum);
    chum = d;
    return;
  }
  if (!keo) return;
  const dx = keo.x - e.clientX,
    dy = e.clientY - keo.y;
  if (keo.ngam) {
    // như ná cao su: đạn bay ngược hướng kéo
    if (!luotToi()) return;
    const xa = Math.hypot(dx, dy);
    lucNay = xa < KEO_IT ? 0 : Math.max(5, Math.min(100, (xa / keoHet()) * 100));
    document.body.classList.toggle("dang-keo", lucNay > 0);
    if (lucNay) {
      if (Math.abs(dx) > 3) minh.huong = V.get(minh.id).huong = dx < 0 ? -1 : 1;
      datGoc((Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI);
    }
  } else {
    camTuDo = 4;
    ve.cam.dx = ve.cam.x += dx / ve.tl;
    ve.cam.dy = ve.cam.y -= dy / ve.tl;
    keo.x = e.clientX;
    keo.y = e.clientY;
  }
});
for (const k of ["pointerup", "pointercancel"])
  $("c").addEventListener(k, (e) => {
    ngon.delete(e.pointerId);
    if (k === "pointerup" && keo?.ngam && lucNay && luotToi()) banNgay(lucNay);
    thoiKeo();
    keo = null;
  });
$("c").addEventListener(
  "wheel",
  (e) => {
    if (!demo) phongTo(e.deltaY > 0 ? 0.92 : 1.08);
  },
  { passive: true },
);
