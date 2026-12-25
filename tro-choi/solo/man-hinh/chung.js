// Biến dùng chung của các màn: bản lưu, trạng thái trận, hàm dựng nút.
const $ = (id) => document.getElementById(id),
  { D, N } = LD,
  cam = matchMedia("(pointer: coarse)").matches,
  KHO = [
    ["de", "Dễ", 0.2],
    ["vua", "Vừa", 0.6],
    ["kho", "Khó", 0.95],
    ["cao", "Cao thủ", 1.2],
  ],
  THU_TU_LEO = [
    "teu",
    "mai",
    "gom",
    "dieu",
    "dom",
    "to",
    "moc",
    "trong",
    "hac",
    "nguyet",
    "anh",
    "khoi",
    "muc",
    "thach",
    "ong",
    "lan",
    "trau",
    "chai",
    "ren",
    "pho",
    "mat",
  ],
  SO_AO = VeNguoi.AO.length;
const luu = (() => {
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem("solo-luu")) || {};
  } catch {
    /* bản lưu hỏng thì dùng mặc định */
  }
  const docDo = (x, md) => (Array.isArray(x) ? [...new Set(x)].filter((m) => D.DSDO.includes(m)).slice(0, 2) : md);
  // Chuyến Trụ đài lưu dở: sai chỗ nào là bỏ cả chuyến.
  const docTru = (v) => {
    const vs = (id) => D.DS.includes(id),
      ds = (x, kho) => Array.isArray(x) && x.every((m) => Object.hasOwn(kho, m)),
      t = v?.t;
    return v &&
      Number.isInteger(v.n) &&
      v.n > 0 &&
      v.con > 0 &&
      v.con <= 1 &&
      [v.toi, v.tro, t?.dich, t?.tro].every(vs) &&
      t.n === v.n &&
      ds(v.do, D.DO) &&
      ds(t.do, D.DO) &&
      ds(v.phuc, D.PHUC) &&
      (!v.chon || ds(v.chon, D.PHUC)) &&
      t.kho >= 0 &&
      t.kho <= 1.3 &&
      t.phuc &&
      Object.values(t.phuc).every(Number.isFinite) &&
      (t.la === "" || Object.hasOwn(D.LA, t.la)) &&
      Object.hasOwn(VeSan.SAN, v.san)
      ? v
      : null;
  };
  const chon = (x, ds, md) => (ds.includes(x) ? x : md);
  return {
    toi: chon(s.toi, D.DS, "thach"),
    toi2: chon(s.toi2, D.DS, "gom"), // hai người vào sau ở chế độ đồng đội
    toi3: chon(s.toi3, D.DS, "teu"),
    tro: chon(s.tro, D.DS, "mai"),
    dich: chon(s.dich, D.DS, "nguyet"),
    san: chon(s.san, Object.keys(VeSan.SAN), "dinh"),
    kho: chon(
      s.kho,
      KHO.map((k) => k[0]),
      "de",
    ),
    do: docDo(s.do, ["da", "toi"]),
    doDich: docDo(s.doDich, ["vong", "chuong"]),
    mau: s.mau >= 0 && s.mau < SO_AO && s.mau % 1 === 0 ? s.mau : 0,
    mauDich: s.mauDich >= 0 && s.mauDich < SO_AO && s.mauDich % 1 === 0 ? s.mauDich : 0,
    leo: Number.isInteger(s.leo) && s.leo >= 0 && s.leo < THU_TU_LEO.length ? s.leo : 0,
    tap: Number.isInteger(s.tap) && s.tap >= 0 ? Math.min(s.tap, BaiTap.BAI.length) : 0, // đã qua mấy bài ở Tập đánh
    voDich: Number.isInteger(s.voDich) && s.voDich > 0 ? s.voDich : 0,
    la: Object.hasOwn(D.LA, s.la) ? s.la : "", // luật lạ của Đấu với máy, Hai người một máy
    rung: s.rung !== false,
    thao: Object.fromEntries(D.DS.map((id) => [id, s.thao?.[id]]).filter(([, n]) => Number.isInteger(n) && n > 0)), // võ sĩ: đã thắng mấy trận
    truKy: Number.isInteger(s.truKy) && s.truKy > 0 ? s.truKy : 0, // Trụ đài: tầng cao nhất đã qua
    truVan: docTru(s.truVan), // chuyến Trụ đài đang dở
  };
})();
function ghi() {
  try {
    localStorage.setItem("solo-luu", JSON.stringify(luu));
  } catch {
    /* không nhớ được thì vẫn chơi được */
  }
}
// Trận đang đánh. che: "may" | "doi" | "leo" | "hai" | "tap" | "mang" | "tru" (Trụ đài) | "ngay" (Trận hôm nay)
KhoDo.giuCu([...["toi", "toi2", "toi3", "tro"].map((k) => ["vs", luu[k]]), ...luu.do.map((m) => ["do", m])]);
// Võ sĩ, trang bị chưa mở thì chỉ dùng được ở Tập đánh, Hai người một máy và cho đối thủ.
const phaiMua = (che, o) => !["tap", "hai"].includes(che) && o !== "dich";
let tr = null;
const batKy = (ds) => ds[Math.floor(Math.random() * ds.length)];
function man(ten) {
  for (const k of ["menu", "chon", "bang"]) $(k).hidden = k !== ten;
  document.body.dataset.man = ten || "tran";
}
function bang(ten, than, nut) {
  $("bang-ten").textContent = ten;
  $("thach")?.remove(); // phần Thách bạn của trận trước
  $("bang-than").replaceChildren();
  if (typeof than === "string") $("bang-than").innerHTML = than;
  else than($("bang-than"));
  $("bang-nut").replaceChildren(
    ...nut.map(([chu, lam], i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = chu;
      if (!i) b.className = "chinh";
      b.onclick = () => (Nhac.phat("bam"), lam());
      return b;
    }),
  );
  $("bang").hidden = false;
  $("bang-nut").firstChild.focus({ preventScroll: true });
}
function caiDat(ve) {
  bang(
    "Cài đặt",
    (h) => {
      h.innerHTML = `<label class="thanh">Tiếng động <input type="range" min="0" max="1" step=".05" value="${Nhac.am}"></label><label class="thanh">Nhạc <input type="range" min="0" max="1" step=".05" value="${Nhac.nhac}"></label>`;
      const [a, b] = h.querySelectorAll("input");
      a.oninput = b.oninput = () => Nhac.dat(+a.value, +b.value);
      if (cam && navigator.vibrate) {
        const l = document.createElement("label");
        l.className = "thanh";
        l.innerHTML = `Rung khi trúng đòn <input type="checkbox" ${luu.rung ? "checked" : ""}>`;
        l.lastChild.onchange = (e) => ((luu.rung = e.target.checked), ghi());
        h.append(l);
      }
      MucHinh.hang(h);
    },
    [["Xong", ve]],
  );
}
const PHIM = [
  ["Đi, đỡ", "A D, S", "← →, ↓"],
  ["Phím kèm (không làm gì một mình)", "W", "↑"],
  ["Đánh", "F", "J"],
  ["Nhảy", "G", "K"],
  ["Lướt", "H", "L"],
  ["Chiêu", "R", "U"],
  ["Tuyệt kỹ", "T", "I"],
  ["Gọi trợ chiến", "Y", "O"],
];
// Bảng chiêu của một võ sĩ, dùng ở màn chọn, lúc tạm dừng và khi tập đánh.
const CHIEU = [
  ["U", "c1"],
  ["S + U", "c2"],
  ["W + U", "wu"],
  ["S + J", "sj"],
  ["W + J", "wj"],
  ["I", "tuyet"],
  ["S + I", "si"],
  ["W + I", "wi"],
];
// Điện thoại không có phím: đổi tên phím sang tên nút, W là đẩy cần lên, S là kéo cần xuống.
const NUT = { J: "Đánh", K: "Nhảy", L: "Lướt", U: "Chiêu", I: "Tuyệt", O: "Gọi", S: "↓", W: "↑" };
const tenNut = (p) => (!cam ? p : p === "J + K" ? "Biến hình" : p.replace(/[JKLUIOSW]/g, (k) => NUT[k]).replace(" + ", " "));
const HOA_CHIEU = CHIEU.slice(0, 6); // khi biến hình, giữ S hay W cùng nút Tuyệt cũng ra chiêu kết
const oChieu = (p, ten, them = "") => `<span><kbd>${tenNut(p)}</kbd>${ten}${them ? ` <i>${them}</i>` : ""}</span>`;
const bangChieu = (id) =>
  `<div class="bang-chieu">${CHIEU.map(([p, k]) => oChieu(p, D.VO_SI[id][k].ten, LD.TON[k] && `${LD.TON[k] / 100} vạch`)).join("")}${oChieu("W + O", "Vòng ra sau lưng", "nửa vạch")}${oChieu("W + L", "Vật, đỡ không chặn được")}${oChieu("S + O", "Trợ chiến ra chiêu hai")}<b>${oChieu("J + K", `Biến hình: ${D.HOA[id].ten}`, "3 vạch")}</b>${HOA_CHIEU.map(([p, k]) => oChieu(p, D.HOA[id][k].ten, k === "tuyet" && "chiêu kết")).join("")}</div>`;
