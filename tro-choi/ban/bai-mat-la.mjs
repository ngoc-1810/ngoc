import { card } from "./rules.mjs";

const suits = { "♠": "bích", "♣": "tép", "♦": "rô", "♥": "cơ" };
const faceRanks = { J: "Bồi", Q: "Đầm", K: "Già", A: "Át" };

function mark(cls, value) {
  const el = document.createElement("span");
  el.className = cls;
  el.textContent = value;
  return el;
}
function split(value) {
  const [rank, suit] = card(value);
  return [rank === "T" ? "10" : rank, suit];
}
export function cardName(value) {
  const [rank, suit] = split(value);
  return (faceRanks[rank] || rank) + " " + suits[suit];
}

// Coordinates in a 3-column × 5-row pip field. Face cards use a mirrored monogram.
const pips = {
  2: [1, 13],
  3: [1, 7, 13],
  4: [0, 2, 12, 14],
  5: [0, 2, 7, 12, 14],
  6: [0, 2, 6, 8, 12, 14],
  7: [0, 2, 4, 6, 8, 12, 14],
  8: [0, 2, 4, 6, 8, 10, 12, 14],
  9: [0, 2, 3, 5, 7, 9, 11, 12, 14],
  10: [0, 2, 3, 4, 5, 9, 10, 11, 12, 14],
};

const crowns = {
  J: "M3 8q4-6 10-4l3 4-3 1H3zM3 8l-2 3 11-2z",
  Q: "m4 8-1-5 4 2 2-4 2 4 4-2-1 5z",
  K: "m3 8-1-6 4 3 3-5 3 5 4-3-1 6z",
};
function svgNode(name, attributes) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  return el;
}
function courtPortrait(rank) {
  const art = svgNode("svg", { viewBox: "0 0 18 38", preserveAspectRatio: "none", "aria-hidden": "true" });
  for (const reverse of [false, true]) {
    const court = svgNode("g", { transform: reverse ? "rotate(180 9 19)" : "" });
    for (const [d, fill] of [
      ["M0 0H18V19H0z", "#eeddb7"],
      ["M0 16l6-3 3 4 4-4 5 3v3H0z", "currentColor"],
      ["M3 11V7h12v6l-3 2H6z", rank === "Q" ? "#b88f52" : "#34282c"],
      ["M6 8h6v4l-2 2H8l-2-2z", "#ffd9a8"],
      ["M6 15l3 4 3-4-3 2z", "#e1af57"],
      [crowns[rank], "#e0ab44"],
      [rank === "K" ? "M6 11l3 1 3-1-1 4H8z" : "M7 10h1v1H7zM10 10h1v1h-1z", "#493336"],
      ["M16 14l1-1 1 1-1 1zM0 17l1-1 1 1-1 1z", "#f3ca69"],
    ]) court.append(svgNode("path", { d, fill }));
    art.append(court);
  }
  return art;
}

export function cardFace(el, value) {
  const [rank, suit] = split(value);
  const face = mark("card-face", "");
  face.setAttribute("aria-hidden", "true");
  for (const corner of ["tl", "br"]) {
    const index = mark("card-corner " + corner, "");
    index.append(mark("card-rank", rank), mark("card-suit", suit));
    face.append(index);
  }

  const art = mark("card-art", "");
  if (pips[rank]) {
    art.classList.add("card-pips");
    for (const point of pips[rank]) {
      const pip = mark("card-pip", suit);
      pip.style.gridArea = `${1 + Math.floor(point / 3)} / ${1 + point % 3}`;
      if (point > 8) pip.classList.add("down");
      art.append(pip);
    }
  } else if (rank === "A") {
    art.classList.add("card-ace");
    art.textContent = suit;
  } else {
    art.classList.add("card-court");
    art.append(courtPortrait(rank));
  }
  face.append(art);
  el.append(face);
}
