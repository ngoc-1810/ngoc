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
      pal: { low: 0x7fae4e, high: 0x5e8a3a, rock: 0x8a8174 }, camo: { rung: 0.62, cat: 1.05, tuyet: 1.25, da: 0.8, la: 0.75, bien: 0.95, gach: 1, dem: 0.95 } },
    dong: { ten: "Đồng bằng", mo: "Đất phẳng trống trải, chỉ có cỏ cao và bụi để bò", trees: 340, bushes: 260, grass: 900, sky: 0x5aa5e6, fog: 0xdcebf5,
      pal: { low: 0x9cbf55, high: 0x86ad48, rock: 0x8d8576 }, camo: { rung: 0.7, cat: 0.85, tuyet: 1.3, da: 0.95, la: 0.8, bien: 1.05, gach: 0.9, dem: 1.05 } },
    rung: { ten: "Rừng rậm", mo: "Cây dày đặc, tầm nhìn ngắn, dễ áp sát", trees: 3400, bushes: 900, grass: 300, sky: 0x4b8fcf, fog: 0xb9d2c0,
      pal: { low: 0x5f9440, high: 0x4b7a32, rock: 0x777064 }, camo: { rung: 0.55, cat: 1.1, tuyet: 1.35, da: 0.85, la: 0.72, bien: 0.95, gach: 1.05, dem: 0.9 } },
    cat: { ten: "Sa mạc", mo: "Cồn cát, đá tảng, rất ít chỗ nấp", trees: 150, bushes: 180, grass: 0, sky: 0x6cb2ea, fog: 0xf1e2c4, desert: true,
      pal: { low: 0xe0c48a, high: 0xd2b072, rock: 0xa98b66 }, camo: { rung: 1.1, cat: 0.6, tuyet: 1.05, da: 0.85, la: 0.8, bien: 1.1, gach: 0.72, dem: 1.2 } },
    tuyet: { ten: "Núi tuyết", mo: "Núi phủ tuyết, rừng thông, gió lạnh", trees: 1900, bushes: 200, grass: 0, sky: 0x7fa9cf, fog: 0xe6edf3, snow: true,
      pal: { low: 0xeef2f5, high: 0xdfe7ee, rock: 0x7b7f86 }, camo: { rung: 1.1, cat: 1.05, tuyet: 0.55, da: 0.85, la: 1.15, bien: 0.9, gach: 1.15, dem: 1.1 } },
  };
  const OUTFITS = {
    rung: { ten: "Rằn ri rừng", mau: 0x4f6b35, mau2: 0x2f4120 },
    cat: { ten: "Áo sa mạc", mau: 0xc6a874, mau2: 0x9c7f52 },
    tuyet: { ten: "Áo tuyết", mau: 0xe9edf0, mau2: 0xbfc8cf },
    da: { ten: "Xám đá", mau: 0x7a7d80, mau2: 0x55585b },
    la: { ten: "Rằn ri lá khô", mau: 0x8a6a3c, mau2: 0x4f4a2a },
    bien: { ten: "Lính thuỷ", mau: 0x3f5f73, mau2: 0x24394a },
    gach: { ten: "Áo đất nung", mau: 0x96583f, mau2: 0x5d3427 },
    dem: { ten: "Đặc nhiệm đen", mau: 0x2a2d31, mau2: 0x15171a },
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
  // spread: [độ lệch khi bắn không ngắm, khi ngắm] (radian). can: lực cản không khí (1/m), càng lớn đạn càng mau chậm và càng dạt gió. qui: cự ly quy tâm (m), mặc định 100. noise: bán kính tiếng nổ (m). zoom: độ phóng khi ngắm. toc: hệ số tốc độ đi khi cầm. vien: số viên mỗi phát.
  const WEAPONS = {
    rifle: { ten: "M4A1", mo: "Súng trường, êm, dễ bắn", loai: "sung", nguoi: 26, ammo: 30, reserve: 120, cd: 0.08, auto: true, v: 880, spread: [0.028, 0.004], zoom: 1.7, can: 0.0013, noise: 240, reload: 2.2, kick: 0.011, toc: 1 },
    ak: { ten: "AKM", mo: "Súng trường, tầm xa, giật mạnh", loai: "sung", nguoi: 33, ammo: 30, reserve: 90, cd: 0.1, auto: true, v: 715, spread: [0.034, 0.006], zoom: 1.5, can: 0.00132, noise: 270, reload: 2.5, kick: 0.02, toc: 0.98 },
    smg: { ten: "MP5", mo: "Tiểu liên, nhẹ, tiếng nhỏ", loai: "sung", nguoi: 21, ammo: 30, reserve: 150, cd: 0.075, auto: true, v: 400, spread: [0.02, 0.009], zoom: 1.4, qui: 50, can: 0.0023, noise: 110, reload: 1.9, kick: 0.008, toc: 1.1 },
    shotgun: { ten: "M870", mo: "Hoa cải, 9 viên một phát, bắn gần", loai: "sung", nguoi: 14, ammo: 7, reserve: 28, cd: 0.9, v: 400, spread: [0.05, 0.034], zoom: 1.2, qui: 30, can: 0.0095, noise: 260, reload: 3, kick: 0.05, toc: 1, vien: 9 },
    dmr: { ten: "SVD", mo: "Bắn tỉa liên tục, kính 4×", loai: "sung", nguoi: 55, ammo: 10, reserve: 40, cd: 0.3, v: 830, spread: [0.05, 0.0012], zoom: 4, can: 0.00098, noise: 300, reload: 2.8, scope: true, kick: 0.03, toc: 0.94 },
    sniper: { ten: "AWM", mo: "Bắn tỉa, kính 6×, rất chuẩn", loai: "sung", nguoi: 95, ammo: 5, reserve: 25, cd: 1.25, v: 920, spread: [0.06, 0.0005], zoom: 6, can: 0.00058, noise: 330, reload: 3, scope: true, kick: 0.05, toc: 0.9 },
    lmg: { ten: "PKM", mo: "Đại liên 100 viên, nặng, rất ồn", loai: "sung", nguoi: 27, ammo: 100, reserve: 200, cd: 0.085, auto: true, v: 825, spread: [0.05, 0.009], zoom: 1.4, can: 0.00105, noise: 330, reload: 4.8, kick: 0.015, toc: 0.8 },
    aug: { ten: "AUG", mo: "Băng đạn sau cò, gọn, kính 2,5×", loai: "sung", nguoi: 28, ammo: 30, reserve: 120, cd: 0.088, auto: true, v: 940, spread: [0.036, 0.0032], zoom: 2.5, can: 0.00125, noise: 245, reload: 2.7, scope: true, kick: 0.012, toc: 1.02 },
    p90: { ten: "P90", mo: "Tiểu liên 50 viên, bắn cực nhanh, đuối ở xa", loai: "sung", nguoi: 17, ammo: 50, reserve: 200, cd: 0.062, auto: true, v: 620, spread: [0.022, 0.01], zoom: 1.4, qui: 50, can: 0.0026, noise: 160, reload: 2.6, kick: 0.007, toc: 1.08 },
    saiga: { ten: "Saiga-12", mo: "Hoa cải lên đạn tự động, 8 phát liền tay", loai: "sung", nguoi: 11, ammo: 8, reserve: 32, cd: 0.3, v: 390, spread: [0.06, 0.044], zoom: 1.2, qui: 30, can: 0.0098, noise: 270, reload: 2.7, kick: 0.045, toc: 0.96, vien: 8 },
    vss: { ten: "VSS", mo: "Bắn tỉa giảm thanh sẵn, đạn chậm, rơi nhanh", loai: "sung", nguoi: 48, ammo: 10, reserve: 50, cd: 0.16, v: 295, spread: [0.04, 0.0018], zoom: 3.5, qui: 50, can: 0.0012, noise: 32, reload: 2.4, scope: true, em: true, kick: 0.02, toc: 1 },
    cungno: { ten: "Nỏ", mo: "Gần như không tiếng động, mỗi lần một mũi tên", loai: "sung", nguoi: 100, ammo: 1, reserve: 24, cd: 0.4, v: 120, spread: [0.03, 0.0015], zoom: 2.5, qui: 30, can: 0.0009, noise: 9, reload: 1.9, scope: true, em: true, kick: 0.012, toc: 1.05 },
    barrett: { ten: "Barrett", mo: "Súng trường hạng nặng, bắn liền 10 viên, ồn nhất", loai: "sung", nguoi: 130, ammo: 10, reserve: 20, cd: 0.75, v: 850, spread: [0.09, 0.0011], zoom: 7, can: 0.0005, noise: 400, reload: 4.2, scope: true, kick: 0.075, toc: 0.74 },
    pistol: { ten: "Súng ngắn giảm thanh", loai: "sung", nguoi: 24, ammo: 12, reserve: 48, cd: 0.2, v: 330, spread: [0.03, 0.01], zoom: 1.3, qui: 25, can: 0.0017, noise: 16, reload: 1.6, kick: 0.02, toc: 1.1 },
    knife: { ten: "Dao găm", loai: "dao", toc: 1.15, tam: 2.4, st: 45 },
    tay: { ten: "Tay không", loai: "dao", toc: 1.25, tam: 2, st: 34 }, // không cầm gì: chạy nhanh nhất, đánh yếu hơn dao
    grenade: { ten: "Lựu đạn", loai: "nem", count: 3, noise: 300 },
    khoi: { ten: "Lựu đạn khói", loai: "nem", count: 2, noise: 20 },
    c4: { ten: "Bom C4", loai: "bom", count: 4, noise: 420 },
    binoc: { ten: "Ống nhòm", loai: "nhom", zoom: 4 },
    bang: { ten: "Băng cứu thương", loai: "bang", count: 3, reload: 3.5, hoi: 70 },
  };
  const SUNG_CHINH = ["rifle", "ak", "smg", "shotgun", "dmr", "sniper", "lmg", "aug", "p90", "saiga", "vss", "cungno", "barrett"];

  // ---------- Đường đạn: rơi theo trọng lực, chậm dần vì lực cản, dạt theo gió ----------
  // gio: [x, z] m/s, hướng gió thổi tới. p, v: {x, y, z}, sửa tại chỗ. h: giây.
  const ROI = 2; // rơi nhanh gấp đôi đời thật, cùng lý do với gió
  const GIO_K = 4; // gió đẩy đạn mạnh gấp bốn đời thật, vì bản đồ chỉ 800 m: để thật thì khó nhận ra
  function dan(p, v, can, gio, h) {
    const ux = v.x - gio[0] * GIO_K, uz = v.z - gio[1] * GIO_K, k = can * Math.hypot(ux, v.y, uz) * h;
    v.x -= ux * k; v.y -= v.y * k + G * ROI * h; v.z -= uz * k;
    p.x += v.x * h; p.y += v.y * h; p.z += v.z * h;
  }
  // Đạn bắn thẳng về trước, nâng nòng goc radian, tới quãng d thì lệch bao nhiêu: x (sang phải theo gió ngang), y (so với đường ngắm), t (giây bay).
  function duongDan(w, d, ngang = 0, doc = 0, goc = 0) {
    const p = { x: 0, y: 0, z: 0 }, v = { x: 0, y: w.v * Math.sin(goc), z: -w.v * Math.cos(goc) }, h = Math.min(0.01, 5 / w.v);
    let t = 0, a = { x: 0, y: 0, z: 0 };
    while (-p.z < d && t < 4) { a = { ...p }; dan(p, v, w.can, [ngang, -doc], h); t += h; }
    const k = p.z === a.z ? 0 : clamp01((d + a.z) / (a.z - p.z));
    return { x: a.x + (p.x - a.x) * k, y: a.y + (p.y - a.y) * k, t: t - h * (1 - k) };
  }
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  // Góc nâng nòng để đạn cắt đúng tâm ngắm ở quãng qui (m).
  const nang = {};
  function gocNang(w, qui) {
    const k = [w.ten, w.v, qui].join();
    if (nang[k] === undefined) { let g = 0; for (let i = 0; i < 4; i++) g -= duongDan(w, qui, 0, 0, g).y / qui; nang[k] = g; }
    return nang[k];
  }
  const QUI = [100, 200, 300, 400]; // các cự ly quy tâm của kính ngắm

  // Gió của trận: {huong: radian, toc: m/s}. Rừng chắn gió, núi tuyết và sa mạc lộng gió.
  function taoGio(ngau, map = id, tt = "quang") {
    const k = { rung: 0.55, dong: 1.05, doi: 1, cat: 1.25, tuyet: 1.35 }[map] ?? 1;
    return { huong: ngau() * Math.PI * 2, toc: Math.round((0.8 + ngau() * 6.5 + (tt === "mua" ? 2 : tt === "suong" ? -3 : 0)) * k * 10) / 10 };
  }
  // Gió giật: lúc mạnh lúc yếu, đổi hướng nhẹ theo giờ trận (giống nhau trên mọi máy trong phòng).
  function gioLuc(g, t) {
    const s = Math.max(0, g.toc) * (1 + 0.22 * Math.sin(t * 0.31 + g.huong) + 0.12 * Math.sin(t * 0.83)), a = g.huong + 0.16 * Math.sin(t * 0.17 + 1);
    return [Math.sin(a) * s, -Math.cos(a) * s];
  }
  // Thời tiết: hệ số tầm nhìn và tầm nghe của lính.
  const THOI_TIET = {
    quang: { ten: "Quang đãng", nhin: 1, nghe: 1 }, mua: { ten: "Mưa", nhin: 0.78, nghe: 0.6, mo: "Mưa át tiếng chân, lính nhìn kém hơn" }, suong: { ten: "Sương mù", nhin: 0.55, nghe: 1, mo: "Tầm nhìn ngắn cho cả hai bên" },
  };

  // Lính địch bắn trúng bạn với xác suất này mỗi phát.
  function hitChance(dist, stance, moving, level) {
    const p = (0.62 - dist / 210) * [0.6, 1, 1.35][level] * STANCE[stance] ** 0.5 * (moving ? 0.7 : 1);
    return Math.max(0.03, Math.min(0.8, p));
  }

  // Viên đạn bay từ a tới b (một bước) trúng chỗ nào của lính đứng ở p, quay mặt theo yaw: "dau", "than", "tay", "chan" hoặc null.
  // Chỉ xét ở bước mà đạn tới gần trục người nhất: đạn nhanh không lọt giữa hai bước, đạn xuyên tay vào ngực thì tính là trúng ngực.
  function hitSoldier(a, b, p, yaw) {
    const dx = b[0] - a[0], dz = b[2] - a[2], ax = p[0] - a[0], az = p[2] - a[2], l2 = dx * dx + dz * dz;
    const t = l2 > 0 ? (ax * dx + az * dz) / l2 : -1;
    if (t < -0.02 || t > 1.02) return null;
    const x = a[0] + dx * t - p[0], z = a[2] + dz * t - p[2], y = a[1] + (b[1] - a[1]) * t - p[1];
    if (x * x + z * z + (y - 1.68) ** 2 < 0.19 ** 2) return "dau";
    const ngang = Math.abs(x * Math.cos(yaw) - z * Math.sin(yaw)), doc = Math.abs(x * Math.sin(yaw) + z * Math.cos(yaw)); // lệch sang bên, lệch trước sau
    if (y > 0.88 && y < 1.56 && doc < 0.24) return ngang < 0.21 ? "than" : ngang < 0.4 ? "tay" : null;
    return y > 0.03 && y <= 0.88 && ngang < 0.27 && doc < 0.24 ? "chan" : null;
  }
  const DAU_DAN = { dau: 200, than: 100, tay: 40, chan: 40 }; // máu mất theo chỗ trúng (lính có 100)

  // ---------- Đấu súng: hai đội bắn nhau trong căn cứ, đội nào hạ đủ trước là thắng ----------
  const DAU = { diem: 20, giay: 600, cho: 5, may: 8 }; // may: số lính máy dựng sẵn
  // Người trúng đạn mất bao nhiêu máu: theo súng, chỗ trúng, súng đạn chậm thì ra xa yếu dần.
  const satThuong = (w, cho, d) => w.nguoi * { dau: 3.1, than: 1, tay: 0.7, chan: 0.7 }[cho] * (w.v < 500 ? Math.max(0.4, Math.min(1, 1.15 - d / 100)) : 1);
  // Lính máy vào phe nào, mấy người: không có đối thủ thì máy làm địch, hai bên lệch nhau thì máy bù cho bên ít.
  function canBang(xanh, do_, kho) {
    if (!do_ || !xanh) return { phe: do_ ? 0 : 1, so: Math.min(DAU.may, Math.max(xanh, do_) + 1 + kho) };
    return { phe: xanh < do_ ? 0 : 1, so: Math.abs(xanh - do_) };
  }
  // Chỗ vào trận (so với tâm căn cứ): chỗ xa địch nhất, có chút may rủi cho khó đoán. Chưa có địch thì phe Xanh ở phía tây, phe Đỏ ở phía đông.
  const CHO_RA = [[-70, -2], [-66, -48], [-66, 52], [-28, -60], [17, 60], [36, -60], [70, -24], [68, 16]];
  function choRa(dich, phe, ngau = Math.random) {
    const diem = ([x, z]) => (dich.length ? Math.min(70, ...dich.map((p) => Math.hypot(p.x - BASE.x - x, p.z - BASE.z - z))) : x * (phe ? 1 : -1)) + ngau() * 18;
    const [x, z] = CHO_RA.map((c) => [diem(c), c]).sort((a, b) => b[0] - a[0])[0][1];
    return { x: BASE.x + x, z: BASE.z + z };
  }

  // Đường đi ngắn nhất trên lưới n×n ô (chan[i] khác 0 là ô bị chặn) từ ô a tới ô b, trả về các chỗ rẽ.
  // b bị chặn hoặc bị vây kín thì tới ô gần b nhất đi được.
  function timDuong(chan, n, a, b) {
    const truoc = new Int32Array(n * n).fill(-1), hang = [a], bx = b % n, bz = (b / n) | 0;
    truoc[a] = a;
    let gan = a, ganD = Infinity;
    for (let i = 0; i < hang.length; i++) {
      const c = hang[i], x = c % n, z = (c / n) | 0, d = (x - bx) ** 2 + (z - bz) ** 2;
      if (d < ganD) { ganD = d; gan = c; }
      if (c === b) break;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const u = x + dx, w = z + dz, k = w * n + u;
        if (u < 0 || w < 0 || u >= n || w >= n || truoc[k] >= 0 || chan[k] || (dx && dz && (chan[z * n + u] || chan[w * n + x]))) continue;
        truoc[k] = c; hang.push(k);
      }
    }
    const duong = [];
    for (let c = gan, huong = 0; c !== a; c = truoc[c]) { const h = truoc[c] - c; if (h !== huong) duong.push(c); huong = h; }
    return duong.reverse();
  }

  // Thể lực (chạy, nhảy) 0..100. Cạn thì bị mệt, phải nghỉ tới ngưỡng mới chạy lại được.
  function tickStamina(st, dt, sprinting) {
    if (sprinting && !st.winded) { st.v = Math.max(0, st.v - 16 * dt); st.rest = 0.8; if (st.v === 0) st.winded = true; }
    else if ((st.rest -= dt) <= 0) st.v = Math.min(100, st.v + 14 * dt);
    if (st.winded && st.v >= 30) st.winded = false;
    return st;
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

  // Chỗ đứng của đồng đội máy thứ i so với người dẫn đầu đang nhìn theo yaw: hai người chếch sau hai bên, người thứ ba sau cùng.
  function doiHinh(i, yaw) {
    const [phai, sau] = [[2.6, 2.8], [-2.6, 2.8], [0.4, 5.4]][i], c = Math.cos(yaw), s = Math.sin(yaw);
    return [phai * c + sau * s, sau * c - phai * s];
  }

  const api = { DAU, satThuong, canBang, choRa, CHO_RA, timDuong, doiHinh, nightRange, BEAM, beamDir, inBeam, HALF, BASE, START, MAPS, OUTFITS, WEAPONS, STANCE, setMap, height, mapId: () => id, map: () => MAPS[id], seeRange, seeRate, stepNoise, hitChance, hitSoldier, DAU_DAN, SUNG_CHINH, tickStamina, dan, duongDan, gocNang, QUI, taoGio, gioLuc, THOI_TIET, G };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ChienSiSim = api;
})(typeof self !== "undefined" ? self : this);