function cachChoi(ve) {
  bang(
    "Cách chơi",
    `<ul><li>Hạ hết máu địch là thắng hiệp. Thắng <b>hai hiệp</b> là thắng trận.</li>
    ${
      cam
        ? `<li>Kéo cần <b>xuống</b> để đỡ. Kéo cần xuống hay đẩy cần <b>lên</b> rồi bấm Đánh, Chiêu, Tuyệt, Gọi thì ra chiêu khác.</li>
    <li>Đủ ba vạch khí thì bấm <b>Biến hình</b>: chín giây mang <b>dạng khác</b> với bộ chiêu khác. Nút <b>Tuyệt</b> lúc đó là chiêu kết, không tốn khí, ra xong thì trở lại như cũ.</li>
    <li>Nối chuỗi dài: Đánh ba lần, ↓ Đánh hất lên, Nhảy theo, Đánh hai lần trên không, Chiêu cắm xuống, rồi Tuyệt.</li>`
        : `<li><b>J</b> đánh, <b>K</b> nhảy, <b>L</b> lướt, <b>S</b> đỡ, <b>U</b> chiêu, <b>I</b> tuyệt kỹ, <b>O</b> gọi trợ chiến. Giữ <b>S</b> hay <b>W</b> rồi bấm J, U, I, O thì ra chiêu khác. W một mình không làm gì.</li>
    <li>Bấm <b>J và K cùng lúc</b> khi đủ ba vạch khí thì <b>biến hình</b>: chín giây mang <b>dạng khác</b> với bộ chiêu khác. Phím <b>I</b> lúc đó là chiêu kết, không tốn khí, ra xong thì trở lại như cũ.</li>
    <li>Nối chuỗi dài: J J J, S+J hất lên, K nhảy theo, J J trên không, U cắm xuống, rồi I.</li>`
    }
    <li>Đang <b>Lướt</b> mà bấm Đánh thì ra <b>đòn lướt</b>. Đang nhảy mà bấm chiêu thì ra <b>đòn bổ</b>.</li>
    <li><b>Đỡ trọn</b>: ${cam ? "kéo cần xuống" : "bấm S"} đúng lúc đòn sắp chạm. Không mất máu, được khí, kẻ đánh gần bị khựng để bạn đánh trả.</li>
    <li><b>Vật</b> bằng ${tenNut("W + L")} khi đứng sát: quẳng được cả người đang đỡ. Hụt thì hở lâu.</li>
    <li>Lưới của Lưới Bạc làm <b>vướng chân</b>: đi chậm, không nhảy, không lướt. Lửa của Than Hồng <b>cháy</b> mất máu dần nhưng không hạ gục.</li>
    <li><b>Trụ đài</b>: mỗi tầng một hiệp, máu giữ nguyên sang tầng sau, qua tầng thì chọn một phúc lộc. Cứ năm tầng gặp một chủ đài.</li>
    <li>Đánh trúng thì đầy <b>khí</b>. Tuyệt kỹ tốn một vạch, đại tuyệt kỹ ${tenNut("W + I")} tốn hai vạch.</li>
    ${cam ? "<li>Nút <b>Tuyệt</b> và <b>Biến hình</b> mờ là chưa đủ khí, vòng quanh nút <b>Gọi</b> đầy là gọi được.</li>" : ""}
    <li>Mục <b>Tập đánh</b> có mười một bài, từ bốn nhát liền tới đỡ trọn và vật.</li>
    <li>Đang bị đánh mà còn một vạch khí thì bấm <b>${tenNut("O")}</b> để thoát thân.</li>
    <li>Đỡ nhiều quá sẽ vỡ thế. Chiêu <b>Quật Đất</b> của Trâu Đồng không đỡ được. Bị Ảnh Đăng làm <b>loạn hướng</b> thì bấm trái lại đi phải.</li>
    <li><b>Đồng đội 3 đấu 3</b>: ai gục thì người sau vào thay, người thắng giữ máu còn lại và hồi một phần năm.</li>
    <li>Mỗi võ sĩ đeo <b>hai món trang bị</b>, đổi lúc nào cũng được ở màn chọn võ sĩ.</li></ul>
    ${
      cam
        ? ""
        : `<table><tr><th></th><th>Phím bên trái</th><th>Phím bên phải</th></tr>${PHIM.map((p) => `<tr><td>${p.join("</td><td>")}</td></tr>`).join("")}</table>
    <p>Chơi một mình: tay trái A D S W, tay phải J K L U I O. Hai người chung máy: người một dùng cột trái, người hai dùng cột phải (hoặc số 1 tới 6 bên bàn phím số).</p>
    <p>Có tay cầm thì cắm vào là dùng được: cần hay nút mũi tên để đi, X đánh, A nhảy, B lướt, Y chiêu, RB tuyệt kỹ, LB gọi, LT đỡ, RT biến hình, Start tạm dừng. Hai người thì mỗi người một tay cầm.</p>`
    }`,
    [["Đã hiểu", ve]],
  );
}
