// Game data used by both the server simulation and the browser.

// The map is N x N tiles. Matches differ in size, so whoever works on one calls setSize first.
export let N = 72;
export const setSize = n => { N = n; };
export const sizeFor = (players, map) => (players < 3 ? 72 : players < 5 ? 96 : 120) + (map === 'land' ? 0 : 24);
export const TICK = 0.1; // real seconds between server steps
export const SPEED = 1.0; // game seconds per real second (classic slow AOE pace)
export const POP_MAX = 50;
export const QUEUE_MAX = 10;
export const CARRY = 10;
export const COOLDOWN = 1.5; // game seconds between two blows
export const SEATS = 10;
export const HIEU = [['Đánh chỗ này', '#ff7054'], ['Giữ chỗ này', '#84e4fc'], ['Cần giúp ở đây', '#ffd34a'], ['Để ý chỗ này', '#ffffff']]; // ra hiệu cho đồng đội
export const WILD = 10; // owner number of animals and of artifacts nobody has found
export const HOLD = 600; // game seconds to keep a wonder or all artifacts to win
export const CARGO = 10; // people on one transport
export const NUP = { tc: 15, tower: 5 }; // báo động: mỗi nhà giấu được mấy dân, dân ở trong bắn ra

// f food, w wood, g gold, s stone
export const GOODS = { f: 'thức ăn', w: 'gỗ', g: 'vàng', s: 'đá' };

export const MODES = {
  normal: { name: 'Thường', stock: { f: 200, w: 200, g: 0, s: 150 } },
  outpost: { name: 'Tiền đồn', stock: { f: 350, w: 300, g: 75, s: 150 } },
  rich: { name: 'Nhiều tài nguyên', stock: { f: 1000, w: 1000, g: 500, s: 500 } },
  death: { name: 'Tử chiến', stock: { f: 20000, w: 20000, g: 10000, s: 5000 } },
  waves: { name: 'Thủ thành', stock: { f: 700, w: 600, g: 150, s: 400 } },
};
// Thủ thành: máy khác đội là giặc, không xây nhà mà kéo quân tới từng đợt. Qua hết các đợt thì thắng.
export const WAVE_FIRST = 270; // game seconds before the first wave
export const WAVE_GAP = 110; // game seconds between two waves
export const WAVES = [
  { clubman: 3 },
  { clubman: 4, slinger: 1 },
  { clubman: 4, axeman: 2, slinger: 2 },
  { axeman: 5, bowman: 3 },
  { axeman: 6, bowman: 4, scout: 2 },
  { axeman: 6, bowman: 5, chariot: 2 },
  { swordsman: 6, bowman: 5, cavalry: 1 },
  { swordsman: 7, chariotbow: 3, cavalry: 2 },
  { swordsman: 6, hoplite: 2, chariotbow: 4, cavalry: 2 },
  { swordsman: 6, hoplite: 3, chariotbow: 4, cavalry: 3, catapult: 1 },
  { hoplite: 5, horsebow: 4, cavalry: 4, catapult: 2 },
  { hoplite: 6, horsebow: 6, elephant: 2, ballista: 2 },
];
export const WAVE_SIZE = [0.5, 0.75, 1, 1.35]; // by level of the computer
export const MAPS = { land: 'Đất liền', coast: 'Biển giữa', islands: 'Quần đảo', lakes: 'Hồ rải rác' };
export const LEVELS = ['Máy dễ', 'Máy khó', 'Máy siêu khó', 'Máy ác mộng'];

export const AGES = [
  { name: 'Đời 1 · Đồ Đá' },
  { name: 'Đời 2 · Công Cụ', cost: { f: 500 }, time: 120 },
  { name: 'Đời 3 · Đồ Đồng', cost: { f: 800 }, time: 140 },
  { name: 'Đời 4 · Đồ Sắt', cost: { f: 1000, g: 800 }, time: 160 },
];

