import { SQUARES, nameOf, price, houseCost, BAIL, TURNS_EACH } from "./ti-phu.mjs";
import { moNhaDat, capNhat } from "./nha-dat.mjs";
import { sound, bao, bayChu } from "./hieu-ung.mjs";
import { nhip } from "./tuy-chinh.mjs";
import { xucXac, lan } from "./xuc-xac.mjs";

const team = ["coral", "blue", "green", "amber"];
const tokens = ["🚗", "🚢", "🎩", "🐕"];
const icons = { go: "🏁", jail: "🔒", park: "🅿️", gojail: "👮", station: "🚂", chance: "❓", chest: "🎁", tax: "💰" };
// Lần vẽ trước: bàn dựng lại mỗi nước, nhờ đó mới cho quân chạy từng ô và xúc xắc lăn.
let truoc = null, picked = -1;

const dola = (n) => (n < 0 ? "−$" + -n : "$" + n);
function tag(name, css, value) {
  const el = document.createElement(name);
  if (css) el.className = css;
  if (value != null) el.textContent = value;
  return el;
}
// Ô thứ i nằm ở đâu trên lưới 11×11: Xuất phát góc dưới phải, đi ngược chiều kim đồng hồ như bàn thật.
const cell = (i) => {
  const e = Math.floor(i / 10), k = i % 10;
  return [[11 - k, 11], [1, 11 - k], [1 + k, 1], [11, 1 + k]][e];
};
function detail(box, s, i, ten) {
  box.replaceChildren();
  const q = SQUARES[i];
  box.append(tag("strong", "tp-detail-name", (icons[q.t] || "") + " " + nameOf(s, i)));
  if (q.t === "land") box.style.setProperty("--band", `var(--g${q.g})`);
  else box.style.removeProperty("--band");
  const line = (a, b) => { const r = tag("div", "tp-row"); r.append(tag("span", "", a), tag("b", "", b)); box.append(r); };
  if (q.p && q.t !== "tax") line("Giá", "$" + price(i, s));
  if (q.t === "land") {
    ["Thuê đất", "1 nhà", "2 nhà", "3 nhà", "4 nhà", "Khách sạn"].forEach((n, h) => line(n, "$" + q.r[h]));
    line("Xây mỗi nhà", "$" + houseCost(i));
  }
  if (q.t === "station") line("Thuê", "25 · 50 · 100 · 200");
  if (q.t === "util") line("Thuê", "4× hoặc 10× số xúc xắc");
  if (q.t === "tax") line("Nộp", s.map === "pho" && i === 4 ? "10% tài sản hoặc $200" : "$" + q.p);
  if (s.owner[i] >= 0) line("Chủ", ten(s.owner[i]) + (s.houses[i] ? (s.houses[i] === 5 ? " · khách sạn" : " · " + s.houses[i] + " nhà") : "") + (s.cam?.[i] ? " · đang cầm" : ""));
}
// Lời hỏi đổi đất, viết theo phía người được hỏi.
function loiMoi(box, s, ten) {
  const { tu, lay, dua, bu } = s.hoi;
  box.style.removeProperty("--band");
  box.replaceChildren(tag("strong", "tp-detail-name", "🤝 " + ten(tu) + " hỏi đổi đất"));
  const line = (a, b) => { const r = tag("div", "tp-row"); r.append(tag("span", "", a), tag("b", "", b)); box.append(r); };
  line("Bạn đưa", nameOf(s, lay) + (bu < 0 ? " + $" + -bu : ""));
  line("Bạn nhận", [dua >= 0 && nameOf(s, dua), bu > 0 && "$" + bu].filter(Boolean).join(" + ") || "không có gì");
}

function thongBao(box, s, me, ten) {
  box.style.removeProperty("--band");
  box.replaceChildren(tag("strong", "tp-detail-name", s.gia ? "🔨 Đấu giá " + nameOf(s, s.gia.dat) : "💸 Bạn thiếu $" + -s.money[me]));
  const line = (a, b) => { const r = tag("div", "tp-row"); r.append(tag("span", "", a), tag("b", "", b)); box.append(r); };
  if (!s.gia) return box.append(tag("span", "", "Bán nhà hoặc cầm đất để trả. Bấm Tự động thì máy chọn giúp."));
  line("Giá gốc", "$" + price(s.gia.dat, s));
  line("Cao nhất", s.gia.ai < 0 ? "chưa ai trả" : "$" + s.gia.cao + " · " + ten(s.gia.ai));
  line("Còn trả giá", s.gia.con.map(ten).join(", "));
}

