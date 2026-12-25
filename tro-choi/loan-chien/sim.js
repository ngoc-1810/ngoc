// Loạn chiến: phần tính toán không cần đồ hoạ (bản đồ, địa hình, đường đạn, chỉ số, điểm trúng). Chạy được cả trong Node để kiểm tra.
(function (root) {
  // Mọi bản đồ là đảo bầu dục lớn, mặt nước ở y = 0, hai căn cứ ở hai đầu. Khác nhau ở hình dạng đất.
  const RX = 820, RZ = 470;
  const SIZE = { w: 1900, d: 1150 };
  const BASE_X = 650, BASE_Z = 0;
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const noise = (x, z) => Math.sin(x * 0.013 + 1) * 7 + Math.cos(z * 0.019 + x * 0.004) * 6 + Math.sin((x - z) * 0.041) * 2 + Math.cos(x * 0.09 + z * 0.07) * 0.8;
  // Hẻm núi uốn lượn quanh đường z = pz.
  const canyonZ = (pz, x) => pz + Math.sin(x * 0.011 + pz) * 28;

  // route: cách quân máy vượt địa hình. "pass" = đi qua đèo/khúc cạn gần x = 0, "canyon" = men theo hẻm, null = đi thẳng.
  const MAPS = {
    dao: { ten: "Đảo núi", mo: "Dãy núi chắn giữa đảo, xe tăng vượt qua 2 đèo", passes: [-170, 170], route: "pass", trees: 1,
      pal: { grass: 0x7dba50, forest: 0x4a8834, rock: 0x8d8576, sand: 0xe6d39a } },
    dong: { ten: "Đồng bằng", mo: "Ruộng phẳng, ít chỗ nấp, sông chia đôi, 3 khúc cạn", passes: [-230, 0, 230], route: "pass", trees: 0.45, fields: true,
      pal: { grass: 0x8cc456, forest: 0x5f9d3c, rock: 0x8d8576, sand: 0xdcc98e } },
    doi: { ten: "Đồi gò", mo: "Gò đồi nhấp nhô liên tục, nấp sau đồi mà bắn", passes: [-170, 170], route: null, trees: 0.9,
      pal: { grass: 0x93b450, forest: 0x587f2e, rock: 0x9a8a6a, sand: 0xe0cb8c } },
    hiem: { ten: "Hẻm núi", mo: "Núi đá dựng đứng, 3 hẻm hẹp hiểm trở", passes: [-230, 0, 230], route: "canyon", trees: 0.55, snow: 82,
      pal: { grass: 0x7d9a4c, forest: 0x4f6f37, rock: 0x8f7461, sand: 0xd8c08a } },
    cat: { ten: "Sa mạc", mo: "Cồn cát và núi đá đỉnh bằng, ít cây, bắn được rất xa", passes: [-190, 0, 190], route: "pass", trees: 0.1, nho: [206, 176, 118] },
    tuyet: { ten: "Núi tuyết", mo: "Hai dãy núi tuyết kẹp một thung lũng, mỗi dãy có 3 đèo", passes: [-140, 0, 140], route: "pass", trees: 0.6, nho: [206, 216, 226] },
  };
  let cur = MAPS.dao, curId = "dao";
  const setMap = (id) => { cur = MAPS[id] || MAPS.dao; curId = MAPS[id] ? id : "dao"; };

  function height(x, z) {
    const e = Math.sqrt((x / RX) ** 2 + (z / RZ) ** 2); // 0 ở giữa đảo, 1 ở bờ
    if (e > 1.04) return -6 - (e - 1) * 80;
    const inland = smooth(1 - e * 0.9);
    let h = Math.pow(Math.max(0, 1 - e), 0.55) * 20 - 3;
    if (curId === "dao") {
      h += noise(x, z);
      let m = 78 * Math.exp(-((x / 95) ** 2)) * (0.75 + 0.25 * Math.sin(z * 0.03));
      for (const pz of cur.passes) m *= 1 - 0.9 * Math.exp(-(((z - pz) / 55) ** 2));
      h += m * inland;
    } else if (curId === "dong") {
      h = Math.pow(Math.max(0, 1 - e), 0.4) * 11 - 3 + noise(x, z) * 0.22;
      // sông chảy dọc giữa đảo, cạn ở các khúc
      let river = 13 * Math.exp(-(((x - Math.sin(z * 0.012) * 30) / 22) ** 2));
      for (const pz of cur.passes) river *= 1 - 0.85 * Math.exp(-(((z - pz) / 26) ** 2));
      h -= river * smooth(1 - e * 0.95);
    } else if (curId === "doi") {
      h += noise(x, z) * 0.5;
      const b = Math.sin(x * 0.028) * Math.cos(z * 0.033) + Math.sin(x * 0.017 + z * 0.021 + 2) * 0.8;
      h += Math.max(0, b) ** 1.5 * 22 * inland;
    } else if (curId === "cat") {
      h += noise(x, z) * 0.45 + (Math.sin(x * 0.034 + z * 0.012 + Math.sin(z * 0.017) * 1.6) * 0.5 + 0.5) ** 2 * 12 * inland;
      let da = 66 * smooth((Math.sin(x * 0.021 + 2) * Math.cos(z * 0.024 + 1) - 0.35) / 0.22) * Math.exp(-((x / 260) ** 2)); // núi đỉnh bằng
      for (const pz of cur.passes) da *= 1 - 0.96 * Math.exp(-(((z - pz) / 48) ** 2));
      h += da * inland;
    } else if (curId === "tuyet") {
      let day = 110 * (Math.exp(-(((x - 175) / 62) ** 2)) + Math.exp(-(((x + 175) / 62) ** 2))) * (0.8 + 0.2 * Math.sin(z * 0.035));
      for (const pz of cur.passes) day *= 1 - 0.95 * Math.exp(-(((z - pz) / 40) ** 2));
      h += noise(x, z) * 0.7 + day * inland;
    } else { // hiem
      h += noise(x, z) * 0.6;
      let rock = 95 * smooth(0.55 + 0.45 * (Math.sin(x * 0.019 + 1) * Math.cos(z * 0.017) + 0.6 * Math.sin(z * 0.031 - x * 0.007)));
      for (const pz of cur.passes) rock *= 1 - 0.93 * Math.exp(-(((z - canyonZ(pz, x)) / 34) ** 2));
      h += rock * inland;
    }
    // san phẳng quanh hai căn cứ
    for (const bx of [-BASE_X, BASE_X]) {
      const d = Math.hypot(x - bx, z - BASE_Z);
      if (d < 120) h = mix(h, 9, smooth(1 - d / 120));
    }
    return e > 1 ? Math.min(h, -2 - (e - 1) * 120) : h;
  }

  // Góc bắn để đạn bay tốc độ v tới điểm cách ngang d, cao dy. high = cầu vồng.
  function aimAngle(d, dy, v, g, high) {
    const v2 = v * v, disc = v2 * v2 - g * (g * d * d + 2 * dy * v2);
    if (disc < 0) return Math.PI / 4; // quá tầm: bắn 45° cho xa nhất
    const r = Math.sqrt(disc);
    return Math.atan((v2 + (high ? r : -r)) / (g * d));
  }

  const G = 9.8;
  // loai: "dat" (xe) / "bay" / "nha". armor: hệ số sát thương khi trúng giáp trước. dmg: sát thương, r: bán kính nổ, cd: nạp (giây).
  const UNITS = {
    tank_nhe: { loai: "dat", ten: "Xe tăng nhẹ", mo: "Nhanh, nạp lẹ, giáp mỏng", hp: 100, speed: 23, armor: 0.85, weapon: { kind: "shell", v: 125, g: G, dmg: 28, r: 5, cd: 1.15 } },
    tank: { loai: "dat", ten: "Xe tăng chủ lực", mo: "Cân bằng giáp, tốc độ, hoả lực", hp: 170, speed: 16, armor: 0.6, weapon: { kind: "shell", v: 120, g: G, dmg: 44, r: 6, cd: 1.9 } },
    tank_nang: { loai: "dat", ten: "Xe tăng hạng nặng", mo: "Giáp trước rất dày, pháo to, chậm", hp: 280, speed: 10.5, armor: 0.35, weapon: { kind: "shell", v: 115, g: G, dmg: 75, r: 8.5, cd: 3.1 } },
    tank_td: { loai: "dat", ten: "Pháo chống tăng", mo: "Pháo xuyên cực mạnh, tháp chỉ xoay hẹp", hp: 190, speed: 14, armor: 0.45, traverse: 0.3, weapon: { kind: "shell", v: 150, g: G, dmg: 95, r: 6, cd: 3.4 } },
    tank_tg: { loai: "dat", ten: "Xe thiết giáp", mo: "Nhanh nhất, pháo tự động 30 ly xuyên giáp mỏng", hp: 140, speed: 26, armor: 0.75, weapon: { kind: "gun", ap: true, v: 230, g: 0, dmg: 11, r: 0, cd: 0.22 } },
    arty_tl: { loai: "dat", ten: "Pháo tên lửa", mo: "Phóng loạt 6 tên lửa cầu vồng, bắn rất xa", hp: 110, speed: 15, armor: 0.85, weapon: { kind: "rocket", v: 120, g: 28, dmg: 58, r: 12, cd: 9, salvo: 6, cau: true, cg: 0.03 } }, // cau: bắn cầu vồng. g lớn: vẫn cầu vồng mà chỉ bay khoảng 8 giây
    tank_pk: { loai: "dat", pk: true, ten: "Xe phòng không", mo: "Súng nhanh, khắc tinh máy bay", hp: 130, speed: 18, armor: 0.85, weapon: { kind: "gun", v: 250, g: 0, dmg: 7, r: 0, cd: 0.11 } },
    xe_lop: { loai: "dat", lop: true, ten: "Xe bọc thép 8 bánh", mo: "Chạy bánh lốp nhanh nhất, pháo 57 ly bắn nhịp đều", hp: 120, speed: 31, armor: 0.82, weapon: { kind: "shell", v: 150, g: G, dmg: 20, r: 3.5, cd: 0.8 } },
    tank_ten: { loai: "dat", ten: "Xe tên lửa chống tăng", mo: "Phóng một cặp tên lửa bay thẳng, vỏ mỏng, bắn xong phải nấp", hp: 105, speed: 21, armor: 0.88, weapon: { kind: "rocket", v: 155, g: 2, dmg: 62, r: 6, cd: 5.2, salvo: 2 } },
    tank_doi: { loai: "dat", ten: "Xe tăng hai nòng", mo: "Hai nòng nổ liền nhau, giáp khá dày, nạp lâu", hp: 215, speed: 12.5, armor: 0.5, weapon: { kind: "shell", v: 118, g: G, dmg: 42, r: 6, cd: 3, salvo: 2 } },
    arty_lp: { loai: "dat", ten: "Lựu pháo tự hành", mo: "Một quả đạn rất to rơi từ trên cao, phá được cả cụm địch", hp: 130, speed: 13, armor: 0.8, weapon: { kind: "shell", v: 120, g: 28, dmg: 135, r: 15, cd: 6.5, cau: true, cg: 0.03 } },
    plane_tk: { loai: "bay", san: true, ten: "Tiêm kích đánh chặn", mo: "Nhanh nhất, pháo 20 ly săn máy bay", hp: 65, speed: 85, vmin: 45, vmax: 140, turn: 1.55, weapon: { kind: "gun", v: 300, g: 0, dmg: 11, r: 0, cd: 0.15 } },
    plane: { loai: "bay", san: true, ten: "Chiến đấu cơ", mo: "Linh hoạt, súng máy + tên lửa", hp: 80, speed: 70, vmin: 40, vmax: 115, turn: 1.75, weapon: { kind: "gun", v: 270, g: 0, dmg: 6, r: 0, cd: 0.08 }, alt: { kind: "rocket", v: 170, g: 2, dmg: 48, r: 7, cd: 1.8 }, phu: "TÊN LỬA" },
    heli: { loai: "bay", ten: "Trực thăng tấn công", mo: "Bay lơ lửng, nhìn lên để bay cao, súng + tên lửa", hp: 115, speed: 25, vmin: 0, vmax: 55, turn: 1.6, heli: true, weapon: { kind: "gun", v: 260, g: 0, dmg: 7, r: 0, cd: 0.1 }, alt: { kind: "rocket", v: 160, g: 2, dmg: 42, r: 7, cd: 1.2 }, phu: "TÊN LỬA" },
    plane_ck: { loai: "bay", ten: "Cường kích", mo: "Bọc giáp, súng + bom diệt xe tăng", hp: 120, speed: 55, vmin: 35, vmax: 90, turn: 1.3, weapon: { kind: "gun", v: 260, g: 0, dmg: 5, r: 0, cd: 0.1 }, alt: { kind: "bomb", v: 0, g: G, dmg: 120, r: 15, cd: 2.8 }, phu: "BOM" },
    plane_no: { loai: "bay", ten: "Oanh tạc cơ", mo: "Chậm, to, bom cực lớn phá căn cứ", hp: 200, speed: 45, vmin: 32, vmax: 70, turn: 0.85, weapon: { kind: "gun", v: 240, g: 0, dmg: 3, r: 0, cd: 0.14 }, alt: { kind: "bomb", v: 0, g: G, dmg: 260, r: 26, cd: 5 }, phu: "BOM" },
    plane_ht: { loai: "bay", ten: "Máy bay hai tầng cánh", mo: "Chậm mà ngoặt gấp nhất, thả bom nhỏ liên tục", hp: 70, speed: 45, vmin: 26, vmax: 75, turn: 2.3, weapon: { kind: "gun", v: 250, g: 0, dmg: 6, r: 0, cd: 0.09 }, alt: { kind: "bomb", v: 0, g: G, dmg: 75, r: 11, cd: 1.7 }, phu: "BOM" },
    plane_pl: { loai: "bay", san: true, ten: "Phản lực", mo: "Vượt mọi máy bay khác, khó ngoặt, tên lửa mạnh", hp: 75, speed: 100, vmin: 60, vmax: 170, turn: 1.25, weapon: { kind: "gun", v: 320, g: 0, dmg: 12, r: 0, cd: 0.14 }, alt: { kind: "rocket", v: 200, g: 2, dmg: 60, r: 7, cd: 2.4 }, phu: "TÊN LỬA" },
    heli_ts: { loai: "bay", ten: "Trực thăng trinh sát", mo: "Nhỏ, lanh, khó bắn trúng, vỏ rất mỏng", hp: 72, speed: 32, vmin: 0, vmax: 75, turn: 2.2, heli: true, weapon: { kind: "gun", v: 260, g: 0, dmg: 7, r: 0, cd: 0.11 }, alt: { kind: "rocket", v: 165, g: 2, dmg: 32, r: 6, cd: 0.95 }, phu: "TÊN LỬA" },
    tower: { loai: "nha", ten: "Tháp pháo", hp: 340, speed: 0, weapon: { kind: "shell", v: 140, g: G, dmg: 24, r: 5, cd: 2.2 }, range: 170 },
    hq: { loai: "nha", ten: "Sở chỉ huy", hp: 1300, speed: 0 },
  };
  const TANKS = ["tank_nhe", "tank", "tank_nang", "tank_td", "tank_tg", "arty_tl", "tank_pk", "xe_lop", "tank_ten", "tank_doi", "arty_lp"], PLANES = ["plane_tk", "plane", "heli", "plane_ck", "plane_no", "plane_ht", "plane_pl", "heli_ts"];
  // Kích thước xe (để biết viên đạn trúng chỗ nào): [dài, cao nóc thân] / máy bay: [dài, bán kính thân].
  const HULL = { tank_nhe: [6, 2.4], tank: [7.2, 2.6], tank_nang: [8.6, 3], tank_td: [8, 2.6], tank_pk: [7, 2.6], tank_tg: [7, 2.4], arty_tl: [7.5, 2.6], heli: [12, 1.2], plane_tk: [10, 0.8], plane: [9.5, 0.85], plane_ck: [10, 1.05], plane_no: [14, 1.4], xe_lop: [7.4, 2.4], tank_ten: [6.4, 2.5], tank_doi: [8, 2.7], arty_lp: [7.6, 2.5], plane_ht: [7.6, 0.75], plane_pl: [11.5, 0.85], heli_ts: [8, 0.95] };

  // Viên đạn trúng trực tiếp thì trúng chỗ nào. Toạ độ điểm trúng so với xe: f = về phía mũi, r = sang phải, y = độ cao.
  // vf: thành phần vận tốc đạn theo hướng mũi xe (âm = bắn từ trước tới), vh: tốc độ ngang của đạn. rand: số ngẫu nhiên 0..1.
  // Trả về { mult: hệ số sát thương, kill: chết ngay, zone: tên chỗ trúng, eff: "xich" | "thap" | "chay" }.
  function hitZone(type, kind, f, r, y, vf, vh, rand) {
    const u = UNITS[type], small = kind === "gun";
    if (u.loai === "bay") {
      const [L, R] = HULL[type], p = small ? 1 : 4; // đạn pháo/tên lửa trúng máy bay dễ gây hỏng nặng hơn
      if (Math.abs(r) > R * 2.2) return rand < 0.012 * p ? { mult: 1, kill: true, zone: "Gãy cánh" } : { mult: 0.75, zone: "Trúng cánh" };
      if (f > L * 0.28) return rand < 0.03 * p ? { mult: 1.3, zone: "Cháy động cơ", eff: "chay" } : { mult: 1.3, zone: "Trúng động cơ" };
      if (f > L * 0.05 && rand < 0.015 * p) return { mult: 1, kill: true, zone: "Phi công trúng đạn" };
      return { mult: 1, zone: f < -L * 0.3 ? "Trúng đuôi" : "Trúng thân" };
    }
    if (u.loai !== "dat") return { mult: 1, zone: "" };
    const top = HULL[type][1];
    const from = vh > 0.01 ? -vf / vh : 0; // 1 = bắn thẳng vào mặt trước, −1 = bắn vào đuôi
    const face = from > 0.6 ? "truoc" : from < -0.6 ? "sau" : "hong";
    if (small) { // súng máy chỉ làm trầy xe tăng, riêng xe giáp mỏng thì xuyên được
      const thin = u.armor > 0.8;
      return { mult: thin ? (face === "truoc" ? 0.35 : 0.6) : 0.08, zone: thin ? "Súng máy xuyên giáp mỏng" : "Đạn nảy khỏi giáp" };
    }
    if (y > top) { // tháp pháo
      if (rand < (u.armor < 0.5 ? 0.1 : 0.18)) return { mult: 1, kill: true, zone: "Trúng kho đạn" };
      if (rand < 0.45) return { mult: face === "truoc" ? u.armor + 0.2 : 1, zone: "Kẹt tháp pháo", eff: "thap" };
      return { mult: face === "truoc" ? u.armor + 0.2 : 1.05, zone: "Trúng tháp pháo" };
    }
    if (y < 1.3 && face === "hong") return { mult: 0.6, zone: u.lop ? "Nổ lốp" : "Đứt xích", eff: "xich" };
    if (face === "sau") return rand < 0.4 ? { mult: 1.5, zone: "Cháy khoang máy", eff: "chay" } : { mult: 1.5, zone: "Trúng khoang máy" };
    if (face === "hong") return rand < 0.1 ? { mult: 1, kill: true, zone: "Trúng kho đạn" } : { mult: 1.1, zone: "Xuyên giáp hông" };
    return { mult: u.armor, zone: u.armor < 0.5 ? "Giáp trước chặn được" : "Trúng giáp trước" };
  }

  // Viên đạn chui vào vỏ xe ở đâu, để vẽ máy quay trúng đạn: kéo điểm trúng về hộp bao thân xe rồi lùi theo đường đạn tới mặt vỏ.
  const rongXe = (type) => HULL[type][0] * (UNITS[type].loai === "bay" ? 1 : 0.56);
  function diemVao(type, f, r, y, vf, vr) {
    const [L, H] = HULL[type], kep = (v, a, b) => Math.max(a, Math.min(b, v)), W = rongXe(type) / 2, v = Math.hypot(vf, vr);
    if (UNITS[type].loai === "bay") return { f: kep(f, -L / 2, L / 2), r: kep(r, -W, W), y: kep(y, -H, H) };
    const thap = y > H, a = thap ? L * 0.2 : L / 2, b = thap ? W * 0.7 : W; // trúng tháp thì hộp nhỏ hơn
    f = kep(f, -a, a); r = kep(r, -b, b); y = kep(y, 0.3, H + 0.7);
    if (v < 0.01) return { f, r, y: H };
    const lui = (p, d, m) => (Math.abs(d) < 1e-6 ? Infinity : (p + Math.sign(d) * m) / d), t = Math.min(lui(f, vf / v, a), lui(r, vr / v, b));
    return { f: f - (vf / v) * t, r: r - (vr / v) * t, y };
  }

  // Sát thương nổ giảm dần theo khoảng cách tới tâm (tối thiểu 30% ở mép).
  function blast(dmg, r, dist) {
    if (!r) return dist < 2.5 ? dmg : 0;
    return dist > r ? 0 : dmg * (1 - 0.7 * (dist / r));
  }

  // Gió của trận: {huong: radian, toc: m/s}. gioLuc: gió lúc này có giật mạnh yếu, giống nhau trên mọi máy trong phòng.
  const taoGio = (ngau, tt = "quang") => ({ huong: ngau() * Math.PI * 2, toc: Math.max(0.5, Math.round((1 + ngau() * 7 + (tt === "mua" ? 2.5 : tt === "suong" ? -4 : 0)) * 10) / 10) });
  function gioLuc(g, t) {
    const s = g.toc * (1 + 0.22 * Math.sin(t * 0.31 + g.huong) + 0.12 * Math.sin(t * 0.83)), a = g.huong + 0.16 * Math.sin(t * 0.17 + 1);
    return [Math.sin(a) * s, -Math.cos(a) * s];
  }
  // Gió đẩy đạn: mỗi m/s gió cho bấy nhiêu m/s² đẩy ngang. Súng máy bay quá nhanh nên bỏ qua; vũ khí có số riêng thì ghi ở cg.
  const CHIU_GIO = { gun: 0, shell: 0.2, rocket: 0.15, bomb: 0.1 };
  const chiuGio = (w) => w.cg ?? CHIU_GIO[w.kind];
  // Thời tiết và giờ: hệ số tầm nhìn của quân máy.
  const NHIN = { quang: 1, mua: 0.8, suong: 0.6 }, nhin = (gio, tt) => NHIN[tt] * (gio === "dem" ? 0.75 : 1);

  // Một bước bay của viên đạn, trả về true nếu đã chạm đất hoặc nước.
  function stepShot(p, dt, gio = [0, 0]) {
    p.vy -= (p.g || 0) * dt;
    p.vx += gio[0] * (p.cg || 0) * dt; p.vz += gio[1] * (p.cg || 0) * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    return p.y <= Math.max(height(p.x, p.z), 0);
  }

  // Chế độ chiếm cờ: 3 điểm A, B, C giữa hai căn cứ (B nằm ở đèo/khúc cạn/hẻm giữa của bản đồ).
  const points = () => [[-300, 0], [0, cur.passes[Math.floor(cur.passes.length / 2)]], [300, 0]];

  // Sở chỉ huy được tháp pháo che chắn (mỗi tháp còn đứng giảm 18% sát thương). Trận kéo dài quá 18 đợt thì sát thương
  // tăng dần cho trận khỏi giằng co mãi.
  const hqMult = (towers, wave) => (1 - 0.18 * towers) * (1 + Math.max(0, wave - 18) * 0.12);

  // Chế độ Giữ căn cứ: danh sách địch của từng đợt, càng về sau càng đông và nặng; đợt chẵn từ đợt 4 có xe át chủ bài đứng đầu.
  const GIU_DOT = 8;
  const HON = { diem: 30, giay: 600 }; // Hỗn chiến: phe hạ đủ trước là thắng; hết giờ thì phe hơn điểm thắng, hoà thì ai hạ trước
  function dotGiu(dot, kho, ngau) {
    const xe = ["tank_nhe", "tank_tg", "tank", "tank", "arty_tl", "tank_td", "tank_nang", "xe_lop", "tank_ten", "tank_doi"], bay = ["heli_ts", "heli", "plane", "plane_ck", "plane_no"], ds = [];
    const n = 2 + Math.floor(dot * 0.6) + kho, mo = Math.min(xe.length, 2 + dot); // mo: số loại xe đã mở
    if (dot >= 4 && dot % 2 === 0) ds.push(["tank", "tank_td", "tank_nang"][dot / 2 - 2]);
    while (ds.length < n) ds.push(xe[Math.floor(ngau() * mo)]);
    for (let i = 0; i < Math.floor(dot / 3) + (kho > 1 ? 1 : 0); i++) ds.push(bay[Math.floor(ngau() * Math.min(5, 1 + dot / 2))]);
    return ds;
  }

  // Từ điểm a có thấy điểm b không, hay bị đồi núi chắn (a, b có x, y, z).
  function sees(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 6);
    for (let i = 1; i < n; i++) if (height(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n) > a.y + ((b.y - a.y) * i) / n) return false;
    return true;
  }

  // Phe thắng của Hỗn chiến, null là chưa ngã ngũ.
  const honThang = ([x, d], het) => (x !== d && (Math.max(x, d) >= HON.diem || het <= 0) ? (x > d ? 0 : 1) : null);

  const api = { HON, honThang, GIU_DOT, dotGiu, taoGio, gioLuc, chiuGio, nhin, sees, hqMult, points, height, aimAngle, UNITS, TANKS, PLANES, HULL, rongXe, diemVao, hitZone, blast, stepShot, G, BASE_X, BASE_Z, SIZE, RX, RZ, MAPS, setMap, canyonZ, map: () => cur, mapId: () => curId };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LoanChienSim = api;
})(typeof self !== "undefined" ? self : this);
