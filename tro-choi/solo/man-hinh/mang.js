// Đấu với bạn ở hai máy: tạo phòng, link mời, đổi võ sĩ trong phòng, vào trận. Phần giữ hai máy chạy khớp nhau ở ../dong-bo.js.
let kenh = null, // đường nối tới máy chủ phòng
  net = null; // { ma, chu: mình là chủ phòng, ban: { id, ten, chon }, diem: [mình, bạn], doi: đấu 3 đấu 3, tin: dòng báo }
const tenToi = () => ($("ten-toi").value.trim() || "Bạn").slice(0, 14);
// Võ sĩ đang chọn của mình, gửi cho bên kia.
const chonToi = () => ({ id: luu.toi, doi: [luu.toi2, luu.toi3], tro: luu.tro, do: luu.do, mau: luu.mau });
// Dữ liệu từ máy khác: sai chỗ nào thì thay bằng mặc định chỗ đó.
function sachChon(c) {
  c = c && typeof c === "object" ? c : {};
  const vs = (x, md) => (D.DS.includes(x) ? x : md);
  return {
    id: vs(c.id, "thach"),
    doi: [0, 1].map((i) => vs(c.doi?.[i], D.DS[i + 1])),
    tro: vs(c.tro, "mai"),
    do: (Array.isArray(c.do) ? c.do : []).filter((m) => D.DSDO.includes(m)).slice(0, 2),
    mau: Number.isInteger(c.mau) && c.mau >= 0 && c.mau < SO_AO ? c.mau : 0,
  };
}
const sachTen = (t) => (typeof t === "string" && t.trim() ? t.trim().slice(0, 14) : "Bạn");
const guiBan = (m) => kenh?.gui(net.chu ? { ...m, to: net.ban?.id ?? -1 } : m);
const gioiThieu = () => ({ t: "hi", g: "solo", ten: tenToi(), chon: chonToi() });