// ben: khung người chơi nằm ngoài bàn (dưới bàn khi cầm dọc, bên phải khi nằm ngang).
export function renderPropertyBoard(board, actions, s, me, list, canPlay, send, button, ten, ben, may) {
  const { count, pos, money, out, turn } = s, k = nhip();
  const cu = truoc && truoc.ply < s.ply && truoc.money.length === count ? truoc : null; // vừa đi xong một nước
  truoc = { ply: s.ply, note: s.note, pos: [...pos], money: [...money], owner: [...s.owner], houses: [...s.houses], jail: [...s.jail] };
  board.className = "monopoly property-board map-" + s.map;
  board.setAttribute("aria-label", "Bàn cờ tỉ phú Việt Nam");
  const center = tag("div", "property-center");
  const logo = tag("strong", "property-title", s.map === "pho" ? "CỜ TỶ PHÚ" : "CỜ TỈ PHÚ");
  const players = tag("div", "property-players"), tien = [];
  for (let p = 0; p < count; p++) {
    const row = tag("div", "property-player " + team[p] + (p === turn && s.win === null ? " current" : "") + (out[p] ? " broke" : ""));
    row.dataset.ghe = p;
    const who = tag("div", "property-identity");
    who.append(tag("strong", "", ten(p)), tag("small", "", out[p] ? "Phá sản" : (s.jail[p] ? "🔒 Ở tù · " : "") + nameOf(s, pos[p])));
    const dat = tag("div", "property-lands"); // mỗi chấm là một lô đất, đúng màu nhóm
    SQUARES.forEach((q, i) => { if (s.owner[i] === p) { const c = tag("i", s.houses[i] ? "co-nha" : ""); c.style.background = q.t === "land" ? `var(--g${q.g})` : "#5b6770"; c.title = nameOf(s, i); dat.append(c); } });
    row.append(tag("span", "property-face", tokens[p]), who, (tien[p] = tag("strong", "property-cash", dola(money[p]))), dat);
    players.append(row);
  }
  ben.replaceChildren(players);
  ben.className = "ben map-" + s.map;
  ben.hidden = false;
  const dice = tag("div", "tp-dice");
  if (s.dice) dice.append(xucXac(s.dice[0]), xucXac(s.dice[1]));
  const info = tag("div", "tp-detail"), tong = (s.turnsEach || TURNS_EACH) * count;
  const foot = tag("div", "property-foot" + (s.card ? " the" : ""), s.card || "Lượt " + Math.min(tong, s.round + 1) + "/" + tong + " · chạm ô để xem giá");
  const giua = tag("div", "tp-nut");
  center.append(logo, dice, foot, giua, info);
  board.append(center);
  const xem = canPlay && s.buy ? pos[me] : picked; // đang hỏi mua: mở sẵn giấy tờ của lô đất đó
  if (s.hoi && canPlay) loiMoi(info, s, ten);
  else if (s.gia || (s.ket && canPlay)) thongBao(info, s, me, ten);
  else if (xem >= 0) detail(info, s, xem, ten);
  else info.hidden = true;

  SQUARES.forEach((q, i) => {
    const [x, y] = cell(i), edge = Math.floor(i / 10);
    const tile = tag("button", "property-tile " + q.t + " edge-" + edge + (i % 10 ? "" : " corner"));
    tile.type = "button";
    tile.style.gridColumn = x;
    tile.style.gridRow = y;
    tile.dataset.stop = i;
    tile.setAttribute("aria-label", nameOf(s, i) + (q.p ? ", giá " + price(i, s) : ""));
    tile.onclick = () => { picked = picked === i ? -1 : i; info.hidden = picked < 0; if (picked >= 0) detail(info, s, i, ten); };
    if (q.t === "land") {
      const band = tag("span", "property-band");
      band.style.background = `var(--g${q.g})`;
      const h = s.houses[i];
      if (h === 5) band.append(tag("i", "tp-hotel"));
      else for (let n = 0; n < h; n++) band.append(tag("i", "tp-house"));
      tile.append(band);
    } else if (icons[q.t] || q.t === "util") tile.append(tag("span", "tile-art", icons[q.t] || (i === 12 ? "💡" : "🚰")));
    tile.append(tag("span", "property-name" + (nameOf(s, i).length > 13 ? " long" : ""), nameOf(s, i)));
    if (q.p && s.owner[i] < 0) tile.append(tag("span", "property-price", s.map === "pho" && i === 4 ? "10% / $200" : "$" + price(i, s)));
    if (s.owner[i] >= 0) { tile.classList.add("co-chu", team[s.owner[i]]); tile.append(tag("span", "property-claim")); if (s.cam?.[i]) { tile.classList.add("dang-cam"); tile.append(tag("span", "nhan-cam", "CẦM")); } }
    const here = [...pos.keys()].filter((p) => pos[p] === i && !out[p]);
    if (here.length) {
      const box = tag("div", "property-tokens");
      for (const p of here) {
        const t = tag("span", "property-token " + team[p], tokens[p]);
        t.dataset.p = p;
        box.append(t);
      }
      tile.append(box);
    }
    board.append(tile);
  });

  // Diễn lại nước vừa đi: xúc xắc lăn, quân nhảy từng ô, rồi tiền mới đổi, nhà mới mọc.
  let ms = 0;
  if (cu && k) {
    const tiles = board.querySelectorAll(".property-tile");
    if (s.dice && s.note !== cu.note && /^\d \+ \d/.test(s.note) && !s.note.includes("Đã mua")) {
      const r = board.clientWidth * (turn % 2 ? -0.3 : 0.3);
      ms = Math.max(...[...dice.children].map((d, j) => lan(d, r * (j ? 0.8 : 1.1), r * (j ? 1 : 0.7), j * 70 * k)));
    }
    for (const t of board.querySelectorAll(".property-token")) {
      const p = Number(t.dataset.p), from = cu.pos[p];
      if (from === pos[p] || !t.animate) continue;
      const end = t.getBoundingClientRect(), fx = end.x + end.width / 2, fy = end.y + end.height / 2;
      const at = (j) => { const q = tiles[j].getBoundingClientRect(); return [q.x + q.width / 2 - fx, q.y + q.height / 2 - fy]; };
      const steps = (pos[p] - from + 40) % 40, xa = steps > 12, path = xa ? [from] : Array.from({ length: steps }, (_, j) => (from + j) % 40);
      const buoc = (xa ? 620 : 165) * k, cao = end.height * (xa ? 3 : 0.7);
      const frames = path.flatMap((j, n) => { const [dx, dy] = at(j), [ex, ey] = n + 1 < path.length ? at(path[n + 1]) : [0, 0]; if (!xa) sound("buoc", (ms + buoc * (n + 1)) / 1000); return [{ transform: `translate(${dx}px,${dy}px)`, easing: "ease-out" }, { transform: `translate(${(dx + ex) / 2}px,${(dy + ey) / 2 - cao}px) scale(1.3)`, easing: "ease-in" }]; });
      t.style.zIndex = 5;
      t.closest(".property-tile").style.zIndex = 4;
      t.animate([...frames, { transform: "none" }], { duration: buoc * path.length, delay: ms, fill: "backwards" });
      ms += buoc * path.length;
      if (s.jail[p] && !cu.jail[p]) { bao(board.parentElement, "Vào tù!", ms); sound("tu", ms / 1000); }
    }
    let keu = 0;
    money.forEach((m, p) => {
      const d = m - cu.money[p];
      if (!d) return;
      tien[p].textContent = dola(cu.money[p]);
      setTimeout(() => { if (truoc.ply !== s.ply) return; tien[p].textContent = dola(m); bayChu(tien[p], (d > 0 ? "+" : "−") + Math.abs(d), d > 0 ? "duoc" : "mat"); }, ms);
      if (!keu++) sound(d > 0 ? "money" : "tra", ms / 1000);
    });
    s.houses.forEach((h, i) => {
      if (h <= cu.houses[i]) return;
      tiles[i].querySelector(".property-band").lastElementChild?.animate?.([{ transform: "translateY(-260%) scale(2.4)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.7 }, { transform: "scaleY(.6)", offset: 0.82 }, { transform: "none" }], 620 * k);
      sound("xay", 0.3 * k);
    });
    s.owner.forEach((p, i) => { if (p >= 0 && p !== cu.owner[i]) { tiles[i].querySelector(".property-claim").animate?.([{ transform: "scale(6)", opacity: 0 }, { transform: "scale(.8)", opacity: 1, offset: 0.7 }, { transform: "none" }], 420 * k); sound("move", 0.25 * k); } });
    if (s.card) foot.animate?.([{ transform: "perspective(400px) rotateY(180deg) scale(.4)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460 * k, delay: Math.max(0, ms - 200), fill: "backwards" });
    if (info.animate && !info.hidden && canPlay && s.buy) info.animate([{ opacity: 0, transform: "translateY(12%) scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 260 * k, delay: ms, fill: "backwards" });
  }

  const ve = { s, me, list, canPlay, send, ten, may };
  capNhat(ve);
  if (canPlay) list.forEach(([action, at], i) => {
    if (["build", "ban", "cam", "chuoc", "doi"].includes(action)) return; // nằm trong hai hộp thoại bên dưới
    const label = action === "roll" ? (s.jail[turn] ? "Tung đôi ra tù" : "Tung 2 xúc xắc")
      : action === "buy" ? "Mua " + nameOf(s, pos[me]) + " · $" + price(pos[me], s)
      : action === "bail" ? "Nộp $" + BAIL
      : action === "free" ? "Dùng thẻ"
      : action === "dong-y" ? "✔ Đồng ý đổi"
      : action === "tu-choi" ? "✖ Từ chối"
      : action === "tra" ? "Trả $" + at
      : action === "thoi" ? "Thôi"
      : action === "tu-dong" ? "Tự động"
      : "Không mua";
    button(actions, label, () => send(i), i === 0 && !s.ket ? "primary" : "");
  });
  if (canPlay && s.ket) button(actions, "🏠 Chọn bán gì", () => moNhaDat("dat", ve), "primary");
  if (canPlay && !s.buy && !s.hoi && !s.gia && !s.ket) {
    const xay = list.filter((m) => m[0] === "build").length;
    if (s.owner.includes(me)) button(giua, xay ? "🏠 Xây nhà" : "🏠 Nhà đất", () => moNhaDat("dat", ve), xay ? "sang" : "");
    if (list.some((m) => m[0] === "doi")) button(giua, "🤝 Đổi đất", () => moNhaDat("doi", ve));
  }
  return ms;
}