// cls: group that technologies improve. arm / prc: armour against blows / against missiles.
// area: everything this close to the target is hit too. near: cannot shoot closer than this.
// pop: room taken in houses. sea: moves on water. tech: must be researched first.
export const UNITS = {
  villager: { name: 'Dân', cls: 'vill', hp: 25, atk: 3, range: 0, speed: 1.1, los: 5, cost: { f: 50 }, time: 20, from: 'tc', age: 0, key: 'C' },

  clubman: { name: 'Lính chùy', cls: 'inf', hp: 40, atk: 3, range: 0, speed: 1.2, los: 6, cost: { f: 50 }, time: 26, from: 'barracks', age: 0, key: 'C' },
  slinger: { name: 'Lính ném đá', cls: 'inf', hp: 25, atk: 2, range: 4, speed: 1.2, los: 6, prc: 2, cost: { f: 40, s: 10 }, time: 24, from: 'barracks', age: 1, key: 'Z', bonus: { arch: 2, tower: 4, wall: 4 } },
  axeman: { name: 'Lính rìu', cls: 'inf', hp: 50, atk: 5, range: 0, speed: 1.3, los: 6, cost: { f: 45, w: 25 }, time: 24, from: 'barracks', age: 1, key: 'X', bonus: { siege: 8, wall: 6 } },
  swordsman: { name: 'Lính kiếm', cls: 'inf', hp: 60, atk: 7, range: 0, speed: 1.2, los: 6, arm: 1, cost: { f: 35, g: 15 }, time: 26, from: 'barracks', age: 2, key: 'D', tech: 'sword' },

  bowman: { name: 'Lính cung', cls: 'arch', hp: 35, atk: 3, range: 5, speed: 1.2, los: 7, cost: { f: 40, w: 20 }, time: 30, from: 'range', age: 1, key: 'C' },
  chariotbow: { name: 'Xe cung', cls: 'arch', hp: 70, atk: 4, range: 7, speed: 2, los: 9, cost: { f: 40, w: 70 }, time: 40, from: 'range', age: 2, key: 'Z', tech: 'wheel', bonus: { priest: 4 } },
  horsebow: { name: 'Cung ngựa', cls: 'arch', hp: 60, atk: 7, range: 7, speed: 2, los: 9, prc: 2, cost: { f: 50, g: 70 }, time: 40, from: 'range', age: 3, key: 'D' },

  scout: { name: 'Ngựa do thám', cls: 'cav', hp: 60, atk: 3, range: 0, speed: 2, los: 10, cost: { f: 100 }, time: 30, from: 'stable', age: 1, key: 'C' },
  chariot: { name: 'Xe ngựa', cls: 'cav', hp: 100, atk: 7, range: 0, speed: 2, los: 7, cost: { f: 40, w: 60 }, time: 40, from: 'stable', age: 2, key: 'Z', tech: 'wheel', bonus: { priest: 7 } },
  cavalry: { name: 'Kỵ binh', cls: 'cav', hp: 150, atk: 8, range: 0, speed: 2, los: 7, cost: { f: 70, g: 80 }, time: 40, from: 'stable', age: 2, key: 'D', bonus: { inf: 5 } },
  elephant: { name: 'Voi chiến', cls: 'cav', hp: 600, atk: 15, range: 0, speed: 0.85, los: 6, area: 1, cost: { f: 170, g: 40 }, time: 50, from: 'stable', age: 3, key: 'F', bonus: { wall: 10, tower: 10 } },

  hoplite: { name: 'Lính giáo', cls: 'hop', hp: 120, atk: 17, range: 0, speed: 0.9, los: 6, arm: 5, cost: { f: 60, g: 40 }, time: 36, from: 'academy', age: 2, key: 'C', bonus: { cav: 5 } },
  catapult: { name: 'Máy ném đá', cls: 'siege', hp: 75, atk: 50, range: 10, near: 2, area: 1, speed: 0.8, los: 12, wait: 5, cost: { w: 180, g: 80 }, time: 60, from: 'siege', age: 2, key: 'C', bonus: { wall: 30, tower: 25 } },
  ballista: { name: 'Nỏ lớn', cls: 'siege', hp: 55, atk: 40, range: 9, near: 2, speed: 0.8, los: 11, wait: 3, cost: { w: 100, g: 80 }, time: 50, from: 'siege', age: 3, key: 'Z', bonus: { siege: 15, inf: 4 } },
  priest: { name: 'Thầy tu', cls: 'priest', hp: 25, atk: 0, range: 10, speed: 0.8, los: 12, faith: 0.2, cost: { g: 125 }, time: 50, from: 'temple', age: 2, key: 'C' },

  fishboat: { name: 'Thuyền cá', cls: 'ship', sea: true, hp: 45, atk: 0, range: 0, speed: 1.4, los: 5, cost: { w: 50 }, time: 30, from: 'dock', age: 0, key: 'C' },
  tradeboat: { name: 'Thuyền buôn', cls: 'ship', sea: true, hp: 200, atk: 0, range: 0, speed: 2, los: 6, cost: { w: 100 }, time: 30, from: 'dock', age: 0, key: 'Z' },
  transport: { name: 'Thuyền chở quân', cls: 'ship', sea: true, hp: 150, atk: 0, range: 0, speed: 1.8, los: 6, cost: { w: 150 }, time: 35, from: 'dock', age: 1, key: 'D' },
  galley: { name: 'Thuyền chiến', cls: 'ship', sea: true, hp: 120, atk: 5, range: 5, speed: 1.75, los: 8, cost: { w: 135 }, time: 40, from: 'dock', age: 1, key: 'F' },
  fireship: { name: 'Thuyền lửa', cls: 'ship', sea: true, hp: 200, atk: 24, range: 1.5, speed: 1.9, los: 6, cost: { w: 115, g: 40 }, time: 45, from: 'dock', age: 3, key: 'A', tech: 'galley2' },
  catship: { name: 'Thuyền ném đá', cls: 'ship', sea: true, hp: 120, atk: 35, range: 9, near: 2, area: 1, speed: 1.4, los: 11, wait: 5, cost: { w: 135, g: 75 }, time: 55, from: 'dock', age: 3, key: 'S', tech: 'galley2' },

  artifact: { name: 'Cổ vật', cls: 'relic', hp: 1, atk: 0, range: 0, speed: 0.9, los: 2, pop: 0 },
  gazelle: { name: 'Linh dương', cls: 'wild', hp: 8, atk: 0, range: 0, speed: 1.6, los: 0, meat: 150 },
  lion: { name: 'Sư tử', cls: 'wild', hp: 20, atk: 2, range: 0, speed: 1.5, los: 0, meat: 100 },
  wildelephant: { name: 'Voi rừng', cls: 'wild', hp: 45, atk: 10, range: 0, speed: 0.9, los: 0, meat: 300 },
};

