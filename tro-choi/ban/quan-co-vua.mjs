// Quân cờ vua: ảnh chụp sẵn từ mô hình 3D (anh/quan-vua.webp), 6 cột vua hậu xe tượng mã tốt, hàng trên trắng, hàng dưới đen.
export function quanCoVua(type, color) {
  const el = document.createElement("span");
  el.className = "chess-piece " + (color === "w" ? "trang" : "den");
  el.setAttribute("aria-hidden", "true");
  el.style.backgroundPosition = `${"kqrbnp".indexOf(type) * 20}% ${color === "w" ? 0 : 100}%`;
  return el;
}
