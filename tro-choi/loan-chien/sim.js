// Loạn chiến: phần tính toán không cần đồ hoạ (địa hình, đường đạn, chỉ số). Chạy được cả trong Node để kiểm tra.
(function (root) {
  // Đảo hình bầu dục dài theo trục x, biển bao quanh. Mặt nước ở y = 0.
  const RX = 380, RZ = 200;
  const SIZE = { w: 900, d: 560 };
  function height(x, z) {
    const e = Math.sqrt((x / RX) ** 2 + (z / RZ) ** 2); // 0 ở giữa đảo, 1 ở bờ
    let h = (1 - e) * 46 - 4;
    h += Math.sin(x * 0.021) * 6 + Math.cos(z * 0.027 + x * 0.008) * 5 + Math.sin((x + z) * 0.05) * 1.6;
    // san phẳng quanh hai căn cứ và con đường giữa đảo cho xe tăng đi
    for (const bx of [-BASE_X, BASE_X]) {
      const d = Math.hypot(x - bx, z - BASE_Z);
      if (d < 70) h = mix(h, 9, smooth(1 - d / 70));
    }
    const road = Math.abs(z - BASE_Z * 0.35) < 26 && Math.abs(x) < BASE_X ? smooth(1 - Math.abs(z - BASE_Z * 0.35) / 26) : 0;
    h = mix(h, Math.max(h * 0.4 + 5, 4), road * 0.8);
    return e > 1 ? Math.min(h, -6 - (e - 1) * 60) : h;
  }
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  // Căn cứ sát bờ bắc để tàu ngầm bắn ngư lôi tới được.
  const BASE_X = 285, BASE_Z = -105;

  // Góc bắn để đạn bay tốc độ v tới điểm cách ngang d, cao dy. high = cầu vồng (pháo binh).
  function aimAngle(d, dy, v, g, high) {
    const v2 = v * v, disc = v2 * v2 - g * (g * d * d + 2 * dy * v2);
    if (disc < 0) return Math.PI / 4; // quá tầm: bắn 45° cho xa nhất
    const r = Math.sqrt(disc);
    return Math.atan((v2 + (high ? r : -r)) / (g * d));
  }

  const G = 9.8;
  // Chỉ số từng loại. dmg: sát thương, r: bán kính nổ, cd: thời gian nạp (giây).
  const UNITS = {
    tank: { ten: "Xe tăng", hp: 140, speed: 15, weapon: { kind: "shell", v: 110, g: G, dmg: 40, r: 6, cd: 1.8 } },
    plane: { ten: "Máy bay", hp: 70, speed: 60, weapon: { kind: "gun", v: 260, g: 0, dmg: 5, r: 0, cd: 0.09 }, alt: { kind: "bomb", v: 0, g: G, dmg: 90, r: 14, cd: 3.5 } },
    sub: { ten: "Tàu ngầm", hp: 150, speed: 13, weapon: { kind: "torpedo", v: 42, g: 0, dmg: 85, r: 18, cd: 3.2 } },
    arty: { ten: "Pháo binh", hp: 90, speed: 8, weapon: { kind: "arty", v: 125, g: G, dmg: 70, r: 13, cd: 4 } },
    tower: { ten: "Tháp pháo", hp: 320, speed: 0, weapon: { kind: "shell", v: 140, g: G, dmg: 22, r: 5, cd: 2.2 }, range: 150 },
    hq: { ten: "Sở chỉ huy", hp: 1100, speed: 0 },
  };

  // Sát thương nổ giảm dần theo khoảng cách tới tâm (tối thiểu 30% ở mép).
  function blast(dmg, r, dist) {
    if (!r) return dist < 2.5 ? dmg : 0;
    return dist > r ? 0 : dmg * (1 - 0.7 * (dist / r));
  }

  // Một bước bay của viên đạn, trả về true nếu đã chạm đất hoặc nước.
  function stepShot(p, dt) {
    p.vy -= (p.g || 0) * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.kind === "torpedo") return height(p.x, p.z) > -1.5; // ngư lôi chạy trên mặt nước, đụng bờ thì nổ
    return p.y <= Math.max(height(p.x, p.z), 0);
  }

  const api = { height, aimAngle, UNITS, blast, stepShot, G, BASE_X, BASE_Z, SIZE, RX, RZ };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LoanChienSim = api;
})(typeof self !== "undefined" ? self : this);