// w: side length in tiles. drop: goods villagers can bring here (m is meat, x is fish).
// counts: one of the building types needed to reach the next age. shore: stands in water next to land.
export const BUILDINGS = {
  house: { name: 'Nhà dân', w: 2, hp: 75, cost: { w: 30 }, time: 20, age: 0, los: 3, pop: 4, key: 'E' },
  granary: { name: 'Kho lúa', w: 3, hp: 350, cost: { w: 120 }, time: 30, age: 0, los: 4, drop: 'f', counts: true, key: 'G' },
  pit: { name: 'Kho gỗ mỏ', w: 3, hp: 350, cost: { w: 120 }, time: 30, age: 0, los: 4, drop: 'wgsm', counts: true, key: 'S' },
  barracks: { name: 'Nhà lính', w: 3, hp: 350, cost: { w: 125 }, time: 30, age: 0, los: 4, counts: true, key: 'B' },
  market: { name: 'Chợ', w: 3, hp: 350, cost: { w: 150 }, time: 40, age: 1, los: 4, needs: 'granary', counts: true, key: 'M' },
  farm: { name: 'Ruộng', w: 3, hp: 50, cost: { w: 75 }, time: 24, age: 1, los: 1, needs: 'market', key: 'F' },
  range: { name: 'Nhà cung', w: 3, hp: 350, cost: { w: 150 }, time: 40, age: 1, los: 4, needs: 'barracks', counts: true, key: 'A' },
  stable: { name: 'Nhà ngựa', w: 3, hp: 350, cost: { w: 150 }, time: 40, age: 1, los: 4, needs: 'barracks', counts: true, key: 'L' },
  wall: { name: 'Tường', w: 1, hp: 200, cost: { s: 5 }, time: 7, age: 1, los: 2, tech: 'wall1', key: 'Q' },
  tower: { name: 'Chòi canh', w: 2, hp: 100, cost: { s: 150 }, time: 80, age: 1, los: 8, atk: 3, range: 5, tech: 'tower1', key: 'W' },
  gov: { name: 'Nhà quan', w: 3, hp: 350, cost: { w: 175 }, time: 60, age: 2, los: 4, needs: 'market', counts: true, key: 'N' },
  temple: { name: 'Đền', w: 3, hp: 350, cost: { w: 200 }, time: 60, age: 2, los: 4, needs: 'market', counts: true, key: 'P' },
  academy: { name: 'Học viện', w: 3, hp: 350, cost: { w: 200 }, time: 60, age: 2, los: 4, needs: 'stable', counts: true, key: 'Y' },
  siege: { name: 'Xưởng máy', w: 3, hp: 350, cost: { w: 200 }, time: 60, age: 2, los: 4, needs: 'range', counts: true, key: 'K' },
  dock: { name: 'Bến thuyền', w: 3, hp: 350, cost: { w: 100 }, time: 50, age: 0, los: 5, drop: 'x', counts: true, shore: true, key: 'D' },
  wonder: { name: 'Kỳ quan', w: 5, hp: 500, cost: { w: 1000, g: 1000, s: 1000 }, time: 600, age: 3, los: 8, key: 'R' },
  tc: { name: 'Nhà chính', w: 3, hp: 600, cost: { w: 200 }, time: 60, age: 2, los: 8, pop: 4, drop: 'fwgsm', needs: 'gov', key: 'T' },
};

// at: letter checked against a building's drop; by default the good itself.
export const RES = {
  tree: { name: 'Cây', gives: 'w', n: 75 },
  berry: { name: 'Bụi quả', gives: 'f', n: 150 },
  gold: { name: 'Mỏ vàng', gives: 'g', n: 400 },
  stone: { name: 'Mỏ đá', gives: 's', n: 250 },
  meat: { name: 'Thịt', gives: 'f', at: 'm' },
  fish: { name: 'Cá', gives: 'f', at: 'x', n: 250 },
  farm: { name: 'Ruộng', gives: 'f' },
};
export const bag = t => RES[t].at || RES[t].gives;

// Goods per game second for each kind of work, and food in a new farm.
const WORK = { tree: 0.45, berry: 0.45, farm: 0.45, meat: 0.45, gold: 0.45, stone: 0.45, fish: 0.6, farmFood: 250 };

