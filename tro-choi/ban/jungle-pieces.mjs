// Original engraving-style profiles; each keeps a distinct outline at phone size.
const beasts = [
  null,
  ["Chuột", "M8 18C8 14 11 12 16 11C14 8 15 5 18 5C21 4 23 7 22 10C25 10 27 13 29 15L31 17L29 20L23 21L22 24H18L17 22H12L10 24H6L8 20Z", "M24 14h.1M27 18l4 1M8 17C3 20 1 16 4 13"],
  ["Mèo", "M7 14L6 4L13 9L20 9L26 4L26 15C29 21 25 26 17 27C9 27 4 21 7 14Z", "M11 16l2 1m8 0 2-1m-9 4 3 2 3-2m-10 0-5-1m5 4-5 1m19-4 5-1m-5 4 5 1"],
  ["Chó", "M5 10C5 6 10 4 13 7C18 3 23 5 25 9L28 14L31 16L30 20L24 21L23 26L15 27L11 22C7 24 3 20 4 16Z", "M9 8c-2 4-2 8 0 11m12-6h.1m3 7h4M12 24l9 1"],
  ["Sói", "M5 23L9 15L7 5L14 9L19 5L22 11L25 14L32 17L30 20L24 21L27 23L19 25L17 29L13 26L10 29L10 24Z", "M20 14l3 1m1 6h4M10 8l2 4"],
  ["Báo", "M7 13C4 10 6 5 10 6L14 8C18 6 21 7 24 10C29 7 31 11 28 15L30 20C31 25 24 27 20 26C15 29 9 25 8 21Z", "M11 13h.1m5-2h.1m6 2h.1m4 3h.1m-14 3h.1m4 4h.1m5-4 2 1 2-1"],
  ["Hổ", "M5 14C3 10 5 6 9 6L13 8C16 6 21 6 24 8L27 6C31 6 33 11 30 15L29 22L26 26L20 28L14 27L10 24L6 20Z", "M11 11l3 3m3-4 2 3m5-2-2 3M8 16l4 2m14-2 3-2m-19 7 4 1m12-1 3-1m-13-1 3 2 3-2m-3 2v3"],
  ["Sư tử", "M4 10L8 7L12 7L15 4L21 6L25 5L28 9L31 12L29 17L31 21L27 24L25 28L19 27L14 30L11 26L6 25L6 21L3 18L5 15Z", "M10 15C11 11 15 10 18 12C22 9 26 12 26 16L24 22L18 25L13 22ZM13 16h.1m9 0h.1m-6 3 3 2 3-2m-3 2v3"],
  ["Voi", "M4 13C3 8 7 5 11 7C15 4 21 4 25 8C29 9 30 12 30 16V20C30 23 29 27 25 28C22 29 20 27 20 25L23 24C24 26 26 24 26 21V19L22 20L17 19C14 25 9 25 6 21Z", "M9 10c-2 3-2 8 1 10 3 1 6-3 6-6m8-1h.1m2 6 3 3"],
];
const ns = "http://www.w3.org/2000/svg";
const node = (name, attrs) => {
  const element = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
  return element;
};
export function jungleLabel(value) {
  return value ? beasts[Math.abs(value)][0] + (value > 0 ? ", phe đỏ" : ", phe lam") : "";
}
export function junglePiece(value) {
  const [, outline, detail] = beasts[Math.abs(value)];
  const disc = document.createElement("span");
  disc.className = "jungle-piece " + (value > 0 ? "jungle-red" : "jungle-blue");
  disc.setAttribute("aria-hidden", "true");
  const icon = node("svg", { viewBox: "0 0 34 33", focusable: "false" });
  icon.append(
    node("path", { d: outline, class: "jungle-profile" }),
    node("path", { d: detail, class: "jungle-etching" }),
  );
  const rank = document.createElement("span");
  rank.className = "jungle-rank";
  rank.textContent = Math.abs(value);
  disc.append(icon, rank);
  return disc;
}
export function jungleTerrain(index, isRiver, isTrap) {
  if (isRiver) return { label: "Sông", classes: ["jungle-water", index % 7 === 1 || index % 7 === 4 ? "jungle-water-left" : "jungle-water-right"] };
  if (isTrap) return { label: "Bẫy", classes: ["jungle-trap", index < 31 ? "jungle-upper" : "jungle-lower"] };
  if (index === 3 || index === 59)
    return { label: "Hang", classes: ["jungle-den", index < 31 ? "jungle-upper" : "jungle-lower"] };
  return { label: "", classes: [] };
}
