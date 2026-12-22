// Nét vẽ HUD dùng chung cho Chiến sĩ và Loạn chiến (vẽ lên canvas 2D). k: số điểm ảnh thật của 1px.
window.HudChung = {
  // Ô báo gió: mũi tên chỉ hướng gió thổi so với hướng đang nhìn (yaw), kèm sức gió. gio: [x, z] m/s.
  gio(hx, x, y, k, yaw, gio) {
    const s = Math.hypot(gio[0], gio[1]), a = yaw - Math.atan2(-gio[0], -gio[1]), chu = s.toFixed(1).replace(".", ",") + " m/s", mau = s < 2.5 ? "#bfe6ff" : s < 5.5 ? "#ffe08a" : "#ff9a70";
    hx.font = `700 ${11 * k}px system-ui`; const w = hx.measureText(chu).width, x0 = x - (w + 22 * k) / 2;
    hx.fillStyle = "rgba(0,0,0,.42)"; hx.beginPath(); hx.roundRect(x0 - 7 * k, y - 9 * k, w + 36 * k, 18 * k, 9 * k); hx.fill();
    hx.save(); hx.translate(x0 + 7 * k, y); hx.rotate(a); hx.strokeStyle = hx.fillStyle = mau; hx.lineWidth = 2 * k;
    hx.beginPath(); hx.moveTo(0, 6 * k); hx.lineTo(0, -2 * k); hx.stroke(); hx.beginPath(); hx.moveTo(0, -7 * k); hx.lineTo(-4 * k, -1 * k); hx.lineTo(4 * k, -1 * k); hx.fill(); hx.restore();
    hx.fillStyle = mau; hx.textAlign = "left"; hx.fillText(chu, x0 + 19 * k, y + 4 * k); hx.textAlign = "center";
  },
};