// fx: list of [who, how, values]. who: types or groups split by spaces. how: add, mul or set.
const tech = (at, age, name, cost, time, fx, more) => ({ at, age, name, cost, time, fx, ...more });
export const TECHS = {
  tower1: tech('granary', 1, 'Mở Chòi canh', { f: 50 }, 10, [], { pic: 'tower' }),
  tower2: tech('granary', 2, 'Nâng lên Tháp gác', { f: 120, s: 50 }, 30, [['tower', 'set', { name: 'Tháp gác', hp: 150, atk: 4, range: 6 }]], { needs: 'tower1', pic: 'tower' }),
  tower3: tech('granary', 3, 'Nâng lên Tháp phòng thủ', { f: 300, s: 100 }, 75, [['tower', 'set', { name: 'Tháp phòng thủ', hp: 200, atk: 6, range: 7 }]], { needs: 'tower2', pic: 'tower' }),
  wall1: tech('granary', 1, 'Mở Tường', { f: 50 }, 10, [], { pic: 'wall' }),
  wall2: tech('granary', 2, 'Nâng lên Tường vừa', { f: 180, s: 100 }, 60, [['wall', 'set', { name: 'Tường vừa', hp: 400 }]], { needs: 'wall1', pic: 'wall' }),
  wall3: tech('granary', 3, 'Nâng lên Thành lũy', { f: 300, s: 175 }, 75, [['wall', 'set', { name: 'Thành lũy', hp: 600 }]], { needs: 'wall2', pic: 'wall' }),

  atk1: tech('pit', 1, 'Rèn công cụ: +2 đánh gần', { f: 100 }, 40, [['inf cav hop', 'add', { atk: 2 }, 'melee']], { pic: 'clubman' }),
  atk2: tech('pit', 2, 'Luyện đồng: +2 đánh gần', { f: 200, g: 120 }, 75, [['inf cav hop', 'add', { atk: 2 }, 'melee']], { needs: 'atk1', pic: 'clubman' }),
  atk3: tech('pit', 3, 'Luyện kim: +3 đánh gần', { f: 300, g: 180 }, 100, [['inf cav hop', 'add', { atk: 3 }, 'melee']], { needs: 'atk2', pic: 'clubman' }),
  inf1: tech('pit', 1, 'Giáp da bộ binh: +2', { f: 75 }, 30, [['inf hop', 'add', { arm: 2 }]], { pic: 'swordsman' }),
  inf2: tech('pit', 2, 'Giáp vảy bộ binh: +2', { f: 100, g: 50 }, 60, [['inf hop', 'add', { arm: 2 }]], { needs: 'inf1', pic: 'swordsman' }),
  inf3: tech('pit', 3, 'Giáp xích bộ binh: +2', { f: 125, g: 100 }, 75, [['inf hop', 'add', { arm: 2 }]], { needs: 'inf2', pic: 'swordsman' }),
  arch1: tech('pit', 1, 'Giáp da cung thủ: +2', { f: 100 }, 30, [['arch', 'add', { arm: 2 }]], { pic: 'bowman' }),
  arch2: tech('pit', 2, 'Giáp vảy cung thủ: +2', { f: 125, g: 50 }, 60, [['arch', 'add', { arm: 2 }]], { needs: 'arch1', pic: 'bowman' }),
  arch3: tech('pit', 3, 'Giáp xích cung thủ: +2', { f: 150, g: 100 }, 75, [['arch', 'add', { arm: 2 }]], { needs: 'arch2', pic: 'bowman' }),
  cav1: tech('pit', 1, 'Giáp da kỵ binh: +2', { f: 125 }, 30, [['cav', 'add', { arm: 2 }]], { pic: 'cavalry' }),
  cav2: tech('pit', 2, 'Giáp vảy kỵ binh: +2', { f: 150, g: 50 }, 60, [['cav', 'add', { arm: 2 }]], { needs: 'cav1', pic: 'cavalry' }),
  cav3: tech('pit', 3, 'Giáp xích kỵ binh: +2', { f: 175, g: 100 }, 75, [['cav', 'add', { arm: 2 }]], { needs: 'cav2', pic: 'cavalry' }),
  shield1: tech('pit', 2, 'Khiên đồng: bộ binh +1 chống tên', { f: 150, g: 180 }, 50, [['inf hop', 'add', { prc: 1 }]], { pic: 'hoplite' }),
  shield2: tech('pit', 3, 'Khiên sắt: bộ binh +1 chống tên', { f: 200, g: 320 }, 75, [['inf hop', 'add', { prc: 1 }]], { needs: 'shield1', pic: 'hoplite' }),

  wood1: tech('market', 1, 'Nghề gỗ: chặt nhanh hơn, cung +1 tầm', { f: 120, w: 75 }, 60, [['tree', 'add', { v: 0.15 }], ['arch', 'add', { range: 1 }]], { pic: 'w' }),
  wood2: tech('market', 2, 'Thủ công: chặt nhanh hơn, cung +1 tầm', { f: 170, w: 150 }, 60, [['tree', 'add', { v: 0.15 }], ['arch', 'add', { range: 1 }]], { needs: 'wood1', pic: 'w' }),
  wood3: tech('market', 3, 'Tinh xảo: chặt nhanh hơn, cung +1 tầm', { f: 240, w: 200 }, 60, [['tree', 'add', { v: 0.15 }], ['arch', 'add', { range: 1 }]], { needs: 'wood2', pic: 'w' }),
  farm1: tech('market', 1, 'Thuần hoá: ruộng mới +75 thức ăn', { f: 200, w: 50 }, 40, [['farmFood', 'add', { v: 75 }]], { pic: 'farm' }),
  farm2: tech('market', 2, 'Cày: ruộng mới +75 thức ăn', { f: 250, w: 75 }, 75, [['farmFood', 'add', { v: 75 }]], { needs: 'farm1', pic: 'farm' }),
  farm3: tech('market', 3, 'Thuỷ lợi: ruộng mới +75 thức ăn', { f: 300, w: 100 }, 100, [['farmFood', 'add', { v: 75 }]], { needs: 'farm2', pic: 'farm' }),
  stone1: tech('market', 1, 'Khai đá nhanh hơn, lính ném đá mạnh hơn', { f: 100, s: 50 }, 30, [['stone', 'add', { v: 0.15 }], ['slinger', 'add', { atk: 1, range: 1 }]], { pic: 's' }),
  stone2: tech('market', 3, 'Phá thành: khai đá nhanh hơn nữa', { f: 190, s: 100 }, 60, [['stone', 'add', { v: 0.15 }], ['slinger', 'add', { atk: 1, range: 1 }]], { needs: 'stone1', pic: 's' }),
  gold1: tech('market', 1, 'Khai vàng nhanh hơn', { f: 120, w: 100 }, 50, [['gold', 'add', { v: 0.2 }]], { pic: 'g' }),
  gold2: tech('market', 3, 'Đúc tiền: khai vàng nhanh hơn nữa', { f: 200, g: 100 }, 60, [['gold', 'add', { v: 0.11 }]], { needs: 'gold1', pic: 'g' }),
  wheel: tech('market', 2, 'Bánh xe: dân đi nhanh, mở các loại xe', { f: 175, w: 75 }, 75, [['vill', 'mul', { speed: 1.3 }]], { pic: 'chariot' }),

  axe: tech('barracks', 1, 'Nâng lên Lính rìu', { f: 100 }, 40, [['clubman', 'set', { name: 'Lính rìu', hp: 50, atk: 5 }]], { pic: 'clubman' }),
  sword: tech('barracks', 2, 'Mở Lính kiếm', { f: 120, g: 50 }, 50, [], { needs: 'axe', pic: 'swordsman' }),
  sword2: tech('barracks', 2, 'Nâng lên Kiếm bản rộng', { f: 140, g: 50 }, 80, [['swordsman', 'set', { name: 'Kiếm bản rộng', hp: 70, atk: 9 }]], { needs: 'sword', pic: 'swordsman' }),
  sword3: tech('barracks', 3, 'Nâng lên Kiếm dài', { f: 160, g: 50 }, 90, [['swordsman', 'set', { name: 'Kiếm dài', hp: 80, atk: 11, arm: 2 }]], { needs: 'sword2', pic: 'swordsman' }),
  sword4: tech('barracks', 3, 'Nâng lên Quân đoàn', { f: 1400, g: 600 }, 150, [['swordsman', 'set', { name: 'Quân đoàn', hp: 160, atk: 13 }]], { needs: 'sword3', pic: 'swordsman' }),

  bow2: tech('range', 2, 'Nâng lên Cung cải tiến', { f: 140, w: 80 }, 60, [['bowman', 'set', { name: 'Cung cải tiến', hp: 40, atk: 4, range: 6 }]], { pic: 'bowman' }),
  bow3: tech('range', 2, 'Nâng lên Cung ghép', { f: 180, w: 100 }, 100, [['bowman', 'set', { name: 'Cung ghép', hp: 45, atk: 5, range: 7 }]], { needs: 'bow2', pic: 'bowman' }),
  horsebow2: tech('range', 3, 'Nâng lên Cung ngựa nặng', { f: 1750, g: 800 }, 150, [['horsebow', 'set', { name: 'Cung ngựa nặng', hp: 90, atk: 8 }]], { pic: 'horsebow' }),

  cavalry2: tech('stable', 3, 'Nâng lên Kỵ binh nặng', { f: 350, g: 125 }, 90, [['cavalry', 'set', { name: 'Kỵ binh nặng', atk: 10, arm: 1, prc: 1 }]], { pic: 'cavalry' }),
  cavalry3: tech('stable', 3, 'Nâng lên Thiết kỵ', { f: 2000, g: 850 }, 150, [['cavalry', 'set', { name: 'Thiết kỵ', hp: 180, atk: 12, arm: 3 }]], { needs: 'cavalry2', pic: 'cavalry' }),
  chariot2: tech('stable', 3, 'Nâng lên Xe lưỡi hái', { f: 1200, w: 800 }, 150, [['chariot', 'set', { name: 'Xe lưỡi hái', hp: 120, atk: 9, arm: 2, area: 0.8 }]], { pic: 'chariot' }),
  elephant2: tech('stable', 3, 'Nâng lên Voi bọc giáp', { f: 1000, g: 1200 }, 150, [['elephant', 'set', { name: 'Voi bọc giáp', atk: 18, arm: 2, prc: 5 }]], { pic: 'elephant' }),

  hop2: tech('academy', 3, 'Nâng lên Phương trận', { f: 300, g: 100 }, 100, [['hoplite', 'set', { name: 'Phương trận', atk: 20, arm: 7 }]], { pic: 'hoplite' }),
  hop3: tech('academy', 3, 'Nâng lên Bách phu trưởng', { f: 1800, g: 700 }, 150, [['hoplite', 'set', { name: 'Bách phu trưởng', hp: 160, atk: 30, arm: 8 }]], { needs: 'hop2', pic: 'hoplite' }),
  siege2: tech('siege', 3, 'Nâng lên Máy ném đá nặng', { f: 300, w: 250 }, 100, [['catapult', 'set', { name: 'Máy ném đá nặng', atk: 60, range: 12, los: 14 }]], { pic: 'catapult' }),
  siege3: tech('siege', 3, 'Nâng lên Máy ném đá khổng lồ', { f: 1800, w: 900 }, 150, [['catapult', 'set', { name: 'Máy ném đá khổng lồ', hp: 150, range: 13, area: 2 }]], { needs: 'siege2', pic: 'catapult' }),
  ballista2: tech('siege', 3, 'Nâng lên Nỏ liên thanh', { f: 1500, w: 1000 }, 150, [['ballista', 'set', { name: 'Nỏ liên thanh', hp: 75, wait: 1.5 }]], { pic: 'ballista' }),

  fish2: tech('dock', 1, 'Lưới lớn: đánh cá nhanh hơn 50%', { f: 50, w: 100 }, 30, [['fish', 'mul', { v: 1.5 }], ['fishboat', 'mul', { hp: 1.6 }]], { pic: 'fishboat' }),
  galley2: tech('dock', 2, 'Nâng lên Chiến thuyền', { f: 150, w: 75 }, 75, [['galley', 'set', { name: 'Chiến thuyền', hp: 160, atk: 8, range: 6 }]], { pic: 'galley' }),
  galley3: tech('dock', 3, 'Nâng lên Thuyền ba tầng chèo', { f: 250, w: 100 }, 100, [['galley', 'set', { name: 'Thuyền ba tầng chèo', hp: 200, atk: 12, range: 7 }]], { needs: 'galley2', pic: 'galley' }),
  catship2: tech('dock', 3, 'Nâng lên Pháo thuyền', { f: 1500, w: 900 }, 150, [['catship', 'set', { name: 'Pháo thuyền', hp: 170, range: 10, area: 2 }]], { needs: 'galley3', pic: 'catship' }),

  noble: tech('gov', 2, 'Quý tộc: kỵ binh +15% máu', { f: 175, g: 120 }, 70, [['cav', 'mul', { hp: 1.15 }]], { pic: 'cavalry' }),
  build: tech('gov', 2, 'Kiến trúc: nhà +20% máu, xây nhanh hơn', { f: 150, w: 175 }, 50, [['bld', 'mul', { hp: 1.2, time: 0.75 }]], { pic: 'house' }),
  logi: tech('gov', 2, 'Hậu cần: lính từ nhà lính chiếm nửa chỗ', { f: 180, g: 100 }, 60, [['inf', 'set', { pop: 0.5 }]], { pic: 'barracks' }),
  arist: tech('gov', 3, 'Tinh nhuệ: lính giáo +25% tốc độ', { f: 175, g: 150 }, 60, [['hop', 'mul', { speed: 1.25 }]], { pic: 'hoplite' }),
  alchemy: tech('gov', 3, 'Giả kim: +1 sát thương bắn', { f: 250, g: 200 }, 100, [['arch siege tower slinger', 'add', { atk: 1 }]], { pic: 'bowman' }),
  engineer: tech('gov', 3, 'Kỹ sư: máy bắn +2 tầm', { f: 200, w: 100 }, 70, [['siege', 'add', { range: 2, los: 2 }]], { pic: 'catapult' }),

  astro: tech('temple', 2, 'Chiêm tinh: cải đạo nhanh hơn 30%', { g: 150 }, 50, [['priest', 'mul', { faith: 1.3 }]], { pic: 'priest' }),
  mystic: tech('temple', 2, 'Huyền bí: thầy tu gấp đôi máu', { g: 120 }, 50, [['priest', 'mul', { hp: 2 }]], { pic: 'priest' }),
  poly: tech('temple', 2, 'Đa thần: thầy tu đi nhanh hơn 40%', { g: 120 }, 50, [['priest', 'mul', { speed: 1.4 }]], { pic: 'priest' }),
  mono: tech('temple', 3, 'Độc thần: cải đạo được thầy tu và nhà', { g: 350 }, 70, [['priest', 'set', { mono: true }]], { pic: 'priest' }),
  after: tech('temple', 3, 'Kiếp sau: cải đạo +3 tầm', { g: 275 }, 80, [['priest', 'add', { range: 3, los: 3 }]], { pic: 'priest' }),
  fanat: tech('temple', 3, 'Cuồng tín: thầy tu hồi sức nhanh gấp đôi', { g: 150 }, 60, [['priest', 'set', { rest: 25 }]], { pic: 'priest' }),
  medic: tech('temple', 3, 'Y học: chữa thương nhanh gấp 3', { g: 150 }, 50, [['priest', 'set', { heal: 9 }]], { pic: 'priest' }),
};

