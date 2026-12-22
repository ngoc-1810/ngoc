// Chiến sĩ: phần tính toán không cần đồ hoạ (bản đồ, bị phát hiện, tiếng động, súng, thể lực). Chạy được trong Node để kiểm tra.
(function (root) {
  const HALF = 400; // bản đồ vuông 800 m, núi vây quanh mép
  const BASE = { x: 205, z: 0 }, START = { x: -300, z: 0 };
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const wave = (x, z, f, a, s = 0) => Math.sin(x * f + 1.3 + s) * Math.cos(z * f * 1.13 + 0.7 + s) * a;

  // camo: hệ số dễ bị nhìn thấy theo loại áo (thấp = ẩn tốt). trees/bushes/grass: mật độ cây, bụi, cỏ cao để nấp.
  const MAPS = {
    doi: { ten: "Đồi núi", mo: "Đồi cao thấp, rừng thưa, nhìn xa được từ đỉnh đồi", trees: 2000, bushes: 560, grass: 260, sky: 0x4f9be0, fog: 0xcfe3f2,
      pal: { low: 0x7fae4e, high: 0x5e8a3a, rock: 0x8a8174 }, camo: { rung: 0.62, cat: 1.05, tuyet: 1.25, da: 0.8 } },
    dong: { ten: "Đồng bằng", mo: "Đất phẳng trống trải, chỉ có cỏ cao và bụi để bò", trees: 340, bushes: 260, grass: 900, sky: 0x5aa5e6, fog: 0xdcebf5,
      pal: { low: 0x9cbf55, high: 0x86ad48, rock: 0x8d8576 }, camo: { rung: 0.7, cat: 0.85, tuyet: 1.3, da: 0.95 } },
    rung: { ten: "Rừng rậm", mo: "Cây dày đặc, tầm nhìn ngắn, dễ áp sát", trees: 3400, bushes: 900, grass: 300, sky: 0x4b8fcf, fog: 0xb9d2c0,
      pal: { low: 0x5f9440, high: 0x4b7a32, rock: 0x777064 }, camo: { rung: 0.55, cat: 1.1, tuyet: 1.35, da: 0.85 } },
    cat: { ten: "Sa mạc", mo: "Cồn cát, đá tảng, rất ít chỗ nấp", trees: 150, bushes: 180, grass: 0, sky: 0x6cb2ea, fog: 0xf1e2c4, desert: true,
      pal: { low: 0xe0c48a, high: 0xd2b072, rock: 0xa98b66 }, camo: { rung: 1.1, cat: 0.6, tuyet: 1.05, da: 0.85 } },
    tuyet: { ten: "Núi tuyết", mo: "Núi phủ tuyết, rừng thông, gió lạnh", trees: 1900, bushes: 200, grass: 0, sky: 0x7fa9cf, fog: 0xe6edf3, snow: true,
      pal: { low: 0xeef2f5, high: 0xdfe7ee, rock: 0x7b7f86 }, camo: { rung: 1.1, cat: 1.05, tuyet: 0.55, da: 0.85 } },
  };
  const OUTFITS = {
    rung: { ten: "Rằn ri rừng", mau: 0x4f6b35, mau2: 0x2f4120 },
    cat: { ten: "Áo sa mạc", mau: 0xc6a874, mau2: 0x9c7f52 },
    tuyet: { ten: "Áo tuyết", mau: 0xe9edf0, mau2: 0xbfc8cf },
    da: { ten: "Xám đá", mau: 0x7a7d80, mau2: 0x55585b },
  };
  let id = "doi";
  const setMap = (m) => { id = MAPS[m] ? m : "doi"; };

  function raw(x, z) {
    switch (id) {
      case "dong": return wave(x, z, 0.006, 3) + wave(x, z, 0.021, 1.1, 2);
      case "rung": return wave(x, z, 0.01, 8) + wave(x, z, 0.034, 2.6, 1);
      case "cat": return Math.abs(Math.sin(x * 0.02 + Math.sin(z * 0.013) * 2)) * 7 + wave(x, z, 0.007, 7, 3);
      case "tuyet": return wave(x, z, 0.009, 26) + wave(x, z, 0.027, 8, 2) + Math.max(0, wave(x, z, 0.005, 40, 4));
      default: return wave(x, z, 0.012, 18) + wave(x, z, 0.031, 6, 1) + Math.max(0, wave(x + 50, z - 30, 0.008, 30, 2));
    }
  }
  function height(x, z) {
    let h = raw(x, z);
    const b = Math.max(Math.abs(x), Math.abs(z)) - (HALF - 45); // núi vây quanh
    if (b > 0) h += b * 0.7 + b * b * 0.018;
    for (const p of [BASE, START]) { // san phẳng căn cứ và chỗ xuất phát
      // căn cứ phẳng theo hình chữ nhật 160×140 của hàng rào, nếu không tháp canh ở góc bị chôn hoặc treo lơ lửng
      const d = p === BASE ? Math.hypot(Math.max(0, Math.abs(x - p.x) - 66), Math.max(0, Math.abs(z - p.z) - 56)) - 22 : Math.hypot(x - p.x, z - p.z) - 15;
      if (d < 42) h = mix(h, raw(p.x, p.z), smooth(1 - d / 42));
    }
    return h;
  }

  // ---------- Bị phát hiện ----------
  const STANCE = { dung: 1, ngoi: 0.62, nam: 0.32 };
  const MOVE = { dung: 1, cham: 0.95, di: 1.12, chay: 1.4 };
  // Tầm (m) lính địch nhận ra bạn. cover: hệ số chỗ nấp (bụi, cỏ cao), 1 = trống trải. careful: lính đang cảnh giác nhìn xa hơn.
  function seeRange(stance, move, outfit, cover = 1, careful = false) {
    return 95 * STANCE[stance] * MOVE[move] * (MAPS[id].camo[outfit] ?? 1) * cover * (careful ? 1.25 : 1);
  }
  // Thanh "bị phát hiện" tăng bao nhiêu mỗi giây khi lính nhìn thấy bạn ở khoảng cách dist (đầy 1 là báo động).
  function seeRate(dist, range, side = false) {
    if (dist >= range) return 0;
    return (1.7 * (1 - dist / range) + 0.22) * (side ? 0.45 : 1);
  }
  // Bán kính tiếng động (m): lính trong bán kính này nghe thấy.
  function stepNoise(move, stance) {
    if (move === "dung" || move === "cham") return 0; // đi chậm: không có tiếng chân
    if (move === "chay") return 34;
    return { dung: 16, ngoi: 8, nam: 3 }[stance];
  }

  // ---------- Vũ khí ----------
  const G = 9.8;
  // spread: [độ lệch khi bắn không ngắm, khi ngắm] (radian). noise: bán kính tiếng nổ (m). zoom: độ phóng khi ngắm.
  const WEAPONS = {
    rifle: { ten: "Súng trường", loai: "sung", ammo: 30, reserve: 120, dmg: 34, head: 2.6, cd: 0.11, auto: true, v: 620, spread: [0.03, 0.005], zoom: 1.7, noise: 240, reload: 2.2, kick: 0.012 },
    sniper: { ten: "Súng bắn tỉa", loai: "sung", ammo: 5, reserve: 25, dmg: 110, head: 3, cd: 1.25, v: 820, spread: [0.06, 0.0006], zoom: 6, noise: 320, reload: 3, scope: true, kick: 0.05 },
    pistol: { ten: "Súng ngắn giảm thanh", loai: "sung", ammo: 12, reserve: 48, dmg: 30, head: 3, cd: 0.28, v: 330, spread: [0.035, 0.012], zoom: 1.3, noise: 16, reload: 1.6, kick: 0.02 },
    knife: { ten: "Dao găm", loai: "dao" },
    grenade: { ten: "Lựu đạn", loai: "nem", count: 3, noise: 300 },
    c4: { ten: "Bom C4", loai: "bom", count: 4, noise: 420 },
    binoc: { ten: "Ống nhòm", loai: "nhom", zoom: 4 },
  };

  // Lính địch bắn trúng bạn với xác suất này mỗi phát.
  function hitChance(dist, stance, moving, level) {
    const p = (0.62 - dist / 210) * [0.6, 1, 1.35][level] * STANCE[stance] ** 0.5 * (moving ? 0.7 : 1);
    return Math.max(0.03, Math.min(0.8, p));
  }

  // Đầu, thân lính (để biết viên đạn trúng đâu). y tính từ chân.
  const SOLDIER = { head: [1.62, 0.2], body: [0.05, 1.45, 0.32] };
  function hitSoldier(px, py, pz, sx, sy, sz) {
    const [hy, hr] = SOLDIER.head, [b0, b1, br] = SOLDIER.body;
    if ((px - sx) ** 2 + (py - sy - hy) ** 2 + (pz - sz) ** 2 < hr * hr) return "head";
    if (py - sy > b0 && py - sy < b1 && (px - sx) ** 2 + (pz - sz) ** 2 < br * br) return "body";
    return null;
  }

  // Thể lực (chạy) và hơi thở (ngắm), 0..100. Cạn thì bị mệt, phải nghỉ tới ngưỡng mới dùng lại được.
  function tickStamina(st, dt, sprinting) {
    if (sprinting && !st.winded) { st.v = Math.max(0, st.v - 16 * dt); st.rest = 0.8; if (st.v === 0) st.winded = true; }
    else if ((st.rest -= dt) <= 0) st.v = Math.min(100, st.v + 14 * dt);
    if (st.winded && st.v >= 30) st.winded = false;
    return st;
  }
  function tickBreath(br, dt, aiming, holding, scoped) {
    if (aiming) { br.v = Math.max(0, br.v - (holding ? 25 : scoped ? 8 : 4) * dt); if (br.v === 0) br.tired = true; }
    else br.v = Math.min(100, br.v + 18 * dt);
    if (br.tired && br.v >= 60) br.tired = false;
    return br;
  }

  // Ban đêm: lính chỉ nhìn được nửa tầm, trừ khi người chơi đứng trong vùng sáng.
  const nightRange = (range, lit) => (lit ? range : range * 0.5);
  // Đèn pha trên tháp: chùm sáng nghiêng xuống, chiếu xa 65 m.
  const BEAM = { pitch: -0.17, half: 0.17, len: 65 };
  const beamDir = (yaw) => [-Math.sin(yaw) * Math.cos(BEAM.pitch), Math.sin(BEAM.pitch), -Math.cos(yaw) * Math.cos(BEAM.pitch)];
  function inBeam(ex, ey, ez, yaw, x, y, z) {
    const dx = x - ex, dy = y - ey, dz = z - ez, d = Math.hypot(dx, dy, dz), b = beamDir(yaw);
    return d < BEAM.len && dx * b[0] + dy * b[1] + dz * b[2] > d * Math.cos(BEAM.half);
  }

  const api = { nightRange, BEAM, beamDir, inBeam, HALF, BASE, START, MAPS, OUTFITS, WEAPONS, STANCE, setMap, height, mapId: () => id, map: () => MAPS[id], seeRange, seeRate, stepNoise, hitChance, hitSoldier, tickStamina, tickBreath, G };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ChienSiSim = api;
})(typeof self !== "undefined" ? self : this);
