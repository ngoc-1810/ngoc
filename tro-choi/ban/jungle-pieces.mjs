// Emoji màu: nhìn ra con gì ngay cả trên điện thoại, khỏi phải đọc số.
const beasts = [null, ["Chuột", "🐭"], ["Mèo", "🐱"], ["Chó", "🐶"], ["Sói", "🐺"], ["Báo", "🐆"], ["Hổ", "🐯"], ["Sư tử", "🦁"], ["Voi", "🐘"]];
export function jungleLabel(value) {
  return value ? beasts[Math.abs(value)][0] + (value > 0 ? ", phe đỏ" : ", phe lam") : "";
}
export function junglePiece(value) {
  const face = beasts[Math.abs(value)][1];
  const disc = document.createElement("span");
  disc.className = "jungle-piece " + (value > 0 ? "jungle-red" : "jungle-blue");
  disc.setAttribute("aria-hidden", "true");
  const icon = document.createElement("span");
  icon.className = "jungle-face";
  icon.textContent = face;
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