// Peoples. fx: lasting advantages, written like technologies. no: what this people never gets.
const civ = (name, text, fx, no) => ({ name, text, fx, no: no.split(' ') });
export const CIVS = {
  assyria: civ('Assyria', 'Cung thủ bắn nhanh hơn 40%. Dân đi nhanh hơn 18%.', [['arch', 'mul', { wait: 0.7 }], ['vill', 'mul', { speed: 1.18 }]], 'elephant elephant2 hop3 siege3 sword4 fireship'),
  babylon: civ('Babylon', 'Khai đá nhanh hơn 44%. Tường, chòi +60% máu. Thầy tu hồi sức nhanh hơn.', [['stone', 'mul', { v: 1.44 }], ['wall tower', 'mul', { hp: 1.6 }], ['priest', 'mul', { rest: 0.67 }]], 'elephant elephant2 cavalry3 horsebow2 hop3 galley3'),
  choson: civ('Triều Tiên', 'Lính kiếm +40 máu. Thầy tu rẻ hơn 30%. Chòi bắn xa thêm 2.', [['swordsman', 'add', { hp: 40 }], ['priest', 'mul', { cost: 0.7 }], ['tower', 'add', { range: 2 }]], 'chariot chariot2 chariotbow elephant elephant2 hop3 ballista2 siege3'),
  egypt: civ('Ai Cập', 'Khai vàng nhanh hơn 44%. Xe ngựa +33% máu. Thầy tu cải đạo xa thêm 3.', [['gold', 'mul', { v: 1.44 }], ['chariot chariotbow', 'mul', { hp: 1.33 }], ['priest', 'add', { range: 3, los: 3 }]], 'cavalry cavalry2 cavalry3 horsebow horsebow2 sword3 sword4 hop3'),
  greece: civ('Hy Lạp', 'Lính giáo đi nhanh hơn 30%. Thuyền đi nhanh hơn 17%.', [['hop', 'mul', { speed: 1.3 }], ['ship', 'mul', { speed: 1.17 }]], 'chariot chariot2 chariotbow elephant elephant2 horsebow horsebow2 mono'),
  hittite: civ('Hittite', 'Cung thủ +1 sát thương. Máy ném đá gấp đôi máu. Thuyền chiến bắn xa thêm 2.', [['arch', 'add', { atk: 1 }], ['catapult', 'mul', { hp: 2 }], ['galley catship', 'add', { range: 2 }]], 'hop3 sword4 medic fanat'),
  minos: civ('Minos', 'Thuyền rẻ hơn 30%. Ruộng +60 thức ăn. Lính cung bắn xa thêm 1.', [['ship', 'mul', { cost: 0.7 }], ['farmFood', 'add', { v: 60 }], ['bowman', 'add', { range: 1 }]], 'cavalry3 chariot chariot2 chariotbow elephant elephant2 horsebow horsebow2'),
  persia: civ('Ba Tư', 'Săn nhanh hơn 66%. Voi đi nhanh hơn 50%. Thuyền chiến bắn nhanh hơn.', [['meat', 'mul', { v: 1.66 }], ['elephant', 'mul', { speed: 1.5 }], ['galley', 'mul', { wait: 0.72 }]], 'hop2 hop3 sword4 wood3 farm3'),
  phoenicia: civ('Phoenicia', 'Chặt gỗ nhanh hơn 36%. Voi rẻ hơn 25%. Thuyền ném đá bắn nhanh hơn.', [['tree', 'mul', { v: 1.36 }], ['elephant', 'mul', { cost: 0.75 }], ['catship', 'mul', { wait: 0.6 }]], 'cavalry3 siege3 ballista2 horsebow2 sword4'),
  shang: civ('Nhà Thương', 'Dân chỉ tốn 35 thức ăn. Tường gấp đôi máu.', [['vill', 'mul', { cost: 0.7 }], ['wall', 'mul', { hp: 2 }]], 'hop2 hop3 ballista ballista2 elephant elephant2 engineer'),
  sumer: civ('Sumer', 'Dân +15 máu. Máy ném đá bắn nhanh hơn 50%. Ruộng +125 thức ăn.', [['vill', 'add', { hp: 15 }], ['catapult', 'mul', { wait: 0.67 }], ['farmFood', 'add', { v: 125 }]], 'cavalry3 elephant elephant2 horsebow horsebow2 sword4'),
  yamato: civ('Yamato', 'Quân cưỡi ngựa rẻ hơn 25%. Thuyền +30% máu. Dân đi nhanh hơn 18%.', [['scout cavalry horsebow', 'mul', { cost: 0.75 }], ['ship', 'mul', { hp: 1.3 }], ['vill', 'mul', { speed: 1.18 }]], 'elephant elephant2 chariot chariot2 chariotbow siege3 ballista2'),
  carthage: civ('Carthage', 'Lính giáo và voi +25% máu. Thuyền chở quân đi nhanh hơn 30%. Thuyền lửa +6 sát thương.', [['hop elephant', 'mul', { hp: 1.25 }], ['transport', 'mul', { speed: 1.3 }], ['fireship', 'add', { atk: 6 }]], 'cavalry3 chariot2 siege3 horsebow2 wood3'),
  macedon: civ('Macedonia', 'Máy bắn rẻ hơn 50%. Lính giáo +2 giáp chống tên. Quân đánh gần nhìn xa hơn.', [['siege', 'mul', { cost: 0.5 }], ['hop', 'add', { prc: 2 }], ['inf cav hop', 'add', { los: 3 }, 'melee']], 'chariot2 horsebow2 mono after siege3'),
  palmyra: civ('Palmyra', 'Dân làm nhanh hơn 20%, +1 giáp, nhưng tốn 75 thức ăn.', [['tree berry farm meat gold stone', 'mul', { v: 1.2 }], ['vill', 'add', { arm: 1, prc: 1 }], ['vill', 'mul', { cost: 1.5 }]], 'sword4 hop3 ballista2 elephant2 galley3'),
  rome: civ('La Mã', 'Nhà rẻ hơn 15%, chòi rẻ hơn 50%. Lính kiếm đánh nhanh hơn 33%.', [['bld', 'mul', { cost: 0.85 }], ['tower', 'mul', { cost: 0.6 }], ['swordsman', 'mul', { wait: 0.75 }]], 'chariotbow horsebow horsebow2 cavalry3 elephant2'),
  daiviet: civ('Đại Việt', 'Lính giáo và voi +20% tốc độ. Chặt gỗ nhanh hơn 20%. Lính cung +1 sát thương.', [['hop elephant', 'mul', { speed: 1.2 }], ['tree', 'mul', { v: 1.2 }], ['bowman', 'add', { atk: 1 }]], 'chariot2 horsebow2 siege3'),
  mongol: civ('Mông Cổ', 'Cung ngựa bắn nhanh hơn 25%, +2 tầm. Kỵ binh đi nhanh hơn 15%.', [['horsebow', 'mul', { wait: 0.75 }], ['horsebow', 'add', { range: 2 }], ['cavalry', 'mul', { speed: 1.15 }]], 'elephant elephant2 hop3 wall3'),
  india: civ('Ấn Độ', 'Voi rẻ hơn 20%, +80 máu. Làm ruộng nhanh hơn 15%.', [['elephant', 'mul', { cost: 0.8 }], ['elephant', 'add', { hp: 80 }], ['farm', 'mul', { v: 1.15 }]], 'chariot2 cavalry3 ballista2'),
  japan: civ('Nhật Bản', 'Lính kiếm đánh nhanh hơn 25%, +2 giáp. Đánh cá nhanh hơn 30%.', [['swordsman', 'mul', { wait: 0.8 }], ['swordsman', 'add', { arm: 2 }], ['fish', 'mul', { v: 1.3 }]], 'elephant elephant2 chariot2 horsebow2'),
};
const banned = (t, techs) => [...techs].some(k => CIVS[k]?.no.includes(t));

