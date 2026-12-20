import { GATE, HORSE_TRACK, HORSE_COLORS, horseCorner, horseTrack, horseHome, horseBase } from "./ngua.mjs";

const horsePath = "M7 25h17l3 4H4l3-4Zm14-2H9l1-6 4-5-5 3-4-3 4-5 6-2 2-4 2 4 3-2v4c3 2 5 5 5 8l-2 8Z";
const add = (parent, tag, css, content = "") => {
  const el = document.createElement(tag);
  el.className = css;
  el.textContent = content;
  parent.append(el);
  return el;
};
const place = (el, [x, y], size = 1) => {
  el.style.gridColumn = `${x + 1} / span ${size}`;
  el.style.gridRow = `${y + 1} / span ${size}`;
  return el;
};
function horse(el) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 32 32");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", horsePath);
  svg.append(path);
  const eye = document.createElementNS(ns, "circle");
  eye.setAttribute("cx", 13);
  eye.setAttribute("cy", 8);
  eye.setAttribute("r", 1);
  svg.append(eye);
  el.append(svg);
}
// Vị trí ngựa và mặt xúc xắc ở lần vẽ trước: bàn dựng lại mỗi lượt, nhờ đó mới cho ngựa chạy và xúc xắc lăn.
let lastRects = new Map(), lastFace = 0;
const pipPositions = [[], [4], [0,8], [0,4,8], [0,2,6,8], [0,2,4,6,8], [0,2,3,5,6,8]];
export function renderHorseBoard({ board, actions, state, me, canMove, list, send }) {
  const { horses, die, turn, lastDie } = state;
  const active = horses.map((_, p) => horseCorner(p, horses.length));
  const choices = canMove ? list : [];
  board.className = "horse-board";
  board.setAttribute("aria-label", "Bàn cờ cá ngựa");
  const ring = [], home = [];
  for (let j = 0; j < HORSE_TRACK.length; j++) {
    const corner = Math.floor(j / 13), k = j % 13, team = (j + 2) % 13 === 0 ? (corner + 1) % 4 : corner;
    const cell = place(add(board, "div", "horse-cell"), HORSE_TRACK[j]);
    if (k === 0 || k === 11) {
      cell.classList.add("horse-mark", "horse-side-" + team);
      add(cell, "span", "horse-mark-label", k === 0 ? "★" : "●");
    }
    ring.push(cell);
  }
  for (let c = 0; c < 4; c++) {
    home[c] = Array.from({length: 6}, (_, i) => {
      const cell = place(add(board, "div", "horse-cell horse-home horse-side-" + c), horseHome(c, i + 1));
      add(cell, "span", "horse-home-num", i + 1);
      return cell;
    });
    const p = active.indexOf(c);
    const base = place(add(board, "div", "horse-base horse-side-" + c + (p < 0 ? " horse-vacant" : "") + (p === turn ? " horse-turn" : "")), horseBase(c), 6);
    const head = add(base, "div", "horse-base-title");
    add(head, "strong", "", HORSE_COLORS[c]);
    add(head, "small", "", p < 0 ? "Trống" : p === me ? "Bạn" : "Người " + (p + 1));
    const depot = add(base, "div", "horse-depot");
    const slots = Array.from({length: 4}, () => add(depot, "div", "horse-slot"));
    if (p < 0) continue;
    horses[p].forEach((n, i) => {
      const holder = n < 0 ? slots[i] : n > GATE ? home[c][n - GATE - 1] : ring[horseTrack(c, n)];
      const move = choices.findIndex(m => p === me && m[0] === i);
      const pawn = add(holder, move < 0 ? "span" : "button", "horse-pawn horse-side-" + c);
      const label = "Ngựa " + (i + 1) + " " + HORSE_COLORS[c].toLowerCase() + (n < 0 ? " ở bãi" : n > GATE ? " ở ô đích " + (n - GATE) : " trên đường đua");
      if (move < 0) pawn.setAttribute("role", "img");
      else pawn.onclick = () => send(move);
      pawn.setAttribute("aria-label", label);
      horse(pawn);
      pawn.dataset.key = c + "-" + i;
      if (move >= 0) {
        pawn.classList.add("horse-can-move");
        const dest = choices[move][1];
        (dest > GATE ? home[c][dest - GATE - 1] : ring[horseTrack(c, dest)]).classList.add("horse-can-land");
      }
    });
  }
  const plaza = place(add(board, "div", "horse-plaza"), [7,7]);
  const face = die || lastDie;
  if (face) {
    const cube = add(plaza, "span", "horse-die");
    cube.setAttribute("role", "img");
    cube.setAttribute("aria-label", "Xúc xắc " + face + " điểm");
    for (let i = 0; i < 9; i++) add(cube, "i", pipPositions[face]?.includes(i) ? "dot" : "");
  } else {
    const mark = add(plaza, "span", "horse-emblem");
    horse(mark);
  }
  const rects = new Map();
  for (const pawn of board.querySelectorAll(".horse-pawn")) {
    const now = pawn.getBoundingClientRect(), was = lastRects.get(pawn.dataset.key);
    rects.set(pawn.dataset.key, now);
    if (!was || (Math.abs(was.x - now.x) < 2 && Math.abs(was.y - now.y) < 2) || !pawn.animate) continue;
    const dx = was.x - now.x, dy = was.y - now.y, k = was.width / now.width || 1;
    pawn.style.zIndex = 5;
    pawn.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${k})` },
      { transform: `translate(${dx / 2}px,${dy / 2 - now.height}px) scale(1.25)`, offset: .5 },
      { transform: "none" },
    ], { duration: 520, easing: "ease-in-out" }).onfinish = () => (pawn.style.zIndex = "");
  }
  lastRects = rects;
  if (face) { // xúc xắc to cạnh nút, chỉ lăn khi vừa tung ra mặt mới
    const big = add(actions, "span", "horse-die horse-die-big");
    big.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 9; i++) add(big, "i", pipPositions[face]?.includes(i) ? "dot" : "");
    if (die && die !== lastFace && big.animate) big.animate([
      { transform: "rotate(-540deg) scale(.4)", offset: 0 },
      { transform: "rotate(20deg) scale(1.15)", offset: .75 },
      { transform: "none" },
    ], { duration: 650, easing: "cubic-bezier(.2,.7,.3,1)" });
  }
  lastFace = die || 0;
  const roll = choices.findIndex(m => m[0] === "roll"), pass = choices.findIndex(m => m[0] === "pass");
  if (roll >= 0) add(actions, "button", "primary horse-action", "Tung xúc xắc").onclick = () => send(roll);
  else if (pass >= 0) add(actions, "button", "primary horse-action", "Không có nước · Bỏ lượt").onclick = () => send(pass);
  else if (choices.length) {
    let alreadyOffered = false;
    choices.forEach(([i,n], j) => {
      const waiting = horses[me][i] < 0;
      if (waiting && alreadyOffered) return;
      alreadyOffered ||= waiting;
      const label = waiting ? "Ra quân" : n > GATE ? `Ngựa ${i + 1} → ô ${n - GATE}` : `Đi ngựa ${i + 1} · ${die} ô`;
      add(actions, "button", "horse-action", label).onclick = () => send(j);
    });
  }
}
