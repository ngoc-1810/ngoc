import { SQUARES, nameOf, price, houseCost, BAIL, TURNS_EACH } from "./ti-phu.mjs";

const team = ["coral", "blue", "green", "amber"];
const tokens = ["🚗", "🚢", "🎩", "🐕"];
const icons = { go: "🏁", jail: "🔒", park: "🅿️", gojail: "👮", station: "🚂", chance: "❓", chest: "🎁", tax: "💰" };
const pips = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
// Lần vẽ trước: bàn dựng lại mỗi nước, nhờ đó mới cho quân chạy từng ô và xúc xắc lăn.
let lastPos = null, lastPly = -1, picked = -1;

function tag(name, css, value) {
  const el = document.createElement(name);
  if (css) el.className = css;
  if (value != null) el.textContent = value;
  return el;
}
const owner = (p, me) => (p === me ? "Bạn" : "Người " + (p + 1));
// Ô thứ i nằm ở đâu trên lưới 11×11: Xuất phát góc dưới phải, đi ngược chiều kim đồng hồ như bàn thật.
const cell = (i) => {
  const e = Math.floor(i / 10), k = i % 10;
  return [[11 - k, 11], [1, 11 - k], [1 + k, 1], [11, 1 + k]][e];
};
function die(face) {
  const d = tag("span", "tp-die");
  for (let i = 0; i < 9; i++) d.append(tag("i", pips[face].includes(i) ? "dot" : ""));
  return d;
}
function detail(box, s, i, me) {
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
  if (s.owner[i] >= 0) line("Chủ", owner(s.owner[i], me) + (s.houses[i] ? (s.houses[i] === 5 ? " · khách sạn" : " · " + s.houses[i] + " nhà") : ""));
}

export function renderPropertyBoard(board, actions, s, me, list, canPlay, send, button) {
  const { count, pos, money, out, turn } = s;
  board.className = "monopoly property-board map-" + s.map;
  board.setAttribute("aria-label", "Bàn cờ tỉ phú Việt Nam");
  const center = tag("div", "property-center");
  const logo = tag("strong", "property-title", s.map === "pho" ? "CỜ TỶ PHÚ" : "CỜ TỈ PHÚ");
  const players = tag("div", "property-players");
  for (let p = 0; p < count; p++) {
    const row = tag("div", "property-player " + team[p] + (p === turn && s.win === null ? " current" : "") + (out[p] ? " broke" : ""));
    const who = tag("div", "property-identity");
    who.append(tag("strong", "", tokens[p] + " " + owner(p, me)),
      tag("small", "", out[p] ? "Phá sản" : (s.jail[p] ? "🔒 Ở tù · " : "") + nameOf(s, pos[p])));
    row.append(who, tag("strong", "property-cash", "$" + money[p]));
    players.append(row);
  }
  const dice = tag("div", "tp-dice");
  if (s.dice) dice.append(die(s.dice[0]), die(s.dice[1]));
  const info = tag("div", "tp-detail");
  const foot = tag("div", "property-foot", s.card || "Lượt " + Math.min(TURNS_EACH * count, s.round + 1) + "/" + TURNS_EACH * count + " · chạm ô để xem giá");
  center.append(logo, players, dice, foot, info);
  board.append(center);
  if (picked >= 0) detail(info, s, picked, me);
  else info.hidden = true;

  SQUARES.forEach((q, i) => {
    const [x, y] = cell(i), edge = Math.floor(i / 10);
    const tile = tag("button", "property-tile " + q.t + " edge-" + edge + (i % 10 ? "" : " corner"));
    tile.type = "button";
    tile.style.gridColumn = x;
    tile.style.gridRow = y;
    tile.dataset.stop = i;
    tile.setAttribute("aria-label", nameOf(s, i) + (q.p ? ", giá " + price(i, s) : ""));
    tile.onclick = () => { picked = picked === i ? -1 : i; info.hidden = picked < 0; if (picked >= 0) detail(info, s, i, me); };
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
    if (s.owner[i] >= 0) tile.append(tag("span", "property-claim " + team[s.owner[i]]));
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

  // Quân chạy qua từng ô (tối đa 12 bước); nhảy xa (vào tù, thẻ) thì bay thẳng.
  const tiles = board.querySelectorAll(".property-tile");
  for (const t of board.querySelectorAll(".property-token")) {
    const p = Number(t.dataset.p), from = lastPos?.[p];
    if (from == null || from === pos[p] || !t.animate) continue;
    const end = t.getBoundingClientRect(), fx = end.x + end.width / 2, fy = end.y + end.height / 2;
    const at = (j) => { const r = tiles[j].getBoundingClientRect(); return [r.x + r.width / 2 - fx, r.y + r.height / 2 - fy]; };
    const steps = (pos[p] - from + 40) % 40, path = steps <= 12 ? Array.from({ length: steps }, (_, k) => (from + k) % 40) : [from];
    const frames = path.flatMap((j) => { const [dx, dy] = at(j); return [{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx}px,${dy - 10}px) scale(1.2)` }]; });
    t.style.zIndex = 5;
    t.animate([...frames, { transform: "none" }], { duration: 140 * path.length + 160, easing: "linear" }).onfinish = () => (t.style.zIndex = "");
  }
  if (s.dice && s.ply !== lastPly && /^\d \+ \d/.test(s.note) && dice.animate)
    for (const d of dice.children) d.animate([{ transform: "translateY(-30px) rotate(-400deg) scale(.5)" }, { transform: "rotate(15deg) scale(1.1)", offset: .8 }, { transform: "none" }], { duration: 600, easing: "ease-out" });
  lastPos = [...pos];
  lastPly = s.ply;

  if (canPlay) list.forEach(([action, at], i) => {
    const label = action === "roll" ? (s.jail[turn] ? "Tung đôi để ra tù" : "Tung 2 xúc xắc")
      : action === "buy" ? "Mua " + nameOf(s, pos[me]) + " · $" + price(pos[me], s)
      : action === "bail" ? "Nộp $" + BAIL + " ra tù"
      : action === "free" ? "Dùng thẻ Ra tù miễn phí"
      : action === "build" ? (s.houses[at] === 4 ? "🏨 Khách sạn " : "🏠 Nhà ") + nameOf(s, at) + " · $" + houseCost(at)
      : "Không mua";
    button(actions, label, () => send(i), i === 0 && action !== "build" ? "primary" : "");
  });
}