// Numbers of a unit, building or kind of work after the owner's people and technologies (a Set or list of both).
export function stats(t, techs) {
  const d = { arm: 0, prc: 0, pop: 1, wait: COOLDOWN, rest: 50, v: WORK[t], ...(UNITS[t] || BUILDINGS[t]) }, group = d.cls || (BUILDINGS[t] ? 'bld' : '');
  const fit = (n, how, v) => (how === 'set' ? v : how === 'add' ? n + v : n * v);
  // Upgrades to a better soldier come first, so armour adds to them in any order of research.
  const fx = [...techs].flatMap(k => (TECHS[k] || CIVS[k]).fx).sort((a, b) => (b[1] === 'set') - (a[1] === 'set'));
  for (const [who, how, values, only] of fx) {
    if (!who.split(' ').some(w => w === t || w === group) || (only === 'melee' && d.range)) continue;
    for (const k in values)
      if (k === 'cost') d.cost = Object.fromEntries(Object.entries(d.cost).map(([g, n]) => [g, Math.round(fit(n, how, values.cost))]));
      else d[k] = fit(d[k], how, values[k]);
  }
  return d;
}

// Price of anything for this player.
export const price = (t, me) => (UNITS[t] || BUILDINGS[t] ? stats(t, me.tech) : item(t, me.age)).cost;

