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

// Coordinates in a 3-column × 5-row pip field. Lá J Q K dùng hình của Adrian Kennard (CC0).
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

// Chất vẽ bằng SVG: iPhone hiện ký tự ♥ ♠ thành emoji.
const suitPaths = {
  "♠": "M50 4C38 26 8 42 8 64c0 14 11 22 22 22 7 0 12-3 15-7-1 8-4 13-10 17h30c-6-4-9-9-10-17 3 4 8 7 15 7 11 0 22-8 22-22C92 42 62 26 50 4z",
  "♣": "M50 6a21 21 0 0 0-17 33 21 21 0 1 0 13 33c-1 10-4 17-11 22h30c-7-5-10-12-11-22a21 21 0 1 0 13-33A21 21 0 0 0 50 6z",
  "♦": "M50 3C40 22 27 38 12 50c15 12 28 28 38 47 10-19 23-35 38-47C73 38 60 22 50 3z",
  "♥": "M50 94C34 74 6 56 6 31 6 17 17 8 29 8c10 0 17 6 21 14 4-8 11-14 21-14 12 0 23 9 23 23 0 25-28 43-44 63z",
};
function suitMark(cls, suit) {
  const el = mark(cls, "");
  el.innerHTML = `<svg viewBox="0 0 100 100" fill="currentColor"><path d="${suitPaths[suit]}"/></svg>`;
  return el;
}

// Lá nhỏ chỉ có số và chất: bài đã đánh, phỏm đã hạ, bài còn lại lúc hết ván.
export function laNho(value) {
  const [rank, suit] = split(value), el = mark("la-nho" + (value % 4 >= 2 ? " red" : ""), "");
  el.append(mark("", rank), suitMark("", suit));
  el.title = cardName(value);
  el.dataset.nho = value;
  return el;
}

export function cardFace(el, value) {
  const [rank, suit] = split(value);
  const face = mark("card-face", "");
  face.setAttribute("aria-hidden", "true");
  for (const corner of ["tl", "br"]) {
    const index = mark("card-corner " + corner, "");
    index.append(mark("card-rank", rank), suitMark("card-suit", suit));
    face.append(index);
  }

  const art = mark("card-art", "");
  if (pips[rank]) {
    art.classList.add("card-pips");
    for (const point of pips[rank]) {
      const pip = suitMark("card-pip", suit);
      pip.style.gridArea = `${1 + Math.floor(point / 3)} / ${1 + point % 3}`;
      if (point > 8) pip.classList.add("down");
      art.append(pip);
    }
  } else if (rank === "A") {
    art.classList.add("card-ace");
    art.append(suitMark("card-pip", suit));
  } else {
    art.classList.add("card-court");
    art.style.backgroundPosition = `${"♠♣♦♥".indexOf(suit) * (100 / 3)}% ${"JQK".indexOf(rank) * 50}%`; // anh/bai-hinh.webp: 4 cột chất, 3 hàng J Q K
  }
  face.append(art);
  el.append(face);
}
