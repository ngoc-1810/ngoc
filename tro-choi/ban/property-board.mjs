import { price, towns } from "./rules.mjs";

const team = ["coral", "blue", "green", "amber"];
const pieces = ["Xe", "Thuyền", "Khuy", "Mũ"];
const tokenPath = [
  "M3 14l2-5h13l3 5v4H3z M5 18v2m14-2v2M5 14h14",
  "M12 3v13M11 4l-6 9h6m2-8 5 8h-5M3 16h18l-3 4H6z",
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M9 9h.01m6 0h.01m0 6h.01m-6 0h.01",
  "M7 15V6c3 1 7 1 10 0v9m-14 0c-2 3 4 5 9 5s11-2 9-5z",
];
const art = {
  start: "M3 18h17m-4-4 4 4-4 4M5 13V3m0 1 4-1 4 1v6l-4-1-4 1",
  chance: "M6 4l12 0 2 2v14H4V6z M9 9c0-3 6-3 6 0 0 2-3 2-3 4m0 3h.01",
  tax: "M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8m-8 4h8m-8 4h4",
  hills: "M2 19l7-11 4 6 3-5 6 10z M14 4h.01",
  bay: "M2 15h20m-20 4c3-2 5-2 8 0s5 2 8 0l4-1M5 15l4-7h4l4 7m-6-7V4",
};
function tag(name, css, value) {
  const el = document.createElement(name);
  if (css) el.className = css;
  if (value != null) el.textContent = value;
  return el;
}
function icon(path, css) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", css);
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const line = document.createElementNS(ns, "path");
  line.setAttribute("d", path);
  svg.append(line);
  return svg;
}
function token(player) {
  const el = tag("span", "property-token " + team[player]);
  el.title = pieces[player];
  el.append(icon(tokenPath[player], "property-symbol"));
  return el;
}

export function renderPropertyBoard(board, actions, state, me, list, canPlay, send, button) {
  const { count = state.pos.length, pos, money, owner, out, turn } = state;
  board.className = "monopoly property-board";
  board.setAttribute("aria-label", "Bàn cờ tỉ phú Việt Nam");
  const center = tag("div", "property-center");
  const mast = tag("div", "property-mast");
  mast.append(tag("span", "property-eyebrow", "ĐỊA ỐC VIỆT NAM"), tag("strong", "property-title", "CỜ TỈ PHÚ"));
  const players = tag("div", "property-players");
  const order = [me, ...Array.from({ length: count }, (_, p) => p).filter((p) => p !== me)];
  for (const p of order) {
    const row = tag("div", "property-player" + (p === turn && state.win === null ? " current" : ""));
    const identity = tag("div", "property-identity");
    identity.append(tag("strong", "", p === me ? "Bạn" : "Người " + (p + 1)),
      tag("small", "", out?.[p] ? "Phá sản" : towns[pos[p]]));
    row.append(token(p), identity, tag("strong", "property-cash", "$" + money[p]));
    players.append(row);
  }
  const lastRoll = /^([1-6]) bước/.exec(state.note)?.[1];
  const foot = tag("div", "property-foot", "Lượt " + Math.min(30 * count, state.round + 1) + "/" + 30 * count);
  if (lastRoll) {
    const die = tag("span", "property-die", "⚀⚁⚂⚃⚄⚅"[Number(lastRoll) - 1]);
    die.setAttribute("aria-label", "Xúc xắc " + lastRoll);
    foot.prepend(die);
  }
  center.append(mast, players, foot);
  board.append(center);
  towns.forEach((name, i) => {
    const edge = Math.floor(i / 5), k = i % 5;
    const type = i === 0 ? "start" : name === "Thuế" ? "tax" : name === "Cơ hội" ? "chance" : "land";
    const tile = tag("div", "property-tile " + type + " edge-" + edge + (k === 0 ? " corner" : ""));
    tile.style.gridColumn = [k + 1, 6, 6 - k, 1][edge];
    tile.style.gridRow = [1, k + 1, 6, 6 - k][edge];
    tile.dataset.stop = i;
    if (type === "land") tile.append(tag("span", "property-band"));
    if (type !== "land" || k === 0)
      tile.append(icon(art[type] || (i === 5 ? art.hills : art.bay), "property-symbol tile-art"));
    tile.append(tag("strong", "property-name", name));
    if (type === "land" && owner[i] < 0) tile.append(tag("span", "property-price", "$" + price(i)));
    if (type === "tax") tile.append(tag("span", "property-price", "−$120"));
    if (type === "start") tile.append(tag("span", "property-price", "+$200/vòng"));
    if (owner[i] >= 0) {
      const claim = tag("span", "property-claim " + team[owner[i]]);
      claim.title = owner[i] === me ? "Đất của bạn" : "Đất của người " + (owner[i] + 1);
      claim.textContent = owner[i] === me ? "Bạn" : "N" + (owner[i] + 1);
      tile.append(claim);
    }
    const onTile = order.filter((p) => pos[p] === i && !out?.[p]);
    if (onTile.length) {
      if (onTile.includes(me)) tile.classList.add("your-place");
      const tokens = tag("div", "property-tokens");
      for (const p of onTile) tokens.append(token(p));
      tile.append(tokens);
    }
    board.append(tile);
  });
  if (canPlay) list.forEach(([action], i) => {
    const label = action === "roll" ? "Tung xúc xắc"
      : action === "buy" ? "Mua " + towns[pos[me]] + " · $" + price(pos[me])
      : "Bỏ qua";
    button(actions, label, () => send(i), i === 0 ? "primary" : "");
  });
}