// What a queue entry or button stands for.
export const item = (t, age) => (t === 'age' ? AGES[age + 1] : TECHS[t] || UNITS[t] || BUILDINGS[t]);

export const NOT_OURS = 'Dân tộc này không có';

// Why a player cannot make this thing now; '' when they can.
// done: Set of building types the player has finished. me.tech: Set of researched technologies.
export function refuse(type, me, done) {
  const d = item(type, me.age);
  if (!d) return 'Đã ở đời cao nhất';
  if (TECHS[type] && me.tech.has(type)) return 'Đã nghiên cứu';
  if (banned(type, me.tech)) return NOT_OURS;
  if (d.age > me.age) return 'Cần lên ' + AGES[d.age].name;
  const before = d.tech || (TECHS[type] && d.needs);
  if (before && !me.tech.has(before)) return `Cần "${TECHS[before].name}" ở ${BUILDINGS[TECHS[before].at].name}`;
  if (BUILDINGS[type] && d.needs && !done.has(d.needs)) return 'Cần xây ' + BUILDINGS[d.needs].name;
  if (type === 'age' && [...done].filter(b => BUILDINGS[b].counts && BUILDINGS[b].age === me.age).length < 2)
    return 'Cần 2 loại nhà của đời này (không tính nhà dân, ruộng, tường, chòi)';
  const cost = price(type, me), lack = Object.keys(cost).filter(k => me[k] < cost[k]);
  return lack.length ? 'Thiếu ' + lack.map(k => GOODS[k]).join(', ') : '';
}

// May this building stand here as far as land and water go? water: 1 for each water tile.
export function shoreFits(water, t, x, y) {
  const { w, shore } = BUILDINGS[t];
  let coast = !shore;
  for (let b = y - 1; b <= y + w; b++)
    for (let a = x - 1; a <= x + w; a++) {
      const wet = water[b * N + a], within = a >= x && b >= y && a < x + w && b < y + w;
      if (within && !!wet !== !!shore) return false;
      if (!within && !wet && a >= 0 && b >= 0 && a < N && b < N) coast = true;
    }
  return coast;
}

// Mark every tile this unit or building can see.
export function reveal(grid, e, los = e.l ?? (UNITS[e.t] || BUILDINGS[e.t]).los) {
  const half = (BUILDINGS[e.t]?.w ?? 0) / 2;
  const r = half + (e.p < 1 ? 0.5 : los);
  const cx = e.x + half, cy = e.y + half;
  for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(N, cy + r); y++)
    for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(N, cx + r); x++)
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) grid[y * N + x] = 1;
}
