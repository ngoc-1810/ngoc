// Biến dùng chung của các màn: bản lưu, trạng thái trận, hàm dựng nút.
const $ = (id) => document.getElementById(id),
  { D, N } = LD,
  cam = matchMedia("(pointer: coarse)").matches,
  KHO = [
    ["de", "Dễ", 0.2],
    ["vua", "Vừa", 0.6],
    ["kho", "Khó", 0.95],
  ],
  THU_TU_LEO = ["teu", "mai", "gom", "dieu", "dom", "to", "moc", "trong", "hac", "nguyet", "khoi", "muc", "thach", "ong", "lan", "trau"];
const luu = (() => {
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem("solo-luu")) || {};
  } catch {
    /* bản lưu hỏng thì dùng mặc định */
  }
  const docDo = (x, md) => (Array.isArray(x) ? [...new Set(x)].filter((m) => D.DSDO.includes(m)).slice(0, 2) : md);
  const chon = (x, ds, md) => (ds.includes(x) ? x : md);
  return {
    toi: chon(s.toi, D.DS, "thach"),
    toi2: chon(s.toi2, D.DS, "hac"), // hai người vào sau ở chế độ đồng đội
    toi3: chon(s.toi3, D.DS, "lan"),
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
    mau: [0, 1, 2, 3].includes(s.mau) ? s.mau : 0,
    mauDich: [0, 1, 2, 3].includes(s.mauDich) ? s.mauDich : 0,
    leo: Number.isInteger(s.leo) && s.leo >= 0 && s.leo < THU_TU_LEO.length ? s.leo : 0,
    voDich: Number.isInteger(s.voDich) && s.voDich > 0 ? s.voDich : 0,
  };
})();
function ghi() {
  try {
    localStorage.setItem("solo-luu", JSON.stringify(luu));
  } catch {
    /* không nhớ được thì vẫn chơi được */
  }
}
// Trận đang đánh. che: "may" | "doi" | "leo" | "hai" | "tap"
let tr = null;
const batKy = (ds) => ds[Math.floor(Math.random() * ds.length)];
function man(ten) {
  for (const k of ["menu", "chon", "bang"]) $(k).hidden = k !== ten;
  document.body.dataset.man = ten || "tran";
}
function bang(ten, than, nut) {
  $("bang-ten").textContent = ten;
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
      MucHinh.hang(h);
    },
    [["Xong", ve]],
  );
}
const PHIM = [
  ["Đi, nhảy, đỡ", "A D, W, S", "mũi tên"],
  ["Đánh thường", "F", "J"],
  ["Chiêu một, hai", "G, H", "K, L"],
  ["Lướt", "R", "U"],
  ["Tuyệt kỹ", "T", "I"],
  ["Gọi trợ chiến", "E", "O"],
  ["Hiện thân", "Y", "P"],
];
function cachChoi(ve) {
  bang(
    "Cách chơi",
    `<ul><li>Hạ hết máu địch là thắng hiệp. Thắng <b>hai hiệp</b> là thắng trận.</li>
    <li>Bấm <b>Đánh</b> liên tục ra bốn nhát. Đang trúng thì bấm chiêu, rồi tuyệt kỹ, để nối thành chuỗi dài.</li>
    <li>Đang <b>Lướt</b> mà bấm Đánh thì ra <b>đòn lướt</b>, hất địch lên. Đang nhảy mà bấm một chiêu thì ra <b>đòn bổ</b>, cắm chéo xuống.</li>
    <li>Nối trên không: nhát thứ tư hất địch lên thì bấm <b>Nhảy</b>, <b>Đánh</b>, <b>Đánh</b>, rồi một chiêu để cắm xuống.</li>
    <li><b>Đồng đội 3 đấu 3</b>: ai gục thì người sau vào thay, người thắng giữ máu còn lại và hồi một phần năm. Hạ cả ba là thắng.</li>
    <li>Mỗi võ sĩ đeo <b>hai món trang bị</b>, đổi lúc nào cũng được ở màn chọn võ sĩ.</li>
    <li>Đánh trúng thì đầy <b>khí</b>. Một vạch khí ra <b>tuyệt kỹ</b>. Đủ ba vạch thì <b>Hiện thân</b>: chín giây khoẻ và nhanh hơn.</li>
    <li>Đang bị đánh mà còn một vạch khí thì bấm <b>Gọi</b> để thoát thân.</li>
    <li>Đỡ nhiều quá sẽ vỡ thế, đứng choáng. Chiêu <b>Quật Đất</b> của Trâu Đồng không đỡ được.</li></ul>
    <table><tr><th></th><th>Phím bên trái</th><th>Phím bên phải</th></tr>${PHIM.map((p) => `<tr><td>${p.join("</td><td>")}</td></tr>`).join("")}</table>
    <p>Chơi một mình dùng bên nào cũng được. Hai người chung máy: người một bên trái, người hai bên phải.</p>`,
    [["Đã hiểu", ve]],
  );
}