function vaoPhong(ma) {
  if (kenh) return;
  Nhac.mo();
  $("nv-phong").textContent = "Đang kết nối máy chủ phòng…";
  kenh = Phong.noi({
    url: window.NGOC_ROOM_SERVER + "/loan-chien/ws",
    dau: ma ? { t: "join", code: ma } : { t: "create" },
    cho: (c) => ($("nv-phong").textContent = c),
    nhan(m) {
      if (!net) return;
      if (m.t === "from") {
        // khách thứ hai trở đi: phòng chỉ có hai chỗ
        if (net.ban && m.id !== net.ban.id) return m.d?.t === "hi" && kenh.gui({ t: "day", to: m.id });
        nhanTin(m.d, m.id);
      } else if (m.t === "left") {
        if (net.ban?.id === m.id) banRoi();
      } else if (m.t === "mat" || m.t === "ve") {
        if (net.ban?.id === m.id) ((net.matBan = m.t === "mat"), vePhong());
      } else nhanTin(m);
    },
    hong(chu, da) {
      kenh = null;
      if (da) thoiPhong(chu);
      else $("nv-phong").textContent = chu;
    },
    vao(m) {
      net = { ma: m.code, chu: m.host, ban: null, diem: [0, 0], doi: false, tin: "" };
      vePhong();
      if (m.host) return;
      // không ai trả lời thì mã này là phòng của trò khác
      let lan = 0;
      const n = net,
        chao = () => {
          if (net !== n || n.ban) return;
          if (++lan > 3) return thoiPhong("Mã này không phải phòng Solo.");
          kenh.gui(gioiThieu());
          setTimeout(chao, 4000);
        };
      chao();
    },
  });
}
function nhanTin(d, id = 0) {
  if (!d || typeof d !== "object") return;
  if (d.t === "hi" && d.g === "solo") {
    const moi = !net.ban;
    net.ban = { id, ten: sachTen(d.ten), chon: sachChon(d.chon) };
    if (moi) net.tin = "";
    if (net.chu && moi) guiBan(gioiThieu());
    if (net.chu) guiBan({ t: "cd", doi: net.doi });
    if (moi) Nhac.phat("len");
    vePhong();
  } else if (!net.ban) {
    if (d.t === "day") thoiPhong("Phòng đã đủ hai người.");
  } else if (d.t === "n") {
    const db = net.db;
    if (!db || d.tran !== net.tran) return;
    db.nhan(d);
    // mình xong rồi nhưng bạn còn gửi lại nút cũ: trả lời một tin cho bạn biết là đã nhận
    if (db.xong && !db.conNo && d.b?.length) guiNut();
  } else if (!net.chu && d.t === "cd") {
    net.doi = d.doi === true;
    vePhong();
  } else if (!net.chu && d.t === "bd" && Number.isInteger(d.tran)) {
    batDauMang(d.tran, sachChon(d.a), sachChon(d.b), d.doi === true, Object.hasOwn(VeSan.SAN, d.san) ? d.san : "dinh");
  }
}
// Chủ phòng luôn là võ sĩ bên trái. Hai máy dựng trận từ cùng một bộ số liệu.
function moTran() {
  const d = { t: "bd", tran: (net.tran || 0) + 1, a: sachChon(chonToi()), b: net.ban.chon, doi: net.doi, san: luu.san };
  guiBan(d);
  batDauMang(d.tran, d.a, d.b, d.doi, d.san);
}
function batDauMang(tran, a, b, doi, san) {
  $("choi-mang").close();
  $("bang").hidden = true;
  const nguoi = (c) => ({ id: c.id, tro: c.tro, do: c.do, doi: doi && c.doi.map((id) => ({ id, tro: c.tro, do: c.do })) }),
    st = LD.tao(nguoi(a), nguoi(b)),
    db = DongBo.tao(st, net.chu ? 0 : 1),
    trung = a.mau === b.mau && (doi || a.id === b.id); // giống người thì phải khác màu áo
  Object.assign(net, { db, tran, tin: "" });
  dungTran({ che: "mang", st, san, them: {}, may: null, mau: [a.mau, trung ? (a.mau + 1) % 4 : b.mau], db, toi: net.chu ? 0 : 1 });
}
// Gửi nút bấm 20 lần một giây. Chạy cả khi trận đã xong, tới lúc bên kia nhận đủ.
const guiNut = () => guiBan({ ...net.db.goi(), tran: net.tran });
setInterval(() => net?.ban && net.db && (!net.db.xong || net.db.conNo) && guiNut(), 50);
function buocMang(nut) {
  const { db } = tr,
    hiep = tr.st.hiep;
  db.buoc(nut, suKienTran);
  tr.st = db.st;
  if (db.lech) return ketMang("Hai máy đang chạy hai bản khác nhau. Cả hai tải lại trang rồi đấu lại nhé.");
  if (tr.st.hiep !== hiep) sangHiep();
  if (!db.xong) return;
  const t = tr.st.thang;
  if (t >= 0) net.diem[t === tr.toi ? 0 : 1]++;
  Nhac.phat(t === tr.toi ? "thang" : "thua");
  ketMang(t < 0 ? "Hoà trận vừa rồi." : t === tr.toi ? "Bạn thắng trận vừa rồi!" : `${net.ban.ten} thắng trận vừa rồi.`);
}
// Xong trận: về phòng, vẫn giữ đường truyền để bên kia nhận nốt nút bấm cuối.
function ketMang(chu) {
  tr.dung = true;
  net.tin = chu;
  $("touch").hidden = $("dung").hidden = true;
  Nhac.nen("lang");
  thaHet();
  vePhong();
  $("choi-mang").open || $("choi-mang").showModal();
}
function banRoi() {
  const ten = net.ban.ten;
  net.ban = net.db = null;
  net.diem = [0, 0];
  net.matBan = false;
  if (tr?.db) (raTran(), man("menu"));
  $("bang").hidden = true;
  net.tin = `${ten} đã rời phòng.`;
  vePhong();
  $("choi-mang").open || $("choi-mang").showModal();
}
function thoiPhong(chu) {
  const k = kenh;
  kenh = net = null;
  k?.dong();
  if (tr?.db) (raTran(), man("menu"));
  if (cheChon === "mang" && !$("chon").hidden) man("menu");
  $("bang").hidden = true;
  vePhong();
  $("nv-phong").textContent = chu;
  $("choi-mang").open || $("choi-mang").showModal();
}
function vePhong() {
  const h = $("trong-phong");
  $("tao").hidden = $("ma").parentElement.hidden = $("ten-toi").parentElement.hidden = !!net;
  h.hidden = !net;
  if (!net)
    return void ($("nv-phong").textContent =
      "Tạo phòng rồi gửi link mời cho một người bạn. Mỗi người một máy, điện thoại hay máy tính đều được.");
  const { ban, chu, diem } = net;
  $("nv-phong").textContent = [
    net.tin,
    net.matBan
      ? `${ban.ten} đang mất mạng, chờ chút.`
      : !ban
        ? chu
          ? "Phòng đã mở, chờ bạn vào."
          : "Đang vào phòng…"
        : chu
          ? ""
          : "Chờ chủ phòng bấm Bắt đầu.",
  ]
    .filter(Boolean)
    .join(" ");
  h.innerHTML = `<p class="phong-tin">Mã phòng <b>${net.ma}</b></p>
    <div class="hai-ben"><div><canvas></canvas><b></b><small></small></div><strong>${diem.join(" – ")}</strong><div><canvas></canvas><b></b><small></small></div></div>
    <div class="hang kieu" role="group" aria-label="Kiểu trận">${["Một đấu một", "3 đấu 3"].map((t, i) => `<button type="button" data-kieu="${i}" aria-pressed="${net.doi === !!i}" ${chu ? "" : "disabled"}>${t}</button>`).join("")}</div>
    ${chu ? `<button type="button" class="chinh" data-lam="bd" ${ban && !net.matBan ? "" : "disabled"}>Bắt đầu</button>` : ""}
    <div class="hang"><button type="button" data-lam="doi">Đổi võ sĩ, trang bị</button><button type="button" data-lam="roi">Rời phòng</button></div>`;
  if (!ban) Phong.moi(h.querySelector(".phong-tin"), "Solo", net.ma);
  [
    [tenToi(), chonToi()],
    [ban?.ten || "Đang chờ", ban?.chon],
  ].forEach(([ten, c], i) => {
    const o = h.querySelectorAll(".hai-ben > div")[i],
      cv = o.firstChild;
    cv.width = cv.height = 128;
    if (c) cv.getContext("2d").drawImage(VeNguoi.chanDung(c.id, 128, !!i, c.mau), 0, 0);
    o.children[1].textContent = ten;
    o.children[2].textContent = c ? (net.doi ? [c.id, ...c.doi] : [c.id]).map((id) => D.VO_SI[id].ten).join(", ") : "";
  });
}
$("trong-phong").onclick = (e) => {
  const b = e.target.closest("button[data-kieu], button[data-lam]");
  if (!b) return;
  Nhac.phat("bam");
  const { kieu, lam } = b.dataset;
  if (kieu) {
    net.doi = kieu === "1";
    guiBan({ t: "cd", doi: net.doi });
    vePhong();
  } else if (lam === "bd") moTran();
  else if (lam === "roi") thoiPhong("Bạn đã rời phòng.");
  else {
    if (tr) raTran();
    $("choi-mang").close();
    moChon("mang");
  }
};
// Chọn võ sĩ xong thì quay về phòng.
function veLaiPhong() {
  man("menu");
  if (!net) return;
  guiBan(gioiThieu());
  vePhong();
  $("choi-mang").showModal();
}
$("tao").onclick = () => vaoPhong("");
$("vao-phong").onclick = () => {
  const m = $("ma").value.trim();
  if (/^\d{6}$/.test(m)) vaoPhong(m);
  else $("nv-phong").textContent = "Mã phòng gồm 6 chữ số.";
};
$("mo-mang").onclick = () => (vePhong(), $("choi-mang").showModal());
$("choi-mang").querySelector(".s-dong").onclick = () => $("choi-mang").close();
$("choi-mang").addEventListener("close", () => tr?.dung && tr.db && (raTran(), man("menu")));
Phong.sanSang();
