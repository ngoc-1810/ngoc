import { GATE, HORSE_TRACK, HORSE_COLORS, horseCorner, horseTrack, horseHome, horseBase } from "./ngua.mjs";
import { sound, bao, shake } from "./hieu-ung.mjs";
import { nhip } from "./tuy-chinh.mjs";
import { xucXac, lan } from "./xuc-xac.mjs";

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
// Ngựa gỗ sơn bóng đứng trên đế. mau: số màu, để bốn dải bóng không đè tên nhau.
function horse(el, mau) {
  el.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="ngua-${mau}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="sang"/><stop offset=".45" class="giua"/><stop offset="1" class="toi"/></linearGradient></defs><ellipse class="de" cx="16" cy="28.6" rx="12" ry="2.9"/><path fill="url(#ngua-${mau})" d="${horsePath}"/><path class="bong" d="M10 16.5l4-4.6-3 1.6M16 6.5l1.4-2.6"/><circle cx="13" cy="8" r="1"/></svg>`);
}
// Chỗ đứng của ngựa ở lần vẽ trước: bàn dựng lại mỗi lượt, nhờ đó mới cho ngựa nhảy từng ô.
let truoc = null, daLan = -1;
export function renderHorseBoard({ board, actions, state, me, canMove, list, send, ten }) {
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
    add(head, "small", "", p < 0 ? "Trống" : ten(p));
    if (p >= 0) head.dataset.ghe = p;
    const depot = add(base, "div", "horse-depot");
    const slots = Array.from({length: horses[p]?.length || 4}, () => add(depot, "div", "horse-slot"));
    if (p < 0) continue;
    horses[p].forEach((n, i) => {
      const holder = n < 0 ? slots[i] : n > GATE ? home[c][n - GATE - 1] : ring[horseTrack(c, n)];
      const move = choices.findIndex(m => p === me && m[0] === i);
      const pawn = add(holder, move < 0 ? "span" : "button", "horse-pawn horse-side-" + c);
      const label = "Ngựa " + (i + 1) + " " + HORSE_COLORS[c].toLowerCase() + (n < 0 ? " ở bãi" : n > GATE ? " ở ô đích " + (n - GATE) : " trên đường đua");
      if (move < 0) pawn.setAttribute("role", "img");
      else pawn.onclick = () => send(move);
      pawn.setAttribute("aria-label", label);
      horse(pawn, c);
      pawn.dataset.key = c + "-" + i;
      if (move >= 0) {
        pawn.classList.add("horse-can-move");
        const dest = choices[move][1];
        (dest > GATE ? home[c][dest - GATE - 1] : ring[horseTrack(c, dest)]).classList.add("horse-can-land");
      }
    });
  }
  const plaza = place(add(board, "div", "horse-plaza"), [7,7]);
  horse(add(plaza, "span", "horse-emblem"), "giua");

  const k = nhip(), cu = truoc, daTung = daLan;
  truoc = { ply: state.ply, horses: horses.map((t) => t.slice()) };
  daLan = state.ply;
  const face = die || lastDie;
  let ms = 0;
  if (cu && cu.ply < state.ply && k) {
    const oCua = (c, n, i) => n < 0 ? board.querySelector(`[data-key="${c}-${i}"]`)?.parentElement : n > GATE ? home[c][n - GATE - 1] : ring[horseTrack(c, n)];
    const giua = (el) => { const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2, q.height]; };
    horses.forEach((team, p) => team.forEach((n, i) => {
      const v = cu.horses[p]?.[i], c = active[p], pawn = board.querySelector(`[data-key="${c}-${i}"]`);
      if (v == null || v === n || !pawn?.animate) return;
      const [x, y, h] = giua(pawn);
      const di = n > v && v >= 0 ? Array.from({ length: n - v }, (_, j) => oCua(c, v + j, i)) : null;
      pawn.style.zIndex = 6;
      const xong = () => (pawn.style.zIndex = "");
      if (di) { // nhảy từng ô
        const buoc = 190 * k, khung = di.flatMap((el) => { const [a, b] = giua(el); return [{ transform: `translate(${a - x}px,${b - y}px)`, easing: "ease-out" }, null]; });
        for (let j = 1; j < khung.length; j += 2) {
          const [a, b] = giua(di[(j - 1) / 2]), [a2, b2] = j + 1 < khung.length ? giua(di[(j + 1) / 2]) : [x, y];
          khung[j] = { transform: `translate(${(a + a2) / 2 - x}px,${(b + b2) / 2 - y - h * 0.75}px) scale(1.18)`, easing: "ease-in" };
          sound("vo", ((j + 1) / 2) * buoc / 1000, 0.8);
        }
        pawn.animate([...khung, { transform: "none" }], { duration: buoc * di.length }).onfinish = xong;
        ms = Math.max(ms, buoc * di.length);
      } else if (v < 0) { // ra quân
        const [a, b] = giua(board.querySelectorAll(".horse-base")[c].querySelectorAll(".horse-slot")[i]);
        pawn.animate([{ transform: `translate(${a - x}px,${b - y}px)` }, { transform: `translate(${(a - x) / 2}px,${(b - y) / 2 - h * 2}px) scale(1.4)`, offset: 0.5 }, { transform: "none" }], { duration: 560 * k, easing: "ease-in-out" }).onfinish = xong;
        sound("hi", 0, 0.7); sound("vo", 0.5 * k);
        ms = Math.max(ms, 560 * k);
      }
    }));
    horses.forEach((team, p) => team.forEach((n, i) => { // bị đá: đợi ngựa kia tới nơi rồi mới văng về bãi
      const v = cu.horses[p]?.[i], c = active[p], pawn = board.querySelector(`[data-key="${c}-${i}"]`);
      if (!(n < 0 && v >= 0) || !pawn?.animate) return;
      const [x, y, h] = giua(pawn), [a, b] = giua(oCua(c, v, i));
      pawn.style.zIndex = 7;
      pawn.animate([{ transform: `translate(${a - x}px,${b - y}px)` }, { transform: `translate(${(a - x) * 0.45}px,${(b - y) * 0.45 - h * 3}px) rotate(420deg) scale(1.5)`, offset: 0.5 }, { transform: "rotate(720deg)" }], { duration: 760 * k, delay: ms, fill: "backwards", easing: "ease-in-out" }).onfinish = () => (pawn.style.zIndex = "");
      sound("capture", ms / 1000, 1.2); sound("hi", ms / 1000 + 0.08);
      bao(board.parentElement, "Đá ngựa!", ms);
      shake(board, 6, ms);
      ms += 760 * k;
    }));
  }
  if (face) { // xúc xắc to cạnh nút; vừa tung thì lăn ngay giữa bàn trước
    const big = xucXac(face);
    if (!die) big.classList.add("mo");
    actions.append(big);
    if (die && k && cu && daTung < state.ply && cu.ply < state.ply) {
      const o = add(board, "div", "xx-ban"), vien = xucXac(face);
      o.append(vien);
      const goc = turn === me ? 1 : -1, r = board.clientWidth;
      ms = lan(vien, r * 0.42 * (Math.random() < 0.5 ? 1 : -1), r * 0.38 * goc);
      const giu = 480 * k;
      o.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: giu, delay: ms, fill: "forwards" }).onfinish = () => o.remove();
      ms += giu * 0.7;
    }
  }
  const roll = choices.findIndex(m => m[0] === "roll"), pass = choices.findIndex(m => m[0] === "pass");
  if (roll >= 0) add(actions, "button", "primary horse-action", "Tung xúc xắc").onclick = () => send(roll);
  else if (pass >= 0) add(actions, "p", "nhac", "Không có nước đi, chuyển lượt…");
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
  return ms;
}
