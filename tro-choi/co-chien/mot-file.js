// Tạo bằng tao-ban-offline.mjs. Không sửa tệp sinh tự động này.
(async () => {
'use strict';
// rules.js: giữ kích thước bản đồ N là liên kết sống dùng chung.
// Game data used by both the server simulation and the browser.

// The map is N x N tiles. Matches differ in size, so whoever works on one calls setSize first.
let N = 72;
const setSize = n => { N = n; };
const sizeFor = (players, map) => (players < 3 ? 72 : players < 5 ? 96 : 120) + (map === 'land' ? 0 : 24);
const TICK = 0.1; // real seconds between server steps
const SPEED = 1.0; // game seconds per real second (classic slow AOE pace)
const POP_MAX = 50;
const QUEUE_MAX = 10;
const CARRY = 10;
const COOLDOWN = 1.5; // game seconds between two blows
const SEATS = 10;
const HIEU = [['Đánh chỗ này', '#ff7054'], ['Giữ chỗ này', '#84e4fc'], ['Cần giúp ở đây', '#ffd34a'], ['Để ý chỗ này', '#ffffff']]; // ra hiệu cho đồng đội
const WILD = 10; // owner number of animals and of artifacts nobody has found
const HOLD = 600; // game seconds to keep a wonder or all artifacts to win
const CARGO = 10; // people on one transport
const NUP = { tc: 15, tower: 5 }; // báo động: mỗi nhà giấu được mấy dân, dân ở trong bắn ra

// f food, w wood, g gold, s stone
const GOODS = { f: 'thức ăn', w: 'gỗ', g: 'vàng', s: 'đá' };

const MODES = {
  normal: { name: 'Thường', stock: { f: 200, w: 200, g: 0, s: 150 } },
  outpost: { name: 'Tiền đồn', stock: { f: 350, w: 300, g: 75, s: 150 } },
  rich: { name: 'Nhiều tài nguyên', stock: { f: 1000, w: 1000, g: 500, s: 500 } },
  death: { name: 'Tử chiến', stock: { f: 20000, w: 20000, g: 10000, s: 5000 } },
  waves: { name: 'Thủ thành', stock: { f: 700, w: 600, g: 150, s: 400 } },
};
// Thủ thành: máy khác đội là giặc, không xây nhà mà kéo quân tới từng đợt. Qua hết các đợt thì thắng.
const WAVE_FIRST = 270; // game seconds before the first wave
const WAVE_GAP = 110; // game seconds between two waves
const WAVES = [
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
const WAVE_SIZE = [0.5, 0.75, 1, 1.35]; // by level of the computer
const MAPS = { land: 'Đất liền', coast: 'Biển giữa', islands: 'Quần đảo', lakes: 'Hồ rải rác' };
const LEVELS = ['Máy dễ', 'Máy khó', 'Máy siêu khó', 'Máy ác mộng'];

const AGES = [
  { name: 'Đời 1 · Đồ Đá' },
  { name: 'Đời 2 · Công Cụ', cost: { f: 500 }, time: 120 },
  { name: 'Đời 3 · Đồ Đồng', cost: { f: 800 }, time: 140 },
  { name: 'Đời 4 · Đồ Sắt', cost: { f: 1000, g: 800 }, time: 160 },
];

// cls: group that technologies improve. arm / prc: armour against blows / against missiles.
// area: everything this close to the target is hit too. near: cannot shoot closer than this.
// pop: room taken in houses. sea: moves on water. tech: must be researched first.
const UNITS = {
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
const BUILDINGS = {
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
const RES = {
  tree: { name: 'Cây', gives: 'w', n: 75 },
  berry: { name: 'Bụi quả', gives: 'f', n: 150 },
  gold: { name: 'Mỏ vàng', gives: 'g', n: 400 },
  stone: { name: 'Mỏ đá', gives: 's', n: 250 },
  meat: { name: 'Thịt', gives: 'f', at: 'm' },
  fish: { name: 'Cá', gives: 'f', at: 'x', n: 250 },
  farm: { name: 'Ruộng', gives: 'f' },
};
const bag = t => RES[t].at || RES[t].gives;

// Goods per game second for each kind of work, and food in a new farm.
const WORK = { tree: 0.45, berry: 0.45, farm: 0.45, meat: 0.45, gold: 0.45, stone: 0.45, fish: 0.6, farmFood: 250 };

// fx: list of [who, how, values]. who: types or groups split by spaces. how: add, mul or set.
const tech = (at, age, name, cost, time, fx, more) => ({ at, age, name, cost, time, fx, ...more });
const TECHS = {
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
const CIVS = {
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
function stats(t, techs) {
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
const price = (t, me) => (UNITS[t] || BUILDINGS[t] ? stats(t, me.tech) : item(t, me.age)).cost;

// What a queue entry or button stands for.
const item = (t, age) => (t === 'age' ? AGES[age + 1] : TECHS[t] || UNITS[t] || BUILDINGS[t]);

const NOT_OURS = 'Dân tộc này không có';

// Why a player cannot make this thing now; '' when they can.
// done: Set of building types the player has finished. me.tech: Set of researched technologies.
function refuse(type, me, done) {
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
function shoreFits(water, t, x, y) {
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
function reveal(grid, e, los = e.l ?? (UNITS[e.t] || BUILDINGS[e.t]).los) {
  const half = (BUILDINGS[e.t]?.w ?? 0) / 2;
  const r = half + (e.p < 1 ? 0.5 : los);
  const cx = e.x + half, cy = e.y + half;
  for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(N, cy + r); y++)
    for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(N, cx + r); x++)
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) grid[y * N + x] = 1;
}
const __cc_rules = { setSize, sizeFor, TICK, SPEED, POP_MAX, QUEUE_MAX, CARRY, COOLDOWN, SEATS, HIEU, WILD, HOLD, CARGO, NUP, GOODS, MODES, WAVE_FIRST, WAVE_GAP, WAVES, WAVE_SIZE, MAPS, LEVELS, AGES, UNITS, BUILDINGS, RES, bag, TECHS, CIVS, stats, price, item, NOT_OURS, refuse, shoreFits, reveal };
const __cc_may_chu = { SERVER: '' }; // Bản file:// chỉ chơi với máy.
const __cc_ai = (() => {
// ai.js
const { UNITS, BUILDINGS, TECHS, WILD, AGES, QUEUE_MAX, CARGO, refuse, shoreFits } = __cc_rules;
// Computer player. It gives the same orders a person could, through Game.command.

// By level: villagers wanted, soldiers in a wave, ticks between two thoughts about money, sides of the army.
const LEVEL = [
  { folk: [10, 13, 16, 18], wave: 6, pause: 6, calm: 5400 },
  { folk: [13, 18, 22, 24], wave: 10, pause: 3, calm: 3000 },
  { folk: [15, 22, 26, 28], wave: 14, pause: 1, calm: 1800 },
  { folk: [16, 24, 28, 30], wave: 18, pause: 1, calm: 900 },
];
// Share of the villagers on each good, by age.
const JOBS = [{ f: 0.6, w: 0.4 }, { f: 0.5, w: 0.35, g: 0.05, s: 0.1 }, { f: 0.45, w: 0.25, g: 0.25, s: 0.05 }, { f: 0.4, w: 0.25, g: 0.3, s: 0.05 }];
const FROM = { f: ['berry', 'meat', 'farm', 'gazelle'], w: ['tree'], g: ['gold'], s: ['stone'] };
const PLAN = [['barracks', 'pit', 'granary'], ['market', 'range', 'stable'], ['gov', 'temple', 'academy', 'siege'], []];

// Giặc trong kiểu Thủ thành: quân nào rảnh thì kéo tới nhà gần nhất, gặp ai trên đường thì đánh.
function raid(g, p) {
  const idle = [...g.units.values()].filter(u => u.o === p && !u.order && UNITS[u.t].atk);
  if (!idle.length) return;
  const lead = idle[0], far = e => Math.hypot(e.x - lead.x, e.y - lead.y);
  const goals = pool => [...pool.values()].filter(e => e.o !== WILD && e.t !== 'wall' && e.t !== 'artifact' && !UNITS[e.t]?.sea && !g.allied(e.o, p));
  const to = [goals(g.blds), goals(g.units)].find(list => list.length)?.reduce((a, b) => (far(a) <= far(b) ? a : b));
  if (!to) return;
  const near = idle.filter(u => Math.hypot(u.x - to.x, u.y - to.y) < 8), rest = idle.filter(u => !near.includes(u));
  if (near.length) g.command(p, { c: 'act', ids: near.map(u => u.id), id: to.id, x: to.x, y: to.y });
  if (rest.length) g.command(p, { c: 'move', ids: rest.map(u => u.id), x: to.x, y: to.y, advance: true, shape: 'line' });
}

// Mỗi ô đất mang số của đảo chứa nó, nước là 0. Nước không đổi trong trận nên chỉ tính một lần.
const isles = new WeakMap();
function islesOf(g) {
  if (isles.has(g.water)) return isles.get(g.water);
  const at = new Int32Array(N * N);
  let n = 0;
  for (let i = 0; i < N * N; i++) {
    if (g.water[i] || at[i]) continue;
    at[i] = ++n;
    for (const todo = [i]; todo.length;) {
      const j = todo.pop(), x = j % N;
      for (const k of [x && j - 1, x < N - 1 && j + 1, j - N, j + N]) if (k !== false && k >= 0 && k < N * N && !g.water[k] && !at[k]) { at[k] = n; todo.push(k); }
    }
  }
  isles.set(g.water, at);
  return at;
}

function think(g, p, level) {
  const me = g.players[p], { folk, wave, pause, calm } = LEVEL[level], siege = g.setup.mode === 'waves'; // thủ thành: xây chòi, cả đội cùng giữ, vẫn để dành lên đời
  if (me.mind.next > g.tick) return;
  me.mind.next = g.tick + pause * 10;
  const order = m => g.command(p, m);
  const units = [...g.units.values()].filter(u => u.o === p), blds = [...g.blds.values()].filter(b => b.o === p);
  const men = units.filter(u => u.t === 'villager' && u.order?.k !== 'hide'); // dân đang làm việc được
  const folks = units.filter(u => u.t === 'villager').length + blds.reduce((n, b) => n + (b.cargo?.length || 0), 0); // kể cả dân đang nấp, để không luyện thừa
  const tc = blds.find(b => b.t === 'tc' && b.p === 1) || blds.find(b => b.t !== 'farm');
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), near = (list, to) => list.reduce((a, b) => (a && dist(a, to) <= dist(b, to) ? a : b), null);
  const can = t => !refuse(t, me, g.finished(p)), have = t => blds.filter(b => b.t === t).length;
  if (!tc) return;

  // ---------- defence ----------
  const army = units.filter(u => u.t !== 'villager' && UNITS[u.t].atk && !UNITS[u.t].sea), navy = units.filter(u => UNITS[u.t].sea && UNITS[u.t].atk);
  const rivals = [...g.units.values(), ...g.blds.values()].filter(e => e.o !== WILD && e.t !== 'artifact' && !g.allied(e.o, p));
  const raid = rivals.filter(e => !e.w && !UNITS[e.t].sea && g.sees(p,e) &&
    (dist(e,tc) < 14 || (level && UNITS[e.t].atk && men.some(u => dist(e,u) < 6))));
  if (raid.length) {
    const threat = e => dist(e,tc) + (UNITS[e.t].atk && e.t !== 'villager' ? 0 : 9);
    const target = raid.sort((a,b) => threat(a)-threat(b))[0];
    const available = army.length ? army : men.filter(u => dist(u,target) < 9 && u.order?.k !== 'build');
    const engaged = available.filter(u => u.order?.k === 'attack' && raid.some(e => e.id === u.order.id)).length;
    const needed = Math.max(0, (army.length ? (siege ? army.length : Math.max(3,raid.length*2)) : 5) - engaged);
    const defenders = available.filter(u => u.order?.k !== 'attack')
      .sort((a,b) => dist(a,target)-dist(b,target))
      .slice(0, needed);
    if (defenders.length) order({ c:'act', ids:defenders.map(u => u.id), id:target.id, x:target.x, y:target.y });
  }


  // Mức cao nhất điều quân trong trận: dồn đòn vào con sắp chết trong tầm, không phí đòn lên con đã đủ người đánh.
  if (level > 2) {
    const foes = rivals.filter(e => !e.w && !UNITS[e.t].sea && g.sees(p, e)), hits = new Map();
    const dmg = (u, e) => { const a = g.st(p, u.t), d = g.st(e.o, e.t); return Math.max(1, a.atk - ((a.range ? d.prc : d.arm) || 0)) + (a.bonus?.[e.t] || a.bonus?.[d.cls] || 0); };
    for (const u of foes.length ? army : []) {
      const reach = Math.max(1.6, (UNITS[u.t].range || 0) + 0.8), list = foes.filter(e => dist(u, e) <= reach && (hits.get(e.id) || 0) < e.hp);
      if (!list.length || UNITS[u.t].cls === 'siege') continue;
      const worth = e => (UNITS[e.t].atk && e.t !== 'villager' ? 1 : 0.4) * g.st(e.o, e.t).atk * dmg(u, e) / e.hp;
      const to = list.reduce((a, b) => (worth(a) >= worth(b) ? a : b));
      hits.set(to.id, (hits.get(to.id) || 0) + dmg(u, to) * 2);
      if (u.order?.id !== to.id) order({ c: 'act', ids: [u.id], id: to.id, x: to.x, y: to.y });
    }
  }

  if (level > 2 && !siege) { // toán đi xa mà gặp quân đông hơn hẳn thì rút về nhà gom thêm
    const suc = list => list.reduce((n, u) => n + Math.sqrt(u.hp * g.st(u.o, u.t).atk), 0), xa = army.filter(u => dist(u, tc) > 18);
    const lead = xa[0], quanh = lead && army.filter(u => dist(u, lead) < 10), dich = lead && rivals.filter(e => (e.w ? e.t === 'tower' : UNITS[e.t].atk && e.t !== 'villager') && !e.w && g.sees(p, e) && dist(e, lead) < 12);
    if (dich?.length && suc(quanh) < suc(dich) * 0.6) { order({ c: 'move', ids: quanh.map(u => u.id), x: tc.x, y: tc.y }); me.mind.lui = g.tick + 300; }
  }
  // Báo động khi giặc sát nhà chính đông hơn quân mình. Giặc đi hẳn hoặc quân mình đủ sức mới cho dân ra, ra sớm là chết hết.
  const giac = level ? raid.filter(e => UNITS[e.t].atk && e.t !== 'villager' && dist(e, tc) < 12).length : 0;
  if (me.chuong ? !giac || tc.t !== 'tc' || army.length > giac * 1.3 : giac > 2 && tc.t === 'tc' && tc.p === 1 && army.length < giac) return order({ c: 'chuong', on: !me.chuong }); // dừng lượt nghĩ này, kẻo phần dưới gọi dân vừa vào nấp ra làm

  // ---------- buildings ----------
  // Nhà ở đây có cắt đôi lối đi không: đi một vòng sát quanh nhà, chỗ trống phải liền một dải.
  const cuts = (x, y, w) => {
    const ring = [];
    for (let i = -1; i < w; i++) ring.push(g.open(x + i, y - 1));
    for (let i = -1; i < w; i++) ring.push(g.open(x + w, y + i));
    for (let i = w; i > -1; i--) ring.push(g.open(x + i, y + w));
    for (let i = w; i > -1; i--) ring.push(g.open(x - 1, y + i));
    return ring.filter((v, i) => v && !ring.at(i - 1)).length > 1;
  };
  // First free place close to a point, with a lane left open around it.
  const site = (t, to, room = t === 'farm' ? 0 : 1) => {
    const w = BUILDINGS[t].w;
    for (let r = 2; r < 16; r++)
      for (let k = 0; k < 8 * r; k++) {
        const a = k < 2 * r ? -r + k : k < 4 * r ? r : k < 6 * r ? r - (k - 4 * r) : -r, b = k < 2 * r ? -r : k < 4 * r ? -r + (k - 2 * r) : k < 6 * r ? r : r - (k - 6 * r);
        const x = Math.floor(to.x) + a, y = Math.floor(to.y) + b;
        let ok = x > 0 && y > 0 && x + w < N && y + w < N && shoreFits(g.water, t, x, y);
        for (let j = y - room; ok && j < y + w + room; j++)
          for (let i = x - room; ok && i < x + w + room; i++) ok = !g.grid[j * N + i] && !!me.seen[j * N + i];
        if (ok && (BUILDINGS[t].shore || t === 'farm' || !cuts(x, y, w))) return { x, y };
      }
    return null;
  };
  const raise = (t, to = tc) => {
    if (!can(t)) return false;
    // Chật quá (đảo nhỏ, rừng dày) thì bỏ lối đi quanh nhà, không thì kẹt mãi ở đời 1.
    const at = site(t, to) || site(t, to, 0), crew = at && near(men.filter(u => u.order?.k !== 'build'), at);
    if (!crew) return to !== tc && raise(t);
    order({ c: 'build', t, ids: [crew.id], ...at });
    return true;
  };
  for (const b of blds.filter(v => v.p < 1 && !men.some(u => u.order?.id === v.id))) { // abandoned foundations
    const u = near(men.filter(v => v.order?.k !== 'build'), b);
    if (u) order({ c: 'act', ids: [u.id], id: b.id, x: b.x, y: b.y });
  }
  const open = blds.filter(b => b.p < 1).length, missing = PLAN.slice(0, me.age + 1).flat().find(t => !have(t) && can(t));
  const known = t => [...g.res.values()].filter(r => r.t === t && me.seen[r.y * N + r.x]);
  if (me.cap - me.pop < 3 + me.age && me.cap < 50 && !blds.some(b => b.t === 'house' && b.p < 1)) raise('house');
  else if (open < 2) {
    const berry = near(known('berry'), tc), wood = near(known('tree'), tc), gold = near(known('gold'), tc);
    const farms = have('farm'), drop = good => blds.filter(b => BUILDINGS[b.t].drop?.includes(good));
    const wet = g.setup.map !== 'land' && !have('dock') && me.seen.reduce((best, v, i) => { const e = { x: i % N, y: Math.floor(i / N) }; return v && g.water[i] && (!best || dist(e, tc) < dist(best, tc)) ? e : best; }, null);
    const distant = (to, good) => to && Math.min(...drop(good).map(b => dist(b, to))) > 7;
    // Chỗ chật (đảo nhỏ) không đặt được nhà này thì thử nhà kế tiếp, khỏi kẹt mãi ở đời 1.
    for (const t of PLAN.slice(0, me.age + 1).flat().filter(t => !have(t) && can(t))) if (raise(t, { granary: berry, pit: wood }[t] || tc)) return;
    if (wet && raise('dock', wet)) return;
    if (farms < Math.ceil(folks * JOBS[me.age].f) - (berry ? 5 : 0) && raise('farm', blds.find(b => b.t === 'granary') || tc)) return;
    if (siege && have('tower') < 2 + level * 2 && raise('tower')) return;
    if (distant(wood, 'w')) raise('pit', wood);
    else if (me.age && distant(gold, 'g')) raise('pit', gold);
    else if (me.age && me.w > 400 && have('barracks') < 2 + level) raise('barracks');
    else if (level >= 2 && me.age === 3 && can('wonder') && me.f > 1500) raise('wonder');
  }

  // ---------- villagers ----------
  const jobs = !me.age ? JOBS[0] : siege ? { ...JOBS[me.age], s: 0.2 } // cần đá xây chòi
    : level && me.s >= 60 && me.age < 3 ? { ...JOBS[me.age], s: 0 } : JOBS[me.age]; // không xây chòi thì đá chỉ để ném, đừng phí dân đào
  const share = Object.fromEntries(Object.entries(jobs).map(([k, v]) => [k, me[k] > 700 ? v / 4 : v])), busy = { f: 0, w: 0, g: 0, s: 0 };
  for (const u of men) for (const k in FROM) if (u.order?.k === 'gather' && FROM[k].includes(u.order.t)) busy[k]++;
  for (const u of men) if (u.order?.prey) busy.f++;
  const taken = new Set(men.map(u => u.order?.id));
  const send = u => {
    for (const k of Object.keys(share).sort((a, b) => busy[a] / share[a] - busy[b] / share[b])) {
      const spots = FROM[k].flatMap(t => (t === 'farm' ? blds.filter(b => b.t === 'farm' && b.p === 1 && !taken.has(b.id)) 
        : t === 'gazelle' ? [...g.units.values()].filter(a => a.t === t && g.sees(p, a) && !me.age) : known(t)));
      const to = near(spots.filter(s => dist(s, tc) < 30), u);
      if (!to) continue;
      order({ c: 'act', ids: [u.id], id: to.id, x: to.x, y: to.y });
      taken.add(to.id);
      busy[k]++;
      return;
    }
  };
  for (const u of men.filter(v => !v.order)) send(u);
  // Once in a while move one worker from the fullest job to the emptiest.
  if (g.tick % 200 < pause * 10 && men.length > 6) {
    const over = Object.keys(busy).sort((a, b) => busy[b] - (share[b] || 0) * men.length - busy[a] + (share[a] || 0) * men.length)[0];
    const u = men.find(v => v.order?.k === 'gather' && FROM[over].includes(v.order.t) && v.cn < 2);
    if (u) send(u);
  }

  // ---------- money: market exchange, villagers, next age, upgrades and soldiers ----------
  const hasMarket = g.finished(p).has('market');
  if (hasMarket) {
    const buyCost = me.tech.has('gold2') ? 100 : 130;
    if (me.g < 150 && me.f > 600) order({ c: 'trade', side: 'sell', k: 'f' });
    else if (me.g < 150 && me.w > 600) order({ c: 'trade', side: 'sell', k: 'w' });
    else if (AGES[me.age + 1] && me.f < (AGES[me.age + 1].cost.f || 0) && me.g >= buyCost + 200) order({ c: 'trade', side: 'buy', k: 'f' });
  }
  const overseas = g.setup.map === 'islands' && !siege, boats = units.filter(u => u.t === 'transport'), load = Math.min(wave, 8); // load: đủ chừng này lính thì thuyền đi
  const done = blds.filter(b => b.p === 1 && b.queue.length < (level ? 2 : 1) && b.queue.length < QUEUE_MAX);
  const ageing = blds.some(b => b.queue.includes('age')), aim = AGES[me.age + 1];
  const saving = aim && !ageing && !missing && folks >= folk[me.age] * 0.7 && me.age < 1 + level;
  for (const b of done) {
    const queued = blds.flatMap(v => v.queue);
    if (b.t === 'tc' && !ageing) {
      if (folks >= folk[me.age] * 0.7 && me.age < 2 + level && can('age')) { order({ c: 'train', id: b.id, t: 'age' }); continue; }
      if (folks < folk[me.age] && !me.chuong && can('villager') && !b.queue.length) { order({ c: 'train', id: b.id, t: 'villager' }); continue; }
    }
    if (b.t === 'dock' && overseas && army.length >= load && boats.length + queued.filter(t => t === 'transport').length < Math.ceil(wave / CARGO) && can('transport')) { order({ c: 'train', id: b.id, t: 'transport' }); continue; }
    // Để dành lên đời, nhưng máy giỏi vẫn giữ một toán lính để không bị đánh úp lúc đang nghèo.
    if (saving && (siege ? army.length > 8 : !raid.length && !(level > 1 && me.age && army.length < 4 + 2 * level))) continue;
    const tech = Object.keys(TECHS).find(t => !(level && !siege && /^(tower|wall|stone)\d/.test(t)) && TECHS[t].at === b.t && can(t) && Object.entries(TECHS[t].cost).every(([k, n]) => me[k] > n * (3 - level * 0.5)));
    if (tech && (level || g.rnd(4) === 0)) { order({ c: 'train', id: b.id, t: tech }); continue; }
    const fish = units.filter(u => u.t === 'fishboat').length;
    const kinds = Object.keys(UNITS).filter(t => UNITS[t].from === b.t && can(t) && (t === 'fishboat' ? fish < 3 : UNITS[t].atk && t !== 'villager' && t !== 'scout' && !(overseas && UNITS[t].sea && navy.length > 2)));
    // The last kinds are the strongest.
    const cap = me.age ? 50 : raid.length ? 8 : 2;
    // Quần đảo: chừa dân số cho 3 thuyền cá, 2 thuyền chở quân, không thì thuyền kẹt mãi trong hàng chờ.
    const full = overseas ? army.length + navy.length + queued.filter(t => UNITS[t]?.atk && t !== 'villager').length >= 45 - folk[me.age] : army.length + navy.length >= 50 - folk[me.age];
    if (kinds.length && army.length < cap && !full) order({ c: 'train', id: b.id, t: level > 2 ? kinds.at(-1) : kinds[Math.max(g.rnd(kinds.length), g.rnd(kinds.length))] });
  }

  // ---------- fishing and attacks ----------
  for (const u of units.filter(v => v.t === 'fishboat' && !v.order)) {
    const to = near(known('fish'), u);
    if (to) order({ c: 'act', ids: [u.id], id: to.id, x: to.x, y: to.y });
  }
  const go = (list, size) => {
    const idle = list.filter(u => !u.order);
    if (level > 1 && size === wave) size = Math.min(wave, 6 + 2 * me.age); // đời thấp thì đánh sớm bằng toán nhỏ, đừng ngồi chờ đủ quân
    if (idle.length < size || g.tick < calm) return;
    const to = near(rivals.filter(e => e.w && e.t !== 'wall'), idle[0]) || near(rivals, idle[0]);
    if (!to) return;
    if (level && list === army) {
      // Keep the closest troops home. Advance in formation and engage along the way.
      const reserve = Math.min(level * 2, Math.floor(army.length / 4));
      const squad = idle.sort((a,b) => dist(a,tc)-dist(b,tc)).slice(reserve);
      if (!squad.length) return;
      const slow = squad.some(u => u.t === 'catapult');
      order({ c:'move', ids:squad.map(u => u.id), x:to.x, y:to.y,
        advance:true, shape:slow ? 'loose' : 'line' });
    } else order({ c:'act', ids:idle.map(u => u.id), id:to.id, x:to.x, y:to.y });
  };
  // Quần đảo: lính có địch trên cùng đảo thì đánh, còn lại xuống thuyền sang đổ bộ cạnh nhà địch gần nhất.
  const ferry = () => {
    const isle = islesOf(g), on = u => isle[Math.floor(u.y) * N + Math.floor(u.x)], groups = new Map(), homes = rivals.filter(e => e.w && e.t !== 'wall');
    const shares = (e, n) => { for (let y = Math.floor(e.y) - 1; y <= e.y + (e.w || 0); y++) for (let x = Math.floor(e.x) - 1; x <= e.x + (e.w || 0); x++) if (isle[y * N + x] === n) return true; };
    for (const u of army.filter(v => !v.order)) groups.set(on(u), [...(groups.get(on(u)) || []), u]);
    for (const [n, list] of groups) {
      const to = near(homes.filter(e => shares(e, n)), list[0]) || near(rivals.filter(e => shares(e, n)), list[0]);
      if (to) { order({ c: 'move', ids: list.map(u => u.id), x: to.x, y: to.y, advance: true, shape: 'line' }); groups.delete(n); }
      else if (n === on(tc)) list.sort((a, b) => dist(a, tc) - dist(b, tc)).splice(0, Math.min(level * 2, Math.floor(army.length / 4))); // để lại quân giữ nhà
    }
    for (const s of boats.filter(v => !v.order && !army.some(u => u.order?.k === 'board' && u.order.id === v.id))) {
      const to = near(homes.filter(e => e.t !== 'dock'), s) || near(rivals.filter(e => !UNITS[e.t]?.sea && e.t !== 'dock'), s), room = CARGO - s.cargo.length;
      if (s.cargo.length >= load / 2) { if (to) order({ c: 'move', ids: [s.id], x: to.x, y: to.y }); continue; }
      const crew = [...groups.values()].find(list => list.length >= load - s.cargo.length);
      if (crew && !raid.length && g.tick >= calm) order({ c: 'act', ids: crew.splice(0, room).map(u => u.id), id: s.id, x: s.x, y: s.y });
    }
  };
  if (overseas) ferry();
  else if (!raid.length && !siege && !(me.mind.lui > g.tick)) go(army, !rivals.some(e => !e.w) ? 1 : me.mind.out ? 3 : wave);
  me.mind.out = army.filter(u => u.order?.k === 'attack').length >= wave / 2;
  go(navy, 3);
}
return { raid, think };
})();
const __cc_sim = (() => {
// sim.js
const { setSize, sizeFor, TICK, SPEED, POP_MAX, QUEUE_MAX, CARRY, CARGO, NUP, COOLDOWN, HOLD, WILD, GOODS, MODES, WAVES, WAVE_FIRST, WAVE_GAP, WAVE_SIZE, UNITS, BUILDINGS, TECHS, RES, bag, stats, item, price, refuse, shoreFits, reveal } = __cc_rules;
const { think, raid } = __cc_ai;
// One match. The server owns the only real copy; browsers just draw what view() sends them.

const STANCES = new Set(['active','hold','passive']);
const TOUCH = 0.8; // how close hands and clubs must be, in tiles
const SPEAR = 3; // how far villagers throw spears when hunting
// Half of the room a unit takes; people take 0.28.
const BIG = { cavalry: 0.42, scout: 0.42, horsebow: 0.42, chariot: 0.5, chariotbow: 0.5, elephant: 0.6, wildelephant: 0.5, catapult: 0.5, ballista: 0.45, artifact: 0.4, fishboat: 0.6, tradeboat: 0.7, transport: 0.8, galley: 0.7, fireship: 0.7, catship: 0.8 };
const WORK = { tree: 2, gold: 3, stone: 3, berry: 4, farm: 4, meat: 4, fish: 4 }; // animation sent to browsers; 0 idle, 1 walk, 5 build, 6 fight

const afloat = u => !!UNITS[u.t]?.sea;
const idx = (x, y) => Math.floor(y) * N + Math.floor(x);
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
// Distance from a point to the edge of a square thing (units have w = 0).
const gap = (px, py, e) => Math.hypot(Math.max(e.x - px, 0, px - e.x - e.w), Math.max(e.y - py, 0, py - e.y - e.w));

function nearest(list, x, y, ok, max = Infinity) {
  let best = null;
  for (const e of list) {
    const d = gap(x, y, e);
    if (d <= max && ok(e)) { best = e; max = d; }
  }
  return best;
}

// Binary min-heap of tile numbers.
class Heap {
  a = [];
  push(i, cost) {
    const a = this.a;
    let k = a.push([cost, i]) - 1;
    for (let up; k && a[up = (k - 1) >> 1][0] > a[k][0]; k = up) [a[up], a[k]] = [a[k], a[up]];
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let k = 0, c; (c = 2 * k + 1) < a.length; k = c) {
        if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++;
        if (a[k][0] <= a[c][0]) break;
        [a[k], a[c]] = [a[c], a[k]];
      }
    }
    return top[1];
  }
}

class Game {
  // A whole match as bytes. Only for files this server wrote itself.
  save() { return structuredClone({ ...this }); }
  static load(data) { return Object.assign(Object.create(Game.prototype), structuredClone(data)); }

  // players: [{ name, civ, team, ai }], ai: level 0-2 for a computer player.
  constructor({ players = [{}, {}], mode = 'normal', map = 'land', age = 0, dot = WAVES.length, seed = Math.floor(Math.random() * 2 ** 31) } = {}) {
    this.setup = { players: players.map((p, i) => ({ name: 'Người ' + (i + 1), civ: '', team: i, ...p })), mode, map, age, dot, seed };
    if (mode === 'waves') { // máy đứng khác đội với mọi người chơi là giặc. Giặc chung một phe, bên giữ làng cũng chung một phe
      const sides = new Set(this.setup.players.filter(p => !(p.ai >= 0)).map(p => p.team)), foes = this.setup.players.filter(p => p.ai >= 0 && !sides.has(p.team));
      for (const p of foes) Object.assign(p, { horde: true, team: foes[0].team, name: 'Giặc' });
      const lang = this.setup.players.filter(p => !p.horde);
      for (const p of lang) p.team = lang[0].team;
    }
    this.size = sizeFor(players.length, map);
    this.seed = seed;
    setSize(this.size);
    do this.deal(); while (!this.linked());
    this.look();
  }

  // Random numbers come from the seed only, so a match can be played again from its orders.
  rand() {
    this.seed = (this.seed + 0x6d2b79f5) | 0;
    let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  }
  rnd(n) { return Math.floor(this.rand() * n); }

  // ---------- map ----------

  deal() {
    const { players, mode, map, age } = this.setup, n = players.length, mid = (N - 1) / 2, rnd = k => this.rnd(k);
    this.nextId = 1;
    this.units = new Map();
    this.blds = new Map();
    this.res = new Map();
    this.grid = new Int32Array(N * N); // id of the building or resource on each tile, 0 = empty
    this.water = new Uint8Array(N * N);
    this.wall = new Uint8Array(N * N); // 1 = nobody can walk here
    this.reef = new Uint8Array(N * N).fill(1); // 1 = no ship can sail here
    this.events = [];
    this.tick = 0;
    this.winner = null; // winning team
    this.relicTeam = null; // team holding every artifact, since tick relicAt
    this.relicAt = 0;
    this.wave = 0; // đợt giặc đã tới, chỉ dùng cho Thủ thành
    this.players = players.map(({ civ, team, horde }) => ({
      ...MODES[mode].stock, age, team, pop: 0, cap: 0, out: false, kills: 0, lost: 0, got: 0, horde, gieo: true, chuong: false,
      tech: new Set(civ ? [civ] : []), stats: new Map(), mind: {},
      vis: new Uint8Array(N * N), seen: new Uint8Array(N * N), known: new Map(),
    }));

    // Everything is placed once for each player, turned around the middle of the map, so all sides are equal.
    const spin = (x, y, i, c = mid) => {
      const a = (i * 2 * Math.PI) / n, cos = Math.cos(a), sin = Math.sin(a);
      return [c + (x - c) * cos - (y - c) * sin, c + (x - c) * sin + (y - c) * cos];
    };
    const tile = (x, y, i) => spin(x, y, i).map(Math.round);
    const far = N / 2 - 12, turn = this.rand() * 2 * Math.PI;
    const cx = Math.round(N / 2 + far * Math.cos(turn)), cy = Math.round(N / 2 + far * Math.sin(turn));
    const homes = players.map((_, i) => tile(cx, cy, i));
    const home = (x, y) => Math.min(...homes.map(([a, b]) => Math.hypot(x - a, y - b)));
    // Hồ rải rác: vài hồ tròn, tránh xa nhà để đường bộ vẫn nối các bên.
    const lakes = [];
    for (let k = 0; map === 'lakes' && k < 60 && lakes.length < 3 + n; k++) {
      const a = 8 + this.rand() * (N - 16), b = 8 + this.rand() * (N - 16), r = 3 + this.rand() * 4;
      if (home(a, b) > r + 14 && lakes.every(([c, d, s]) => Math.hypot(a - c, b - d) > r + s + 6)) lakes.push([a, b, r]);
    }
    const sea = (x, y) => {
      const d = Math.hypot(x - mid, y - mid), wave = Math.cos(Math.atan2(y - mid, x - mid) * n * 2 - turn * n * 2);
      if (map === 'coast') return d < far - 13 + wave * 1.5;
      if (map === 'lakes') return lakes.some(([a, b, r]) => Math.hypot(x - a, y - b) < r + wave * .8);
      return map === 'islands' && home(x, y) > 15 + wave && d > Math.min(11, far - 21) + wave;
    };
    for (let i = 0; i < N * N; i++) if (sea(i % N, Math.floor(i / N))) { this.water[i] = this.wall[i] = 1; this.reef[i] = 0; }

    const clump = (t, x, y, k) => {
      const edge = [[Math.round(x), Math.round(y)]];
      while (k && edge.length) {
        const [a, b] = edge.splice(rnd(edge.length), 1)[0];
        if (a < 1 || b < 1 || a > N - 2 || b > N - 2 || this.grid[idx(a, b)] || home(a, b) < 5 || !!this.water[idx(a, b)] !== (t === 'fish')) continue;
        for (let i = 0; i < n; i++) {
          const [u, v] = tile(a, b, i);
          if (u < 1 || v < 1 || u > N - 2 || v > N - 2 || this.grid[idx(u, v)] || !!this.water[idx(u, v)] !== (t === 'fish')) continue;
          const r = { id: this.nextId++, t, x: u, y: v, w: 1, n: RES[t].n };
          this.res.set(r.id, r);
          this.grid[idx(u, v)] = r.id;
          if (t !== 'fish') this.wall[idx(u, v)] = 1;
        }
        k--;
        edge.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
      }
    };
    const start = this.rand() * 2 * Math.PI;
    [['berry', 7, 8], ['tree', 10, 30], ['gold', 9, 5], ['stone', 9, 4], ['tree', 10, 30]].forEach(([t, r, n], i) => {
      const a = start + (i * 2 * Math.PI) / 5;
      clump(t, cx + r * Math.cos(a), cy + r * Math.sin(a), n);
      clump('tree', cx + 6 * Math.cos(a + 0.6), cy + 6 * Math.sin(a + 0.6), 1);
    });
    // More of everything in between, on land or in the water, away from the homes.
    const spot = (wet, near, most, round) => {
      for (let i = 0; i < 4000; i++) {
        const x = rnd(N - 4) + 2, y = rnd(N - 4) + 2, d = home(x, y);
        if (d >= near && d <= most && !!this.water[idx(x, y)] === wet && !this.grid[idx(x, y)] && (!round || Math.hypot(x - mid, y - mid) < N / 2 - 3)) return [x, y];
      }
      return null;
    };
    const more = Math.max(1, Math.round((N / 72) ** 2 * (2 / n))), near = map === 'islands' ? 8 : 15;
    for (let k = 0; k < more; k++)
      for (const [t, c] of [['gold', 5], ['stone', 4], ['berry', 8], ...Array(map === 'land' ? 9 : 5).fill(['tree', 40]), ...Array(5).fill(['fish', 3])]) {
        const at = spot(t === 'fish', t === 'fish' ? 5 : near, 999, t !== 'tree');
        if (at) clump(t, ...at, c);
      }

    this.camps = homes; // chỗ giặc kéo ra trong Thủ thành
    homes.forEach(([x, y], o) => {
      const tc = this.raise(o, 'tc', x - 1, y - 1);
      tc.p = 1;
      tc.hp = this.st(o, 'tc').hp;
      if (mode === 'outpost') {
        // The four tiles to the west are inside the clear starting area.
        const house = this.raise(o, 'house', x - 4, y - 1);
        house.p = 1;
        house.hp = this.st(o, 'house').hp;
        ['clubman', 'clubman', 'bowman', 'scout'].forEach((type, i) => this.spawn(o, type, tc, i + 3));
      }
      if (this.players[o].horde) return;
      if (mode === 'waves') {
        for (const [t, a, b] of [['house', x - 4, y - 1], ['house', x - 1, y + 3], ['tower', x + 3, y - 1]]) {
          const b1 = this.raise(o, t, a, b);
          b1.p = 1;
          b1.hp = this.st(o, t).hp;
        }
        ['clubman', 'clubman', 'clubman', 'bowman', 'villager', 'villager', 'villager'].forEach((type, i) => this.spawn(o, type, tc, i + 3));
      }
      for (let i = 0; i < 3; i++) this.spawn(o, 'villager', tc, i);
    });
    // Herds near the homes, dangerous animals and artifacts further out.
    for (const [t, c, from, to] of [['gazelle', 4, 8, 13], ['gazelle', 4, near, 99], ['wildelephant', 1, map === 'islands' ? 9 : 13, 20], ['lion', 1, 16, 99], ['lion', 1, 16, 99], ['artifact', 1, near, 99]]) {
      const at = spot(false, from, to, true);
      for (let i = 0; i < c && at; i++) {
        const [a, b] = this.beside({ x: at[0], y: at[1], w: 1 }, i);
        for (let j = 0; j < n; j++) {
          const [x, y] = spin(a, b, j, N / 2);
          if (this.open(x, y)) this.born(WILD, t, x, y);
        }
      }
    }
  }

  // Can all sides reach each other on foot? On islands they never can.
  linked() {
    if (this.setup.map === 'islands') return true;
    const tcs = [...this.blds.values()], u = this.units.values().next().value;
    return tcs.every(b => { const end = this.findPath(u, b, TOUCH).at(-1) || [u.x, u.y]; return gap(...end, b) <= TOUCH; });
  }

  // ---------- things ----------

  get(id) { return this.units.get(id) || this.blds.get(id) || this.res.get(id); }
  open(x, y, sea) { return inside(x, y) && !(sea ? this.reef : this.wall)[idx(x, y)]; }
  allied(a, b) { return a === b || (a !== WILD && b !== WILD && this.players[a].team === this.players[b].team); }

  fill(b, id) {
    for (let y = b.y; y < b.y + b.w; y++)
      for (let x = b.x; x < b.x + b.w; x++) {
        const i = idx(x, y);
        this.grid[i] = id;
        this.wall[i] = this.water[i] || (id && b.t !== 'farm') ? 1 : 0;
        this.reef[i] = !this.water[i] || (id && b.t !== 'fish') ? 1 : 0;
      }
  }

  raise(o, t, x, y) {
    const b = { id: this.nextId++, o, t, x, y, w: BUILDINGS[t].w, hp: 1, p: 0, queue: [], qt: 0, cd: 0 };
    if (t === 'farm') b.n = this.st(o, 'farmFood').v;
    this.blds.set(b.id, b);
    this.fill(b, b.id);
    if (t !== 'farm') for (const u of this.units.values()) if (gap(u.x, u.y, b) === 0) [u.x, u.y] = this.beside(b, 0, afloat(u));
    return b;
  }

  // Open tiles around a building, front side first.
  beside(b, skip = 0, sea = false) {
    for (let r = 1; r < N; r++) {
      const ring = [];
      for (let y = b.y - r; y < b.y + b.w + r; y++)
        for (let x = b.x - r; x < b.x + b.w + r; x++)
          if ((x === b.x - r || y === b.y - r || x === b.x + b.w + r - 1 || y === b.y + b.w + r - 1) && this.open(x, y, sea)) ring.push([x + 0.5, y + 0.5]);
      ring.sort((p, q) => q[0] + q[1] - p[0] - p[1]);
      if (ring.length) return ring[skip % ring.length];
    }
    return [b.x + b.w / 2, b.y + b.w / 2];
  }

  spawn(o, t, b, skip) {
    const u = this.born(o, t, ...this.beside(b, skip, UNITS[t].sea));
    if (b.rally) {
      const { x, y, id } = b.rally;
      const source = this.res.get(id);
      if (source && (source.t === 'fish' ? t === 'fishboat' : t === 'villager')) {
        this.give(u, { k: 'gather', id, t: source.t, x: source.x, y: source.y });
      } else this.march([u], x, y);
    }
    return u;
  }

  born(o, t, x, y) {
    const u = { id: this.nextId++, o, t, x, y, w: 0, hp: this.st(o, t).hp, order: null, path: null, gx: 0, gy: 0, cd: 0, nap: 0, ck: '', cn: 0, bag: '', rest: 0, act: 0, f: 1, cargo: [] };
    this.units.set(u.id, u);
    return u;
  }

  // Numbers of this type for this player, technologies included.
  st(o, t) {
    const me = this.players[o];
    if (!me) return stats(t, []);
    if (!me.stats.has(t)) me.stats.set(t, stats(t, me.tech));
    return me.stats.get(t);
  }

  learn(p, t) {
    const me = this.players[p], all = [...this.units.values(), ...this.blds.values()].filter(e => e.o === p && !(e.p < 1));
    const before = all.map(e => this.st(p, e.t).hp);
    me.tech.add(t);
    me.stats.clear();
    all.forEach((e, i) => { e.hp += this.st(p, e.t).hp - before[i]; });
  }

  remove(e) {
    const meat = UNITS[e.t]?.meat;
    if (meat) {
      const id = this.nextId++;
      this.res.set(id, { id, t: 'meat', x: Math.floor(e.x), y: Math.floor(e.y), w: 1, n: meat });
    }
    if (this.units.delete(e.id) || this.blds.delete(e.id)) this.events.push({ k: 'die', t: e.t, o: e.o, x: e.x, y: e.y, f: e.f });
    else this.res.delete(e.id);
    if (e.w && e.t !== 'meat') this.fill(e, 0); // meat lies on the ground and blocks nothing
    this.raNgoai(e);
  }

  // Dân nấp trong nhà ra ngoài và làm tiếp việc cũ.
  raNgoai(b) {
    if (!b.w || !b.cargo) return;
    b.cargo.forEach((u, i) => { [u.x, u.y] = this.beside(b, i); this.units.set(u.id, u); this.give(u, u.order.truoc); });
    delete b.cargo;
  }

  sees(p, e) {
    for (let y = Math.floor(e.y); y < e.y + (e.w || 0.01); y++)
      for (let x = Math.floor(e.x); x < e.x + (e.w || 0.01); x++) if (this.players[p].vis[idx(x, y)]) return true;
    return false;
  }

  look() {
    for (const p of this.players) p.vis.fill(0);
    for (const pool of [this.units, this.blds]) for (const e of pool.values()) if (e.o !== WILD) reveal(this.players[e.o].vis, e, this.st(e.o, e.t).los);
    // Allies see what any of them sees.
    const teams = new Map();
    for (const p of this.players) {
      const all = teams.get(p.team);
      if (all) p.vis.forEach((v, i) => { if (v) all[i] = 1; });
      else teams.set(p.team, p.vis);
    }
    for (const p of this.players) if (teams.get(p.team) !== p.vis) p.vis.set(teams.get(p.team));
    for (const p of this.players) p.vis.forEach((v, i) => { if (v) p.seen[i] = 1; });
  }

  finished(p) {
    return new Set([...this.blds.values()].filter(b => b.o === p && b.p === 1).map(b => b.t));
  }

  pay(p, cost, sign = -1) {
    for (const k in cost) this.players[p][k] += sign * cost[k];
  }

  // ---------- walking ----------

  // A* over tiles. Returns points to walk through, ending as close to the goal as it is possible to get.
  // Bến: chỗ bờ trống (bờ thường kín cây) đi bộ được từ `from`, gần `to` nhất. Trả về ô đất và ô biển cạnh nhau.
  pier(from, to) {
    const seen = new Uint8Array(N * N), todo = [], edge = from.w ? 1 : 0;
    const add = (x, y) => { if (this.open(x, y) && !seen[idx(x, y)]) { seen[idx(x, y)] = 1; todo.push([x, y]); } };
    for (let y = Math.floor(from.y) - edge; y <= from.y + (from.w || 0); y++) for (let x = Math.floor(from.x) - edge; x <= from.x + (from.w || 0); x++) add(x, y);
    let best = null;
    while (todo.length) {
      const [x, y] = todo.pop();
      for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (!this.open(a, b, true)) { add(a, b); continue; }
        const d = Math.hypot(a + 0.5 - to.x, b + 0.5 - to.y);
        if (!best || d < best.d) best = { d, shore: [x, y], sea: [a, b] };
      }
    }
    return best;
  }

  findPath(u, goal, reach) {
    const start = idx(u.x, u.y), cost = new Float64Array(N * N).fill(Infinity), from = new Int32Array(N * N).fill(-1);
    const done = new Uint8Array(N * N), heap = new Heap(), sea = afloat(u);
    const mid = i => [(i % N) + 0.5, Math.floor(i / N) + 0.5];
    const left = i => Math.max(0, gap(...mid(i), goal) - reach);
    let best = start, bestLeft = left(start), tired = 0;
    cost[start] = 0;
    heap.push(start, bestLeft);
    // shortcut: gives up after 6000 tiles without getting closer, raise it if units get lost behind huge lakes
    while (heap.a.length && bestLeft && tired++ < 6000) {
      const i = heap.pop();
      if (done[i]) continue;
      done[i] = 1;
      const l = left(i), [x, y] = mid(i);
      if (l < bestLeft) { best = i; bestLeft = l; tired = 0; }
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (!(dx || dy) || !this.open(x + dx, y + dy, sea)) continue;
          if (dx && dy && !(this.open(x + dx, y, sea) && this.open(x, y + dy, sea))) continue;
          const j = idx(x + dx, y + dy), c = cost[i] + (dx && dy ? Math.SQRT2 : 1);
          if (c < cost[j]) { cost[j] = c; from[j] = i; heap.push(j, c + left(j)); }
        }
    }
    if (best === start) return bestLeft ? [] : [mid(start)];
    const tiles = [];
    for (let i = best; i !== start; i = from[i]) tiles.unshift(mid(i));
    // Keep only the corners.
    const path = [];
    let at = [u.x, u.y];
    tiles.forEach((p, i) => {
      const next = tiles[i + 1];
      if (!next || !this.clear(at, next, sea)) path.push(at = p);
    });
    return path;
  }

  clear([ax, ay], [bx, by], sea) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.2);
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n;
      for (const [dx, dy] of [[0.3, 0.3], [0.3, -0.3], [-0.3, 0.3], [-0.3, -0.3]]) if (!this.open(x + dx, y + dy, sea)) return false;
    }
    return true;
  }

  // 1: within reach of the goal. 0: on the way. -1: cannot get there.
  walk(u, goal, reach, dt) {
    if (gap(u.x, u.y, goal) <= reach) { u.path = null; return 1; }
    if (!u.path || Math.hypot(goal.x - u.gx, goal.y - u.gy) > 1) {
      u.path = this.findPath(u, goal, reach);
      u.gx = goal.x;
      u.gy = goal.y;
    }
    for (let move = this.st(u.o, u.t).speed * dt; move > 0 && u.path.length;) {
      const [x, y] = u.path[0], d = Math.hypot(x - u.x, y - u.y), k = d > move ? move / d : 1;
      const nx = u.x + (x - u.x) * k, ny = u.y + (y - u.y) * k;
      if (!this.open(nx, ny, afloat(u)) && this.open(u.x, u.y, afloat(u))) { u.path = null; return 0; } // something was built in the way
      this.face(u, x, y);
      u.act = 1;
      u.x = nx;
      u.y = ny;
      move -= d;
      if (k === 1) u.path.shift();
    }
    if (u.path.length) return 0;
    u.path = null;
    return gap(u.x, u.y, goal) <= reach ? 1 : -1;
  }

  face(u, x, y) {
    const side = x - u.x - (y - u.y); // left or right on the isometric screen
    if (Math.abs(side) > 0.05) u.f = Math.sign(side);
  }

  // Push overlapping units apart, but never push a worker or fighter out of reach of the target.
  spread() {
    const all = [...this.units.values()], half = u => BIG[u.t] || 0.28;
    const shove = (u, dx, dy) => {
      const x = u.x + dx, y = u.y + dy, t = u.act > 1 && this.get(u.order?.id);
      if (!this.open(x, y, afloat(u)) || (t && gap(x, y, t) > (t.t === 'farm' ? 0 : u.order.reach || TOUCH))) return;
      u.x = x;
      u.y = y;
    };
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        let dx = all[j].x - all[i].x, dy = all[j].y - all[i].y;
        const room = half(all[i]) + half(all[j]);
        if (afloat(all[i]) !== afloat(all[j])) continue;
        if (Math.abs(dx) > room || Math.abs(dy) > room) continue;
        if (!dx && !dy) { dx = this.rand() - 0.5; dy = this.rand() - 0.5; }
        const d = Math.hypot(dx, dy), k = Math.min(0.06, Math.max(0, room - d) / 2) / d;
        shove(all[i], -dx * k, -dy * k);
        shove(all[j], dx * k, dy * k);
      }
  }

  // ---------- orders: each method runs one step of that order ----------

  give(u, order) {
    u.order = order;
    u.path = null;
  }

  move(u, o, dt) {
    const arrived = this.walk(u, o, 0.05, dt);
    if (!arrived) return;
    if (o.patrol && arrived > 0) {
      const [x, y] = o.patrol;
      return this.give(u, { ...o, x, y, patrol: [o.x,o.y], w: 0 });
    }
    const next = o.pending?.shift();
    if (next && o.pending.length) next.pending = o.pending;
    this.give(u, next || null);
  }

  attack(u, o, dt) {
    const t = this.get(o.id), d = this.st(u.o, u.t), prey = t?.o === WILD && u.t === 'villager';
    if (!t && o.prey) { // the animal is down: fetch its meat
      const m = this.source(u, 'meat', u.x, u.y);
      return this.give(u, m && { k: 'gather', id: m.id, t: 'meat', x: m.x, y: m.y });
    }
    if (!t || t.t === 'artifact' || this.allied(t.o, u.o) || (u.o !== WILD && !t.w && !this.sees(u.o, t))) return this.give(u, null);
    o.reach = prey ? SPEAR : d.range || TOUCH;
    // Giữ vị trí: bỏ mục tiêu ra khỏi tầm, không tự chạy đuổi.
    if (o.stand && gap(u.x,u.y,t) > o.reach) return this.give(u,null);
    const r = this.walk(u, t, o.reach, dt);
    if (r < 0 && (o.fails = (o.fails || 0) + 1) > 3) {
      u.nap = this.tick + 30;
      return this.give(u, null);
    }
    if (r < 1) return;
    if (gap(u.x, u.y, t) < d.near) { // too close for this machine
      if (o.auto) { u.nap = this.tick + 10; this.give(u, null); }
      return;
    }
    u.act = 6;
    this.face(u, t.x + t.w / 2, t.y + t.w / 2);
    this.strike(u, t, prey ? { ...d, range: SPEAR } : d);
  }

  strike(from, t, d) {
    if (from.cd > 0) return;
    from.cd = d.wait || COOLDOWN;
    const x = t.x + t.w / 2, y = t.y + t.w / 2;
    if (d.range) this.events.push({ k: 'shot', x: from.x + from.w / 2, y: from.y + from.w / 2, tx: x, ty: y, h: from.w, rock: from.t === 'catapult' });
    const near = d.area ? [...this.units.values(), ...this.blds.values()].filter(e => e !== t && !this.allied(e.o, from.o) && gap(x, y, e) <= d.area) : [];
    for (const e of [t, ...near]) this.hurt(e, from, d);
  }

  hurt(t, from, d) {
    const own = this.st(t.o, t.t);
    if (t.t === 'artifact') return;
    t.hp -= Math.max(1, d.atk - (d.range ? own.prc : own.arm)) + (d.bonus?.[t.t] || d.bonus?.[own.cls] || 0);
    if (t.hp <= 0) {
      if (this.players[from.o] && t.o !== WILD) this.players[from.o].kills++;
      if (this.players[t.o]) this.players[t.o].lost += 1 + (t.cargo?.length || 0);
      return this.remove(t);
    }
    if (t.t === 'gazelle') {
      const run = (a, b) => Math.floor(Math.min(N - 2, Math.max(1, a + (a - b) * 2 + this.rnd(5) - 2)));
      this.march([t], run(t.x, from.x), run(t.y, from.y));
    } else if (!t.w && !from.w && (t.o === WILD || (from.o === WILD && !t.order && own.atk && t.stance !== 'passive'))) {
      if (t.stance !== 'hold' || gap(t.x,t.y,from) <= (own.range || TOUCH))
        this.give(t, { k: 'attack', id: from.id, auto: t.o !== WILD, stand: t.stance === 'hold' });
    }
  }

  // Priests: win over an enemy, or heal a friend.
  pray(u, o, dt) {
    const t = this.get(o.id), d = this.st(u.o, u.t);
    if (!t) return this.give(u, null);
    const own = this.allied(t.o, u.o), max = this.st(t.o, t.t).hp;
    if ((own && t.hp >= max) || (!own && !t.w && !this.sees(u.o, t))) return this.give(u, null);
    if (!own && this.tick < u.rest) return; // still tired from the last conversion
    o.reach = own ? 3 : d.range;
    const r = this.walk(u, t, o.reach, dt);
    if (r < 0) return this.give(u, null);
    if (r < 1) return;
    u.act = 6;
    this.face(u, t.x + t.w / 2, t.y + t.w / 2);
    if (own) { t.hp = Math.min(max, t.hp + (d.heal || 3) * dt); return; }
    o.time = (o.time || 0) + dt;
    if (o.time < 4 || this.rand() > d.faith * dt) return;
    if (t.w) { this.raNgoai(t); t.queue = []; t.qt = 0; delete t.lap; } else this.give(t, null);
    t.o = u.o;
    t.hp = Math.min(t.hp, this.st(t.o, t.t).hp);
    u.rest = this.tick + d.rest / SPEED / TICK;
    this.events.push({ k: 'holy', x: t.x, y: t.y, o: u.o });
    this.give(u, null);
  }

  // Can this unit try to convert that enemy?
  holy(u, t) {
    return u.t === 'priest' && (this.st(u.o, u.t).mono ? t.t !== 'tc' && t.t !== 'wall' : !t.w && t.t !== 'priest');
  }

  foe(e, r) {
    const ok = t => t.o !== WILD && t.t !== 'artifact' && !this.allied(t.o, e.o) && this.sees(e.o, t), x = e.x + e.w / 2, y = e.y + e.w / 2;
    return nearest(this.units.values(), x, y, ok, r) || nearest(this.blds.values(), x, y, ok, r);
  }

  build(u, o, dt) {
    const b = this.blds.get(o.id);
    if (!b) return this.give(u, null);
    const d = this.st(u.o, b.t), me = this.players[u.o];
    if (b.p < 1) {
      const r = this.walk(u, b, TOUCH, dt);
      if (r < 0) return this.give(u, null);
      if (r < 1) return;
      u.act = 5;
      this.face(u, b.x + b.w / 2, b.y + b.w / 2);
      b.p += dt / d.time;
      b.hp = Math.min(d.hp, b.hp + (d.hp * dt) / d.time);
      if (b.p < 1) return;
      b.p = 1;
    }
    if (o.fix && b.hp < d.hp) { // repair, at half of the price for a whole building
      const r = this.walk(u, b, TOUCH, dt), k = Math.min((2 * dt) / d.time, 1 - b.hp / d.hp);
      if (r < 0) return this.give(u, null);
      if (r < 1) return;
      const due = Object.entries(d.cost).map(([g, v]) => [g, (v * k) / 2]);
      if (due.some(([g, v]) => me[g] < v)) return this.give(u, null);
      for (const [g, v] of due) me[g] -= v;
      u.act = 5;
      this.face(u, b.x + b.w / 2, b.y + b.w / 2);
      b.hp = Math.min(d.hp, b.hp + k * d.hp + 1e-6);
      return;
    }
    // Finished: go on with the next foundation, or start using this building.
    const next = nearest(this.blds.values(), u.x, u.y, e => e.o === u.o && e.p < 1, 10);
    if (next) return this.give(u, { k: 'build', id: next.id });
    const src = b.t === 'farm' ? this.source(u, 'farm', u.x, u.y)
      : d.drop && nearest(this.res.values(), u.x, u.y, e => d.drop.includes(bag(e.t)), 8);
    this.give(u, src ? { k: 'gather', id: src.id, t: src.t, x: src.x, y: src.y } : null);
  }

  // Nearest tree, bush, mine or free farm of this kind.
  source(u, t, x, y) {
    if (t !== 'farm') return nearest(this.res.values(), x, y, e => e.t === t, 10);
    const taken = new Set([...this.units.values()].filter(v => v !== u && v.order?.k === 'gather').map(v => v.order.id));
    return nearest(this.blds.values(), x, y, e => e.t === 'farm' && e.o === u.o && e.p === 1 && !taken.has(e.id), 10);
  }

  gather(u, o, dt) {
    const good = RES[o.t].gives, load = u.ck === good ? u.cn : 0;
    let t = this.get(o.id);
    if (!t && (t = this.source(u, o.t, o.x, o.y))) {
      Object.assign(o, { id: t.id, x: t.x, y: t.y });
      if (load < CARRY) u.path = null;
    }
    if (load >= CARRY || (!t && load)) {
      const b = nearest(this.blds.values(), u.x, u.y, e => e.o === u.o && e.p === 1 && BUILDINGS[e.t].drop?.includes(bag(o.t)));
      if (!b || this.deliver(u, b, dt) < 0) this.give(u, null);
      return;
    }
    if (!t) return this.give(u, null);
    const r = this.walk(u, t, o.t === 'farm' ? 0 : TOUCH, dt);
    if (r < 0) {
      // Deep inside a forest: take whatever is closest to where we ended up.
      const other = this.source(u, o.t, u.x, u.y);
      return this.give(u, other && other !== t ? { k: 'gather', id: other.id, t: o.t, x: other.x, y: other.y } : null);
    }
    if (r < 1) return;
    u.act = WORK[o.t];
    this.face(u, t.x + t.w / 2, t.y + t.w / 2);
    if (u.ck !== good) { u.ck = good; u.cn = 0; }
    u.bag = bag(o.t);
    const n = Math.min(this.st(u.o, o.t).v * dt, CARRY - u.cn, t.n);
    t.n -= n;
    u.cn = CARRY - u.cn - n < 1e-6 ? CARRY : u.cn + n;
    if (t.n >= 1e-6) return;
    const me = this.players[u.o], cost = t.t === 'farm' && price('farm', me);
    if (!cost || !me.gieo || me.w < cost.w) return this.remove(t);
    // Ruộng hết thì tự trả gỗ gieo lại, tốn công như làm ruộng mới.
    this.pay(u.o, cost);
    t.n = this.st(u.o, 'farmFood').v;
    t.p = 0;
    this.give(u, { k: 'build', id: t.id });
  }

  deliver(u, b, dt) {
    const r = this.walk(u, b, TOUCH, dt);
    if (r === 1) {
      this.players[u.o][u.ck] += Math.round(u.cn);
      this.players[u.o].got += Math.round(u.cn);
      u.cn = 0;
    }
    return r;
  }

  drop(u, o, dt) {
    const b = this.blds.get(o.id);
    if (!b || this.deliver(u, b, dt)) this.give(u, null);
  }

  // Sail between a foreign dock and the nearest one of ours; each round trip turns 20 of our goods into gold.
  trade(u, o, dt) {
    const far = this.blds.get(o.id), me = this.players[u.o], mine = e => e.o === u.o && e.t === 'dock' && e.p === 1;
    const home = nearest(this.blds.values(), u.x, u.y, mine);
    if (!far || far.t !== 'dock' || !home) return this.give(u, null);
    const r = this.walk(u, u.cn ? home : far, 1.2, dt);
    if (r < 0) return this.give(u, null);
    if (r < 1) return;
    if (!u.cn) { u.ck = 'g'; u.cn = Math.min(75, Math.round(Math.hypot(far.x - home.x, far.y - home.y))); return; }
    const pays = ['f', 'w', 's'].sort((a, b) => me[b] - me[a])[0];
    if (me[pays] >= 20) { me[pays] -= 20; me.g += u.cn; me.got += u.cn; }
    u.cn = 0;
  }

  // Báo động: chạy vào nhà nấp. truoc là việc đang làm dở.
  hide(u, o, dt) {
    const b = this.blds.get(o.id), r = b?.o === u.o && (b.cargo?.length || 0) < NUP[b.t] ? this.walk(u, b, TOUCH, dt) : -1;
    if (r < 0) return this.give(u, o.truoc);
    if (!r) return;
    this.units.delete(u.id);
    (b.cargo ??= []).push(u);
  }

  // Do thám: đi tới ô chưa thấy gần nhất mà đi bộ tới được, hết chỗ thì dừng.
  explore(u, o, dt) {
    if (o.x !== undefined && !this.walk(u, o, 1, dt)) return;
    const seen = this.players[u.o].seen, from = idx(u.x, u.y), qua = new Uint8Array(N * N), todo = [from];
    qua[from] = 1;
    for (const i of todo) {
      const x = i % N, y = Math.floor(i / N);
      if (!seen[i]) { u.path = null; return Object.assign(o, { x: x + 0.5, y: y + 0.5, w: 0 }); }
      for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (this.open(a, b, afloat(u)) && !qua[idx(a, b)]) { qua[idx(a, b)] = 1; todo.push(idx(a, b)); }
    }
    this.give(u, null);
  }

  board(u, o, dt) {
    const t = this.units.get(o.id);
    if (!t || t.cargo.length >= CARGO) return this.give(u, null);
    if (o.wait && t.order) return; // the ship is on its way
    const r = this.walk(u, t, 2, dt);
    if (!r) return;
    if (r < 0 && t.order) { o.wait = true; return; }
    if (r < 0 && !o.called) { o.called = o.wait = true; return this.march([t], ...(this.pier(u, t)?.sea || [Math.floor(u.x), Math.floor(u.y)])); } // too far out: the ship comes closer
    this.give(u, null);
    if (r < 0) return;
    this.units.delete(u.id);
    t.cargo.push(u);
  }

  // Put everyone ashore near a point.
  land(u, o, dt) {
    if (!this.walk(u, o, 1, dt)) return;
    this.give(u, null);
    u.cargo = u.cargo.filter((v, i) => {
      const [x, y] = this.beside({ x: Math.floor(u.x), y: Math.floor(u.y), w: 1 }, i);
      if (Math.hypot(x - u.x, y - u.y) > 4) return true;
      Object.assign(v, { x, y });
      this.units.set(v.id, v);
      return false;
    });
  }

  // ---------- one step ----------

  step() {
    const dt = TICK * SPEED;
    setSize(this.size);
    this.setup.players.forEach((s, p) => { const muc = s.ai >= 0 ? s.ai : this.players[p].ho ? 3 : -1; if (muc >= 0 && this.winner === null && !this.players[p].out && (this.tick + p) % 10 === 0) (this.players[p].horde ? raid : think)(this, p, muc); }); // ho: người chơi nhờ máy đánh hộ (menu MIS)
    this.tick++;
    this.events = [];
    if (this.nextWave() <= 0) this.assault();
    for (const p of this.players) p.pop = p.cap = 0;
    for (const u of this.units.values()) if (u.o !== WILD) this.players[u.o].pop += [u, ...u.cargo].reduce((n, v) => n + this.st(v.o, v.t).pop, 0);
    for (const b of this.blds.values()) for (const u of b.cargo || []) this.players[b.o].pop += this.st(u.o, u.t).pop;
    for (const b of this.blds.values()) if (b.p === 1) this.players[b.o].cap = Math.min(POP_MAX, this.players[b.o].cap + (BUILDINGS[b.t].pop || 0));

    for (const b of this.blds.values()) if (b.p === 1) this.run(b, dt);
    for (const u of this.units.values()) {
      const o = u.order;
      u.cd -= dt;
      u.act = 0;
      if (u.t === 'lion' && !o && (this.tick + u.id) % 10 === 0) {
        const e = nearest(this.units.values(), u.x, u.y, v => v.o !== WILD && v.t !== 'artifact' && !afloat(v), 4);
        if (e) this.give(u, { k: 'attack', id: e.id });
      }
      // A temporary fight keeps the destination. A new explicit order replaces both.
      if (o?.advance && this.tick >= u.nap && (this.tick + u.id) % 4 === 0) {
        const enemy = this.foe(u, this.st(u.o, u.t).los);
        if (enemy) this.give(u, { k: 'attack', id: enemy.id, auto: true, resume: o });
      }
      // Idle soldiers look for a fight, and leave a building alone when someone shows up.
      if (u.o !== WILD && u.stance !== 'passive' && u.t !== 'villager' && this.st(u.o, u.t).atk && this.tick >= u.nap && (this.tick + u.id) % 5 === 0 && (!o || (o.auto && this.blds.has(o.id)))) {
        const stand = u.stance === 'hold' && !o?.resume;
        const d = this.st(u.o, u.t), e = this.foe(u, stand ? d.range || TOUCH : d.los);
        if (e && (!o || !e.w)) this.give(u, { k: 'attack', id: e.id, auto: true, stand, resume: o?.resume });
      }
      const current = u.order;
      if (current) this[current.k](u, current, dt);
      if (!u.order && current?.resume) this.give(u, current.resume);
    }
    this.spread();
    this.look();

    if (this.tick % 5 === 0) this.relics();
    if (this.winner === null) this.judge();
  }

  get dot() { return this.setup.dot ?? WAVES.length; } // trận lưu từ bản cũ chưa có số đợt

  // Game seconds until the next wave, Infinity when none will come.
  nextWave() {
    return this.wave < this.dot && this.players.some(p => p.horde) ? WAVE_FIRST + this.wave * WAVE_GAP - this.tick * TICK * SPEED : Infinity;
  }

  // Quân giặc hiện ra quanh trại của nó; người giữ được đợt trước thì được thưởng.
  assault() {
    const people = this.players.filter(p => !p.horde && !p.out), hordes = this.players.flatMap((p, o) => (p.horde ? [o] : []));
    if (this.wave) for (const p of people) for (const [k, n] of Object.entries({ f: 80 + 20 * this.wave, w: 80 + 20 * this.wave, g: 30 * this.wave, s: 30 })) p[k] += n;
    const force = WAVES[this.wave++];
    for (const o of hordes) {
      const size = WAVE_SIZE[this.setup.players[o].ai] * Math.max(1, people.length) / hordes.length;
      const [x, y] = this.camps[o], camp = { x, y, w: 1 };
      let i = 0;
      for (const [t, n] of Object.entries(force)) for (let k = Math.max(1, Math.round(n * size)); k--;) this.born(o, t, ...this.beside(camp, i++));
    }
  }

  // An artifact follows whoever stands next to it while none of its owner's side is there.
  relics() {
    const all = [...this.units.values()].filter(u => u.t === 'artifact');
    for (const a of all) {
      const by = ok => nearest(this.units.values(), a.x, a.y, v => v.o !== WILD && v.t !== 'artifact' && !this.players[v.o].horde && ok(v), 2.5);
      const e = by(v => !this.allied(v.o, a.o));
      if (e && !by(v => this.allied(v.o, a.o))) { a.o = e.o; this.give(a, null); this.events.push({ k: 'holy', x: a.x, y: a.y, o: a.o }); }
    }
    const teams = new Set(all.map(a => this.players[a.o]?.team ?? null)), team = teams.size === 1 ? [...teams][0] : null;
    if (team !== this.relicTeam) { this.relicTeam = team; this.relicAt = this.tick; }
  }

  // Wonders and complete artifact collections, with the game seconds left until they win.
  clocks() {
    const left = at => Math.max(0, HOLD - (this.tick - at) * TICK * SPEED);
    const list = [...this.blds.values()].filter(b => b.t === 'wonder' && b.p === 1).map(b => ({ k: 'wonder', team: this.players[b.o].team, left: left(b.since ??= this.tick) }));
    if (this.relicTeam !== null) list.push({ k: 'artifact', team: this.relicTeam, left: left(this.relicAt) });
    return list;
  }

  judge() {
    const alive = new Set();
    for (const u of this.units.values()) if (!['artifact', 'fishboat', 'tradeboat'].includes(u.t)) alive.add(u.o);
    for (const b of this.blds.values()) if (b.t !== 'farm' && b.t !== 'wall' && !this.players[b.o].horde) alive.add(b.o);
    this.players.forEach((me, p) => { if (me.horde && this.wave < this.dot) alive.add(p); }); // phá trại rồi giặc vẫn còn kéo tới
    this.players.forEach((me, p) => { if (!me.out && !alive.has(p)) this.quit(p); });
    const teams = new Set(this.players.filter(me => !me.out).map(me => me.team));
    if (teams.size < 2) this.winner = [...teams][0] ?? -1; // -1: nobody is left
    else this.winner = this.clocks().find(c => !c.left)?.team ?? null;
  }

  // A beaten player's things disappear; artifacts are free again.
  quit(p) {
    this.players[p].out = true;
    for (const b of this.blds.values()) if (b.o === p) delete b.cargo;
    for (const e of [...this.units.values(), ...this.blds.values()])
      if (e.o === p && e.t === 'artifact') { e.o = WILD; this.give(e, null); } else if (e.o === p) this.remove(e);
  }

  run(b, dt) {
    const d = this.st(b.o, b.t), me = this.players[b.o], trong = b.cargo?.length || 0;
    b.cd -= dt;
    if ((d.atk || trong) && b.cd <= 0) {
      const ban = trong ? { ...d, atk: (d.atk || 3) + 2, range: (d.range || 6) + b.w / 2, wait: COOLDOWN / (1 + trong / 4) } : d, e = this.foe(b, ban.range);
      if (e) this.strike(b, e, ban);
    }
    // Luyện lặp: hàng chờ trống thì tự luyện tiếp loại vừa chọn, khi đủ tiền và đủ chỗ ở.
    if (UNITS[b.lap] && !b.queue.length && (this.tick + b.id) % 5 === 0 && me.pop + this.st(b.o, b.lap).pop <= me.cap && !refuse(b.lap, me, this.finished(b.o))) {
      this.pay(b.o, price(b.lap, me));
      b.queue.push(b.lap);
    }
    const t = b.queue[0];
    if (!t) return;
    b.qt += dt;
    const room = UNITS[t] ? this.st(b.o, t).pop : 0;
    if (b.qt < item(t, me.age).time || (room && me.pop + room > me.cap)) return;
    b.queue.shift();
    b.qt = 0;
    if (t === 'age') me.age++;
    else if (TECHS[t]) this.learn(b.o, t);
    else { this.spawn(b.o, t, b); me.pop += room; }
  }

  // ---------- player input: m comes straight from the network, trust nothing ----------

  command(p, m) {
    const me = this.players[p];
    if (this.winner !== null || !me || me.out) return;
    setSize(this.size);
    const ids = new Set(Array.isArray(m.ids) ? m.ids.slice(0, POP_MAX) : []);
    const mine = [...ids].map(id => this.units.get(id)).filter(u => u?.o === p);
    const own = this.units.get(m.id) || this.blds.get(m.id);
    const tile = v => Math.min(N - 1, Math.max(0, Math.floor(v)));
    const placed = Number.isFinite(m.x) && Number.isFinite(m.y), x = tile(m.x), y = tile(m.y);

    // Resolve the selection on the server, including for replayed orders.
    const producers = () => [...new Set([own.id, ...ids])].map(id => this.blds.get(id))
      .filter(b => b?.o === p && b.p === 1 && b.t === own.t);
    if (m.c === 'rally') {
      if (own?.o !== p || !own.w || own.p !== 1 || !Object.values(UNITS).some(d => d.from === own.t)) return;
      if (!m.clear && !placed) return;
      const source = this.res.get(m.source);
      const visible = source && this.sees(p, source);
      for (const b of producers()) {
        if (m.clear) delete b.rally;
        else b.rally = visible ? { x, y, id: source.id } : { x, y };
      }
    } else if (m.c === 'move' && placed) {
      if (m.patrol === true) {
        const army = mine.filter(u => u.t !== 'villager' && !u.cargo.length && this.st(u.o,u.t).atk);
        return this.march(army, x, y, m.shape, true, false, true);
      }
      const ashore = u => u.cargo.length && !this.water[idx(x, y)]; // a loaded transport sent to land unloads there
      const [lx, ly] = (mine.some(ashore) && this.pier({ x, y, w: 1 }, { x, y })?.shore) || [x, y];
      for (const u of mine.filter(ashore)) this.give(u, { k: 'land', x: lx + 0.5, y: ly + 0.5, w: 0 });
      this.march(mine.filter(u => !ashore(u)), x, y, m.shape, m.advance === true, m.append === true);
    }
    else if (m.c === 'act' && placed) {
      const t = this.get(m.id);
      for (const u of mine) {
        const worker = u.t === 'villager', fisher = u.t === 'fishboat', atk = this.st(u.o, u.t).atk;
        const foe = t && t.o !== undefined && t.o !== WILD && !this.allied(t.o, p) && t.t !== 'artifact';
        let order = null;
        if (u.t === 'artifact') order = null;
        else if (u.t === 'tradeboat' && t?.t === 'dock' && t.o !== p) order = { k: 'trade', id: t.id };
        else if (foe) order = this.holy(u, t) ? { k: 'pray', id: t.id } : atk ? { k: 'attack', id: t.id } : null;
        else if (t?.o === WILD && atk && t.t !== 'artifact') order = { k: 'attack', id: t.id, prey: worker };
        else if (t?.t === 'transport' && t.o === p && !afloat(u)) order = { k: 'board', id: t.id };
        else if (u.t === 'priest' && t && t !== u && !t.w && t.o !== WILD && t.o !== undefined) order = { k: 'pray', id: t.id };
        else if (worker && t?.o === p && (t.p < 1 || (t.w && t.t !== 'farm' && t.hp < this.st(p, t.t).hp))) order = { k: 'build', id: t.id, fix: true };
        else if (worker && t?.t === 'farm' && t.o === p) {
          const s = this.source(u, 'farm', t.x + 1.5, t.y + 1.5); // one villager per farm
          if (s) order = { k: 'gather', id: s.id, t: s.t, x: s.x, y: s.y };
        } else if (this.res.has(t?.id) && (t.t === 'fish' ? fisher : worker)) order = { k: 'gather', id: t.id, t: t.t, x: t.x, y: t.y };
        else if ((worker || fisher) && u.cn && t?.o === p && BUILDINGS[t.t]?.drop?.includes(u.bag)) order = { k: 'drop', id: t.id };
        if (order) this.give(u, order);
        else this.march([u], x, y);
      }
    } else if (m.c === 'build' && placed && Object.hasOwn(BUILDINGS, m.t)) {
      const crew = mine.filter(u => u.t === 'villager');
      if (!crew.length || refuse(m.t, me, this.finished(p)) || !shoreFits(this.water, m.t, x, y)) return;
      const w = BUILDINGS[m.t].w;
      for (let b = y; b < y + w; b++)
        for (let a = x; a < x + w; a++) if (!inside(a, b) || this.grid[idx(a, b)] || !me.seen[idx(a, b)]) return;
      this.pay(p, price(m.t, me));
      const b = this.raise(p, m.t, x, y);
      for (const u of crew) this.give(u, { k: 'build', id: b.id });
    } else if (m.c === 'train' && own?.o === p && own.p === 1 && own.w && typeof m.t === 'string') {
      const known = m.t === 'age' || Object.hasOwn(UNITS, m.t) || Object.hasOwn(TECHS, m.t);
      if (!known || (m.t === 'age' ? 'tc' : UNITS[m.t]?.from || TECHS[m.t]?.at) !== own.t) return;
      if (!UNITS[m.t] && [...this.blds.values()].some(b => b.o === p && b.queue.includes(m.t))) return; // only once
      const pool = producers(), done = this.finished(p);
      const count = UNITS[m.t] && m.count === 5 ? 5 : 1;
      if (UNITS[m.t]) for (const b of pool) if (b.lap) b.lap = m.t;
      // Compare actual time remaining, since a technology may occupy a building.
      const wait = b => b.queue.reduce((n,t) => n + item(t, me.age).time, -b.qt);
      for (let i = 0; i < count; i++) {
        if (refuse(m.t, me, done)) break;
        let next = null;
        for (const b of pool) {
          if (b.queue.length < QUEUE_MAX && (!next || wait(b) < wait(next))) next = b;
        }
        if (!next) break;
        this.pay(p, price(m.t, me));
        next.queue.push(m.t);
      }
    } else if (m.c === 'cancel' && own?.o === p && own.queue?.length) {
      const index = m.index === undefined ? own.queue.length - 1 : m.index;
      if (!Number.isInteger(index) || index < 0 || index >= own.queue.length) return;
      if (m.t !== undefined && own.queue[index] !== m.t) return;
      const [t] = own.queue.splice(index, 1);
      this.pay(p, price(t, me), 1);
      if (!index) own.qt = 0;
      if (own.lap === t) own.lap = true; // huỷ thì đừng tự luyện lại ngay, chờ chọn loại khác
    } else if (m.c === 'lap' && own?.o === p && own.w && own.p === 1 && Object.values(UNITS).some(d => d.from === own.t)) {
      for (const b of producers()) if (m.on === true) b.lap = b.queue.find(t => UNITS[t]) || true; else delete b.lap;
    } else if (m.c === 'explore') {
      for (const u of mine) if (u.t !== 'villager' && u.t !== 'artifact' && !u.cargo.length) this.give(u, { k: 'explore' });
    } else if (m.c === 'tuDanh') me.ho = m.on === true;
    else if (m.c === 'gieo') me.gieo = m.on === true;
    else if (m.c === 'chuong') this.chuong(p, m.on === true);
    else if (m.c === 'stance' && STANCES.has(m.stance)) {
      for (const u of mine) if (u.t !== 'villager' && this.st(u.o,u.t).atk) {
        u.stance = m.stance;
        if (u.order?.auto && !u.order.resume) this.give(u,null);
      }
    } else if (m.c === 'stop') for (const u of mine) this.give(u, null);
    else if (m.c === 'del' && own?.o === p && own.t !== 'artifact') {
      const cost = own.p < 1 ? price(own.t, me) : {};
      for (const k in cost) me[k] += Math.floor(cost[k] * (1 - own.p));
      this.remove(own);
    } else if (m.c === 'gift' && Object.hasOwn(GOODS, m.k) && this.players[m.to] && m.to !== p && !this.players[m.to].out) {
      // Tribute needs a market and a quarter is lost on the way, until coins are known.
      if (me[m.k] < 100 || !this.finished(p).has('market')) return;
      me[m.k] -= 100;
      this.players[m.to][m.k] += me.tech.has('gold2') ? 100 : 75;
      this.events.push({ k: 'gift', o: p, to: m.to, g: m.k, x: 0, y: 0 });
    } else if (m.c === 'trade' && (m.side === 'buy' || m.side === 'sell') && (m.k === 'f' || m.k === 'w' || m.k === 's')) {
      // Market exchange: trade food, wood, or stone with gold; coins technology improves the rate.
      if (!this.finished(p).has('market')) return;
      const fair = me.tech.has('gold2');
      if (m.side === 'sell') {
        if (me[m.k] < 100) return;
        me[m.k] -= 100;
        me.g += fair ? 100 : 75;
      } else {
        const cost = fair ? 100 : 130;
        if (me.g < cost) return;
        me.g -= cost;
        me[m.k] += 100;
      }
    } else if (m.c === 'resign') { this.quit(p); this.judge(); }
  }

  // Báo động: dân chạy vào nhà chính, chòi canh gần nhất còn chỗ. Hết báo động thì ra làm tiếp.
  chuong(p, on) {
    const me = this.players[p];
    if (me.chuong === on) return;
    me.chuong = on;
    const nha = [...this.blds.values()].filter(b => b.o === p && b.p === 1 && NUP[b.t]), dan = [...this.units.values()].filter(u => u.o === p && u.t === 'villager');
    if (!on) {
      for (const u of dan) if (u.order?.k === 'hide') this.give(u, u.order.truoc);
      for (const b of nha) this.raNgoai(b);
      return;
    }
    const cho = new Map(nha.map(b => [b, NUP[b.t]]));
    for (const u of dan) {
      const b = nearest(nha, u.x, u.y, e => cho.get(e) > 0);
      if (!b) return;
      cho.set(b, cho.get(b) - 1);
      this.give(u, { k: 'hide', id: b.id, truoc: u.order });
    }
  }

  // Send each unit to its own tile around the point.
  march(all, x, y, shape, advance, append, patrol = false) {
    for (const sea of [false, true]) this.line(all.filter(u => afloat(u) === sea), x, y, sea, shape, advance, append, patrol);
  }

  line(list, x, y, sea, shape, advance, append, patrol = false) {
    if (!list.length) return;
    const spots = [], used = new Set();
    const add = (a, b) => {
      if (this.open(a, b, sea) && !used.has(idx(a, b))) {
        used.add(idx(a, b));
        spots.push([a + 0.5, b + 0.5]);
      }
    };
    // Face the direction of travel. Ranged units take the rear ranks.
    if (list.length > 1 && (shape === 'line' || shape === 'loose')) {
      const dx = x - list.reduce((n,u) => n + u.x, 0) / list.length;
      const dy = y - list.reduce((n,u) => n + u.y, 0) / list.length;
      const horizontal = Math.abs(dx) >= Math.abs(dy);
      const sign = Math.sign(horizontal ? dx : dy) || 1;
      const width = Math.min(10, Math.ceil(Math.sqrt(list.length * (shape === 'line' ? 3 : 1))));
      const spacing = shape === 'loose' ? 2 : 1;
      list.sort((a,b) => (this.st(a.o,a.t).range || 0) - (this.st(b.o,b.t).range || 0));
      for (let i = 0; i < list.length; i++) {
        const side = (i % width - Math.floor(width / 2)) * spacing;
        const back = -Math.floor(i / width) * spacing * sign;
        add(x + (horizontal ? back : side), y + (horizontal ? side : back));
      }
    }
    for (let r = 0; r < N && spots.length < list.length; r++)
      for (let b = y - r; b <= y + r; b++)
        for (let a = x - r; a <= x + r; a++)
          if (Math.max(Math.abs(a - x), Math.abs(b - y)) === r) add(a, b);
    list.forEach((u, i) => {
      if (!spots[i]) return;
      const next = { k: 'move', advance: !!(advance && u.t !== 'villager' && this.st(u.o,u.t).atk), x: spots[i][0], y: spots[i][1], w: 0 };
      if (patrol && Math.hypot(u.x-next.x,u.y-next.y) > .75) next.patrol = [u.x,u.y];
      const current = u.order?.resume || u.order;
      if (append && current?.k === 'move' && !current.patrol) {
        const pending = current.pending ??= [];
        if (pending.length < 7) pending.push(next);
      } else this.give(u, next);
    });
  }

  // ---------- what one player is allowed to know ----------

  view(p) {
    setSize(this.size);
    const me = this.players[p] || this.eye(), r = [];
    for (const [id, k] of me.known)
      if (!this.res.has(id) && me.vis[idx(k.x, k.y)]) { me.known.delete(id); r.push({ id, n: 0 }); }
    for (const { id, t, x, y, n } of this.res.values())
      if (me.vis[idx(x, y)] && me.known.get(id)?.n !== Math.ceil(n)) {
        const k = { id, t, x, y, n: Math.ceil(n) };
        me.known.set(id, k);
        r.push(k);
      }
    // Sight range, when it differs from the usual one and the browser has to light up the map itself.
    const far = e => { const l = this.st(e.o, e.t).los; return me.team !== undefined && this.allied(e.o, p) && l !== (UNITS[e.t] || BUILDINGS[e.t]).los && { l }; };
    const round = v => Math.round(v * 100) / 100;
    const route = u => {
      const move = u.order?.resume || u.order;
      if (move?.patrol) return [[move.x,move.y,2],[...move.patrol,2]];
      if (move?.k === 'move') return [move, ...(move.pending || [])].map(o => [o.x, o.y, Number(!!o.advance)]);
    };
    const show = pool => [...pool.values()].filter(e => e.o === p || p < 0 || this.sees(p, e));
    return {
      k: 'snap',
      me: { f: Math.floor(me.f), w: Math.floor(me.w), g: Math.floor(me.g), s: Math.floor(me.s), tech: [...me.tech], age: me.age, pop: me.pop, cap: me.cap, gieo: me.gieo, chuong: me.chuong },
      who: this.players.map(({ age, out, kills, lost, got, tech }) => ({ age, out, kills, lost, got, tech: tech.size })),
      ...(this.players.some(q => q.horde) && { wave: [this.wave, Number.isFinite(this.nextWave()) ? Math.ceil(this.nextWave() / SPEED) : null, [...this.units.values()].filter(u => this.players[u.o]?.horde).length] }),
      clocks: this.clocks().map(c => ({ ...c, left: Math.ceil(c.left / SPEED) })),
      u: show(this.units).map(u => ({
        id: u.id, o: u.o, t: u.t, x: round(u.x), y: round(u.y), hp: Math.ceil(u.hp), m: Math.ceil(this.st(u.o, u.t).hp), a: u.act, f: u.f, ...far(u),
        ...(u.o === p && { route: route(u), stance: u.stance || 'active', ...(u.order?.k === 'gather' && { task: u.order.t }), ...((u.order?.advance || u.order?.resume) && { advancing: true }), c: u.ck, n: Math.floor(u.cn), idle: !u.order, ...(u.cargo.length && { load: u.cargo.map(v => v.t) }) }),
      })),
      b: show(this.blds).map(b => ({
        id: b.id, o: b.o, t: b.t, x: b.x, y: b.y, hp: Math.ceil(b.hp), m: Math.ceil(this.st(b.o, b.t).hp), p: Math.floor(b.p * 100) / 100, ...far(b),
        ...(b.o === p && { rally: b.rally, lap: b.lap, nup: b.cargo?.length, q: b.queue, qt: round(b.qt), n: b.n && Math.ceil(b.n) }),
      })),
      r,
      e: this.events.filter(e => e.o === p || e.to === p || me.vis[idx(e.x, e.y)] || (e.k === 'shot' && me.vis[idx(e.tx, e.ty)])),
      win: this.winner,
    };
  }

  // What someone watching a replay sees: everything.
  eye() {
    const all = new Uint8Array(N * N).fill(1);
    return this.watcher ??= { f: 0, w: 0, g: 0, s: 0, tech: new Set(), age: 0, pop: 0, cap: 0, vis: all, seen: all, known: new Map() };
  }

  // Everything already discovered, for a browser that (re)connects.
  memory(p) {
    setSize(this.size);
    const { seen, known } = this.players[p] || this.eye(), { players, mode, map } = this.setup;
    return { k: 'start', p, size: this.size, mode, map, dot: this.dot, players, water: this.water.join(''), seen: seen.join(''), res: [...known.values()] };
  }
}
return { Game };
})();
const __cc_rooms = (() => {
// rooms.js
const { Game } = __cc_sim;
const { TICK, SEATS, CIVS, MODES, MAPS, AGES, LEVELS, WAVES, HIEU } = __cc_rules;
// Lobbies and matches. The server runs this for everyone, local.js runs it inside the page for a match against computers.

const GRACE = 60_000; // ms a player may stay disconnected before losing
// shortcut: rooms live in this process's memory, move them out when one server is not enough
const ROOMS_MAX = 100;

const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');

// code -> { code, seats, opts, game, log, over, paused, loaded, seen, replay, speed }
// seats: [{ token, ws, left, name, civ, team, ai }], computers have ai and no token. A seat's place is its player number.
const rooms = new Map();
const send = (ws, m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
const tell = (room, m) => room.seats.forEach(s => send(s.ws, m));
function newCode() {
  // Keep the eight-character save format and reserve codes of previous games.
  let code;
  do {
    code = String(10000000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000000);
  } while (rooms.has(code) || store.read(code, 'save') || store.read(code, 'replay'));
  return code;
}
const hostOf = room => room.seats.find(s => s.ws) ?? room.seats.find(s => s.token);

// ---------- saved matches and replays ----------

// Set by whoever runs the rooms: read(code, kind) gives what write(code, kind, data) got, or nothing.
const store = { read() {}, write() {} };

function restore(code) {
  const saved = rooms.size < ROOMS_MAX && store.read(String(code), 'save');
  if (!saved) return null;
  const { game, ...rest } = saved;
  const room = { ...rest, game: Game.load(game), paused: true, loaded: true, over: false, seen: Date.now() };
  rooms.set(code, room);
  return room;
}

// ---------- lobby ----------

function lobby(room) {
  const seats = room.seats.map(({ name, civ, team, ai, token, ws }) => ({ name, civ, team, ai, mat: !!token && !ws }));
  room.seats.forEach((s, i) => send(s.ws, { k: 'lobby', seats, opts: room.opts, i, host: s === hostOf(room) }));
}

const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const has = (table, k) => typeof k === 'string' && Object.hasOwn(table, k);
const whole = (v, max) => Number.isInteger(v) && v >= 0 && v < max;

function dress(seat, m) {
  if (m.name !== undefined) seat.name = text(m.name, 16) || seat.name;
  if (has(CIVS, m.civ)) seat.civ = m.civ;
  if (whole(m.team, SEATS)) seat.team = m.team;
}

const freeTeam = room => [...Array(SEATS).keys()].find(t => !room.seats.some(s => s.team === t));
const anyCiv = () => { const all = Object.keys(CIVS); return all[Math.floor(Math.random() * all.length)]; };

function arrange(room, seat, m) {
  const host = seat === hostOf(room), other = whole(m.i, room.seats.length) ? room.seats[m.i] : undefined;
  if (m.c === 'me') dress(seat, m);
  else if (!host) return;
  else if (m.c === 'set') {
    if (has(MODES, m.mode)) room.opts.mode = m.mode;
    if (has(MAPS, m.map)) room.opts.map = m.map;
    if (whole(m.age, AGES.length)) room.opts.age = m.age;
    if (whole(m.dot - 1, WAVES.length)) room.opts.dot = m.dot;
  } else if (m.c === 'ai' && whole(m.level, LEVELS.length)) {
    if (other) { if (other.token) return; other.ai = m.level; dress(other, m); }
    else if (room.seats.length < SEATS) room.seats.push({ ai: m.level, name: `${LEVELS[m.level]} ${room.seats.length + 1}`, civ: anyCiv(), team: freeTeam(room) });
  } else if (m.c === 'side' && other) dress(other, { team: m.team, civ: other.token ? undefined : m.civ });
  else if (m.c === 'kick' && other && other !== seat) {
    room.seats.splice(m.i, 1);
    other.ws?.close(4001);
  } else if (m.c === 'go') {
    if (new Set(room.seats.map(s => s.team)).size < 2) return send(seat.ws, { k: 'say', from: -1, text: 'Cần ít nhất 2 đội. Thêm máy hoặc đổi đội.' });
    if (room.opts.mode === 'waves') {
      const sides = new Set(room.seats.filter(s => s.token).map(s => s.team));
      if (!room.seats.some(s => !s.token && !sides.has(s.team))) return send(seat.ws, { k: 'say', from: -1, text: 'Thủ thành cần ít nhất 1 máy khác đội làm giặc.' });
      if (room.opts.map === 'islands') return send(seat.ws, { k: 'say', from: -1, text: 'Giặc đi bộ, không qua được Quần đảo. Chọn bản đồ khác nhé.' });
    }
    room.game = new Game({ ...room.opts, players: room.seats.map(({ name, civ, team, ai }) => ({ name, civ, team, ai })) });
    room.log = [];
    return room.seats.forEach((s, p) => send(s.ws, room.game.memory(p)));
  }
  lobby(room);
}

// ---------- messages ----------

function say(room, seat, m) {
  const line = text(m.text, 120), from = room.seats.indexOf(seat), now = Date.now();
  if (!line || now - (seat.said ?? 0) < 300) return;
  seat.said = now;
  for (const s of room.seats) if (!m.team || s.team === seat.team) send(s.ws, { k: 'say', from, name: seat.name, text: line, team: !!m.team });
}

// Mic: chuyển lời chào nối tiếng (WebRTC) cho đúng một đồng đội.
function mic(room, seat, m) {
  const from = room.seats.indexOf(seat), team = i => (room.game?.players ?? room.seats)[i]?.team;
  if (whole(m.to, room.seats.length) && m.to !== from && team(m.to) === team(from)) send(room.seats[m.to].ws, { k: 'mic', from, d: m.d });
}

// Ra hiệu: đánh dấu một chỗ trên bản đồ cho cả đội, mỗi giây tối đa một lần.
function hieu(room, seat, m) {
  const from = room.seats.indexOf(seat), team = room.game?.players[from]?.team, now = Date.now();
  if (team === undefined || !whole(m.i, HIEU.length) || !Number.isFinite(m.x) || !Number.isFinite(m.y) || now - (seat.hieu ?? 0) < 1000) return;
  seat.hieu = now;
  room.seats.forEach((s, i) => { if (room.game.players[i].team === team) send(s.ws, { k: 'hieu', from, i: m.i, x: m.x, y: m.y }); });
}

function play(room, seat, m, bytes) {
  const { game } = room, p = room.seats.indexOf(seat);
  if (room.replay) { if (m.c === 'speed' && [0, 1, 2, 4, 8].includes(m.n)) room.speed = m.n; return; }
  if (m.c === 'pace' && [1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5].includes(m.n)) { room.pace = m.n; return; }
  if (room.over) return;
  if (m.c === 'pause') { room.paused = !room.paused; room.loaded = false; return tell(room, { k: 'say', from: -1, text: `${seat.name} ${room.paused ? 'tạm dừng' : 'cho chạy tiếp'}.` }); }
  if (m.c === 'save') {
    if (Date.now() - (room.savedAt ?? 0) < 5000) return;
    room.savedAt = Date.now();
    try {
      store.write(room.code, 'save', { code: room.code, opts: room.opts, log: room.log, game: game.save(), seats: room.seats.map(({ ws, left, said, hieu, ...s }) => s) });
      return tell(room, { k: 'say', from: -1, text: 'Đã lưu. Mở lại đúng link này để chơi tiếp.' });
    } catch (err) { console.error('save', err); return send(seat.ws, { k: 'say', from: -1, text: 'Không lưu được trận.' }); }
  }
  if (!room.paused) input(room, p, m, bytes);
}

// Every order is written down, so the match can be played again later.
const LENH = new Set(['act', 'build', 'cancel', 'chuong', 'del', 'explore', 'gieo', 'gift', 'lap', 'move', 'rally', 'resign', 'stance', 'stop', 'trade', 'train', 'tuDanh']); // các lệnh Game.command hiểu
const LOG_MAX = 8e6; // byte lệnh mỗi trận: nhật ký nằm trong bộ nhớ máy chủ
function input(room, p, m, bytes = 0) {
  if (!LENH.has(m.c)) return;
  room.bytes = (room.bytes ?? 0) + bytes;
  if (room.log.length < 300_000 && room.bytes < LOG_MAX) room.log.push([room.game.tick, p, m]);
  room.game.command(p, m);
}

// A new connection: anything with on('message' | 'close'), send, close and readyState.
function welcome(ws) {
  let room, seat, quota = 400, at = Date.now(); // 50 tin mỗi giây, dồn được 400: kéo một dãy tường dài là hàng trăm lệnh cùng lúc
  ws.on('close', () => {
    if (seat?.ws !== ws) return;
    seat.ws = null;
    seat.left = Date.now();
    if (!room.game) lobby(room); // giữ ghế một lúc: mở Zalo gửi link mời là điện thoại hay ngắt mạng
  });
  ws.on('message', raw => {
    const now = Date.now();
    quota = Math.min(400, quota + (now - at) / 20);
    at = now;
    if (quota < 1) return;
    quota--;
    let m;
    try { m = JSON.parse(raw); } catch { return ws.close(); }
    if (!m || typeof m !== 'object') return ws.close();
    try { handle(m, raw.length); } catch (err) { console.error('message', err); } // m comes from strangers: a broken one must not stop the server
  });
  function handle(m, bytes) {
    if (seat) {
      if (seat.ws !== ws || !room.seats.includes(seat)) return;
      if (m.c === 'say') say(room, seat, m);
      else if (m.c === 'mic') mic(room, seat, m);
      else if (m.c === 'hoi') send(ws, { k: 'con' });
      else if (m.c === 'hieu') hieu(room, seat, m);
      else if (m.c === 'leave' && !room.game) { room.seats.splice(room.seats.indexOf(seat), 1); ws.close(); lobby(room); }
      else if (room.game) play(room, seat, m, bytes);
      else arrange(room, seat, m);
      return;
    }

    if (m.c === 'create' || m.c === 'watch') {
      if (rooms.size >= ROOMS_MAX) return send(ws, { k: 'err', m: 'Server đang quá nhiều phòng, thử lại sau.' });
      const code = newCode();
      room = { code, seats: [], opts: { mode: 'normal', map: 'land', age: 0 }, game: null, seen: Date.now() };
      if (m.c === 'watch') {
        const saved = store.read(String(m.room), 'replay');
        if (!saved) { room = null; return send(ws, { k: 'err', m: 'Không tìm thấy trận để xem lại.' }); }
        const { setup, log, ticks } = saved;
        Object.assign(room, { game: new Game(setup), log, ticks, replay: true, speed: 1, next: 0 });
        room.seats.push(seat = { ws });
        rooms.set(code, room);
        return send(ws, { ...room.game.memory(-1), ticks });
      }
      rooms.set(code, room);
    } else room = rooms.get(m.room) ?? restore(m.room);
    if (!room || room.replay) { room = null; return send(ws, { k: 'err', m: 'Phòng không tồn tại hoặc đã kết thúc.' }); }

    seat = room.seats.find(s => s.token && s.token === m.token) ?? (m.cu && room.seats.find(s => !s.ws && s.token === m.cu)) ?? (room.loaded && room.seats.find(s => s.token && !s.ws)); // cu: khoá cũ khi thẻ trước đã đóng
    if (!seat) {
      const full = room.game ? 'Trận đã bắt đầu.' : room.seats.length >= SEATS && `Phòng đã đủ ${SEATS} người.`;
      if (full) return send(ws, { k: 'err', m: full });
      room.seats.push(seat = { token: hex(16), name: 'Người ' + (room.seats.length + 1), civ: anyCiv(), team: freeTeam(room) });
      dress(seat, { name: m.name, civ: m.civ });
    }
    seat.ws?.close(4000); // the same player opened the room again elsewhere
    seat.ws = ws;
    room.over = false; // tell a returning player how it ended
    send(ws, { k: 'room', room: room.code, token: seat.token });
    if (room.game) send(ws, room.game.memory(room.seats.indexOf(seat)));
    else lobby(room);
    if (room.loaded && room.seats.every(s => !s.token || s.ws)) { room.loaded = false; room.paused = false; } // everyone is back
  }
}

function advance(room) {
  const { seats, game } = room, now = Date.now();
  if (room.replay) {
    for (let i = 0; i < room.speed && game.winner === null && game.tick < room.ticks; i++) {
      for (; room.log[room.next]?.[0] === game.tick; room.next++) game.command(room.log[room.next][1], room.log[room.next][2]);
      game.step();
    }
    if (room.speed) send(seats[0].ws, { ...game.view(-1), tick: game.tick });
    return;
  }
  const away = seats.map(s => (!s.token || s.ws ? 0 : now - s.left));
  if (room.paused) {
    for (const s of seats) if (s.token && !s.ws) s.left = now; // nobody loses while the match stands still
    if ((room.beat = (room.beat ?? 0) + 1) % 10 === 0) tell(room, { k: 'hold', wait: seats.filter(s => s.token && !s.ws).map(s => s.name) });
    return;
  }
  away.forEach((ms, p) => { if (ms > GRACE && !game.players[p].out) input(room, p, { c: 'resign' }); });
  room.acc = (room.acc ?? 0) + (room.pace ?? 1);
  while (room.acc >= 1 && game.winner === null) {
    game.step();
    room.acc -= 1;
  }
  const gone = away.map((ms, p) => ({ p, left: Math.ceil((GRACE - ms) / 1000) })).filter((e, p) => away[p] && !game.players[p].out);
  seats.forEach((s, p) => { if (s.ws) send(s.ws, { ...game.view(p), away: gone.length ? gone : undefined, tick: game.tick }); });
  room.over = game.winner !== null; // only after everyone was told
  if (room.over && !room.stored) {
    room.stored = true;
    store.write(room.code, 'replay', { setup: game.setup, log: room.log, ticks: game.tick });
  }
}

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (room.seats.some(s => s.ws)) room.seen = now;
    else if (now - room.seen > (room.replay ? 0 : GRACE)) { rooms.delete(code); continue; }
    if (!room.game && room.seen === now) {
      const con = room.seats.filter(s => !s.token || s.ws || now - s.left <= GRACE);
      if (con.length < room.seats.length) { room.seats = con; lobby(room); }
    }
    if (!room.game || room.over) continue;
    try { advance(room); } catch (err) {
      console.error('room', code, err); // one broken match must not stop the others
      room.seats.forEach(s => s.ws?.close());
      rooms.delete(code);
    }
  }
}, TICK * 1000).unref?.();
return { rooms, store, welcome };
})();
const __cc_art = (() => {
// art.js
const { BUILDINGS, UNITS } = __cc_rules;
// All graphics are drawn by code, so the game ships no image files.

const TEAM = ['#2f6fd8', '#d4382c', '#3f9a3a', '#e0b52c', '#8a4bc2', '#e2762a', '#1fa3a3', '#93908a', '#d85a9a', '#6c8b2c', '#c9a46a']; // the last one is for animals
const R = 2; // sprites are drawn at double size to stay sharp when zoomed in
const INK = '#2a1c10';

// Tile position to screen position. One tile is a 64 x 32 diamond.
const iso = (x, y, z = 0) => [(x - y) * 32, (x + y) * 16 - z];

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Same seed, same numbers: drawings look identical on both screens.
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Lighter (f > 1) or darker (f < 1) version of a #rrggbb colour.
function tone(hex, f) {
  const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${v.map(c => Math.round(f < 1 ? c * f : c + (255 - c) * (f - 1))).join()})`;
}

// ---------- sprites ----------

const cache = new Map();
function sprite(key, w, h, ax, ay, draw, outline) {
  if (cache.has(key)) return cache.get(key);
  let c = canvas(w * R, h * R);
  const g = c.getContext('2d');
  g.scale(R, R);
  g.translate(ax, ay);
  g.lineJoin = g.lineCap = 'round';
  draw(g);
  if (outline) {
    const ink = canvas(c.width, c.height), i = ink.getContext('2d');
    for (const [dx, dy] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) i.drawImage(c, dx, dy);
    i.globalCompositeOperation = 'source-in';
    i.fillStyle = INK;
    i.fillRect(0, 0, c.width, c.height);
    i.globalCompositeOperation = 'source-over';
    i.drawImage(c, 0, 0);
    c = ink;
  }
  const s = { c, w, h, ax, ay };
  cache.set(key, s);
  return s;
}

const blit = (g, s, x, y) => g.drawImage(s.c, x - s.ax, y - s.ay, s.w, s.h);

// Is the sprite painted at this point? (x, y relative to its anchor)
function solid(s, x, y) {
  const px = Math.floor((x + s.ax) * R), py = Math.floor((y + s.ay) * R);
  return px >= 0 && py >= 0 && px < s.c.width && py < s.c.height && s.c.getContext('2d').getImageData(px, py, 1, 1).data[3] > 120;
}

// ---------- drawing helpers ----------

function poly(g, pts, fill, stroke) {
  g.beginPath();
  for (const p of pts) g.lineTo(...p);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 0.8; g.stroke(); }
}

function oval(g, x, y, rx, ry, fill) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 7);
  g.fillStyle = fill;
  g.fill();
}

function line(g, pts, width, color) {
  g.beginPath();
  for (const p of pts) g.lineTo(...p);
  g.lineWidth = width;
  g.strokeStyle = color;
  g.stroke();
}

// Draw on an upright wall between two ground points: fn gets a flat space, x along the wall in
// pixels (36 per tile), y up as negative numbers.
function onWall(g, x0, y0, x1, y1, fn) {
  const [ax, ay] = iso(x0, y0), [bx, by] = iso(x1, y1), len = Math.hypot(x1 - x0, y1 - y0) * 36;
  g.save();
  g.transform((bx - ax) / len, (by - ay) / len, 0, 1, ax, ay);
  fn(len);
  g.restore();
}

function brickWall(g, x0, y0, x1, y1, z0, z1, color, r, brick = 1) {
  onWall(g, x0, y0, x1, y1, len => {
    g.fillStyle = color;
    g.fillRect(0, -z1, len, z1 - z0);
    g.save();
    g.beginPath();
    g.rect(0, -z1, len, z1 - z0);
    g.clip();
    if (brick) for (let z = z0, row = 0; z < z1; z += 4, row++)
      for (let x = row % 2 ? -5 : 0; x < len; x += 10) {
        g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * 0.14})` : `rgba(255,240,200,${r() * 0.16})`;
        g.fillRect(x, -z - 4, 9.4, 3.4);
      }
    const shade = g.createLinearGradient(0, -z0, 0, -z1);
    shade.addColorStop(0, 'rgba(30,15,0,.35)');
    shade.addColorStop(0.35, 'rgba(0,0,0,0)');
    g.fillStyle = shade;
    g.fillRect(0, -z1, len, z1 - z0);
    g.restore();
    g.strokeStyle = 'rgba(42,28,16,.7)';
    g.lineWidth = 0.8;
    g.strokeRect(0, -z1, len, z1 - z0);
  });
}

// Box with two visible walls and a flat top.
function box(g, x0, y0, x1, y1, z0, z1, color, r, brick) {
  brickWall(g, x0, y1, x1, y1, z0, z1, tone(color, 1.12), r, brick);
  brickWall(g, x1, y1, x1, y0, z0, z1, tone(color, 0.72), r, brick);
  poly(g, [iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)], tone(color, 1.3), 'rgba(42,28,16,.6)');
}

// One roof slope covered in straw, from the eave a-b up to the ridge c-d.
function slope(g, a, b, c, d, color, r) {
  poly(g, [a, b, d, c], color, INK);
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6;
  for (let i = 0; i <= n; i++) {
    const t = (i + r() * 0.6) / (n + 0.6), low = mix(a, b, t), high = mix(c, d, t), s = r() * 0.6;
    line(g, [mix(low, high, s), mix(low, high, Math.min(1, s + 0.25 + r() * 0.35))], 0.9, r() < 0.5 ? 'rgba(60,35,5,.32)' : 'rgba(255,235,160,.35)');
  }
  line(g, [a, b], 3, '#48270dad');
  line(g, [mix(a,c,.06), mix(b,d,.06)], 1.4, '#ffdf8fa8');
  line(g, [a,c], 1.8, '#ffecab85');
  for (const t of [0.33, 0.66]) line(g, [mix(a, c, t), mix(b, d, t)], 0.7, 'rgba(60,35,5,.35)');
}

// Straw roof with four sides meeting in a ridge (rx wide along x; 0 makes a pyramid).
function roof(g, x0, y0, x1, y1, z, h, color, r, ridge = 0) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const p = iso(mx - ridge, my, z + h), q = iso(mx + ridge, my, z + h);
  slope(g, iso(x0, y0, z), iso(x1, y0, z), p, q, tone(color, 0.8), r);
  slope(g, iso(x0, y1, z), iso(x0, y0, z), p, p, tone(color, 1.05), r);
  slope(g, iso(x1, y1, z), iso(x1, y0, z), q, q, tone(color, 0.68), r);
  slope(g, iso(x0, y1, z), iso(x1, y1, z), p, q, tone(color, 1.12), r);
}

// Round mud hut or silo.
function drum(g, x, y, rad, z0, z1, color) {
  const [cx, cy] = iso(x, y), rx = rad * 45, ry = rad * 22.5;
  const fill = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
  fill.addColorStop(0, tone(color, 1.15));
  fill.addColorStop(0.35, tone(color, 1.3));
  fill.addColorStop(1, tone(color, 0.55));
  g.beginPath();
  g.ellipse(cx, cy - z0, rx, ry, 0, 0, Math.PI);
  g.ellipse(cx, cy - z1, rx, ry, 0, Math.PI, 0);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.stroke();
  for (let z = z0 + 5; z < z1 - 2; z += 6) {
    g.beginPath();
    g.ellipse(cx, cy - z, rx, ry, 0, 0.1, Math.PI - 0.1);
    g.strokeStyle = 'rgba(60,35,10,.22)';
    g.stroke();
  }
}

function cone(g, x, y, rad, z, h, color, r) {
  const [cx, cy] = iso(x, y, z), rx = rad * 45, ry = rad * 22.5, top = [cx, cy - h];
  const fill = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
  fill.addColorStop(0, tone(color, 1.1));
  fill.addColorStop(0.35, tone(color, 1.25));
  fill.addColorStop(1, tone(color, 0.6));
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, -0.25, Math.PI + 0.25);
  g.lineTo(...top);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.stroke();
  for (let i = 0; i < rad * 70; i++) {
    const a = -0.2 + r() * (Math.PI + 0.4), s = 0.15 + r() * 0.6, e = Math.min(1, s + 0.3);
    const at = k => [top[0] + Math.cos(a) * rx * k, top[1] + (h + Math.sin(a) * ry) * k];
    line(g, [at(s), at(e)], 0.8, r() < 0.5 ? 'rgba(60,35,5,.35)' : 'rgba(255,235,160,.4)');
  }
}

function flag(g, x, y, z, h, color) {
  const [px, py] = iso(x, y, z);
  line(g, [[px, py], [px, py - h]], 1.8, INK);
  line(g, [[px, py], [px, py - h]], 0.9, '#a5783f');
  poly(g, [[px, py - h], [px + 15, py - h + 3], [px + 10, py - h + 6], [px + 15, py - h + 10], [px, py - h + 10]], color, INK);
}

function banner(g, x, top, w, h, color) { // in onWall space
  g.fillStyle = color;
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.beginPath();
  for (const p of [[x, top], [x + w, top], [x + w, top + h], [x + w / 2, top + h - 4], [x, top + h]]) g.lineTo(...p);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillRect(x + w / 2 - 1, top + 2, 2, h - 8);
}

function doorway(g, x, w, h) { // in onWall space
  g.fillStyle = '#7a5229';
  g.fillRect(x - 2, -h - 2, w + 4, h + 2);
  g.fillStyle = '#1d120a';
  g.fillRect(x, -h, w, h);
}

function post(g, x, y, h, w = 2.4, color = '#8a5d30') {
  const [px, py] = iso(x, y);
  line(g, [[px, py], [px, py - h]], w + 1.2, INK);
  line(g, [[px, py], [px, py - h]], w, color);
}

function fence(g, x0, y0, x1, y1, r) {
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) * 3);
  for (const z of [4, 8]) line(g, [iso(x0, y0, z), iso(x1, y1, z)], 1.6, '#6e4824');
  for (let i = 0; i <= n; i++) post(g, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 10 + r() * 3, 1.8);
}

function log(g, x, y, z) {
  const [ax, ay] = iso(x, y, z), [bx, by] = iso(x + 0.8, y, z);
  line(g, [[ax, ay], [bx, by]], 7.4, INK);
  line(g, [[ax, ay], [bx, by]], 6, '#8c5f33');
  line(g, [[ax, ay - 1.5], [bx, by - 1.5]], 1.4, '#ad8049');
  oval(g, bx, by, 2.7, 3, '#dcb982');
  oval(g, bx, by, 1.2, 1.4, '#b08a55');
}

function rock(g, x, y, s, color, r) {
  const pts = [];
  for (let a = 0; a < 6; a++) {
    const k = s * (0.8 + r() * 0.4);
    pts.push([x + Math.cos((a * Math.PI) / 3) * k, y - s * 0.45 + Math.sin((a * Math.PI) / 3) * k * 0.75]);
  }
  poly(g, pts, color, INK);
  poly(g, [pts[3], pts[4], pts[5], [x, y - s * 0.4]], tone(color, 1.35));
  poly(g, [pts[0], pts[1], [x, y - s * 0.4]], 'rgba(0,0,0,.28)');
}

// Worn earth under a building.
function dirt(g, w, r) {
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * 2 * Math.PI, k = w * (0.6 + r() * 0.05);
    const c = Math.cos(a), s = Math.sin(a), q = k / Math.max(Math.abs(c), Math.abs(s)) ** 0.75;
    pts.push(iso(w / 2 + c * q * 0.8, w / 2 + s * q * 0.8));
  }
  g.globalAlpha = 0.75;
  poly(g, pts, '#a08553');
  g.globalAlpha = 1;
  for (let i = 0; i < w * 30; i++) oval(g, ...iso(r() * w, r() * w), 1 + r() * 2, 0.6 + r(), r() < 0.5 ? 'rgba(70,45,15,.25)' : 'rgba(230,205,150,.3)');
}

// ---------- buildings ----------

const MUD = '#b98d58', STRAW = '#c9a04c', WOOD = '#8f6236', STONE = '#a49d8c';

// Each age has its own materials and architectural details.
const DRAW = [
  [MUD, STRAW, WOOD, STONE],
  ['#c29164','#ac703a','#663a21','#998976'],
  ['#e5c690','#bf5735','#784528','#c5ae87'],
  ['#c7c5b3','#44647a','#523930','#87909b'],
].map(([MUD, STRAW, WOOD, STONE], age) => ({
  house(g, c, r) {
    if (age) {
      const h = 20 + age * 4;
      box(g, .32, .32, 1.68, 1.68, 0, h, MUD, r);
      onWall(g, .32, 1.68, 1.68, 1.68, len => {
        doorway(g, len / 2 - 6, 12, 18);
        banner(g, 4, 3 - h, 7, 12, c);
      });
      onWall(g, 1.68, 1.68, 1.68, .32, len => {
        for (const x of [8, len - 16]) {
          g.fillStyle = WOOD;
          g.fillRect(x,-21,9,12);
          g.fillStyle = '#ffcf77';
          for (const dx of [1,5]) g.fillRect(x+dx,-19,3,8);
        }
      });
      if (age >= 2) for (const x of [.34,1.66]) drum(g,x,1.75,.075,0,h,STONE);
      roof(g,.12,.12,1.88,1.88,h,22,STRAW,r,.35);
      if (age === 3) line(g,[iso(.55,1,h+23),iso(1.45,1,h+23)],3,'#e9be67');
      flag(g,1,1,h+22,14,c);
      return;
    }
    drum(g, 1, 1, 0.66, 0, 19, MUD);
    const [x, y] = iso(1, 1);
    poly(g, [[x - 14, y + 11], [x - 14, y - 4], [x - 4, y - 1], [x - 4, y + 14]], '#1d120a', '#7a5229');
    poly(g, [[x + 6, y + 3], [x + 14, y], [x + 14, y - 6], [x + 6, y - 3]], '#1d120a', '#7a5229');
    // Warm shutter light, timber jambs and a low stone doorstep.
    poly(g, [[7,42],[13,39],[13,34],[7,37]], '#ffc361');
    line(g, [[10,36],[10,41]], 1.5, '#55331c');
    poly(g, [[-15,43],[-4,46],[-9,50],[-21,47]], '#bda47e', '#61452c');
    for (const dx of [-15,-3]) line(g, [[dx,26],[dx,dx === -15 ? 43 : 46]], 2.5, '#663a1b');
    cone(g, 1, 1, 0.84, 16, 32, STRAW, r);
    flag(g, 1, 1, 46, 14, c);
    drum(g, 1.75, 1.35, 0.09, 0, 6, '#b5643a');
  },
  granary(g, c, r) {
    for (const [x, y, s, h] of [[1, 0.85, 0.56, 34], [2.15, 1.15, 0.5, 28], [1.05, 2.05, 0.6, 24]]) {
      drum(g, x, y, s, 0, h, '#c79c66');
      cone(g, x, y, s + 0.1, h - 1, 20, STRAW, r);
      const [px, py] = iso(x, y, h * 0.45);
      poly(g, [[px - 5, py + s * 22], [px - 5, py + s * 22 - 8], [px + 3, py + s * 22 - 8], [px + 3, py + s * 22]], '#2b1a0c', '#7a5229');
    }
    for (const [x, y] of [[2.1, 2.2], [2.4, 2], [2.2, 2.5], [2.6, 2.35]]) {
      const [px, py] = iso(x, y);
      oval(g, px, py - 3, 6, 5.4, INK);
      oval(g, px, py - 3, 5.2, 4.6, '#d9bd84');
      oval(g, px, py - 6.6, 2.6, 1.6, '#e8c84f');
    }
    flag(g, 1, 0.85, 50, 16, c);
  },
  pit(g, c, r) {
    for (const [x, y] of [[0.3, 0.3], [1.5, 0.3], [2.7, 0.3], [0.3, 1.5]]) post(g, x, y, 28, 3.4);
    poly(g, [iso(0.3, 0.3), iso(2.7, 0.3), iso(2.7, 1.5), iso(0.3, 1.5)], '#6f5430');
    for (const [x, y, z] of [[0.5, 0.6, 4], [0.5, 0.85, 4], [0.5, 1.1, 4], [0.5, 0.72, 10], [0.5, 0.98, 10]]) log(g, x, y, z);
    for (const [x, y, s] of [[1.9, 0.8, 7], [2.2, 1.1, 8], [1.75, 1.15, 6]]) rock(g, ...iso(x, y), s, STONE, r);
    for (const [x, y] of [[1.5, 1.5], [2.7, 1.5], [0.3, 1.5]]) post(g, x, y, 28, 3.4);
    roof(g, 0.1, 0.1, 2.9, 1.7, 26, 20, STRAW, r, 0.9);
    for (const [x, y, z] of [[0.4, 2.1, 4], [0.4, 2.35, 4], [0.4, 2.6, 4], [0.4, 2.22, 10], [0.4, 2.48, 10], [0.4, 2.35, 16]]) log(g, x, y, z);
    for (const [x, y, s, k] of [[2, 2.15, 8, STONE], [2.4, 2.3, 7, '#e0b52e'], [2.1, 2.55, 7, '#e0b52e'], [2.5, 2.6, 6, STONE]]) rock(g, ...iso(x, y), s, k, r);
    flag(g, 2.7, 1.5, 24, 24, c);
  },
  barracks(g, c, r) {
    box(g, 0.2, 0.2, 2.8, 1.5, 0, 30, MUD, r);
    poly(g, [iso(0.4, 0.4, 30), iso(2.6, 0.4, 30), iso(2.6, 1.3, 30), iso(0.4, 1.3, 30)], '#8d6b42', 'rgba(42,28,16,.5)');
    onWall(g, 0.2, 1.5, 2.8, 1.5, len => {
      for (let x = 6; x < len; x += 11) { oval(g, x, -25, 2, 2, INK); oval(g, x, -25, 1.3, 1.3, '#a87644'); }
      doorway(g, len / 2 - 7, 14, 19);
      banner(g, 12, -22, 11, 18, c);
      banner(g, len - 23, -22, 11, 18, c);
    });
    onWall(g, 2.8, 1.5, 2.8, 0.2, len => {
      oval(g, len / 2, -15, 8, 8, INK);
      oval(g, len / 2, -15, 7, 7, c);
      oval(g, len / 2, -15, 3, 3, '#e8cf93');
    });
    fence(g, 0.2, 1.6, 0.2, 2.8, r);
    const [x, y] = iso(1.1, 2.3); // training dummy
    line(g, [[x, y], [x, y - 22]], 3.6, INK);
    line(g, [[x, y], [x, y - 22]], 2.2, WOOD);
    line(g, [[x - 8, y - 15], [x + 8, y - 15]], 3, WOOD);
    oval(g, x, y - 13, 4.4, 6, '#d6b35e');
    oval(g, x, y - 23, 3.6, 3.8, '#d6b35e');
    for (const k of [0, 0.22, 0.44]) { // spears on a rack
      const [a, b] = iso(1.9 + k, 2.2);
      line(g, [[a, b], [a + 3, b - 27]], 1.6, '#6e4824');
      poly(g, [[a + 1, b - 26], [a + 3.4, b - 33], [a + 5, b - 26]], '#cfcabb', INK);
    }
    fence(g, 0.2, 2.8, 1.9, 2.8, r);
  },
  range(g, c, r) {
    box(g, 0.2, 0.2, 1.7, 1.4, 0, 24, MUD, r);
    onWall(g, 0.2, 1.4, 1.7, 1.4, len => { doorway(g, len / 2 - 6, 12, 17); banner(g, 4, -20, 9, 15, c); });
    roof(g, 0.05, 0.05, 1.85, 1.55, 23, 22, STRAW, r, 0.35);
    fence(g, 1.9, 0.2, 2.8, 0.2, r);
    fence(g, 2.8, 0.2, 2.8, 1.9, r);
    for (const [x, y] of [[2.3, 0.9], [2.35, 1.9], [1.3, 2.4]]) {
      const [a, b] = iso(x, y);
      line(g, [[a - 7, b + 2], [a, b - 22], [a + 7, b + 2]], 2, '#6e4824');
      for (const [s, k] of [[10.5, INK], [9.6, '#e9dcb8'], [7, c], [4.4, '#e9dcb8'], [2, '#c4342a']]) oval(g, a, b - 14, s * 0.86, s, k);
      line(g, [[a + 1, b - 15], [a + 10, b - 20]], 1.2, '#3b2611');
    }
    fence(g, 0.2, 1.6, 0.2, 2.8, r);
    fence(g, 0.2, 2.8, 1.9, 2.8, r);
  },
  stable(g, c, r) {
    brickWall(g, 0.2, 0.3, 2.8, 0.3, 0, 24, '#4a3219', r, 0);
    poly(g, [iso(0.2, 0.3), iso(2.8, 0.3), iso(2.8, 1.6), iso(0.2, 1.6)], '#4a3219');
    brickWall(g, 2.8, 1.6, 2.8, 0.3, 0, 24, tone(MUD, 0.72), r);
    for (const x of [0.75, 1.65]) { // horses looking out
      const [a, b] = iso(x, 1.45);
      poly(g, [[a - 6, b], [a - 5, b - 15], [a + 2, b - 21], [a + 9, b - 13], [a + 7, b - 10], [a + 2, b - 12], [a + 4, b]], '#7d4d26', INK);
      line(g, [[a - 5, b - 13], [a + 1, b - 20]], 2, INK);
      oval(g, a + 3.4, b - 16, 0.9, 0.9, '#000');
    }
    onWall(g, 0.2, 1.6, 2.8, 1.6, len => {
      g.fillStyle = WOOD;
      g.strokeStyle = INK;
      g.lineWidth = 0.8;
      for (const x of [0, len / 3, (2 * len) / 3, len - 4]) { g.fillRect(x, -24, 4, 24); g.strokeRect(x, -24, 4, 24); }
      g.fillRect(0, -9, (2 * len) / 3, 3);
      g.strokeRect(0, -9, (2 * len) / 3, 3);
      banner(g, len - 22, -21, 12, 18, c);
    });
    roof(g, 0, 0.1, 3, 1.8, 23, 24, STRAW, r, 1);
    const [x, y] = iso(1.9, 2.3); // hay
    oval(g, x, y - 4, 17, 10, INK);
    oval(g, x, y - 4, 16, 9, '#d8b24c');
    for (let i = 0; i < 40; i++) { const a = x - 13 + r() * 26, b = y - 9 + r() * 10; line(g, [[a, b], [a + r() * 6 - 3, b - 3]], 0.8, r() < 0.5 ? '#f0d886' : '#a47e28'); }
    fence(g, 0.2, 1.8, 0.2, 2.8, r);
    fence(g, 0.2, 2.8, 2.8, 2.8, r);
  },
  tower(g, c, r) {
    box(g, 0.45, 0.45, 1.55, 1.55, 0, 8, '#8b8577', r);
    box(g, 0.55, 0.55, 1.45, 1.45, 8, 62, STONE, r);
    onWall(g, 0.55, 1.45, 1.45, 1.45, len => {
      doorway(g, len / 2 - 5, 10, 22);
      g.fillStyle = '#1d120a';
      g.fillRect(len / 2 - 1.5, -44, 3, 10);
    });
    onWall(g, 1.45, 1.45, 1.45, 0.55, len => { g.fillStyle = '#1d120a'; g.fillRect(len / 2 - 1.5, -40, 3, 10); });
    box(g, 0.4, 0.4, 1.6, 1.6, 62, 73, WOOD, r, 0);
    onWall(g, 0.4, 1.6, 1.6, 1.6, len => banner(g, len / 2 - 6, -71, 12, 18, c));
    for (const [x, y] of [[0.45, 0.45], [1.55, 0.45], [0.45, 1.55], [1.55, 1.55]]) line(g, [iso(x, y, 73), iso(x, y, 90)], 2.6, '#6e4824');
    roof(g, 0.25, 0.25, 1.75, 1.75, 88, 20, STRAW, r);
    flag(g, 1, 1, 106, 15, c);
  },
  tc(g, c, r) {
    box(g, 0.1, 0.1, 2.9, 2.9, 0, 5, STONE, r);
    for (const [x, y] of [[0.4, 0.4], [2.6, 0.4]]) line(g, [iso(x, y, 5), iso(x, y, 50)], 4, '#6e4824');
    box(g, 0.55, 0.55, 2.35, 2.2, 5, 42, MUD, r);
    onWall(g, 0.55, 2.2, 2.35, 2.2, len => {
      doorway(g, len / 2 - 8, 16, 29);
      banner(g, 4, -38, 12, 24, c);
      banner(g, len - 16, -38, 12, 24, c);
    });
    onWall(g, 2.35, 2.2, 2.35, 0.55, len => {
      for (const x of [10, len - 20]) {
        g.fillStyle = '#7a5229'; g.fillRect(x - 1.5, -33.5, 13, 13); g.fillStyle = '#3e2717'; g.fillRect(x, -32, 10, 10);
        g.fillStyle = '#ffc66b';
        for (const dx of [1, 5.5]) for (const dy of [1, 5.5]) g.fillRect(x + dx, -32 + dy, 3.5, 3.5);
      }
    });
    if (age) {
      for (const x of [.6,2.3]) {
        drum(g,x,2.34,.11,5,41,age === 1 ? WOOD : STONE);
        drum(g,x,2.34,.15,36,41,age === 3 ? '#dba947' : WOOD);
      }
    }
    roof(g,.3,.3,2.6,2.45,40,46-age*6,STRAW,r,.25+age*.13);
    if (age >= 2) {
      box(g,1,1,1.9,1.75,62,78,MUD,r);
      roof(g,.85,.85,2.05,1.9,76,16,STRAW,r,.2);
      if (age === 3) for (const x of [.9,2]) drum(g,x,1.91,.06,75,84,'#ecc461');
    }
    flag(g, 1.45, 1.37, age >= 2 ? 91 : 84 - age * 6, 20, c);
    for (const [x, y] of [[0.4, 2.65], [2.6, 2.65]]) { // carved poles
      const [px, py] = iso(x, y, 5);
      line(g, [[px, py], [px, py - 32]], 6, INK);
      line(g, [[px, py], [px, py - 32]], 4.6, WOOD);
      for (const z of [8, 16, 24]) line(g, [[px - 2.2, py - z], [px + 2.2, py - z]], 2.4, c);
      oval(g, px, py - 35, 4.4, 4.4, INK);
      oval(g, px, py - 35, 3.5, 3.5, '#e8cf93');
    }
    const [fx, fy] = iso(1.5, 2.65, 5); // camp fire
    for (let a = 0; a < 7; a++) rock(g, fx + Math.cos(a * 0.9) * 8, fy + Math.sin(a * 0.9) * 4, 2.6, STONE, r);
    poly(g, [[fx - 4, fy], [fx - 2, fy - 8], [fx, fy - 5], [fx + 1, fy - 13], [fx + 5, fy - 4], [fx + 4, fy]], '#f08a24');
    poly(g, [[fx - 2, fy], [fx, fy - 7], [fx + 2, fy]], '#ffe27a');
  },
  market(g, c, r) {
    box(g, 0.2, 0.2, 1.5, 1.3, 0, 26, MUD, r);
    onWall(g, 0.2, 1.3, 1.5, 1.3, len => doorway(g, len / 2 - 6, 12, 18));
    roof(g, 0.05, 0.05, 1.65, 1.45, 25, 20, STRAW, r, 0.3);
    for (const [x, y, k] of [[1.9, 0.4, c], [0.4, 1.8, '#e0b548'], [1.8, 1.8, c]]) { // stalls under striped cloth
      for (const [a, b] of [[0, 0], [0.9, 0], [0, 0.8], [0.9, 0.8]]) post(g, x + a, y + b, 20, 1.8);
      box(g, x + 0.05, y + 0.35, x + 0.85, y + 0.75, 0, 8, WOOD, r, 0);
      for (let i = 0; i < 6; i++) oval(g, ...iso(x + 0.15 + i * 0.12, y + 0.55, 10), 2.4, 2.2, ['#b5303a', '#e3c24d', '#6f9a3c'][i % 3]);
      for (let i = 0; i < 6; i++) poly(g, [iso(x + i * 0.15, y - 0.05, 25), iso(x + i * 0.15 + 0.15, y - 0.05, 25), iso(x + i * 0.15 + 0.15, y + 0.95, 18), iso(x + i * 0.15, y + 0.95, 18)], i % 2 ? '#efe4c6' : k, 'rgba(42,28,16,.5)');
    }
  },
  gov(g, c, r) {
    box(g, 0.15, 0.15, 2.85, 2.85, 0, 6, STONE, r);
    box(g, 0.4, 0.4, 2.6, 2.3, 6, 40, '#c9b48a', r);
    onWall(g, 0.4, 2.3, 2.6, 2.3, len => { doorway(g, len / 2 - 8, 16, 32); banner(g, 8, -37, 12, 26, c); banner(g, len - 20, -37, 12, 26, c); });
    box(g, 0.8, 0.8, 2.2, 1.9, 40, 60, '#c9b48a', r);
    onWall(g, 0.8, 1.9, 2.2, 1.9, () => { g.fillStyle = '#1d120a'; for (const x of [10, 22, 34]) g.fillRect(x, -56, 6, 10); });
    flag(g, 1.5, 1.3, 60, 24, c);
  },
  temple(g, c, r) {
    const pale = '#cfc6b0';
    box(g, 0.1, 0.1, 2.9, 2.9, 0, 5, pale, r);
    box(g, 0.3, 0.3, 2.7, 2.7, 5, 10, pale, r);
    box(g, 0.8, 0.6, 2.2, 2, 10, 44, '#a99d82', r);
    for (const [x, y] of [[2.5, 0.5], [2.5, 1.2], [2.5, 1.9], [0.5, 2.5], [1.2, 2.5], [1.8, 2.5], [2.5, 2.5]]) drum(g, x, y, 0.1, 10, 44, pale);
    box(g, 0.35, 0.35, 2.65, 2.65, 44, 50, pale, r, 0);
    roof(g, 0.35, 0.35, 2.65, 2.65, 50, 24, '#b5643a', r, 0.5);
    onWall(g, 0.35, 2.65, 2.65, 2.65, len => { g.fillStyle = c; g.fillRect(0, -49, len, 3); });
  },
  academy(g, c, r) {
    box(g, 0.15, 0.15, 2.85, 2.85, 0, 5, STONE, r);
    box(g, 0.3, 0.3, 2.7, 1.3, 5, 38, '#c4ad80', r);
    onWall(g, 0.3, 1.3, 2.7, 1.3, () => { for (const x of [8, 27, 46, 65]) { g.fillStyle = '#1d120a'; g.fillRect(x, -32, 10, 27); } });
    roof(g, 0.15, 0.15, 2.85, 1.45, 37, 18, '#b5643a', r, 0.9);
    poly(g, [iso(0.5, 1.6, 5), iso(2.6, 1.6, 5), iso(2.6, 2.7, 5), iso(0.5, 2.7, 5)], '#d9c48e', INK);
    for (const [x, y] of [[0.9, 2.2], [2.2, 2.2]]) { // shields and spears
      const [a, b] = iso(x, y, 5);
      line(g, [[a + 6, b], [a + 8, b - 32]], 1.8, '#6e4824');
      oval(g, a, b - 10, 8, 9.5, INK); oval(g, a, b - 10, 7, 8.4, c); oval(g, a, b - 10, 2.6, 3, '#e8cf93');
    }
    flag(g, 2.7, 0.4, 40, 24, c);
  },
  siege(g, c, r) {
    for (const [x, y] of [[0.3, 0.3], [2.7, 0.3]]) post(g, x, y, 30, 3.4);
    poly(g, [iso(0.3, 0.3), iso(2.7, 0.3), iso(2.7, 1.6), iso(0.3, 1.6)], '#6f5430');
    for (const y of [0.6, 0.85, 1.1]) log(g, 0.5, y, 4);
    for (const [x, y] of [[0.3, 1.6], [1.5, 1.6], [2.7, 1.6]]) post(g, x, y, 30, 3.4);
    roof(g, 0.1, 0.1, 2.9, 1.8, 28, 20, STRAW, r, 0.9);
    const [x, y] = iso(1.2, 2.3);
    g.save(); g.translate(x, y); engine(g, c, 'catapult', 0, 0); g.restore();
    for (const [a, b] of [[2.1, 2.2], [2.4, 2.4], [2.1, 2.6]]) rock(g, ...iso(a, b), 6, STONE, r);
    flag(g, 2.7, 1.6, 28, 22, c);
  },
  wall(g, c, r) {
    box(g, 0, 0, 1, 1, 0, 26, STONE, r);
    for (const [x, y] of [[0, 0], [0.65, 0], [0, 0.65], [0.65, 0.65]]) box(g, x, y, x + 0.35, y + 0.35, 26, 33, STONE, r, 0);
  },
  dock(g, c, r) {
    for (const [x, y] of [[0.2, 2.8], [1.4, 2.8], [2.8, 2.8], [2.8, 1.4], [2.8, 0.2]]) line(g, [iso(x, y, -8), iso(x, y, 14)], 4, '#4e331a');
    box(g, 0.1, 0.1, 2.9, 2.9, 0, 8, WOOD, r, 0);
    for (let i = 0.4; i < 2.9; i += 0.35) line(g, [iso(i, 0.1, 8), iso(i, 2.9, 8)], 0.9, 'rgba(42,28,16,.55)');
    box(g, 0.4, 0.4, 1.8, 1.5, 8, 34, MUD, r);
    onWall(g, 0.4, 1.5, 1.8, 1.5, len => { doorway(g, len / 2 - 6, 12, 20); });
    roof(g, 0.2, 0.2, 2, 1.7, 33, 20, STRAW, r, 0.4);
    for (const [x, y] of [[2.3, 0.6], [2.5, 1.2], [0.7, 2.3]]) drum(g, x, y, 0.2, 8, 22, WOOD);
    line(g, [iso(1.5, 2.4, 8), iso(1.5, 2.4, 44), iso(2.4, 2.9, 46)], 2.6, '#6e4824');
    line(g, [iso(2.4, 2.9, 46), iso(2.4, 2.9, 20)], 0.9, '#e4d3a0');
    flag(g, 2.75, 0.3, 8, 34, c);
  },
  wonder(g, c, r) {
    const pale = '#d8c79a';
    for (let i = 0; i < 6; i++) {
      const a = 0.2 + i * 0.36, z = i * 20;
      box(g, a, a, 5 - a, 5 - a, z, z + 20, pale, r);
      onWall(g, a, 5 - a, 5 - a, 5 - a, len => { g.fillStyle = i % 2 ? c : '#b5643a'; g.fillRect(0, -z - 20, len, 3.4); });
      onWall(g, 5 - a, 5 - a, 5 - a, a, len => { g.fillStyle = i % 2 ? c : '#b5643a'; g.fillRect(0, -z - 20, len, 3.4); });
    }
    for (let i = 0; i < 24; i++) box(g, 2.2, 4.8 - i * 0.09, 2.8, 4.9 - i * 0.09, 0, 5 + i * 5, '#efe3bf', r, 0);
    box(g, 2.2, 2.2, 2.8, 2.8, 120, 140, pale, r);
    roof(g, 2.1, 2.1, 2.9, 2.9, 140, 24, '#f2c832', r);
    flag(g, 2.5, 2.5, 160, 20, c);
  },
  farm(g, c, r) {
    poly(g, [iso(0.08, 0.08), iso(2.92, 0.08), iso(2.92, 2.92), iso(0.08, 2.92)], '#7a5a30', '#5a3f1e');
    for (let y = 0.3; y < 2.9; y += 0.3) {
      line(g, [iso(0.15, y), iso(2.85, y)], 3.4, '#5f4423');
      line(g, [iso(0.15, y, 1.4), iso(2.85, y, 1.4)], 1.6, '#94703f');
      for (let x = 0.25; x < 2.8; x += 0.16) {
        const [a, b] = iso(x + r() * 0.06, y), h = 7 + r() * 4;
        line(g, [[a, b], [a + r() * 2 - 1, b - h]], 1.1, r() < 0.5 ? '#7f9a35' : '#a8ab3e');
        oval(g, a, b - h, 1.1, 2.2, '#e3c24d');
      }
    }
    const [x, y] = iso(0.12, 2.88);
    line(g, [[x, y], [x, y - 12]], 2, WOOD);
    poly(g, [[x, y - 12], [x + 9, y - 10], [x, y - 6]], c, INK);
  },
}));

function building(t, o, age = 0) {
  const w = BUILDINGS[t].w, up = t === 'wonder' ? 190 : t === 'tower' ? 130 : t === 'farm' ? 16 : 112;
  return sprite(`b${t}${o}:${age}`, w * 64 + 24, w * 32 + up + 14, w * 32 + 12, up, g => {
    const r = rng(t.length * 977 + w);
    if (t !== 'farm' && t !== 'wall' && t !== 'dock') {
      dirt(g, w, r);
      const [x, y] = iso(w / 2 + 0.18, w / 2);
      oval(g, x, y, w * 27, w * 13, 'rgba(20,14,4,.28)');
    }
    DRAW[age][t](g, TEAM[o], r);
  });
}

// Stakes and rope marking a place under construction.
function site(w, wet) {
  return sprite('site' + w + wet, w * 64 + 24, w * 32 + 40, w * 32 + 12, 26, g => {
    const r = rng(w);
    if (!wet) dirt(g, w, r);
    const q = [[0.15, 0.15], [w - 0.15, 0.15], [w - 0.15, w - 0.15], [0.15, w - 0.15]];
    q.forEach((p, i) => line(g, [iso(...p, 9), iso(...q[(i + 1) % 4], 9)], 1, '#e4d3a0'));
    for (const p of q) post(g, ...p, 15);
    for (let i = 0; i < w * 2; i++) rock(g, ...iso(0.4 + r() * (w - 0.8), 0.4 + r() * (w - 0.8)), 4, STONE, r);
    log(g, 0.5, w * 0.6, 3);
    log(g, 0.6, w * 0.6 + 0.2, 3);
  });
}

// ---------- nature ----------

function nature(t, id) {
  const kind = id % (t === 'tree' ? 12 : 4);
  if (t === 'meat') return sprite('meat', 40, 26, 20, 18, g => {
    oval(g, 0, -3, 13, 6, '#8a2f22');
    oval(g, -2, -5, 9, 4, '#b5523a');
    for (const x of [-6, -1, 4]) line(g, [[x, -9], [x + 2, -1]], 1.4, '#f0e6d0');
  }, true);
  if (t === 'fish') return sprite('fish' + kind, 60, 40, 30, 20, g => {
    const r = rng(kind + 3);
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, 0, 10 + i * 7, 4 + i * 3.4, 0, r() * 6, r() * 6 + 4); g.lineWidth = 1.2; g.strokeStyle = 'rgba(235,248,255,.65)'; g.stroke(); }
    for (let i = 0; i < 4; i++) {
      const x = r() * 30 - 15, y = r() * 14 - 7;
      oval(g, x, y, 5.5, 2.2, '#dfe9ee');
      poly(g, [[x - 4, y], [x - 9, y - 3], [x - 9, y + 3]], '#b9ccd6');
      oval(g, x + 3.4, y - 0.4, 0.7, 0.7, '#1a2a33');
    }
  });
  if (t === 'tree') return sprite('tree' + kind, 84, 104, 42, 88, g => {
    const r = rng(kind * 31 + 5);
    oval(g, 5, 1, 23, 10, 'rgba(18,24,4,.32)');
    const lean = r() * 5 - 2.5;
    line(g, [[0, 2], [lean, -30]], 7, INK);
    line(g, [[0, 2], [lean, -30]], 5.4, '#6f4a28');
    line(g, [[-1.4, 1], [lean - 1.4, -28]], 1.3, '#97703f');
    const foliage = rng(kind * 173 + 8);
    for (let i = 0; i < 9; i++) {
      const x = foliage()*34-17, y = foliage()*9-4;
      line(g, [[x-3,y-4],[x,y],[x+2,y-6]], 1.6, i%2 ? '#789a42' : '#455826');
    }
    for (const side of [-1,1]) {
      line(g, [[side*8,3],[0,-4],[lean,-20],[side*13,-39]], 3, '#644123');
    }
    if (kind % 4 < 2) { // pine
      for (let i = 0; i < 5; i++) {
        const y = -14 - i * 12, s = 24 - i * 4.4, x = lean * (i / 4);
        for (let k = 0; k < 46; k++) {
          const u = r() * 2 - 1, px = x + u * s, py = y - (1 - Math.abs(u)) * 15 + r() * 6;
          line(g, [[px, py - 3], [px + u * 4, py + 4]], 2.6, ['#1f3d1c', '#2d5526', '#3d6b2f', '#56853a'][Math.min(3, Math.floor(r() * 2.4 + (u < 0 ? 1.4 : 0)))]);
        }
      }
    } else { // oak
      const leaves = kind < 4 ? ['#223b24','#315838','#427647','#62994c','#9dbe5a']
        : kind < 8 ? ['#493f15','#67661f','#94962b','#b6b33e','#dbcb62']
        : ['#37391b','#536622','#719332','#8ead46','#afcb63'];
      for (let i = 0; i < 95; i++) {
        const a = r() * 6.3, d = Math.sqrt(r()), x = lean + Math.cos(a) * d * 23, y = -48 + Math.sin(a) * d * 22;
        const lit = (-(x - lean) - (y + 48)) / 46 + r() * 0.5;
        oval(g, x, y, 4 + r() * 4, 3 + r() * 3, leaves[Math.max(0, Math.min(4, Math.floor(i / 34 + 1 + lit * 1.6)))]);
      }
    }
  });
  const big = { w: 64, h: 52, ax: 32, ay: 36 };
  return sprite(t + kind, big.w, big.h, big.ax, big.ay, g => {
    const r = rng(kind * 57 + t.length);
    if (t === 'berry') {
      for (let i = 0; i < 60; i++) {
        const a = r() * 6.3, d = Math.sqrt(r());
        oval(g, Math.cos(a) * d * 18, -10 + Math.sin(a) * d * 11, 3 + r() * 3, 2.4 + r() * 2, ['#2f5420', '#42702a', '#5c8c38', '#78a548'][Math.floor(r() * 2 + i / 30)]);
      }
      for (let i = 0; i < 17; i++) {
        const x = r() * 30 - 15, y = -18 + r() * 16;
        oval(g, x, y, 2.4, 2.4, '#8f1620');
        oval(g, x - 0.7, y - 0.8, 0.9, 0.9, '#ff8f86');
      }
      return;
    }
    const gold = t === 'gold';
    for (const [x, y, s] of [[-11, -4, 11], [9, -6, 13], [-2, 4, 12], [14, 5, 8], [-17, 5, 7]]) rock(g, x + r() * 4 - 2, y, s, gold ? '#8d7442' : '#8f8b82', r);
    for (let i = 0; i < (gold ? 22 : 8); i++) {
      const x = r() * 36 - 18, y = -14 + r() * 18;
      poly(g, [[x - 2.6, y], [x, y - 2.6], [x + 2.8, y - 0.4], [x + 0.6, y + 2.4]], gold ? '#f5c92f' : '#c9c5b9', gold ? '#8a6310' : null);
      if (gold) oval(g, x - 0.4, y - 0.8, 0.9, 0.7, '#fff6b8');
    }
  }, true);
}

// ---------- people ----------

const SKIN = '#c98d5d', SKIN2 = '#a86f43', HAIR = '#2b1b10';
const FRAMES = 8;

// act: 0 idle, 1 walk, 2 chop, 3 mine, 4 pick or farm, 5 hammer, 6 fight
function unit(t, o, act, frame, f, task) {
  const picking = t === 'villager' && act === 4 && (task === 'berry' || task === 'meat');
  if (UNITS[t].sea) return sprite(`u${t}${o}${act}${frame}${f}`, 150, 120, 75, 92, g => {
    g.scale(f, 1);
    ship(g, TEAM[o], t, act, (frame / FRAMES) * 2 * Math.PI);
  }, true);
  if (t === 'artifact') return sprite('artifact' + o, 44, 50, 22, 42, g => {
    poly(g, [[-13, -6], [0, 0], [13, -6], [0, -12]], '#8f6236');
    poly(g, [[-13, -6], [0, 0], [0, 4], [-13, -2]], '#6e4824');
    poly(g, [[13, -6], [0, 0], [0, 4], [13, -2]], '#53361a');
    oval(g, 0, -18, 8, 10, '#e0a92a');
    oval(g, -2.5, -21, 3, 4.5, '#ffe680');
    line(g, [[-4, -29], [4, -29]], 5, '#c98a1d');
    line(g, [[-7, -17], [7, -17]], 3, TEAM[o]);
  }, true);
  return sprite(`u${t}${o}${act}${frame}${f}:${+picking}`, 76, 84, 38, 72, g => {
    g.scale(f, 1);
    const k = (frame / FRAMES) * 2 * Math.PI;
    if (t === 'elephant' || t === 'wildelephant') elephant(g, o === 2 ? null : TEAM[o], act, k);
    else if (t === 'gazelle' || t === 'lion') beast(g, t, act, k);
    else if (t === 'catapult' || t === 'ballista') engine(g, TEAM[o], t, act, k);
    else if (t === 'chariot' || t === 'chariotbow') { g.translate(-8, 0); cart(g, TEAM[o], t, act, k); }
    else if (['cavalry', 'scout', 'horsebow'].includes(t)) horse(g, TEAM[o], act, k, t);
    else {
      if (t === 'villager' && act >= 2 && act <= 4) {
        // Feet remain planted as the worker leans into each stroke.
        const effort = Math.max(0, Math.cos(k - 1.5 * Math.PI));
        g.transform(1, 0, .05 - effort * (act === 4 ? .31 : .21), 1 - effort * .12, 0, 0);
      }
      person(g, TEAM[o], t, act, k, picking);
    }
  }, true);
}

// Swing of a tool: slow lift, fast blow.
const blow = k => { const p = k / (2 * Math.PI); return p < 0.6 ? -1.5 + p * 0.5 : -1.2 + Math.sin(((p - 0.6) / 0.4) * Math.PI) * 2; };

function tool(g, x, y, angle, kind) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  if (kind === 'club') {
    line(g, [[0, 0], [8, 0]], 2, '#6e4824');
    line(g, [[8, 0], [15, 0]], 4.8, '#8f6236');
    for (const d of [9, 12, 15]) oval(g, d, -2.4, 1, 1, '#e5decb');
  } else if (kind === 'sword') {
    line(g, [[0, 0], [3, 0]], 2.4, '#6e4824');
    line(g, [[3.4, -3], [3.4, 3]], 1.8, '#c08a3a');
    poly(g, [[4, -1.6], [15, -1.2], [17.5, 0], [15, 1.2], [4, 1.6]], '#dcd8cc');
  } else if (kind === 'sling') {
    line(g, [[0, 0], [10, 2]], 1.1, '#8a6238');
    oval(g, 11, 2.4, 2.2, 2.2, '#8f8b82');
  } else if (kind === 'spear') {
    line(g, [[-9, 0], [20, 0]], 1.8, '#6e4824');
    poly(g, [[19, -2.4], [27, 0], [19, 2.4]], '#dcd8cc');
  } else {
    line(g, [[-2, 0], [12, 0]], 1.9, '#6e4824');
    if (kind === 'axe') poly(g, [[9, 0], [8, 6], [14, 6], [12.6, 0]], '#c9c5b9');
    if (kind === 'pick') line(g, [[9, -6], [12.5, 0], [9, 6]], 2.4, '#c9c5b9');
    if (kind === 'hammer') { g.fillStyle = '#a9a498'; g.fillRect(9, -3.6, 5, 7.2); }
    if (kind === 'hoe') line(g, [[12, 0], [11, 5.5]], 2.6, '#c9c5b9');
  }
  g.restore();
}

function person(g, color, t, act, k, picking) {
  if (t === 'priest') {
    const a = act === 6 ? Math.sin(k) * 4 : 0, b = act === 1 ? Math.abs(Math.sin(k)) : 0;
    g.translate(0, -b);
    poly(g, [[-4, -23], [4, -23], [7.5, 0], [-7.5, 0]], '#efe6cf');
    poly(g, [[1, -23], [4, -23], [7.5, 0], [2, 0]], 'rgba(60,40,10,.22)');
    poly(g, [[-4, -23], [0, -23], [5, -3], [1, -3]], color);
    oval(g, 0.5, -27, 4.3, 4.7, SKIN);
    oval(g, 2.8, -27, 0.7, 0.8, '#1a0f08');
    line(g, [[0, -24], [2, -20]], 3.4, '#ddd6c4');
    line(g, [[0, -20], [8, -20 - a]], 3, '#efe6cf');
    line(g, [[9, 0 - a], [9, -34 - a]], 2, '#6e4824');
    oval(g, 9, -35 - a, 3.4, 3.4, '#f2c832');
    return;
  }
  const step = act === 1 ? Math.sin(k) : 0, bob = act === 1 ? Math.abs(Math.cos(k)) * 1.4 : act ? 0 : Math.sin(k) * 0.4;
  const fight = t === 'bowman', sling = t === 'slinger', shield = t === 'hoplite' || t === 'swordsman', bend = act === 4 ? 4 : 0;
  // Legs
  line(g, [[1.6, -12], [2 - step * 4.5, -6], [1.6 - step * 6.5, -0.4]], 3.4, SKIN2);
  line(g, [[-1.6, -12], [-1 + step * 4.5, -6], [-1.6 + step * 6.5, 0]], 3.6, SKIN);
  g.translate(0, -bob);
  if (shield) {
    const tail = -10 - step * 2 - (act === 6 ? 3 : 0);
    poly(g, [[-3,-23],[-7,-20],[tail,-9],[-3,-12]], tone(color,.66), '#38281c');
    line(g, [[tail,-10],[-4,-13]], 1.2, '#efc476');
  }
  // Far arm
  if (!fight) line(g, [[2, -21], [5 - step * 3, -16], [7 - step * 4, -12 + bend]], 2.8, SKIN2);
  // Tunic in the player's colour
  poly(g, [[-5 + bend / 2, -23], [4.6 + bend, -23], [5.4, -10], [-5.6, -10]], color);
  poly(g, [[1.5 + bend, -23], [4.6 + bend, -23], [5.4, -10], [2, -10]], 'rgba(0,0,0,.25)');
  poly(g, [[-5.6, -10], [5.4, -10], [6, -6.5], [2, -8], [-2, -6], [-6, -7]], t === 'villager' ? '#c9a46a' : '#6b4726');
  line(g, [[-5, -13], [5, -13]], 1.7, '#4c311a');
  if (t === 'clubman') line(g, [[-4.6, -22], [4, -14]], 2.6, '#8a6238'); // hide strap
  // Head
  const hx = 0.4 + bend * 1.3, hy = -27 + bend * 0.4;
  oval(g, hx, hy, 4.3, 4.7, SKIN);
  g.beginPath();
  g.ellipse(hx - 0.4, hy - 1, 4.7, 4.6, -0.3, Math.PI * 0.82, Math.PI * 1.95);
  g.fillStyle = HAIR;
  g.fill();
  oval(g, hx + 2.4, hy + 0.3, 0.7, 0.8, '#1a0f08');
  if (t === 'clubman') line(g, [[hx - 4.4, hy - 1.6], [hx + 4, hy - 2.4]], 1.6, color);
  if (fight) { line(g, [[hx - 4.4, hy - 1.6], [hx + 4, hy - 2.4]], 1.6, '#e8cf93'); line(g, [[hx - 3, hy - 3], [hx - 6, hy - 10]], 1.8, '#e9e2cf'); }
  // Near arm and what it holds
  if (fight) {
    line(g, [[-6, -24], [-2, -12]], 3.6, '#6b4726'); // quiver
    for (const d of [0, 1.6, 3]) line(g, [[-6.6 + d, -25], [-7.4 + d, -28]], 1, '#e9e2cf');
    const pull = act === 6 ? Math.max(0, Math.sin(k)) * 6 : 0, y = act === 6 ? -20 : -15;
    line(g, [[0, -21], [9, y]], 2.8, SKIN);
    g.beginPath();
    g.arc(6, y, 10, -1.25, 1.25);
    g.lineWidth = 2;
    g.strokeStyle = '#7a4c22';
    g.stroke();
    line(g, [[9.2, y - 9.5], [9 - pull, y], [9.2, y + 9.5]], 0.7, '#efe7d2');
    line(g, [[-1, -20], [8 - pull, y]], 2.6, SKIN);
    if (act === 6) line(g, [[8 - pull, y], [20 - pull, y]], 1.2, '#efe7d2');
    return;
  }
  if (picking) {
    const reach = (1 - Math.sin(k)) / 2;
    const hand = [6 + 8 * reach, -14 + 10 * reach];
    line(g, [[-2,-21],[1,-12],hand], 3.2, SKIN);
    oval(g, ...hand, 2, 1.8, SKIN);
    poly(g, [[-8,-12],[3,-12],[1,-6],[-6,-6]], '#b57a36', INK);
    line(g, [[-7,-10],[2,-10]], 1.3, '#f6d499');
    return;
  }
  const held = t === 'clubman' ? 'club' : t === 'hoplite' ? 'spear' : t === 'swordsman' ? 'sword' : t === 'axeman' ? 'axe' : sling ? 'sling' : { 2: 'axe', 3: 'pick', 4: 'hoe', 5: 'hammer', 6: 'axe' }[act];
  const a = act >= 2 ? blow(k) + (act === 3 ? .35 : 0) + (act === 4 ? 0.7 : 0) : -0.9 + step * 0.3;
  const hand = act >= 2 ? [bend + 2 + Math.cos(a * 0.8) * 7, -20 + Math.sin(a * 0.8) * 7] : [-3.5 + step * 4, -13.5];
  line(g, [[-2.6 + bend / 2, -21], [(hand[0] - 4) / 2, (hand[1] - 18) / 2], hand], 3, SKIN);
  if (act === 6 && (t === 'swordsman' || t === 'clubman') && k >= Math.PI * 1.24) {
    g.beginPath();
    g.arc(...hand, 13, a - 1.15, a);
    g.strokeStyle = '#ffedba96';
    g.lineWidth = 2.4;
    g.stroke();
  }
  if (held) tool(g, ...hand, t === 'hoplite' ? (act === 6 ? -0.1 : -1.2) : a, held);
  if (shield) {
    const w = t === 'hoplite' ? 6.6 : 5;
    oval(g, 4.5, -15, w, w * 1.15, '#e8cf93');
    oval(g, 4.5, -15, w - 1.3, w * 1.15 - 1.4, color);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      oval(g, 4.5 + (w-2.4)*Math.cos(angle), -15 + (w-1.8)*Math.sin(angle), .7, .7, '#ffe5a2');
    }
    line(g, [[-4,-23],[-1,-22],[-2,-18]], 2, '#dbad63');
    oval(g, 4.5, -15, 1.7, 1.9, '#e8cf93');
    g.beginPath(); // bronze helmet
    g.ellipse(0.2, -28, 5, 5, 0, Math.PI * 0.95, Math.PI * 2);
    g.fillStyle = '#c08a3a';
    g.fill();
    if (t === 'hoplite') line(g, [[-5, -29], [-3, -34], [3, -34]], 2.6, color);
  }
}

function ship(g, color, t, act, k) {
  const bob = Math.sin(k) * 1.2, small = t === 'fishboat', wide = t === 'transport', L = small ? 24 : 42, H = small ? 9 : wide ? 17 : 14;
  if (act === 1) for (const x of [-L - 6, -L - 14]) line(g, [[x, 3], [x - 8, 5]], 1.6, 'rgba(240,250,255,.7)');
  g.translate(0, bob);
  const deck = -H + 2;
  if (!small && !wide && t !== 'tradeboat') for (let i = -3; i < 4; i++) { const a = Math.sin(k + i * 0.3) * (act === 1 ? 5 : 1.5); line(g, [[i * 8, -5], [i * 8 + a, 7]], 1.5, '#d9b679'); }
  poly(g, [[-L, deck - 9], [-L + 5, deck - 1], [L - 8, deck - 1], [L + 3, deck - 10], [L - 5, 1], [L - 14, 5], [-L + 12, 5], [-L + 3, 0]], '#8f5c2c');
  poly(g, [[-L + 1, deck + 5], [L - 4, deck + 4], [L - 6, deck + 9], [-L + 2, deck + 10]], color);
  line(g, [[-L, deck - 9], [-L + 5, deck - 1], [L - 8, deck - 1], [L + 3, deck - 10]], 2.2, '#5a3a1c');
  if (t === 'fireship') {
    const lick = act === 6 ? 14 + Math.sin(k) * 6 : 0;
    line(g, [[L - 12, deck], [L - 2, deck - 12]], 3, '#6e4824');
    poly(g, [[L - 6, deck - 11], [L + 4 + lick, deck - 22], [L + 3, deck - 12]], '#f28c1e');
    poly(g, [[L - 5, deck - 12], [L + lick / 2, deck - 18], [L + 1, deck - 12]], '#ffe06a');
  }
  if (t === 'catship') { g.save(); g.translate(6, deck + 3); g.scale(0.75, 0.75); engine(g, color, 'catapult', act === 6 ? 6 : 0, k); g.restore(); }
  if (wide) for (let i = 0; i < 4; i++) { oval(g, -20 + i * 13, deck - 5, 3.6, 4, SKIN); oval(g, -20 + i * 13, deck - 7, 3.8, 2.4, HAIR); }
  const mast = t === 'catship' ? -18 : small ? -2 : wide ? -8 : 0, tall = small ? 30 : 48, half = small ? 11 : 18;
  line(g, [[mast, deck], [mast, deck - tall]], 2.6, '#5a3a1c');
  poly(g, [[mast - half, deck - tall + 3], [mast + half, deck - tall + 1], [mast + half + 5, deck - tall / 2 + 2], [mast + half - 1, deck - 8], [mast - half + 1, deck - 7], [mast - half + 5, deck - tall / 2 + 3]], '#f1e6c8');
  if (t === 'tradeboat') for (const d of [-half / 2, half / 2]) line(g, [[mast + d, deck - tall + 4], [mast + d + 4, deck - tall / 2 + 2], [mast + d, deck - 9]], 4, color);
  else poly(g, [[mast - 5, deck - tall + 12], [mast + 5, deck - tall + 11], [mast + 8, deck - tall / 2 + 3], [mast + 4, deck - 15], [mast - 4, deck - 14], [mast - 1, deck - tall / 2 + 4]], color);
  line(g, [[mast - half - 2, deck - tall + 3], [mast + half + 2, deck - tall + 1]], 2.2, '#5a3a1c');
  if (small) { person2(g, color, 13, deck + 1); line(g, [[19, deck - 11], [30, deck - 18 + bob * 2]], 1.2, '#6e4824'); line(g, [[30, deck - 18 + bob * 2], [32, 4]], 0.6, '#efe7d2'); }
  else oval(g, L - 10, deck + 3, 1.8, 1.8, '#f3ead6');
}

// Mounted archer's or charioteer's bow.
function bow(g, x, y, act, k) {
  const pull = act === 6 ? Math.max(0, Math.sin(k)) * 6 : 0;
  g.beginPath();
  g.arc(x - 3, y, 9, -1.25, 1.25);
  g.lineWidth = 2;
  g.strokeStyle = '#7a4c22';
  g.stroke();
  line(g, [[x, y - 8.5], [x - pull, y], [x, y + 8.5]], 0.7, '#efe7d2');
  if (act === 6) line(g, [[x - pull, y], [x + 11 - pull, y]], 1.2, '#efe7d2');
}

function wheel(g, x, y, rad, turn) {
  oval(g, x, y, rad, rad, '#5a3a1c');
  oval(g, x, y, rad - 1.8, rad - 1.8, '#b98b4a');
  for (let i = 0; i < 3; i++) { const a = turn + i * 1.05; line(g, [[x - Math.cos(a) * rad * 0.8, y - Math.sin(a) * rad * 0.8], [x + Math.cos(a) * rad * 0.8, y + Math.sin(a) * rad * 0.8]], 1.3, '#5a3a1c'); }
}

function cart(g, color, t, act, k) {
  g.save();
  g.translate(13, 1);
  g.scale(0.86, 0.86);
  horse(g, color, act, k, 'bare');
  g.restore();
  line(g, [[-12, -11], [12, -16]], 2, '#6e4824');
  person2(g, color, -14, -14);
  if (t === 'chariotbow') bow(g, -3, -27, act, k);
  else tool(g, -8, -26, act === 6 ? -0.2 + Math.sin(k) * 0.35 : -0.8, 'spear');
  poly(g, [[-23, -20], [-5, -22], [-4, -8], [-22, -7]], color);
  line(g, [[-23, -20], [-5, -22]], 2, '#e8cf93');
  wheel(g, -14, -7, 7.5, act === 1 ? k / 3 : 0);
}

// Upper half of a man standing or sitting on something.
function person2(g, color, x, y) {
  poly(g, [[x - 4.5, y - 14], [x + 4.5, y - 14], [x + 5, y], [x - 5, y]], color);
  poly(g, [[x + 1.5, y - 14], [x + 4.5, y - 14], [x + 5, y], [x + 2, y]], 'rgba(0,0,0,.25)');
  line(g, [[x, y - 11], [x + 8, y - 12]], 2.8, SKIN);
  oval(g, x + 0.6, y - 18, 4.1, 4.5, SKIN);
  g.beginPath();
  g.ellipse(x + 0.2, y - 19, 4.7, 4.6, 0, Math.PI * 0.95, Math.PI * 2);
  g.fillStyle = '#c08a3a';
  g.fill();
}

function elephant(g, color, act, k) {
  const s = act === 1 ? Math.sin(k) : 0, hide = '#8d8780', dark = '#67625c', toss = act === 6 ? Math.sin(k) * 5 : 0;
  for (const [x, d] of [[-11, 1], [9, -1]]) line(g, [[x, -16], [x + s * d * 4, -1]], 7, dark);
  oval(g, -1, -24, 19, 12.5, hide);
  oval(g, -3, -29, 14, 6, tone(hide, 1.2));
  for (const [x, d] of [[-13, -1], [6, 1]]) line(g, [[x, -16], [x + s * d * 4, 0]], 7.6, hide);
  line(g, [[-19, -27], [-22, -14]], 1.8, dark);
  if (color) {
    poly(g, [[-11, -36], [7, -36], [8, -20], [-12, -20]], color);
    line(g, [[-12, -20], [8, -20]], 2, '#e8cf93');
    person2(g, color, -2, -36);
    tool(g, 5, -47, act === 6 ? -0.2 : -0.9, 'spear');
  }
  oval(g, 18, -29, 8.6, 8.6, hide);
  oval(g, 12.5, -28, 5.4, 8, dark);
  line(g, [[24, -27], [28, -18], [27 + toss, -7 - Math.abs(toss)]], 4.4, hide);
  line(g, [[22, -22], [31, -20 - toss / 2]], 2.2, '#f3ead6');
  oval(g, 20.5, -31, 0.9, 0.9, '#000');
}

function beast(g, t, act, k) {
  const lion = t === 'lion', coat = lion ? '#c99545' : '#b9793f', s = act === 1 ? Math.sin(k) : 0, h = lion ? 8 : 11;
  for (const [x, d] of [[-7, 1], [-5, -1], [6, -1], [8, 1]]) line(g, [[x, -h], [x + s * d * 5, 0]], lion ? 2.8 : 1.7, tone(coat, d > 0 ? 1 : 0.75));
  oval(g, 0, -h - 2, 10.5, lion ? 4.8 : 4.2, coat);
  if (!lion) oval(g, 0, -h + 0.6, 8, 1.8, '#f0e2c6');
  line(g, [[-10, -h - 2], [-14, -h + (lion ? 3 : 0)]], 1.6, coat);
  if (lion) { oval(g, 11, -h - 5, 6, 6.4, '#8a5320'); oval(g, 13, -h - 5, 3.8, 3.9, coat); oval(g, 14, -h - 6, 0.8, 0.8, '#000'); return; }
  line(g, [[8, -h - 3], [12, -h - 10]], 3, coat);
  poly(g, [[10, -h - 13], [17, -h - 9], [11, -h - 8]], coat);
  line(g, [[11, -h - 12], [9, -h - 20]], 1.2, '#3b2611');
  oval(g, 12.6, -h - 11, 0.7, 0.7, '#000');
}

function engine(g, color, t, act, k) {
  const turn = act === 1 ? k / 3 : 0, p = act === 6 ? Math.max(0, Math.sin(k)) : 0;
  for (const x of [-11, 13]) wheel(g, x, -10, 6, turn);
  poly(g, [[-19, -12], [16, -18], [20, -14], [-14, -7]], '#8f6236');
  if (t === 'catapult') {
    line(g, [[2, -13], [4, -32], [10, -14]], 3, '#6e4824');
    const a = -2.75 + p * 1.5, x = 4 + Math.cos(a) * 24, y = -22 + Math.sin(a) * 24;
    line(g, [[4, -14], [x, y]], 3, '#a5783f');
    oval(g, x, y, 4.6, 3.4, '#5a3a1c');
    if (p < 0.6) oval(g, x, y - 2, 3.4, 3.2, '#a49d8c');
  } else {
    line(g, [[0, -14], [0, -24]], 3.4, '#6e4824');
    g.beginPath();
    g.ellipse(4, -25, 5, 14, 0.15, -1.5, 1.5);
    g.lineWidth = 3;
    g.strokeStyle = '#7a4c22';
    g.stroke();
    line(g, [[-14, -22], [20, -28]], 3, '#a5783f');
    line(g, [[4, -38], [-4 - p * 6, -24], [6, -12]], 0.9, '#efe7d2');
    line(g, [[-4 - p * 6, -24.5], [24 - p * 6, -29.5]], 1.5, '#e9e2cf');
  }
  for (const x of [-9, 15]) wheel(g, x, -6, 6.6, turn);
  poly(g, [[-16, -16], [-8, -17.5], [-8, -10], [-12, -8], [-16, -8.5]], color);
}

function horse(g, color, act, k, t) {
  const run = act === 1 ? 1 : 0, lift = run ? Math.sin(k * 2) * 1.6 : 0, coat = '#7d4d26', dark = '#59351a';
  const leg = (x, p, c) => {
    const s = run ? Math.sin(k + p) : 0;
    line(g, [[x, -15 - lift], [x + s * 5, -8], [x + s * 9 - (s > 0 ? 0 : 2), -0.5 - Math.max(0, Math.cos(k + p)) * 3 * run]], 3.4, c);
  };
  leg(-9, 2.2, dark);
  leg(10, 0.6, dark);
  g.translate(0, -lift);
  line(g, [[-14, -22], [-20, -18 + lift], [-21, -9]], 3.4, HAIR); // tail
  oval(g, -1, -20, 15, 7.6, coat);
  oval(g, 1, -23, 12, 3.4, tone(coat, 1.2));
  poly(g, [[7, -25], [14, -38], [19, -38], [25, -30], [22.5, -27], [17, -30], [15, -17]], coat);
  line(g, [[7, -27], [14, -39]], 3.2, HAIR); // mane
  poly(g, [[14, -38], [15.4, -43], [17.6, -38]], coat);
  oval(g, 18.6, -34.5, 0.9, 0.9, '#000');
  line(g, [[22, -29], [8, -24]], 1, '#2b1b10');
  g.translate(0, lift);
  leg(-11, 0, coat);
  leg(8, 2.8, coat);
  g.translate(0, -lift);
  if (t === 'bare') return;
  // Saddle cloth and rider
  poly(g, [[-7, -27], [6, -27], [7, -16], [-8, -16]], color);
  line(g, [[-8, -16], [7, -16]], 1.6, '#e8cf93');
  line(g, [[0, -27], [4, -20], [3, -13]], 3.6, SKIN);
  poly(g, [[-5, -40], [4.6, -40], [5, -26], [-5, -26]], color);
  poly(g, [[1.6, -40], [4.6, -40], [5, -26], [2, -26]], 'rgba(0,0,0,.25)');
  line(g, [[-4.6, -38], [4.6, -29]], 2.2, '#b98b4a');
  oval(g, 0.6, -44, 4.2, 4.5, SKIN);
  g.beginPath();
  g.ellipse(0.2, -45, 4.9, 4.8, 0, Math.PI * 0.95, Math.PI * 2);
  g.fillStyle = t === 'cavalry' ? '#c08a3a' : HAIR;
  g.fill();
  if (t === 'cavalry') line(g, [[-1, -49], [-5, -54]], 2.4, color);
  if (t === 'horsebow') { line(g, [[0, -37], [9, -37]], 3, SKIN); return bow(g, 12, -37, act, k); }
  const a = act === 6 ? -0.2 + Math.sin(k) * 0.35 : -0.75, reach = act === 6 ? Math.max(0, Math.sin(k)) * 6 : 0;
  line(g, [[-2, -38], [3 + reach / 2, -33], [7 + reach, -35]], 3, SKIN);
  tool(g, 7 + reach, -35, a, 'spear');
}

// ---------- ground ----------

// The land as one picture, N * 64 wide when drawn; big maps are painted at lower resolution to save memory.
function ground(water) {
  const k = Math.min(1, 96 / N), c = canvas(N * 64 * k, N * 32 * k), g = c.getContext('2d'), r = rng(11);
  g.scale(k, k);
  g.translate(N * 32, 0);
  poly(g, [iso(0, 0), iso(N, 0), iso(N, N), iso(0, N)], '#758a3e');
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 1100; i++) {
    const [x, y] = iso(r() * N, r() * N), s = 40 + r() * 190;
    g.save();
    g.translate(x, y);
    g.scale(1, 0.5);
    const fill = g.createRadialGradient(0, 0, 0, 0, 0, s), color = ['143,158,72', '88,112,42', '156,148,82', '100,128,52', '166,142,86', '120,146,58'][Math.floor(r() * 6)];
    fill.addColorStop(0, `rgba(${color},.34)`);
    fill.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = fill;
    g.fillRect(-s, -s, 2 * s, 2 * s);
    g.restore();
  }
  // Mảng đất trống lẫn trong cỏ, để nhìn xa không còn là một tấm thảm xanh đều.
  const dat = rng(57);
  for (let i = 0; i < N * N / 45; i++) {
    const [cx, cy] = iso(dat() * N, dat() * N), n = 6 + Math.floor(dat() * 14), mau = ['122,98,58', '139,113,68', '108,90,56'][Math.floor(dat() * 3)];
    for (let j = 0; j < n; j++) {
      const x = cx + (dat() - .5) * 70, y = cy + (dat() - .5) * 30, s = 8 + dat() * 20, f = g.createRadialGradient(x, y, 0, x, y, s);
      f.addColorStop(0, `rgba(${mau},.42)`); f.addColorStop(.6, `rgba(${mau},.22)`); f.addColorStop(1, `rgba(${mau},0)`);
      g.save(); g.translate(x, y); g.scale(1, .5); g.translate(-x, -y); g.fillStyle = f; g.fillRect(x - s, y - s, 2 * s, 2 * s); g.restore();
    }
  }
  for (let i = 0; i < 70000; i++) {
    const [x, y] = iso(r() * N, r() * N);
    g.fillStyle = ['rgba(60,82,24,.45)', 'rgba(178,190,96,.4)', 'rgba(90,112,40,.5)', 'rgba(205,190,120,.28)'][Math.floor(r() * 4)];
    g.fillRect(x, y, 1 + r(), 1.4 + r() * 2.4);
  }
  for (let i = 0; i < 1500; i++) {
    const [x, y] = iso(r() * N, r() * N);
    oval(g, x, y, 1.2 + r() * 1.6, 0.8 + r(), ['#9b9482', '#b8b09a', '#d9cf6a', '#e6e2d0'][Math.floor(r() * 4)]);
  }
  // Seeded meadow patches baked into the terrain once per map.
  const meadow = rng(803);
  for (let i = 0; i < N * N / 5; i++) {
    const [cx, cy] = iso(meadow() * N, meadow() * N);
    const flower = meadow() < .24, petal = meadow() < .5 ? '#ffdc76' : '#fff1cf';
    for (let j = 0; j < 9; j++) {
      const x = cx + meadow() * 56, y = cy + meadow() * 19, h = 2 + meadow() * 4;
      oval(g, x + 1, y, 4, 1.3, '#273b203d');
      line(g, [[x - 2, y - h * .7], [x, y], [x + 2, y - h]], 1.3, '#425d27');
      line(g, [[x, y], [x - 1, y - h]], 1, '#bed06a');
      if (flower && j % 2) oval(g, x - 1, y - h, 1.5, 1, petal);
    }
  }
  // Beach, shallows and deep water: one pixel for each tile, stretched so the edges turn soft.
  if (water.includes(1)) {
    const near = (i, d, v) => { for (let y = -d; y <= d; y++) for (let x = -d; x <= d; x++) { const a = (i % N) + x, b = Math.floor(i / N) + y; if (a >= 0 && b >= 0 && a < N && b < N && water[b * N + a] === v) return true; } return false; };
    const layer = (rgb, on) => {
      const m = canvas(N, N), q = m.getContext('2d'), px = q.createImageData(N, N);
      for (let i = 0; i < N * N; i++) px.data.set([...rgb, on(i) ? 255 : 0], i * 4);
      q.putImageData(px, 0, 0);
      g.save();
      g.transform(32, 16, -32, 16, 0, 0);
      g.drawImage(m, 0, 0);
      g.restore();
    };
    layer([214, 193, 138], i => near(i, 1, 1));
    layer([86, 164, 178], i => water[i]);
    layer([42, 104, 150], i => water[i] && !near(i, 1, 0));
    layer([30, 82, 128], i => water[i] && !near(i, 3, 0));
    for (let i = 0; i < 9000; i++) {
      const a = r() * N, b = r() * N;
      if (!water[Math.floor(b) * N + Math.floor(a)]) continue;
      const [x, y] = iso(a, b), w = 5 + r() * 10;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + w / 2, y - 3, x + w, y);
      g.lineWidth = 1.2;
      g.strokeStyle = 'rgba(225,243,250,.28)';
      g.stroke();
    }
  }
  return c;
}

// ---------- interface pictures ----------

const GOOD = {
  f(g) {
    line(g, [[4, 18], [9, 13]], 5, '#f3ead6');
    oval(g, 14, 9, 8, 7, '#a3492a');
    oval(g, 12.5, 7, 4.6, 3.2, '#cf7a4c');
  },
  w(g) { for (const [x, y] of [[6, 15], [15, 15], [10.5, 8]]) { oval(g, x, y, 4.8, 4.8, '#8c5f33'); oval(g, x, y, 3.5, 3.5, '#dcb982'); oval(g, x, y, 1.6, 1.6, '#b08a55'); } },
  g(g) { for (const [x, y] of [[7, 15], [15, 14], [11, 8]]) { oval(g, x, y, 5.2, 4.4, '#d9a21b'); oval(g, x - 1, y - 1.2, 3, 2, '#ffe680'); } },
  s(g) { const r = rng(4); rock(g, 7, 17, 6.4, '#9b968b', r); rock(g, 15, 16, 6.4, '#b3aea2', r); rock(g, 11, 10, 5.6, '#8d887d', r); },
  age(g) { poly(g, [[11, 2], [20, 11], [14.5, 11], [14.5, 19], [7.5, 19], [7.5, 11], [2, 11]], '#f2cf62'); },
};

const icons = new Map();
function icon(t, o = 0) {
  const key = t + o;
  if (!icons.has(key)) {
    const s = GOOD[t] ? sprite('i' + t, 22, 22, 0, 0, GOOD[t], true)
      : BUILDINGS[t] ? building(t, o)
      : t === 'tree' || t === 'berry' || t === 'gold' || t === 'stone' || t === 'meat' || t === 'fish' ? nature(t, 0)
      : unit(t, o, 0, 0, 1);
    // Trim the empty border so every picture fills its button.
    const { width: w, height: h } = s.c, px = s.c.getContext('2d').getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 3, p = 0; i < px.length; i += 4, p++) if (px[i] > 200) {
      const x = p % w, y = Math.floor(p / w);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const c = canvas(x1 - x0 + 1, y1 - y0 + 1);
    c.getContext('2d').drawImage(s.c, -x0, -y0);
    icons.set(key, c.toDataURL());
  }
  return icons.get(key);
}
return { TEAM, iso, blit, solid, building, site, nature, FRAMES, unit, ground, icon };
})();
let __cc_localPromise;
const __cc_openLocal = () => __cc_localPromise ??= (async () => {
// local.js
const { welcome, store, rooms } = __cc_rooms;
// A match against computers without a server: the rooms run in this page and saves go to the browser's database.

const db = await new Promise(done => {
  const open = indexedDB.open('co-chien', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('files');
  open.onsuccess = () => done(open.result);
  open.onerror = () => done(null);
}).catch(() => null); // private windows may refuse: play on, saving reports the failure
const files = mode => db.transaction('files', mode).objectStore('files');
const found = new Map();
store.read = (code, kind) => found.get(`${code}.${kind}`);
store.write = (code, kind, data) => {
  if (!db) { if (kind === 'save') throw Error('no database'); return; }
  // shortcut: one save and one replay for each browser, list them by code when people ask for more
  const all = files('readwrite');
  all.delete(IDBKeyRange.bound(kind, kind + '/~'));
  all.put(data, `${kind}/${code}`);
};

// Ván đang chạy trong trang này, cho menu MIS. client.js không nạp thẳng tệp này được khi chưa vào trận nên lấy qua window.
window.CoChienVan = () => [...rooms.values()].findLast(r => r.game && !r.over)?.game;

// Looks like a WebSocket to client.js.
async function localSocket(code) {
  if (db && code) for (const kind of ['save', 'replay']) {
    const data = await new Promise(done => { const q = files('readonly').get(`${kind}/${code}`); q.onsuccess = () => done(q.result); q.onerror = () => done(); });
    if (data) found.set(`${code}.${kind}`, data);
  }
  const on = {}, end = code => { if (page.readyState === 3) return; page.readyState = host.readyState = 3; on.close(); page.onclose({ code }); };
  const host = { readyState: 1, on: (k, f) => { on[k] = f; }, send: data => setTimeout(() => page.onmessage({ data })), close: end };
  const page = { readyState: 1, send: data => setTimeout(() => on.message(data)), close: end };
  welcome(host);
  setTimeout(() => page.onopen());
  return page;
}
return { localSocket };
})();
(() => {
// client.js
const { setSize, TICK, POP_MAX, SEATS, WILD, CARGO, GOODS, AGES, MODES, WAVES, MAPS, LEVELS, UNITS, BUILDINGS, TECHS, CIVS, RES, NOT_OURS, stats, item, price, refuse, shoreFits, reveal, HIEU } = __cc_rules;
const { SERVER } = __cc_may_chu;
const { TEAM, FRAMES, iso, blit, solid, building, site, nature, unit, ground, icon } = __cc_art;

const $ = id => document.getElementById(id);
const cv = $('view'), g = cv.getContext('2d', { alpha: false }), mg = $('map').getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// What this browser knows about the match.
const units = new Map(), blds = new Map(), res = new Map();
const MOST = 144 * 144; // tiles of the largest map
const vis = new Uint8Array(MOST), seen = new Uint8Array(MOST), water = new Uint8Array(MOST);
let players = [], who = [], me = 0, stock = null, live = false, fresh = false, snapAt = 0;

// What the player is doing.
const cam = { x: 0, y: N * 16, z: 1 }, mouse = { x: 0, y: 0, on: false }, held = new Set(), groups = {};
let advancing = false, patrolling = false, lastAlarm = null;
let sel = [], placing = null, drag = null, fx = [], flash = null, alarmAt = -1e9;

const get = id => units.get(id) || blds.get(id) || res.get(id);
const defOf = e => UNITS[e.t] || BUILDINGS[e.t] || RES[e.t];
const pos = (u, now) => { const k = Math.min(1, (now - snapAt) / (TICK * 1000)); return [u.px + (u.x - u.px) * k, u.py + (u.y - u.py) * k]; };
const toWorld = (sx, sy) => [(sx - innerWidth / 2) / cam.z + cam.x, (sy - innerHeight / 2) / cam.z + cam.y];
const toTile = (wx, wy) => [wx / 64 + wy / 32, wy / 32 - wx / 64];
// How much larger than a person something is on screen.
const UP = 1.3; // lính bộ, dân: vẽ to hơn sprite gốc cho dễ nhìn trên điện thoại
const BIG = { cavalry: 1.6, scout: 1.6, horsebow: 1.6, chariot: 1.6, chariotbow: 1.6, elephant: 1.9, wildelephant: 1.7, catapult: 1.6, ballista: 1.6, fishboat: 1.8, tradeboat: 2.6, transport: 2.6, galley: 2.6, fireship: 2.6, catship: 2.6 };
const ally = o => o === me || (!!players[o] && !!players[me] && players[o].team === players[me].team);
const ringOf = o => (o === me ? '#f4f0dc' : o === WILD ? '#fff3b0' : ally(o) ? '#9fe08a' : '#ff6a55');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lookAt = e => { [cam.x, cam.y] = iso(e.x + (defOf(e).w || 0) / 2, e.y + (defOf(e).w || 0) / 2); };
const finished = () => new Set([...blds.values()].filter(b => b.o === me && b.p === 1).map(b => b.t));

// ---------- sound ----------

let audio, volume = 80, noise;
const lastSound = new Map();
try { volume = Number(localStorage.getItem('coChien.am') ?? 80); } catch {}
$('am').value = volume;
$('am').oninput = e => { volume = +e.target.value; try { localStorage.setItem('coChien.am', volume); } catch {} };
$('am').onchange = () => SOUND.pick();

// Limit overlapping voices in large battles. Pan from the camera centre.
function battleSound(kind, e) {
  if (!audio || !volume || !onScreen(e)) return;
  const t = audio.currentTime;
  if (t - (lastSound.get(kind) ?? -1) < (kind === 'chop' || kind === 'mine' ? .38 : .085)) return;
  lastSound.set(kind,t);
  const pan = Math.max(-1, Math.min(1, (iso(e.x,e.y)[0] - cam.x) * cam.z * 2 / innerWidth));
  const notes = {
    hit: [[185,55,.13,'triangle',.09],[2350,2280,.22,'sine',.022],[3720,3650,.16,'sine',.014]],
    shot: [[310,125,.06,'sine',.06]],
    rock: [[135,43,.38,'triangle',.14],[65,38,.4,'sine',.11]],
    die: [[205,65,.28,'triangle',.1],[105,42,.25,'sine',.08]],
    chop: [[190,90,.07,'triangle',.05]],
    mine: [[1900,1850,.12,'sine',.012]],
  }, hiss = { // from Hz, to Hz, seconds, volume: steel, arrow, stones, body, axe, pick
    hit: [5200,2600,.07,.12], shot: [3200,900,.2,.09], rock: [900,140,.55,.3], die: [700,200,.22,.1], chop: [1500,500,.06,.1], mine: [4200,2400,.04,.07],
  };
  for (const note of notes[kind]) beep(...note,0,pan);
  gust(...hiss[kind],pan);
}
function gust(from, to, time, vol, pan) {
  if (!noise) { noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = audio.currentTime, src = audio.createBufferSource(), f = audio.createBiquadFilter(), v = audio.createGain(), stereo = audio.createStereoPanner();
  src.buffer = noise; f.type = 'bandpass'; f.Q.value = .8; stereo.pan.value = pan;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + time);
  v.gain.setValueAtTime(vol * volume / 80, t); v.gain.exponentialRampToValueAtTime(.001, t + time);
  src.connect(f).connect(v).connect(stereo).connect(audio.destination); src.start(t, Math.random() * .4, time);
}
addEventListener('pointerdown', () => { audio ??= new AudioContext(); });
function beep(from, to, time, type = 'triangle', vol = 0.08, delay = 0, pan = 0) {
  if (!audio || !volume) return;
  const t = audio.currentTime + delay, o = audio.createOscillator(), v = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + time);
  v.gain.setValueAtTime(vol * volume / 80, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + time);
  o.connect(v);
  if (pan && audio.createStereoPanner) {
    const stereo = audio.createStereoPanner();
    stereo.pan.value = pan;
    v.connect(stereo).connect(audio.destination);
  } else v.connect(audio.destination);
  o.start(t);
  o.stop(t + time);
}
const SOUND = {
  holy: () => [523, 784, 1046].forEach((f, i) => beep(f, f, 0.3, 'sine', 0.06, i * 0.08)),
  pick: () => beep(520, 640, 0.07),
  order: () => beep(330, 260, 0.09),
  no: () => beep(160, 110, 0.18, 'square', 0.04),
  ready: () => { beep(440, 440, 0.12); beep(660, 660, 0.18, 'triangle', 0.08, 0.1); },
  alarm: () => { for (const d of [0, 0.28]) beep(250, 330, 0.26, 'sawtooth', 0.06, d); },
  age: () => [392, 523, 659, 784].forEach((f, i) => beep(f, f, 0.45, 'triangle', 0.1, i * 0.16)),
};

// ---------- connection ----------

let ws, nghe = 0, room = null, token = null, over = false, watching = false, local = false; // local: the match runs inside this page
const send = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };

async function connect(hello) {
  $('phu').hidden = $('start').hidden = true;
  if (!local && !room) banner('Đang nối máy chủ…');
  nghe = performance.now();
  const s = ws = local ? await (await __cc_openLocal()).localSocket(hello.room) : new WebSocket(SERVER);
  if (!local && !room) setTimeout(() => { if (s === ws && s.readyState === 0) banner('Máy chủ miễn phí đang thức dậy, chờ khoảng 1 phút…'); }, 4000);
  s.onopen = () => send(hello);
  s.onmessage = e => { if (s !== ws) return; nghe = performance.now(); const m = JSON.parse(e.data); ON[m.k]?.(m); };
  s.onclose = e => {
    if (over || s !== ws) return;
    if (e.code === 4000) return banner('Phòng này đang mở ở tab khác.');
    if (e.code === 4001) return fail('Chủ phòng đã mời bạn ra.');
    if (watching) return fail('Mất kết nối.');
    if (!room) { if (!$('error').textContent) fail('Không kết nối được server. Thử lại sau.'); return; }
    banner('Mất kết nối, đang nối lại…');
    setTimeout(() => { if (s === ws) noiLai(); }, 1000);
  };
}
const noiLai = () => connect({ c: 'join', room, token, ...self() });
// Đổi wifi sang 4G hay máy vừa ngủ dậy thì trình duyệt có khi không báo đứt: lâu không nghe tin gì thì tự nối đường mới.
function hoiMang() {
  if (!room || local || watching || over || document.hidden) return;
  if (performance.now() - nghe > (live ? 8000 : 15000)) { banner('Mất kết nối, đang nối lại…'); const s = ws; noiLai(); s.close(); }
  else if (!live) send({ c: 'hoi' });
}
setInterval(hoiMang, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) return; nghe = Math.min(nghe, performance.now() - (live ? 4000 : 11000)); if (!live) hoiMang(); });

const dongDoi = lai => window.Mic?.ds(players.flatMap((p, i) => (i !== me && p.ai === undefined && p.team === players[me]?.team ? [i] : [])), lai);
const ON = {
  room(m) {
    if (local && !location.hash) {
      if (tranNgay) vaoMan(tranNgay);
      else if (CD.man) { vaoMan(CD.man.dat); localStorage.setItem('cc-man', JSON.stringify([m.room, CD.man.id])); }
      else send({ c: 'ai', level: 0 }); // a new match against computers needs one
    } else if (local) { // mở lại trận đã lưu: vẫn là màn chiến dịch đó
      const [code, id] = JSON.parse(localStorage.getItem('cc-man')) ?? [];
      CD.chon(code === m.room && id);
    }
    ({ room, token } = m);
    sessionStorage.setItem(room, token); // per tab, so a reload returns to the same seat
    if (!local) localStorage.setItem('cc-ghe', JSON.stringify([room, token])); // lỡ đóng thẻ, mở lại link vẫn về đúng ghế
    history.replaceState(null, '', (local ? '#may-' : '#') + room);
    $('room-number').hidden = $('invite').hidden = local;
    $('room-code').textContent = room;
    $('link').value = location.href;
    $('ten-muc').hidden = local || !!$('name').value; // vào bằng link thì chưa qua chỗ đặt tên
    if (!local) window.Mic?.vaoPhong({ gui: (to, d) => send({ c: 'mic', to, d }), ten: i => players[i]?.name });
    $('start').hidden = true;
    $('chat').hidden = local; // chơi với máy thì không cần ô nhắn tin
    banner('');
  },
  lobby(m) {
    if (CD.man || tranNgay) return; // màn chiến dịch đặt sẵn hết rồi, vào thẳng trận
    $('wait').hidden = false; $('nhom-tab').hidden = true;
    const doiCho = m.seats.length < players.length || m.i !== me; // có người rời thì số ghế dồn lại
    me = m.i;
    players = m.seats;
    dongDoi(doiCho);
    const pick = (table, v, data, off) => `<select ${data} ${off ? 'disabled' : ''}>${Object.entries(table).map(([k, d]) => `<option value="${k}" ${k === String(v) ? 'selected' : ''}>${d.name ?? d}</option>`).join('')}</select>`;
    const teams = Array.from({ length: SEATS }, (_, i) => 'Đội ' + (i + 1));
    $('seats').innerHTML = m.seats.map((s, i) => {
      const bot = s.ai !== undefined, mine = i === m.i, edit = m.host && bot;
      return `<tr style="--doi:${TEAM[i]}"><td><img src="${icon(QUAN[s.civ], i)}" alt=""></td><td>${bot && m.host ? pick(LEVELS, s.ai, `data-ai="${i}" aria-label="Độ khó"`) : esc(s.name)}${mine ? ' (bạn)' : s.mat ? ' <small>mất mạng</small>' : ''}</td>`
        + `<td>${edit ? pick(CIVS, s.civ, `data-civ="${i}" aria-label="Dân tộc"`) : CIVS[s.civ].name}</td><td>${pick(teams, s.team, `data-team="${i}" aria-label="Đội"`, !mine && !m.host)}</td>`
        + `<td>${m.host && !mine ? `<button data-kick="${i}" aria-label="Bỏ ${esc(s.name)}">✕</button>` : ''}</td></tr>`;
    }).join('');
    for (const id of ['map-kind', 'mode', 'first-age']) {
      $(id).value = { 'map-kind': m.opts.map, mode: m.opts.mode, 'first-age': m.opts.age }[id];
      $(id).nextElementSibling.inert = !m.host;
      $(id).veNut();
    }
    $('go').hidden = $('bot').hidden = !m.host;
    $('bot').disabled = m.seats.length >= SEATS;
    $('status').textContent = m.host ? '' : 'Đang chờ chủ phòng bắt đầu';
  },
  say(m) {
    const note = toast(m.from < 0 ? m.text : `${m.name}${m.team ? ' (đội)' : ''}: ${m.text}`, false, 9000);
    if (m.from >= 0) note.style.color = `color-mix(in srgb, ${TEAM[m.from]} 55%, white)`;
    SOUND.pick();
  },
  mic(m) { window.Mic?.nhan(m.from, m.d); },
  hieu(m) {
    const [chu, mau] = HIEU[m.i], ten = m.from === me ? 'Bạn' : players[m.from].name, p = toast(`${ten}: ${chu}`, false, 8000);
    p.style.color = mau; p.className = 'hieu'; p.onclick = () => { [cam.x, cam.y] = iso(m.x, m.y); };
    fx = [...fx.filter(e => e.k !== 'hieu' || e.from !== m.from), { k: 'hieu', from: m.from, x: m.x, y: m.y, chu: `${ten}: ${chu}`, color: mau, at: performance.now() }];
    if (m.from !== me) { lastAlarm = iso(m.x, m.y); SOUND.ready(); }
  },
  hold(m) { banner(m.wait.length ? 'Đang chờ: ' + m.wait.join(', ') : 'Đang tạm dừng'); },
  start(m) {
    for (const pool of [units, blds, res]) pool.clear();
    setSize(m.size);
    me = m.p;
    players = m.players;
    if (!local) dongDoi();
    who = []; mau = []; mauAt = 0; mauBuoc = 5000;
    water.fill(0);
    for (let i = 0; i < N * N; i++) water[i] = +m.water[i];
    sized();
    watching = me < 0;
    $('speed').hidden = !watching;
    $('pause').hidden = $('save').hidden = $('quit').hidden = $('idle').hidden = watching;
    for (let i = 0; i < N * N; i++) seen[i] = +m.seen[i];
    for (const r of m.res) res.set(r.id, r);
    sel = [];
    cham.clear(); chamTruoc = null;
    for (const key of Object.keys(groups)) delete groups[key];
    datLuuNhom(false);
    datNoiCham(false);
    $('touch-groups').hidden = $('econ-open').hidden = watching;
    $('nhan').hidden = local || watching;
    $('hieu').hidden = !players.some((p, i) => i !== me && p.ai === undefined && p.team === players[me]?.team);
    fx = [];
    live = fresh = true;
    aimAttack(false);
    lastAlarm = null;
    if (m.mode === 'outpost') toast('Tiền đồn · F2 chọn quân · A tiến công', false, 7000);
    soDot = m.dot ?? WAVES.length;
    if (m.mode === 'waves') toast(`Giữ làng qua ${soDot} đợt giặc. Xây nhà lính, chòi canh, tường đá.`, false, 9000);
    dotGiac = null;
    $('lobby').hidden = $('chat').hidden = true;
    $('who').hidden = false;
    $('top').hidden = $('panel').hidden = false;
  },
  snap: apply,
  err(m) { fail(m.m); },
};

function fail(text) {
  room = null;
  ws?.close();
  history.replaceState(null, '', location.pathname);
  $('error').textContent = text;
  $('lobby').hidden = $('start').hidden = $('nhom-tab').hidden = false;
  $('phu').hidden = !!CD.man;
  $('wait').hidden = $('top').hidden = $('panel').hidden = $('who').hidden = $('chat').hidden = true;
  banner('');
  scenery();
}

function apply(s) {
  const now = performance.now(), old = stock;
  vis.fill(0);
  if (watching || MIS.bat('sang')) vis.fill(1);
  for (const e of [...s.u, ...s.b]) if (ally(e.o)) reveal(vis, e);
  vis.forEach((v, i) => { if (v) seen[i] = 1; });

  const ids = new Set(s.u.map(u => u.id)), keep = new Set(s.b.map(b => b.id));
  for (const u of s.u) {
    const was = units.get(u.id);
    [u.px, u.py] = was ? pos(was, now) : [u.x, u.y];
    if (was && u.hp < was.hp) {
      if (u.o === me) alarm(u);
      battleSound('hit', u);
      fx.push({ k: 'hit', x: u.x, y: u.y, at: now });
      fx.push({ k: 'dmg', x: u.x, y: u.y, v: was.hp - u.hp, at: now });
    }
    if (u.o === me && !was && !fresh) SOUND.ready();
    units.set(u.id, u);
  }
  for (const id of units.keys()) if (!ids.has(id)) units.delete(id);
  for (const b of s.b) {
    const was = blds.get(b.id);
    if (was && b.hp < was.hp) {
      if (b.o === me) alarm(b);
      fx.push({ k: 'dmg', x: b.x + BUILDINGS[b.t].w / 2, y: b.y + BUILDINGS[b.t].w / 2, v: was.hp - b.hp, at: now });
    }
    if (b.o === me && was?.p < 1 && b.p === 1) SOUND.ready();
    blds.set(b.id, b);
  }
  // An enemy building stays on the map until we look at its place again and it is gone.
  for (const [id, b] of blds) if (!keep.has(id) && (ally(b.o) || inView(b))) blds.delete(id);
  for (const r of s.r) if (r.n) res.set(r.id, r); else res.delete(r.id);
  for (const e of s.e) {
    if (e.k === 'gift') {
      if (e.to === me) toast(`${players[e.o].name} tặng bạn ${GOODS[e.g]}.`);
      continue;
    }
    fx.push({ ...e, at: now });
    if (e.k === 'shot' || e.k === 'die') battleSound(e.rock ? 'rock' : e.k, e);
    else if (onScreen(e)) SOUND[e.k]?.();
  }
  snapAt = now;
  stock = { ...s.me, tech: new Set(s.me.tech) };
  sel = sel.filter(get);

  if (fresh) {
    const home = [...blds.values()].find(b => b.o === me && b.t === 'tc') || s.u.find(u => u.o === me) || s.b[0];
    if (home) lookAt(home);
    cam.z = matchMedia('(any-pointer:coarse) and (max-height:520px)').matches ? .65 : 1; // điện thoại ngang thấp: lùi xa thấy đủ làng; không giữ độ phóng của cảnh nền
  } else {
    if (stock.age > old.age) { SOUND.age(); toast('Bạn đã lên ' + AGES[stock.age].name); }
    for (const t of stock.tech) if (!old.tech.has(t)) { SOUND.ready(); toast('Xong: ' + TECHS[t].name); }
    s.who.forEach((w, p) => {
      if (p === me) return;
      if (w.age > who[p]?.age) toast(`${players[p].name} đã lên ${AGES[w.age].name}`, !ally(p));
      if (w.out && who[p] && !who[p].out) toast(`${players[p].name} đã thua`);
    });
  }
  who = s.who;
  if (s.wave && dotGiac && s.wave[0] > dotGiac[0]) {
    SOUND.alarm();
    toast(`Giặc tới! Đợt ${s.wave[0]}/${soDot}: ${Object.keys(WAVES[s.wave[0] - 1]).map(t => UNITS[t].name.toLowerCase()).join(', ')}.`, true, 7000);
    if (s.wave[0] > 1 && !watching) toast('Giữ được đợt trước, làng được thưởng tài nguyên.', false, 6000);
  }
  dotGiac = s.wave;
  layMau();
  fresh = false;
  banner(s.away ? s.away.map(a => `${players[a.p].name} mất kết nối, thua sau ${a.left} giây nếu không quay lại.`).join(' ') : watching && s.win === null ? 'Đang xem lại' : '');
  const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  fill('who', players.map((p, i) => `<button data-p="${i}" class="${who[i].out ? 'out' : ''}" ${i === me || watching ? 'disabled' : ''}><i style="background:${TEAM[i]}"></i>${esc(p.name)} <small>đội ${p.team + 1} · đời ${who[i].age + 1}</small></button>`).join('')
    + (s.wave ? `<p class="clock">${s.wave[0] ? `Đợt ${s.wave[0]}/${soDot} · ${s.wave[2]} giặc` : `${soDot} đợt giặc`}${s.wave[1] === null ? '' : ` · đợt ${s.wave[0] + 1} sau ${clock(s.wave[1])}`}</p>` : '')
    + s.clocks.map(c => `<p class="clock">Đội ${c.team + 1} ${c.k === 'wonder' ? 'giữ kỳ quan' : 'giữ đủ cổ vật'}: thắng sau ${clock(c.left)}</p>`).join('') + `<small>${clock(s.tick * TICK)}</small>` + mucTieu(s));
  paintFog();
  hud();
  if (s.win !== null) finish(s.win, s.tick);
}

const inView = b => { for (let y = 0; y < defOf(b).w; y++) for (let x = 0; x < defOf(b).w; x++) if (vis[(b.y + y) * N + b.x + x]) return true; };
const onScreen = e => { const [x, y] = iso(e.x, e.y); return Math.abs(x - cam.x) * cam.z < innerWidth / 2 && Math.abs(y - cam.y) * cam.z < innerHeight / 2; };

function alarm(e) {
  if (onScreen(e) || performance.now() - alarmAt < 8000) return;
  lastAlarm = iso(e.x, e.y);
  alarmAt = performance.now();
  SOUND.alarm();
  toast(defOf(e).name + ' bị đánh! Nhấn Space để xem.', true);
  fx.push({ k: 'ping', x: e.x, y: e.y, at: alarmAt });
}

// Biểu đồ sức mạnh từng người trong trận: lấy mẫu mỗi 5 giây, dài quá thì bỏ bớt một nửa.
let mau = [], mauAt = 0, mauBuoc = 5000, dotGiac = null, soDot = WAVES.length;
const sucManh = w => w.got / 10 + w.kills * 20 + (w.tech - 1) * 40 + w.age * 150;
function layMau() {
  const now = performance.now();
  if (now - mauAt < mauBuoc) return;
  mauAt = now; mau.push(who.map(sucManh));
  if (mau.length > 240) { mau = mau.filter((_, i) => i % 2 === 0); mauBuoc *= 2; }
}
function veBieuDo() {
  const el = $('bieu-do'); mau.push(who.map(sucManh));
  el.hidden = mau.length < 4;
  if (el.hidden) return;
  const max = Math.max(1, ...mau.flat()), W = 520, H = 120;
  el.innerHTML = `<p>Sức mạnh qua thời gian</p><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Biểu đồ sức mạnh từng người chơi">`
    + [.25, .5, .75].map(k => `<path d="M0 ${H * k}H${W}" stroke="#ffffff22"/>`).join('')
    + players.map((_, p) => `<polyline fill="none" stroke="${TEAM[p]}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${mau.map((m, i) => `${(i / (mau.length - 1) * W).toFixed(1)},${(H - 4 - (m[p] ?? 0) / max * (H - 8)).toFixed(1)}`).join(' ')}"/>`).join('') + '</svg>';
}

// Hai sao phụ của màn chiến dịch, xem được ngay trong trận.
const ketQua = (tick, thang) => ({ thang, ha: who[me].kills, mat: who[me].lost, tg: tick * TICK });
const mucTieu = s => (CD.man && !watching ? CD.man.dk.slice(1).map(([chu, dat]) => `<small class="muc-tieu${dat(ketQua(s.tick)) ? ' co' : ''}">${dat(ketQua(s.tick)) ? '★' : '☆'} ${chu}</small>`).join('') : '');

function finish(team, tick) {
  over = true;
  placing = null;
  ws.close();
  const won = players[me]?.team === team;
  $('result').textContent = watching ? 'Hết trận' : won ? 'Chiến thắng' : 'Thất bại';
  $('why').textContent = team < 0 ? 'Không còn ai sống sót.' : !dotGiac ? `Đội ${team + 1} thắng.` : players.find(p => p.team === team)?.horde ? `Làng thất thủ ở đợt ${dotGiac[0]}/${soDot}.` : `Giữ được làng qua ${soDot} đợt giặc.`;
  $('score').innerHTML = '<tr><th></th><th>Đời</th><th>Hạ</th><th>Mất</th><th>Khai thác</th><th>Nghiên cứu</th></tr>'
    + players.map((p, i) => `<tr><td><i style="background:${TEAM[i]}"></i> ${esc(p.name)}<span>, ${CIVS[p.civ]?.name ?? ''}</span></td>${[who[i].age + 1, who[i].kills, who[i].lost, who[i].got, who[i].tech - 1].map(v => `<td>${v}</td>`).join('')}</tr>`).join('');
  $('replay').hidden = watching;
  veBieuDo();
  if (!watching) {
    const sao = CD.ket(ketQua(tick, won)), ke = CD.man && won && CD.ke();
    $('ket-mo').hidden = !CD.man || !won; $('ket-mo').textContent = CD.man?.dat.su ?? '';
    $('man-ke').hidden = !CD.man; $('man-ke').textContent = ke ? `Màn ${ke.so}: ${ke.ten}` : 'Đánh lại màn này';
    $('man-ke').onclick = () => { location.href = `${location.pathname}?man=${(ke || CD.man).id}`; };
    THACH.ket(tranNgay && $('replay').parentElement, { w: +won, g: Math.round(tick * TICK), h: who[me]?.kills ?? 0 });
    HoSo.ghi({ game: 'co-chien', thang: won, ha: Math.min(20, who[me]?.kills ?? 0), sao, khoa: room }, 600);
  }
  if (won) SOUND.age(); else if (!watching) SOUND.alarm();
  $('gift').close();
  $('end').showModal();
}

function banner(text) {
  $('banner').hidden = !text;
  if ($('banner').textContent !== text) $('banner').textContent = text;
}

function toast(text, bad, time = 4000) {
  const p = document.createElement('p');
  p.textContent = text;
  if (bad) p.className = 'bad';
  $('toasts').append(p);
  setTimeout(() => p.remove(), time);
  return p;
}

// ---------- drawing ----------

const fog = document.createElement('canvas');
const fogCtx = fog.getContext('2d');
let fogData, land;
const ripples = [];
function drawWater(now, near) {
  g.save();
  g.lineWidth = 1.5;
  g.strokeStyle = '#d5f8ff';
  for (const [x,y,seed] of ripples) {
    if (!near(x,y)) continue;
    const phase = now * .0017 + seed;
    const dx = 5 * Math.sin(phase), dy = 2 * Math.cos(phase);
    g.globalAlpha = .23 + .2 * Math.sin(phase * 2);
    g.beginPath();
    g.moveTo(x-10+dx, y+dy);
    g.quadraticCurveTo(x+dx,y-4+dy,x+10+dx,y+dy);
    g.moveTo(x-3+dx,y+4+dy);
    g.lineTo(x+6+dx,y+4+dy);
    g.stroke();
  }
  g.restore();
}
// The map just changed its size.
function sized() {
  fog.width = fog.height = N;
  fogData = fogCtx.createImageData(N, N);
  land = ground(water);
  ripples.length = 0;
  for (let i = 0; i < N*N; i++) {
    if (water[i] && Math.sin(i * 73.17) > .45)
      ripples.push([...iso(i%N+.5, Math.floor(i/N)+.5), i * 2.39]);
  }
}
function paintFog() {
  for (let i = 0; i < N * N; i++) fogData.data[i * 4 + 3] = vis[i] ? 0 : seen[i] ? 115 : 255;
  fogCtx.putImageData(fogData, 0, 0);
}

let dpr = 1;
function resize() {
  dpr = Math.max(Math.min(1, devicePixelRatio), MucHinh.net()); // màn 3x vẽ gấp 2.25 lần điểm ảnh, nóng máy mà mắt không thấy khác
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
}
addEventListener('resize', resize);
resize();

function diamond(x, y, w, fill, stroke) {
  g.beginPath();
  for (const p of [[x, y], [x + w, y], [x + w, y + w], [x, y + w]]) g.lineTo(...iso(...p));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
}

function ring(x, y, rad, color) {
  g.beginPath();
  g.ellipse(x, y, rad, rad / 2, 0, 0, 7);
  g.strokeStyle = color;
  g.lineWidth = 1.6;
  g.stroke();
}

function bar(x, y, w, part) {
  g.fillStyle = '#1a1007';
  g.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
  g.fillStyle = part > 0.5 ? '#6ecb3c' : part > 0.25 ? '#f0b429' : '#e2432f';
  g.fillRect(x - w / 2, y, w * part, 3);
}

function canPlace(t, x, y) {
  const w = BUILDINGS[t].w, hit = e => { const k = defOf(e).w || 1; return e.x < x + w && e.x + k > x && e.y < y + w && e.y + k > y; };
  if (x < 0 || y < 0 || x + w > N || y + w > N) return false;
  for (let b = y; b < y + w; b++) for (let a = x; a < x + w; a++) if (!seen[b * N + a]) return false;
  return shoreFits(water, t, x, y) && ![...blds.values()].some(hit) && ![...res.values()].some(hit);
}

function ghostAt() {
  const [x, y] = toTile(...toWorld(mouse.x, mouse.y)), half = BUILDINGS[placing].w / 2;
  return [Math.round(x - half), Math.round(y - half)];
}

function drawBuilding(b, now) {
  const [x, y] = iso(b.x, b.y), s = building(b.t, b.o, who[b.o]?.age ?? 0);
  if (b.p === 1) {
    blit(g, s, x, y);
    if (b.hp < b.m * .55 && b.t !== 'farm') {
      const w = BUILDINGS[b.t].w;
      g.save();
      g.translate(x, y + w * 16 - (b.t === 'tower' ? 66 : w * 9));
      const burning = b.hp < b.m * .3;
      for (let i = 0; i < 6; i++) {
        const p = (now / 1650 + i / 6 + b.id * .19) % 1;
        g.globalAlpha = .62 * (1 - p);
        g.fillStyle = burning ? '#31281f' : '#766854';
        g.beginPath();
        g.arc(p * 16 + Math.sin(p * 8) * 3, -p * 50, 4 + p * 9, 0, 7);
        g.fill();
      }
      if (burning) {
        const glow = g.createRadialGradient(0, -3, 1, 0, -3, 23);
        glow.addColorStop(0, '#ff9a0aba');
        glow.addColorStop(1, '#ff510000');
        g.globalAlpha = .94;
        g.fillStyle = glow;
        g.fillRect(-24, -27, 48, 48);
        for (let i = -2; i <= 2; i++) {
          const h = 20 - Math.abs(i) * 4 + Math.sin(now / 85 + i * 4) * 4;
          g.fillStyle = i % 2 ? '#ffb529' : '#ed551c';
          g.beginPath();
          g.moveTo(i * 4 - 5, 3);
          g.quadraticCurveTo(i * 4 - 3, -9, i * 4 + 4, -h);
          g.quadraticCurveTo(i * 4 + 2, -8, i * 4 + 5, 2);
          g.quadraticCurveTo(i * 4, 10 - Math.abs(i) * 2, i * 4 - 5, 3);
          g.fill();
          g.fillStyle = '#ffe483';
          g.beginPath();
          g.ellipse(i * 4, 1, 2.6, h * .26, .22, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.restore();
    }
    return;
  }
  blit(g, site(BUILDINGS[b.t].w, BUILDINGS[b.t].shore), x, y);
  const h = s.h * b.p;
  if (h > 2) g.drawImage(s.c, 0, (s.c.height * (s.h - h)) / s.h, s.c.width, (s.c.height * h) / s.h, x - s.ax, y - s.ay + s.h - h, s.w, h);
}

const LASTS = { hit: 300, dmg: 700, die: 5000, shot: 260, mark: 450, ping: 4000, holy: 900, hieu: 8000 };
function drawEffect(e, now) {
  const k = (now - e.at) / LASTS[e.k], [x, y] = iso(e.x, e.y);
  if (e.k === 'hit') {
    g.save();
    g.globalAlpha = 1 - k;
    g.translate(x, y - 16 + 18 * k * k);
    g.rotate(k * .65);
    g.beginPath();
    g.arc(0, 0, 3 + k * 13, 0, Math.PI * 2);
    g.strokeStyle = '#ffda83';
    g.lineWidth = 2 * (1 - k);
    g.stroke();
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.fillStyle = i % 2 ? '#ff8b38' : '#fff7bf';
      g.fillRect(2 + k * 16, -1, 8 * (1 - k), 2);
    }
    g.restore();
  }
  if (e.k === 'mark') ring(x, y, 18 * (1 - k), e.color);
  if (e.k === 'hieu') {
    ring(x, y, 26 + 6 * Math.sin(now / 180), e.color);
    g.save();
    g.font = `bold ${15 / cam.z}px system-ui, sans-serif`;
    g.textAlign = 'center'; g.lineWidth = 4 / cam.z; g.strokeStyle = '#000'; g.fillStyle = e.color;
    g.strokeText(e.chu, x, y - 34); g.fillText(e.chu, x, y - 34);
    g.restore();
  }
  if (e.k === 'dmg') {
    g.save();
    g.globalAlpha = Math.max(0, 1 - k * k);
    g.font = 'bold 13px system-ui, sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(0,0,0,0.75)';
    g.fillStyle = e.v >= 20 ? '#ff6b4a' : '#ffe680';
    g.strokeText('-' + e.v, x, y - 28 - k * 26);
    g.fillText('-' + e.v, x, y - 28 - k * 26);
    g.restore();
  }
  if (e.k === 'holy') for (const d of [0, 0.25]) ring(x, y - k * 40, 22 * Math.max(0, 1 - k + d), '#ffe680');
  if (e.k === 'shot') {
    const [tx, ty] = iso(e.tx, e.ty), from = e.h ? 80 : 20, at = p => [x + (tx - x) * p, y - from + (ty - 12 - y + from) * p - Math.sin(p * Math.PI) * 22];
    const [px, py] = at(k), [nx, ny] = at(k + .01);
    g.save();
    g.translate(px, py);
    g.rotate(Math.atan2(ny - py, nx - px));
    if (e.rock) {
      g.rotate(k * 9);
      g.fillStyle = '#53493e';
      g.beginPath();
      g.arc(0, 0, 6, 0, 7);
      g.fill();
      g.fillStyle = '#c1b5a3';
      g.fillRect(-4, -3, 5, 3);
    } else {
      g.fillStyle = '#442a17';
      g.fillRect(-19, -1.5, 19, 3);
      g.fillStyle = '#ffdda2';
      g.fillRect(-19, -1, 19, 1);
      g.fillStyle = '#fff7df';
      g.beginPath();
      g.moveTo(2, 0);
      g.lineTo(-5, -3);
      g.lineTo(-5, 3);
      g.fill();
      g.fillRect(-19, -2, 4, 4);
    }
    g.restore();
  }
  if (e.k === 'die') {
    g.globalAlpha = Math.min(1, (1 - k) * 2);
    if (UNITS[e.t]) {
      g.save();
      g.translate(x, y);
      g.rotate((Math.min(1, k * 14) * -Math.PI * e.f) / 2);
      blit(g, unit(e.t, e.o, 0, 0, e.f), 0, 0);
      g.restore();
    } else {
      blit(g, site(BUILDINGS[e.t].w, BUILDINGS[e.t].shore), x, y);
      const [cx, cy] = iso(e.x + BUILDINGS[e.t].w / 2, e.y + BUILDINGS[e.t].w / 2);
      for (let i = 0; i < 9 && k < 0.5; i++) {
        g.beginPath();
        g.arc(cx + Math.sin(i * 2.4) * 46, cy + Math.cos(i * 1.7) * 20 - k * 120, 12 + k * 46, 0, 7);
        g.fillStyle = `rgba(120,104,82,${0.5 - k})`;
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }
}

function drawHarvest(u,x,y,phase) {
  const p = (phase + .25) % 1 * 3;
  if (p >= 1) return;
  g.save();
  g.translate(x, y - (u.a === 2 ? 10 : 4));
  g.scale(u.f,1);
  g.globalAlpha = 1 - p*p;
  g.fillStyle = u.a === 2 ? '#ffd18c' : u.a === 3 ? (u.task === 'gold' ? '#ffdc49' : '#e3e5ec')
    : u.task === 'berry' ? '#c23147' : u.task === 'meat' ? '#ad6042' : '#ecd465';
  for (let i = 0; i < 4; i++) {
    const picking = u.task === 'berry' || u.task === 'meat';
    const dx = picking ? 16 - 18*p + i : 21 + (i-2)*7*p;
    const dy = -Math.sin(p*Math.PI)*(6+i*3) - (picking ? p*6 : 0);
    g.fillRect(dx,dy,u.a === 2 ? 4 : 2.5,2);
  }
  g.restore();
}

function draw(now) {
  const z = cam.z * dpr, picked = new Set(sel);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#000'; // same as unexplored land
  g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(z, 0, 0, z, cv.width / 2 - cam.x * z, cv.height / 2 - cam.y * z);
  { // chỉ cắt phần mặt đất đang thấy: vẽ cả tấm bản đồ mỗi khung làm điện thoại tụt còn ~15 fps
    const k = land.width / (N * 64), hw = innerWidth / 2 / cam.z + 2, hh = innerHeight / 2 / cam.z + 2;
    const x0 = Math.max(-N * 32, cam.x - hw), x1 = Math.min(N * 32, cam.x + hw), y0 = Math.max(0, cam.y - hh), y1 = Math.min(N * 32, cam.y + hh);
    if (x1 > x0 && y1 > y0) g.drawImage(land, (x0 + N * 32) * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, x0, y0, x1 - x0, y1 - y0);
  }

  const halfW = innerWidth / 2 / cam.z + 110, halfH = innerHeight / 2 / cam.z + 130;
  const near = (x, y) => Math.abs(x - cam.x) < halfW && Math.abs(y - cam.y) < halfH;
  if (ripples.length) drawWater(now, near);
  const blink = flash && now - flash.at < 900 && Math.floor((now - flash.at) / 150) % 2 === 0 ? flash.id : null;

  // Flat things first, then everything upright from back to front.
  const list = [];
  for (const b of blds.values()) {
    const w = BUILDINGS[b.t].w, [x, y] = iso(b.x + w / 2, b.y + w / 2);
    if (!near(x, y)) continue;
    if (b.t === 'farm') drawBuilding(b, now);
    else list.push([b.x + b.y + w, () => drawBuilding(b, now)]);
    if (picked.has(b.id) || b.id === blink) diamond(b.x, b.y, w, null, b.id === blink ? '#fff3b0' : ringOf(b.o));
  }
  for (const e of fx) if (e.k === 'die') drawEffect(e, now);
  for (const r of res.values()) {
    const [x, y] = iso(r.x + 0.5, r.y + 0.5);
    if (!near(x, y)) continue;
    if (picked.has(r.id) || r.id === blink) ring(x, y, 24, '#fff3b0');
    if (r.t === 'meat' || r.t === 'fish') blit(g, nature(r.t, r.id), x, y);
    else list.push([r.x + r.y + 1, () => blit(g, nature(r.t, r.id), x, y)]);
  }
  for (const u of units.values()) {
    const [tx, ty] = pos(u, now), [x, y] = iso(tx, ty), big = BIG[u.t] || UP;
    if (!near(x, y)) continue;
    if (picked.has(u.id) || u.id === blink) ring(x, y, 12 * big, ringOf(u.o));
    list.push([tx + ty, () => {
      if (!UNITS[u.t].sea) {
        g.beginPath();
        g.ellipse(x + 2, y, big > UP ? 17 : 10, big > UP ? 6 : 4.4, 0, 0, 7);
        g.fillStyle = 'rgba(15,12,2,.32)';
        g.fill();
      }
      const pace = u.a === 1 ? 1.5 * UNITS[u.t].speed : u.a ? 0.95 : 0.3;
      if (u.a === 1 && !UNITS[u.t].sea && big > UP) {
        for (let i = 0; i < 3; i++) {
          const phase = (now / 460 + i / 3 + u.id * .17) % 1;
          g.beginPath();
          g.arc(x - u.f * (6 + phase * 14), y - phase * 5, 2 + phase * 4, 0, 7);
          g.fillStyle = 'rgba(224,193,131,' + (1 - phase) * .42 + ')';
          g.fill();
        }
      }
      const phase = (now * .001 * pace + u.id * 3 / FRAMES) % 1;
      const s = unit(u.t, u.o, u.a, Math.floor(phase * FRAMES), u.f, u.task), k = BIG[u.t] ? 1 : UP;
      g.drawImage(s.c, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k);
      if (u.t === 'villager' && u.a >= 2 && u.a <= 4) { drawHarvest(u,x,y,phase); if (u.a < 4 && Math.random() < .06) battleSound(u.a === 2 ? 'chop' : 'mine', u); }
    }]);
  }
  list.sort((a, b) => a[0] - b[0]);
  for (const [, paint] of list) paint();
  for (const e of fx) if (e.k !== 'die') drawEffect(e, now);
  if (live && !$('chat').hidden && !$('hieu').hidden) ring(cam.x, cam.y, 26, '#fff'); // chỗ sắp được đánh dấu

  if (!MucHinh.nac && MucHinh.muc !== 'thap') { // bóng mây trôi; máy yếu (đã hạ độ nét) thì bỏ
    g.save();
    g.fillStyle = 'rgba(20,30,40,.13)';
    for (let i = 0; i < 6; i++) {
      const cx = ((now * .006 + i * 977) % (N * 90)) - N * 45, cy = (i * 613) % (N * 32);
      g.beginPath();
      g.ellipse(cx, cy, 260 + i * 37 % 140, 110 + i * 23 % 60, 0, 0, 7);
      g.ellipse(cx + 150, cy + 40, 170, 80, 0, 0, 7);
      g.fill();
    }
    g.restore();
  }
  if (live) {
    g.save();
    g.transform(32, 16, -32, 16, 0, 0);
    g.drawImage(fog, 0, 0);
    g.restore();
    diamond(0, 0, N, null, '#000'); // hide the thin seam along the edge of the map
  }
  { // ngày đêm: một vòng 8 phút, đêm chỉ tối nhẹ để vẫn chơi được
    const d = Math.sin(now / 480000 * 2 * Math.PI), a = Math.max(0, -d) * .3, dusk = Math.max(0, .35 - Math.abs(d)) * .4;
    if (a + dusk > .01) {
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = a > dusk ? `rgba(18,28,70,${a})` : `rgba(160,70,20,${dusk})`;
      g.fillRect(0, 0, cv.width, cv.height);
      g.restore();
    }
  }

  // Draw only the first unit's route to keep formations readable.
  const leader = units.get(sel[0]);
  if (leader?.o === me && leader.route?.length) {
    g.save();
    let from = iso(...pos(leader, now));
    g.lineWidth = 2;
    g.font = 'bold 12px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    leader.route.forEach(([tx, ty, attack], i) => {
      const [x, y] = iso(tx, ty);
      g.strokeStyle = attack === 2 ? '#84e4fc' : attack ? '#ff8866' : '#ffe39a';
      g.setLineDash([6, 4]);
      g.beginPath();
      g.moveTo(...from);
      g.lineTo(x, y);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = '#241d15';
      g.beginPath();
      g.arc(x, y, 9, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = g.strokeStyle;
      g.fillText(String(i + 1), x, y);
      from = [x, y];
    });
    g.restore();
  }

  for (const id of sel) {
    const home = blds.get(id);
    if (!home?.rally || home.o !== me) continue;
    const w = BUILDINGS[home.t].w;
    const [x, y] = iso(home.rally.x + .5, home.rally.y + .5);
    g.save();
    g.strokeStyle = '#ffe39a';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(...iso(home.x + w / 2, home.y + w / 2));
    g.lineTo(x, y);
    g.stroke();
    g.setLineDash([]);
    g.translate(x, y);
    g.fillStyle = '#392414';
    g.fillRect(-2,-44,4,44);
    g.fillStyle = TEAM[me];
    g.beginPath();
    g.moveTo(0,-44);
    g.lineTo(25,-40 + 2 * Math.sin(now / 160));
    g.lineTo(0,-28);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
  for (const id of sel) {
    const e = get(id);
    if (!e?.hp) continue;
    if (UNITS[e.t]) {
      const [x, y] = iso(...pos(e, now));
      bar(x, y - 8 - 32 * (BIG[e.t] || UP), 22, e.hp / e.m);
    } else {
      const w = BUILDINGS[e.t].w, [x, y] = iso(e.x + w / 2, e.y + w / 2);
      bar(x, y - (e.t === 'farm' ? 20 : e.t === 'wall' ? 44 : e.t === 'wonder' ? 180 : e.t === 'tower' ? 120 : 84), w * 24, e.hp / e.m);
    }
  }
  if (placing && mouse.on && mouse.land) {
    for (const [x, y] of drag?.wall ? wallLine(drag.wall, ghostAt()) : [ghostAt()]) {
      const ok = canPlace(placing, x, y);
      diamond(x, y, BUILDINGS[placing].w, ok ? 'rgba(120,230,90,.4)' : 'rgba(235,60,40,.5)', ok ? '#b7f59a' : '#ff8a76');
      g.globalAlpha = 0.65;
      blit(g, building(placing, me, stock?.age ?? 0), ...iso(x, y));
      g.globalAlpha = 1;
    }
  }
  const finger = cham.size === 1 ? cham.values().next().value : null;
  const khoanh = finger?.khoanh && finger.keo ? finger : null;
  if (drag?.box || khoanh) {
    const { x, y } = khoanh?.dau ?? drag;
    const end = khoanh ?? mouse;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (khoanh) {
      g.fillStyle = '#fff3b025';
      g.fillRect(x, y, end.x - x, end.y - y);
    }
    g.strokeStyle = '#fff3b0';
    g.lineWidth = khoanh ? 2 : 1.2;
    g.strokeRect(x, y, end.x - x, end.y - y);
  }
  MucHinh.hau(g, { quang: .22, vien: .22 });
}

let resourceMap = false;
$('map-mode').onclick = () => {
  resourceMap = !resourceMap;
  $('map-mode').setAttribute('aria-pressed', String(resourceMap));
};
function drawMap(now) {
  const W = 440, k = W / (2 * N);
  mg.setTransform(1, 0, 0, 1, 0, 0);
  mg.clearRect(0, 0, W, W / 2);
  mg.setTransform(k, k / 2, -k, k / 2, W / 2, 0);
  mg.fillStyle = '#7b8f42';
  mg.fillRect(0, 0, N, N);
  mg.fillStyle = '#2f6f9e';
  for (let i = 0; i < N * N; i++) if (water[i]) mg.fillRect(i % N, Math.floor(i / N), 1.05, 1.05);
  for (const r of res.values()) {
    mg.fillStyle = { tree: '#30501f', berry: '#b5303a', gold: '#f2c832', stone: '#c3beb2', meat: '#b5303a', fish: '#cfe6f2' }[r.t];
    const size = resourceMap && r.t !== 'tree' ? 2.8 : 1;
    mg.fillRect(r.x + .5 - size/2, r.y + .5 - size/2, size, size);
  }
  mg.drawImage(fog, 0, 0);
  mg.globalCompositeOperation = 'lighter';
  mg.fillStyle = '#26281e';
  mg.fillRect(0, 0, N, N);
  mg.globalCompositeOperation = 'source-over';
  for (const b of blds.values()) { mg.fillStyle = TEAM[b.o]; mg.fillRect(b.x, b.y, BUILDINGS[b.t].w, BUILDINGS[b.t].w); }
  if (!resourceMap) for (const u of units.values()) { mg.fillStyle = '#fff'; mg.fillRect(u.x - 1.3, u.y - 1.3, 2.6, 2.6); mg.fillStyle = TEAM[u.o]; mg.fillRect(u.x - 0.9, u.y - 0.9, 1.8, 1.8); }
  const lead = units.get(sel[0]);
  if (lead?.o === me) {
    let x = lead.x, y = lead.y;
    mg.lineWidth = 2/k;
    for (const [tx,ty,attack] of lead.route || []) {
      mg.strokeStyle = attack ? '#ff7950' : '#ffeb80';
      mg.beginPath();
      mg.moveTo(x,y);
      mg.lineTo(tx,ty);
      mg.stroke();
      x = tx; y = ty;
    }
    mg.strokeStyle = '#fff';
    mg.strokeRect(lead.x-2,lead.y-2,4,4);
  }
  for (const e of fx) if (e.k === 'ping' || e.k === 'hieu') {
    mg.strokeStyle = e.color ?? '#ff3b22';
    mg.lineWidth = 0.8;
    const s = 3 + (((now - e.at) / 60) % 10);
    mg.strokeRect(e.x - s / 2, e.y - s / 2, s, s);
  }
  mg.strokeStyle = '#d9b46a';
  mg.lineWidth = 1.5 / k;
  mg.strokeRect(0, 0, N, N);
  mg.setTransform(1, 0, 0, 1, 0, 0);
  const s = k / 32, w = innerWidth / cam.z, h = innerHeight / cam.z;
  mg.strokeStyle = '#fff';
  mg.lineWidth = 2;
  mg.strokeRect((cam.x - w / 2) * s + W / 2, (cam.y - h / 2) * s, w * s, h * s);
}

let last = performance.now();
MucHinh.hang($('cd-hinh'));
MucHinh.khiDoi = resize;
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000), step = (1000 * dt) / cam.z;
  last = now;
  if (live) {
    const edge = (a, b, v, max) => (held.has(b) || (mouse.on && v > max - 6)) - (held.has(a) || (mouse.on && v < 6));
    cam.x += step * edge('ArrowLeft', 'ArrowRight', mouse.x, innerWidth);
    cam.y += step * edge('ArrowUp', 'ArrowDown', mouse.y, innerHeight);
    const [x, y] = toTile(cam.x, cam.y).map(v => Math.min(N, Math.max(0, v)));
    [cam.x, cam.y] = iso(x, y);
    drawMap(now);
  } else nhinSanh(now);
  fx = fx.filter(e => now - e.at < LASTS[e.k]);
  draw(now);
  requestAnimationFrame(loop);
}

// ---------- bottom panel ----------

const costText = cost => Object.entries(cost).map(([k, v]) => `${v} ${GOODS[k]}`).join(', ');

// Everything the current selection can be told to do.
function commands() {
  const mine = sel.map(get).filter(e => e?.o === me), done = finished(), b = blds.get(sel[0]);
  const make = (t, d, name, run) => ({ t, pic: t, key: d.key || 'V', text: `${name}: ${costText(t === 'age' ? d.cost : price(t, stock))}`, why: refuse(t, stock, done), run });
  if (mine.some(e => e.t === 'villager')) return Object.entries(BUILDINGS).filter(([, d]) => !d.shore || water.includes(1)).map(([t, d]) => make(t, d, stats(t, stock.tech).name, () => { placing = t; }));
  if (!production() && (mine.length !== 1 || b?.p !== 1)) return [];
  const train = (t, batch) => send({ c: 'train', id: b.id, ids: sel, t, count: UNITS[t] && (batch || $('batch').getAttribute('aria-pressed') === 'true') ? 5 : 1 });
  const list = Object.entries(UNITS).filter(([, d]) => d.from === b.t).map(([t, d]) => make(t, d, stats(t, stock.tech).name, batch => train(t, batch)));
  const busy = new Set([...blds.values()].filter(v => v.o === me).flatMap(v => v.q || []));
  // Of each chain of technologies only the next step is shown.
  for (const [t, d] of Object.entries(TECHS))
    if (d.at === b.t && !stock.tech.has(t) && !busy.has(t) && (!d.needs || stock.tech.has(d.needs)) && d.age <= stock.age + 1)
      list.push({ ...make(t, { ...d, key: '▲' }, d.name, () => train(t)), pic: d.pic });
  if (b.t === 'market') {
    const fair = stock.tech.has('gold2'), sellGold = fair ? 100 : 75, buyGold = fair ? 100 : 130;
    for (const k of ['f', 'w', 's']) {
      list.push({ t: `sell-${k}`, pic: k, key: '−', text: `Bán 100 ${GOODS[k]} → ${sellGold} vàng`, why: stock[k] < 100 ? `Thiếu ${GOODS[k]}` : '', run: () => send({ c: 'trade', side: 'sell', k }) });
      list.push({ t: `buy-${k}`, pic: k, key: '+', text: `Mua 100 ${GOODS[k]} (${buyGold} vàng)`, why: stock.g < buyGold ? 'Thiếu vàng' : '', run: () => send({ c: 'trade', side: 'buy', k }) });
    }
  }
  if (b.t === 'tc' && AGES[stock.age + 1] && !busy.has('age')) list.push(make('age', AGES[stock.age + 1], 'Lên ' + AGES[stock.age + 1].name, () => train('age')));
  return list.filter(c => c.why !== NOT_OURS);
}

function use(c, batch = false) {
  if (!c) return;
  if (c.why) { SOUND.no(); toast(c.why, true); } else { SOUND.pick(); c.run(batch); }
}

// Rebuild a part of the page only when it changed, so clicks and keyboard focus are not lost.
const shown = {};
function fill(id, html) {
  if (shown[id] === html) return;
  shown[id] = html;
  $(id).innerHTML = html;
}

for (const k of 'fwgs') {
  const label = $(k).parentElement;
  label.tabIndex = 0;
  label.setAttribute('role','button');
  label.onclick = () => {
    const workers = [...units.values()].filter(u => u.o === me && RES[u.task]?.gives === k);
    if (!workers.length) return toast('Chưa có dân khai thác ' + GOODS[k]);
    const next = workers[(workers.findIndex(u => u.id === sel[0])+1) % workers.length];
    choose([next.id]);
    lookAt(next);
  };
  label.onkeydown = e => {
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      label.click();
    }
  };
}
const nhomViec = [['idle','Đang rảnh'], ['f','Kiếm thức ăn'], ['w','Đốn gỗ'], ['g','Khai vàng'], ['s','Khai đá'], ['other','Xây dựng / việc khác']];
const nutViec = nhomViec.map(([k, title]) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.job = k;
  const label = document.createElement('span'), count = document.createElement('b');
  label.textContent = title;
  button.append(label, count);
  $('econ-jobs').append(button);
  return { k, button, count };
});
function danTheoViec() {
  const buckets = Object.fromEntries(nhomViec.map(([k]) => [k, []]));
  for (const u of units.values()) {
    if (u.o !== me || u.t !== 'villager') continue;
    const resource = RES[u.task]?.gives;
    buckets[u.idle ? 'idle' : Object.hasOwn(buckets, resource) ? resource : 'other'].push(u);
  }
  return buckets;
}
function veKinhTe() {
  const buckets = danTheoViec();
  $('gieo').checked = !!stock.gieo;
  const count = Object.values(buckets).reduce((n, list) => n + list.length, 0);
  const info = count + ' dân · ' + buckets.idle.length + ' đang rảnh';
  const summary = $('econ-summary');
  if (summary.textContent !== info) summary.textContent = info;
  for (const { k, button, count: badge } of nutViec) {
    const n = buckets[k].length;
    if (badge.textContent !== String(n)) badge.textContent = String(n);
    const unavailable = String(!n);
    if (button.getAttribute('aria-disabled') !== unavailable) button.setAttribute('aria-disabled', unavailable);
  }
}
$('econ-open').onclick = () => {
  if (!live || watching || $('econ').open) return;
  veKinhTe();
  $('econ').showModal();
};
$('econ-jobs').onclick = e => {
  const job = e.target.closest('button')?.dataset.job;
  const list = job && danTheoViec()[job];
  if (!list?.length) return veKinhTe();
  $('econ').close();
  choose(list.map(u => u.id));
  lookAt(list[0]);
};
$('home-base').onclick = () => {
  const homes = [...blds.values()].filter(v => v.o === me && v.t === 'tc' && v.p === 1);
  const b = homes[(homes.findIndex(v => v.id === sel[0]) + 1) % homes.length];
  if (b) { choose([b.id]); lookAt(b); }
  else toast('Không có nhà chính');
};
$('all-army').onclick = () => {
  if (watching) return;
  const army = [...units.values()].filter(u => u.o === me && u.t !== 'villager' && UNITS[u.t].atk);
  if (army.length) choose(army.map(u => u.id));
  else toast('Chưa có quân chiến đấu');
};
function hud() {
  if (!stock) return;
  veNhomCham();
  if ($('econ').open) veKinhTe();
  $('touch-route').disabled = watching || !sel.some(id => units.get(id)?.o === me && !units.get(id).load);
  for (const k of 'fwgs') $(k).textContent = stock[k];
  $('pop').textContent = `${stock.pop}/${stock.cap}`;
  $('pop').parentElement.style.setProperty('--capacity', Math.min(100,100*stock.pop/Math.max(1,stock.cap))+'%');
  $('pop').className = stock.pop >= stock.cap && stock.cap < POP_MAX ? 'full' : '';
  $('age').textContent = AGES[stock.age].name;
  const jobs = { f:0, w:0, g:0, s:0 };
  for (const u of units.values()) {
    const resource = RES[u.task]?.gives;
    if (u.o === me && resource in jobs) jobs[resource]++;
  }
  for (const k of 'fwgs') {
    const label = $(k).parentElement;
    label.dataset.workers = jobs[k];
    label.title = GOODS[k] + ' · ' + jobs[k] + ' đang khai thác · Nhấn để tìm từng dân';
    label.setAttribute('aria-label', GOODS[k] + ' ' + stock[k] + ', ' + jobs[k] + ' đang khai thác');
  }
  $('tactics').hidden = !hasArmy();
  const stances = new Set(armySelected().map(id => units.get(id).stance || 'active'));
  if (document.activeElement !== $('stance')) $('stance').value = stances.size === 1 ? [...stances][0] : '';
  if ((advancing || patrolling) && $('tactics').hidden) aimAttack(false);
  $('advance').setAttribute('aria-pressed', String(advancing));
  $('rally').hidden = !production();
  $('explore').hidden = watching || !sel.length || sel.some(id => units.get(id)?.o !== me || units.get(id).t !== 'scout');
  $('lap').setAttribute('aria-pressed', String(!!blds.get(sel[0])?.lap));
  $('chuong').setAttribute('aria-pressed', String(!!stock.chuong));
  $('clear-flag').hidden = !sel.some(id => blds.get(id)?.rally);
  const idle = idlers().length;
  $('idle').textContent = 'Dân rảnh: ' + idle;
  $('idle').className = idle ? 'some' : '';

  fill('buttons', commands().map((c, i) =>
    `<button data-i="${i}" class="${c.why ? 'off' : ''}" aria-label="${c.text}${UNITS[c.t] ? ' · Shift để luyện 5' : ''}${c.why ? '. ' + c.why : ''}"><img src="${icon(c.pic, me)}" alt=""><kbd>${c.key}</kbd></button>`).join(''));

  const list = sel.map(get), e = list[0];
  $('info').className = list.length > 1 ? 'many' : '';
  if (!e) return fill('info', '<p class="tip">Chọn dân để xây nhà và khai thác. Chọn nhà chính để tạo thêm dân.</p>');
  if (list.length > 1 && production()) return fill('info', list.map(v =>
    `<button class="producer" data-id="${v.id}" title="${defOf(v).name} · ${v.q.length} đang chờ"><img src="${icon(v.t, v.o)}" alt="${defOf(v).name}"><b>${v.q.length}</b></button>`).join(''));
  if (list.length > 1) return fill('info', list.map(u => `<button data-id="${u.id}" aria-label="${defOf(u).name}"><img src="${icon(u.t, u.o)}" alt=""></button>`).join(''));
  const d = e.o === me ? stats(e.t, stock.tech) : defOf(e);
  fill('info', `<img src="${icon(e.t, e.o)}" alt=""><h2>${d.name}${e.o !== me && players[e.o] ? ` (${esc(players[e.o].name)})` : ''}</h2>`
    + (e.hp ? '<progress id="hp" aria-label="Máu"></progress>' : '') + '<p id="more"></p><progress id="work" aria-label="Tiến độ" max="1"></progress>'
    + `<div id="queue">${(e.q || []).map((t,i) => `<button data-index="${i}" data-type="${t}" title="Huỷ ${item(t,stock.age).name}, hoàn tiền" aria-label="Huỷ ${item(t,stock.age).name}"><img src="${icon(t === 'age' ? t : TECHS[t]?.pic || t, me)}" alt=""></button>`).join('')}</div>`);
  if (e.hp) { $('hp').max = e.m; $('hp').value = e.hp; }
  const now = e.q?.[0], time = now && item(now, stock.age).time;
  $('work').hidden = !(e.p < 1 || now);
  $('work').value = e.p < 1 ? e.p : now ? e.qt / time : 0;
  $('more').textContent = [
    e.advancing && 'Đang tiến công',
    e.hp && `Máu ${e.hp}/${e.m}`,
    d.atk > 0 && `Đánh ${d.atk}`,
    d.range > 0 && `Tầm ${d.range}`,
    e.load && `Chở ${e.load.length}/${CARGO}`,
    (d.arm || d.prc) && `Giáp ${d.arm || 0}/${d.prc || 0}`,
    d.bonus && `Khắc ${Object.entries(d.bonus).map(([k, v]) => `${({ inf: 'bộ', arch: 'cung', cav: 'kỵ', siege: 'máy', priest: 'thầy tu', wall: 'tường', tower: 'chòi' }[k] || k)} +${v}`).join(', ')}`,
    e.c && e.n ? `Đang mang ${e.n} ${GOODS[e.c]}` : '',
    (res.has(e.id) || e.t === 'farm') && e.n ? `Còn ${e.n} ${GOODS[RES[e.t].gives]}` : '',
    e.nup && `${e.nup} dân đang nấp`,
    UNITS[e.lap] && `Luyện lặp ${stats(e.lap, stock.tech).name}`,
    e.p < 1 && 'Đang xây',
    UNITS[now] && e.qt >= time && 'Cần xây thêm nhà dân',
  ].filter(Boolean).join(' · ');
}

const idlers = () => [...units.values()].filter(u => u.o === me && u.t === 'villager' && u.idle);
function nextIdle(all = false) {
  if (all) {
    const idle = idlers();
    if (idle.length) { choose(idle.map(u => u.id)); lookAt(idle[0]); }
    return;
  }
  const list = idlers(), u = list[(list.findIndex(v => v.id === sel[0]) + 1) % list.length];
  if (u) { choose([u.id]); lookAt(u); }
}

function production() {
  const b = blds.get(sel[0]);
  return !watching && b?.o === me && Object.values(UNITS).some(d => d.from === b.t)
    && sel.every(id => {
      const v = blds.get(id);
      return v?.o === me && v.p === 1 && v.t === b.t;
    });
}

function armySelected() {
  return watching ? [] : sel.filter(id => {
    const u = units.get(id);
    return u?.o === me && u.t !== 'villager' && UNITS[u.t].atk;
  });
}
const hasArmy = () => armySelected().length > 0;
$('stance').onchange = ({ target }) => {
  const ids=armySelected(), stance=target.value;
  if (ids.length && stance) {
    send({ c:'stance', ids, stance });
    toast('Thế quân: ' + target.selectedOptions[0].textContent);
  }
  target.blur();
};

function aimAttack(value) {
  advancing = value;
  patrolling = false;
  $('patrol').setAttribute('aria-pressed','false');
  cv.classList.toggle('aim', value);
  $('advance').setAttribute('aria-pressed', String(value));
  if (value) { datNoiCham(false); placing = null; toast('Chọn đích tiến công' + (dtTouch.matches ? '' : ' · Esc để hủy')); }
}
$('advance').onclick = () => aimAttack(!advancing);
function aimPatrol() {
  if (!live || !hasArmy()) return;
  const next = !patrolling;
  aimAttack(false);
  patrolling = next;
  cv.classList.toggle('aim',next);
  $('patrol').setAttribute('aria-pressed',String(next));
  if (next) { datNoiCham(false); placing=null; toast('Chọn đích tuần tra · Quân tự đi qua lại'); }
}
$('patrol').onclick = aimPatrol;
$('halt').onclick = () => { aimAttack(false); send({ c: 'stop', ids: sel }); };
$('explore').onclick = () => { aimAttack(false); send({ c: 'explore', ids: sel }); toast('Ngựa tự đi do thám. Ra lệnh khác để dừng.'); };
$('lap').onclick = () => {
  const on = !blds.get(sel[0])?.lap;
  send({ c: 'lap', id: sel[0], ids: sel, on });
  toast(on ? 'Luyện lặp: bấm loại quân muốn luyện liên tục' : 'Đã tắt luyện lặp');
};
$('chuong').onclick = () => {
  if (!live || watching || !stock) return;
  send({ c: 'chuong', on: !stock.chuong });
  if (!stock.chuong) SOUND.alarm();
  toast(stock.chuong ? 'Hết báo động, dân ra làm tiếp' : 'Báo động! Dân chạy vào nhà chính và chòi canh', !stock.chuong);
};
$('gieo').onchange = e => send({ c: 'gieo', on: e.target.checked });
$('clear-flag').onclick = () => send({ c: 'rally', id: sel[0], ids: sel, clear: true });
$('shape').onchange = () => $('shape').blur();

function choose(ids) {
  aimAttack(false);
  datNoiCham(false);
  sel = ids.slice(0, POP_MAX);
  placing = null;
  if (sel.length) SOUND.pick();
  hud();
}

$('buttons').onclick = e => { const b = e.target.closest('button'); if (b) use(commands()[b.dataset.i], e.shiftKey); };
$('buttons').onmouseover = $('buttons').onfocusin = e => { $('hint').textContent = e.target.closest('button')?.ariaLabel ?? ''; };
$('buttons').onmouseleave = () => { $('hint').textContent = ''; };
$('info').onclick = e => {
  const b = e.target.closest('button');
  if (b?.dataset.id) choose([+b.dataset.id]);
  else if (b) send({ c: 'cancel', id: sel[0], index: +b.dataset.index, t: b.dataset.type });
};
$('idle').onclick = e => nextIdle(e.shiftKey);
$('batch').onclick = () => {
  const on = $('batch').getAttribute('aria-pressed') !== 'true';
  $('batch').setAttribute('aria-pressed', String(on));
  $('batch').textContent = on ? 'Luyện ×5' : 'Luyện ×1';
};
$('pause').onclick = () => send({ c: 'pause' });
$('mo-cai-dat').onclick = () => { const lang = document.getElementById('lang-switch'); if (lang) $('save').before(lang); $('cai-dat').showModal(); };
$('lobby-cai-dat').onclick = $('mo-cai-dat').onclick;
$('save').onclick = () => { $('cai-dat').close(); send({ c: 'save' }); };
$('speed').onclick = e => { if (e.target.dataset.n) send({ c: 'speed', n: +e.target.dataset.n }); };
const paceSel = $('pace');
if (paceSel) paceSel.onchange = () => { send({ c: 'pace', n: +paceSel.value }); paceSel.blur(); };
let giftTo = 0;
$('who').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  giftTo = +b.dataset.p;
  $('gift-to').textContent = `Tặng ${players[giftTo].name}`;
  $('gift').showModal();
};
$('gift').onclick = e => {
  const k = e.target.dataset.k;
  if (!k) return;
  const why = ![...finished()].includes('market') ? 'Cần có Chợ để tặng' : stock[k] < 100 ? 'Thiếu ' + GOODS[k] : '';
  if (why) { SOUND.no(); toast(why, true); } else { SOUND.order(); send({ c: 'gift', to: giftTo, k }); }
};
$('chat').onsubmit = e => {
  e.preventDefault();
  if ($('line').value.trim()) send({ c: 'say', text: $('line').value, team: $('only').checked });
  $('line').value = '';
  $('chat').hidden = live;
  $('line').blur();
};
$('line').onkeydown = e => { if (e.key === 'Escape') { $('chat').hidden = live; $('line').blur(); } };
$('nhan').onclick = e => { $('chat').hidden = !$('chat').hidden; e.currentTarget.blur(); };
$('hieu').innerHTML = HIEU.map(([chu, mau], i) => `<button type="button" data-i="${i}" style="--mau:${mau}">${chu}</button>`).join('');
$('hieu').onclick = e => {
  if (!e.target.dataset.i) return;
  const [x, y] = toTile(cam.x, cam.y).map(v => Math.min(N, Math.max(0, v))); // đánh dấu giữa màn hình đang xem
  send({ c: 'hieu', i: +e.target.dataset.i, x, y });
  $('chat').hidden = true;
};
$('quit').onclick = () => { $('cai-dat').close(); if (confirm('Đầu hàng và kết thúc trận?')) send({ c: 'resign' }); };

// ---------- mouse and keyboard ----------

function pick(wx, wy) {
  const now = performance.now();
  let best = null, close = 1e9;
  for (const u of units.values()) {
    const [x, y] = iso(...pos(u, now)), big = BIG[u.t] || UP, dx = (wx - x) / big, dy = (wy - y + 16 * big) / big;
    if (Math.abs(dx) < 11 && Math.abs(dy) < 20 && Math.hypot(dx, dy) < close) { best = u; close = Math.hypot(dx, dy); }
  }
  if (best) return best;
  const [tx, ty] = toTile(wx, wy), hits = [];
  for (const b of blds.values()) {
    const w = BUILDINGS[b.t].w, [x, y] = iso(b.x, b.y);
    if ((tx >= b.x && ty >= b.y && tx < b.x + w && ty < b.y + w) || (b.p === 1 && solid(building(b.t, b.o, who[b.o]?.age ?? 0), wx - x, wy - y))) hits.push([b.x + b.y + w, b]);
  }
  for (const r of res.values()) {
    const [x, y] = iso(r.x + 0.5, r.y + 0.5);
    if (Math.abs(wx - x) < 42 && Math.abs(wy - y) < 90 && solid(nature(r.t, r.id), wx - x, wy - y)) hits.push([r.x + r.y + 1, r]);
  }
  return hits.sort((a, b) => b[0] - a[0])[0]?.[1];
}

function command(tx, ty, target, append = false) {
  if (production()) {
    send({ c: 'rally', id: sel[0], ids: sel, x: tx, y: ty, source: target?.id });
    SOUND.order();
    return;
  }
  const advance = advancing, patrol = patrolling;
  aimAttack(false);
  if (advance || patrol) target = null;
  const ids = sel.filter(id => units.get(id)?.o === me);
  if (!ids.length) return;
  if (ids.every(id => units.get(id).load)) target = null; // a loaded transport unloads where it is sent
  send({ c: target ? 'act' : 'move', ids, advance, patrol, append, shape: $('shape').value, id: target?.id, x: tx, y: ty });
  SOUND.order();
  if (target) flash = { id: target.id, at: performance.now() };
  else fx.push({ k: 'mark', x: tx, y: ty, color: patrol ? '#84e4fc' : advance ? '#ff7054' : '#fff3b0', at: performance.now() });
}

function place(more) {
  const [x, y] = ghostAt();
  if (!canPlace(placing, x, y)) { SOUND.no(); return toast('Không xây được ở đây', true); }
  const why = refuse(placing, stock, finished());
  if (why) { placing = null; SOUND.no(); return toast(why, true); }
  send({ c: 'build', t: placing, ids: sel.filter(id => units.has(id)), x, y });
  SOUND.order();
  if (!more) placing = null;
}

// Tiles of a wall from one point to another, without diagonal gaps.
function wallLine([x0, y0], [x1, y1]) {
  const out = [[x0, y0]];
  for (let x = x0, y = y0; x !== x1 || y !== y1; out.push([x, y]))
    if (Math.abs(x1 - x) >= Math.abs(y1 - y)) x += Math.sign(x1 - x); else y += Math.sign(y1 - y);
  return out;
}

// Cảm ứng dùng lệnh xác nhận riêng, không mô phỏng chuột phải.
const cham = new Map();
let lenhCham = false, noiCham = false, daNoiCham = false, chamTruoc = null;
const DO_DAI_KEO = 8, TG_CHAM_DUP = 350, KC_CHAM_DUP = 34;
const chamThat = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
const dtDoc = matchMedia('(orientation: portrait)');
const dtTouch = matchMedia('(any-pointer: coarse)');
function khiDoiKhung() {
  cham.clear(); chamTruoc=null; chamBanDo=null; mouse.on=false;
}
addEventListener('resize',khiDoiKhung);
dtDoc.addEventListener?.('change',khiDoiKhung);
function datLenhCham(bat) {
  lenhCham = !!bat;
  if (lenhCham) { chamTruoc = null; datNoiCham(false); }
  $('touch-order').setAttribute('aria-pressed', String(lenhCham));
  $('touch-help').textContent = lenhCham ? 'Chạm đất, địch hoặc tài nguyên' : 'Kéo: xem · Chạm đúp rồi kéo: khoanh quân';
}
function datNoiCham(bat) {
  const was = noiCham;
  noiCham = !!bat;
  daNoiCham = false;
  $('touch-route').setAttribute('aria-pressed', String(noiCham));
  if (noiCham) {
    datLenhCham(false);
    chamTruoc = null;
    $('touch-help').textContent = 'Chạm các điểm đến · Hủy để thoát chế độ';
  } else if (was && !lenhCham) {
    $('touch-help').textContent = 'Kéo: xem · Chạm đúp rồi kéo: khoanh quân';
  }
}
function themDiemCham(tx, ty) {
  const ids = sel.filter(id => units.get(id)?.o === me && !units.get(id).load);
  if (!ids.length) return datNoiCham(false);
  send({ c: 'move', ids, x: tx, y: ty, append: daNoiCham, shape: $('shape').value });
  daNoiCham = true;
  fx.push({ k: 'mark', x: tx, y: ty, color: '#84e4fc', at: performance.now() });
  SOUND.order();
}
$('touch-route').onclick = () => {
  if (!live || $('touch-route').disabled) return;
  const on = !noiCham;
  if (on) { placing = null; aimAttack(false); }
  datNoiCham(on);
};
$('touch-order').onclick = () => {
  if (!live) return;
  if (!sel.some(id => units.get(id)?.o === me) && !production()) return toast('Chọn quân, dân hoặc nhà sản xuất trước', true);
  datLenhCham(!lenhCham);
};
$('touch-cancel').onclick = () => {
  placing = null; aimAttack(false); datLenhCham(false); datNoiCham(false); datLuuNhom(false);
};
function diemCham(e) { return { x: e.clientX, y: e.clientY }; }
function phongTai(x, y, tyLe, xMoi = x, yMoi = y) {
  const [a, b] = toWorld(x, y);
  cam.z = Math.min(2, Math.max(.5, cam.z * tyLe));
  const [c, d] = toWorld(xMoi, yMoi);
  cam.x += a - c; cam.y += b - d;
}
function keoCham(e) {
  const p = cham.get(e.pointerId);
  if (!p) return;
  const q = diemCham(e), ds = [...cham.values()];
  if (ds.length > 1) {
    p.keo = true;
    const khac = ds.find(d => d !== p);
    if (ds.length === 2 && khac) {
      khac.keo = true;
      const r = Math.hypot(p.x-khac.x, p.y-khac.y);
      const n = Math.hypot(q.x-khac.x, q.y-khac.y);
      if (r > 2 && n > 2) phongTai((p.x+khac.x)/2,(p.y+khac.y)/2,n/r,(q.x+khac.x)/2,(q.y+khac.y)/2);
    }
  } else if (p.keo || Math.hypot(q.x-p.dau.x,q.y-p.dau.y) > DO_DAI_KEO) {
    p.keo = true;
    if (!p.khoanh) {
      cam.x -= (q.x-p.x)/cam.z; cam.y -= (q.y-p.y)/cam.z;
    }
  } else return;
  Object.assign(p,q);
}
cv.addEventListener('pointermove',e=>{ if (e.pointerType !== 'touch' || !chamThat) keoCham(e); });
function batCham(e) {
  if (!live) return;
  mouse.on=false;
  const q=diemCham(e);
  const nhieuNgon = cham.size > 0;
  if (nhieuNgon) for (const p of cham.values()) { p.keo = true; p.khoanh = false; }
  // Lần chạm thứ hai vẫn là chạm thường cho đến khi kéo quá ngưỡng.
  const khoanh = !nhieuNgon && !watching && !lenhCham && !noiCham && !placing && !advancing && !patrolling
    && chamTruoc && performance.now() - chamTruoc.at < TG_CHAM_DUP
    && Math.hypot(q.x-chamTruoc.x,q.y-chamTruoc.y) <= KC_CHAM_DUP;
  chamTruoc = null;
  cham.set(e.pointerId, {...q, dau:q, keo:nhieuNgon, khoanh:!!khoanh});
}
function xoaCham(e) {
  if (cham.delete(e.pointerId)) chamTruoc = null;
}
for (const type of ['pointercancel','lostpointercapture'])
  cv.addEventListener(type,e => { if(e.pointerType !== 'touch' || !chamThat) xoaCham(e); });
function thaCham(e) {
  const p = cham.get(e.pointerId);
  xoaCham(e);
  if (!p || !live) return;
  const { clientX:x, clientY:y } = e, now = performance.now();
  const moved = p.keo || Math.hypot(x-p.dau.x,y-p.dau.y) > DO_DAI_KEO;
  if (p.khoanh && moved) {
    click = { at: 0 };
    if (!watching && !lenhCham && !noiCham && !placing && !advancing && !patrolling)
      choose(unitsInBox(p.dau.x, p.dau.y, x, y, now));
    return;
  }
  if (moved) return;
  const w = toWorld(x,y), hit = pick(...w);
  const [tx,ty] = toTile(...w);
  if (advancing || patrolling) { command(tx,ty,null); datLenhCham(false); }
  else if (placing) {
    Object.assign(mouse,diemCham(e),{land:true});
    place(false);
  } else if (noiCham) themDiemCham(tx,ty);
  else if (lenhCham) { command(tx,ty,hit); datLenhCham(false); }
  else {
    if (!p.khoanh && !watching) chamTruoc = { x, y, at:now };
    if (!drag2(now, hit)) choose(hit ? [hit.id] : []);
    else if (blds.has(hit.id)) choose(sameBuildings(hit));
    else {
      // Chạm 2 lần không kéo: chọn quân cùng loại trong vùng đang thấy.
      choose(unitsInBox(0, 0, innerWidth, innerHeight, now, u => u.t === hit.t));
    }
  }
}
// Safari: Touch Events làm kênh chính; chặn thao tác trang và không chạy lặp Pointer Events.
function suKienCham(t) {
  return {pointerId:t.identifier,clientX:t.clientX,clientY:t.clientY};
}
function ngheCham(node, handlers) {
  for (const [type, fn] of Object.entries(handlers))
    node.addEventListener(type, e => {
      if (!live || !chamThat) return;
      if (e.cancelable) e.preventDefault();
      for (let i=0; i<e.changedTouches.length; i++) fn(suKienCham(e.changedTouches[i]));
    }, {passive:false});
}
ngheCham(cv,{touchstart:batCham,touchmove:keoCham,touchend:thaCham,touchcancel:xoaCham});
cv.onpointerdown = e => {
  if (!live) return;
  if (e.pointerType === 'touch') {
    if (chamThat) return;
    batCham(e);
    try { cv.setPointerCapture(e.pointerId); } catch {}
    return;
  }
  if (e.button === 0 && (advancing || patrolling)) return command(...toTile(...toWorld(e.clientX, e.clientY)), null, e.shiftKey);
  if (e.button === 0 && placing === 'wall') {
    drag = { x: e.clientX, y: e.clientY, wall: ghostAt() };
    cv.setPointerCapture(e.pointerId);
  } else if (e.button === 0 && placing) place(e.shiftKey);
  else if (e.button === 0) {
    drag = { x: e.clientX, y: e.clientY, box: false };
    cv.setPointerCapture(e.pointerId);
  } else if (e.button === 2 && placing) placing = null;
  else if (e.button === 2) {
    const w = toWorld(e.clientX, e.clientY);
    command(...toTile(...w), pick(...w), e.shiftKey);
  }
};
for (const type of ['pointermove', 'pointerdown']) addEventListener(type, e => {
  Object.assign(mouse, { x: e.clientX, y: e.clientY, on: e.pointerType !== 'touch', land: e.target === cv });
}, true);
addEventListener('pointermove', e => {
  if (drag && !drag.wall && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.box = true;
});
document.documentElement.addEventListener('pointerleave', () => { mouse.on = false; });
cv.onpointerup = e => {
  if (e.pointerType === 'touch') { if (!chamThat) thaCham(e); return; }
  if (!drag || e.button !== 0) return;
  if (drag.wall) {
    const why = refuse('wall', stock, finished()), ids = sel.filter(id => units.has(id));
    if (why) { SOUND.no(); toast(why, true); }
    else for (const [x, y] of wallLine(drag.wall, ghostAt())) if (canPlace('wall', x, y)) send({ c: 'build', t: 'wall', ids, x, y });
    drag = null;
    if (!e.shiftKey) placing = null;
    return;
  }
  const { x, y, box } = drag, now = performance.now();
  drag = null;
  let ids;
  if (box) ids = unitsInBox(x, y, e.clientX, e.clientY, now);
  else {
    const hit = pick(...toWorld(x, y));
    ids = hit ? [hit.id] : [];
    if (drag2(now, hit)) ids = blds.has(hit.id) ? sameBuildings(hit) : unitsInBox(0, 0, innerWidth, innerHeight, now, u => u.t === hit.t);
  }
  const mine = id => units.get(id)?.o === me;
  const sameType = production() && ids.length && ids.every(id => {
    const v = blds.get(id);
    return v?.o === me && v.p === 1 && v.t === blds.get(sel[0]).t;
  });
  if (e.shiftKey && (sameType || (ids.every(mine) && sel.every(mine)))) ids = ids.length === 1 && sel.includes(ids[0]) ? sel.filter(id => id !== ids[0]) : [...new Set([...sel, ...ids])];
  choose(ids);
};
// Keep the same selection anchors and ownership rule on touch and desktop.
function unitsInBox(x0, y0, x1, y1, now, ok = () => true) {
  const left = Math.min(x0,x1), right = Math.max(x0,x1);
  const top = Math.min(y0,y1), bottom = Math.max(y0,y1);
  return [...units.values()].filter(u => {
    const [a,b] = iso(...pos(u, now)), sx = (a-cam.x)*cam.z+innerWidth/2, sy = (b-14-cam.y)*cam.z+innerHeight/2;
    return u.o === me && ok(u) && sx >= left && sx <= right && sy >= top && sy <= bottom;
  }).map(u => u.id);
}
// Second click on the same own unit within a third of a second.
let click = { at: 0 };
function sameBuildings(hit) {
  return [...blds.values()].filter(b => {
    if (b.o !== me || b.p !== 1 || b.t !== hit.t) return false;
    const w = BUILDINGS[b.t].w;
    const [x,y] = iso(b.x + w/2, b.y + w/2);
    return b.id === hit.id || (Math.abs(x-cam.x)*cam.z <= innerWidth/2 && Math.abs(y-cam.y)*cam.z <= innerHeight/2);
  }).map(b => b.id);
}
function drag2(now, hit) {
  const twice = hit && (units.has(hit.id) || (hit.p === 1 && Object.values(UNITS).some(d => d.from === hit.t))) && hit.o === me && click.id === hit.id && now - click.at < 350;
  click = { at: now, id: hit?.id };
  return twice;
}
addEventListener('contextmenu', e => { if (live) e.preventDefault(); });
cv.addEventListener('wheel', e => {
  e.preventDefault();
  if (!live) return;
  const [x, y] = toWorld(e.clientX, e.clientY);
  cam.z = Math.min(2, Math.max(0.5, cam.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
  const [a, b] = toWorld(e.clientX, e.clientY);
  cam.x += x - a;
  cam.y += y - b;
}, { passive: false });

const fromMap = e => {
  const box = $('map').getBoundingClientRect(), k = (N * 64) / box.width;
  return [(e.clientX - box.left - box.width / 2) * k, (e.clientY - box.top) * k];
};
const mapCanvas = $('map');
let chamBanDo = null;
function batBanDo(e) {
  if (!live || chamBanDo) return;
  chamTruoc = null;
  chamBanDo = {id:e.pointerId, x:e.clientX,y:e.clientY, keo:false};
}
function keoBanDo(e) {
  const t=chamBanDo;
  if(!t || t.id!==e.pointerId) return;
  if(t.keo || Math.hypot(e.clientX-t.x,e.clientY-t.y)>5){
    t.keo=true;
    [cam.x,cam.y]=fromMap(e);
  }
}
function thaBanDo(e) {
  if(chamBanDo?.id!==e.pointerId) return;
  const t=chamBanDo; chamBanDo=null;
  const w=fromMap(e);
  if(!t.keo && noiCham) themDiemCham(...toTile(...w));
  else if(!t.keo && (advancing || patrolling || lenhCham)){
    command(...toTile(...w),null);datLenhCham(false);
  }else [cam.x,cam.y]=w;
}
function huyBanDo(e){if(chamBanDo?.id===e.pointerId) chamBanDo=null;}
ngheCham(mapCanvas,{touchstart:batBanDo,touchmove:keoBanDo,touchend:thaBanDo,touchcancel:huyBanDo});
mapCanvas.onpointerdown = mapCanvas.onpointermove = e => {
  if(e.pointerType==='touch'){
    if(chamThat) return;
    if(e.type==='pointerdown'){
      batBanDo(e);
      try { mapCanvas.setPointerCapture(e.pointerId); } catch {}
    }else keoBanDo(e);
    return;
  }
  const w=fromMap(e);
  if ((advancing || patrolling) && e.type === 'pointerdown') return command(...toTile(...w), null, e.shiftKey);
  if (e.buttons === 1) [cam.x,cam.y]=w;
  else if (e.type === 'pointerdown' && e.button === 2) command(...toTile(...w), null, e.shiftKey);
};
mapCanvas.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&!chamThat)thaBanDo(e);});
mapCanvas.addEventListener('pointercancel',huyBanDo);

// Hai kiểu nhập dùng chung nhóm, chỉ giữ đối tượng của người chơi còn trong trận.
let luuNhomCham = false;
const nutNhomCham = [...$('touch-groups').querySelectorAll('[data-group]')];
const doiTuongNhom = id => {
  const e = units.get(id) || blds.get(id);
  return e?.o === me ? e : null;
};
const nhomCon = digit => (groups[digit] || []).filter(doiTuongNhom);
function veNhomCham() {
  for (const b of nutNhomCham) {
    const key = b.dataset.group, count = nhomCon(key).length;
    const label = luuNhomCham ? 'Lưu vào nhóm ' + key : 'Gọi nhóm ' + key + (count ? ', ' + count + ' đối tượng' : ', trống');
    if (b.getAttribute('aria-label') !== label) b.setAttribute('aria-label',label);
    b.classList.toggle('has-group', Boolean(count));
  }
}
function datLuuNhom(value) {
  luuNhomCham=!!value;
  $('group-save').setAttribute('aria-pressed',String(luuNhomCham));
  veNhomCham();
}
function luuNhom(digit) {
  const ids=sel.filter(doiTuongNhom);
  if (!ids.length) { toast('Chọn quân, dân hoặc nhà của bạn trước', true); return; }
  groups[digit]=ids;
  toast('Đã lưu nhóm ' + digit);
  veNhomCham();
}
function goiNhom(digit, baoTrong = false) {
  const ids=nhomCon(digit);
  if (!ids.length) { if (baoTrong) toast('Nhóm ' + digit + ' đang trống'); return; }
  if (ids.join() === sel.join()) lookAt(doiTuongNhom(ids[0]));
  choose(ids);
}
$('group-save').onclick = () => {
  if (!live || watching) return;
  if (!luuNhomCham && !sel.some(doiTuongNhom)) return toast('Chọn đối tượng trước rồi lưu nhóm',true);
  datLuuNhom(!luuNhomCham);
  if (luuNhomCham) toast('Chạm 1, 2 hoặc 3 để lưu');
};
for (const b of nutNhomCham) b.onclick = () => {
  if (!live || watching) return;
  if (luuNhomCham) { luuNhom(b.dataset.group); datLuuNhom(false); }
  else goiNhom(b.dataset.group,true);
};

// Physical keys (e.code), because Vietnamese input methods change what the letters produce.
addEventListener('keydown', e => {
  if ($('tech-guide')?.open || $('econ').open) return;
  if (e.target.matches('input, select')) return;
  if (e.code === 'Enter' && room && !$('end').open && !e.target.matches('button, summary')) { $('chat').hidden = false; $('line').focus(); return; }
  if (!live || $('end').open || $('gift').open || e.ctrlKey || e.metaKey || e.altKey) return;
  const digit = e.code.match(/^Digit(\d)$/)?.[1];
  if (e.code.startsWith('Arrow')) { held.add(e.code); e.preventDefault(); }
  else if (e.repeat) return;
  else if (e.code === 'Escape') { if (noiCham) datNoiCham(false); else if (advancing || patrolling) aimAttack(false); else if (placing) placing = null; else choose([]); }
  else if (e.code === 'KeyI') $('econ-open').click();
  else if (e.code === 'Delete') send({ c: 'del', id: sel[0] });
  else if (e.code === 'F2' && !watching) {
    e.preventDefault();
    $('all-army').click();
  }
  else if (e.code === 'Period') nextIdle(e.shiftKey);
  else if (e.code === 'KeyX') $('halt').click();
  else if (e.code === 'KeyP' && hasArmy()) aimPatrol();
  else if (e.code === 'KeyA' && hasArmy() && !sel.some(id => units.get(id)?.t === 'villager')) aimAttack(true);
  else if (e.code === 'Space' && lastAlarm && !e.target.matches('button')) { e.preventDefault(); [cam.x,cam.y] = lastAlarm; }
  else if (e.code === 'KeyH') {
    if (e.shiftKey && !watching) {
      const homes = [...blds.values()].filter(b => b.o === me && b.t === 'tc' && b.p === 1);
      if (homes.length) choose(homes.map(b => b.id));
    } else $('home-base').click();
  } else if (digit && e.shiftKey) luuNhom(digit);
  else if (digit) goiNhom(digit);
  else use(commands().find(c => 'Key' + c.key === e.code), e.shiftKey);
});
addEventListener('keyup', e => held.delete(e.code));
addEventListener('blur', () => { held.clear(); cham.clear(); chamBanDo=null; mouse.on = false; datLenhCham(false); datNoiCham(false); datLuuNhom(false); });

// ---------- first screen ----------

// Quân tiêu biểu của từng dân tộc: hình trên thẻ chọn và đội quân đứng giữa sảnh.
const QUAN = {
  assyria: 'chariotbow', babylon: 'priest', choson: 'swordsman', egypt: 'chariot', greece: 'hoplite', hittite: 'catapult', minos: 'bowman', persia: 'elephant', phoenicia: 'axeman', shang: 'cavalry',
  sumer: 'catapult', yamato: 'horsebow', carthage: 'elephant', macedon: 'ballista', palmyra: 'chariotbow', rome: 'swordsman', daiviet: 'bowman', mongol: 'horsebow', india: 'elephant', japan: 'swordsman',
};
const mauDan = k => Object.keys(QUAN).indexOf(k) % 8;
const banDo = nuoc => `<svg viewBox="0 0 64 34" aria-hidden="true"><path d="M32 1 63 17 32 33 1 17z" fill="#6d8f3c"/><path d="M1 17 32 33 63 17v2L32 35 1 19z" fill="#4b3a20"/>${nuoc}</svg>`;
const HINH_BAN_DO = {
  land: banDo('<path d="M18 15l4-6 4 6zM40 13l3-5 3 5zM30 25l4-6 4 6z" fill="#2f5a2a"/>'),
  coast: banDo('<path d="M14 10.3 22 6.2C30 13 38 17 52 22.7L44 26.8C34 22 22 17 14 10.3z" fill="#3f9bd0"/>'),
  islands: banDo('<path d="M32 1 63 17 32 33 1 17z" fill="#3f9bd0"/><path d="M12 17c3-4 10-4 12 0s-8 5-12 0zM30 9c3-3 10-3 12 0s-9 4-12 0zM36 23c3-4 11-4 13 0s-10 4-13 0z" fill="#7d9c44"/>'),
  lakes: banDo('<g fill="#3f9bd0"><ellipse cx="22" cy="15" rx="6" ry="3"/><ellipse cx="42" cy="13" rx="5" ry="2.5"/><ellipse cx="34" cy="24" rx="7" ry="3"/></g>'),
};

// Ngôi làng sau sảnh, đội quân của dân tộc đang chọn đứng ở giữa.
let quanSanh = [], denLuc = 0;
function scenery() {
  live = false;
  datNoiCham(false);
  if ($('econ').open) $('econ').close();
  cham.clear(); chamTruoc = null;
  players = [];
  me = 0;
  setSize(72);
  water.fill(0);
  const m = N / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (x - y > 15 + 2 * Math.sin((x + y) / 4) && x + y < N + 12) water[y * N + x] = 1; // vịnh biển phía sau bên phải
  sized();
  for (const pool of [units, blds, res]) pool.clear();
  sel = [];
  let id = 100;
  for (let a = 0; a < 420; a++) {
    const d = 11 + ((a * 7919) % 190) / 10, x = Math.round(m + Math.cos(a) * d), y = Math.round(m + Math.sin(a) * d);
    if (!water[y * N + x] && Math.abs(x - y) + Math.max(0, x + y - N) > 6) res.set(++id, { id, t: a % 41 === 0 ? 'gold' : a % 37 === 0 ? 'stone' : a % 23 === 0 ? 'berry' : 'tree', x, y, n: 1 });
  }
  dungQuan();
}
// Quân bước vào hàng mỗi khi đổi dân tộc.
function dungQuan() {
  const m = N / 2, k = CD.man ? 'daiviet' : $('civ').value, o = mauDan(k), t = QUAN[k], to = BIG[t];
  [['wonder', -5, -5], ['tower', 2, -4], ['tower', -4, 2], ['tc', -10, 0], ['barracks', 0, -10], ['house', 6, -7], ['house', 9, -5], ['house', -7, 5], ['house', -5, 8], ['temple', 5, -11], ['stable', -13, 4], ['granary', 7, -2], ['market', -9, -6], ['house', -6, -10]]
    .forEach(([t, x, y], i) => blds.set(i, { id: i, t, o, x: m + x, y: m + y, hp: 1, p: 1 }));
  units.clear();
  let id = 1000;
  const vao = (t, x, y, a = 0, f = 1) => { const u = { id: ++id, t, o, x: m + x, y: m + y, hp: 1, a, f }; units.set(id, Object.assign(u, { px: u.x, py: u.y })); return u; };
  vao('villager', 6.4, -1.4, 0, -1); vao('priest', 1.4, .2); vao('priest', .2, 1.4);
  const hang = to ? [[t, 2.6, 5.4], [t, 4, 4], [t, 5.4, 2.6], ['hoplite', .9, 4.7], ['hoplite', 1.6, 4], ['hoplite', 2.3, 3.3], ['hoplite', 3, 2.6], ['hoplite', 3.7, 1.9], ['hoplite', 4.4, 1.2]]
    : [[t, 2.2, 5.4], [t, 3, 4.6], [t, 3.8, 3.8], [t, 4.6, 3], [t, 5.4, 2.2], [t, 1.4, 4.6], [t, 2.2, 3.8], [t, 3, 3], [t, 3.8, 2.2], [t, 4.6, 1.4], ['cavalry', .2, 3.8], ['cavalry', 3.8, .2]];
  quanSanh = hang.map(([t, x, y]) => vao(t, x, y));
  for (const u of quanSanh) { u.cx = u.x; u.cy = u.y; }
  denLuc = performance.now();
}
// Đưa đội quân vào đúng ô trống giữa sảnh, màn ngang hay dọc cũng vậy.
function nhinSanh(now) {
  const k = still ? 1 : Math.min(1, (now - denLuc) / 1100), lui = 3.4 * (1 - k) ** 2;
  for (const u of quanSanh) { u.x = u.px = u.cx - lui; u.y = u.py = u.cy - lui; u.a = k < 1 ? 1 : 0; }
  const b = $('s-giua').getBoundingClientRect(), co = b.width > 40, w = co ? b.width : innerWidth, h = co ? b.height : innerHeight;
  cam.z = Math.min(1.75, Math.max(.8, Math.min(w / 460, h / 300)));
  const [x, y] = iso(N / 2 + 1, N / 2 + 1), cx = co ? b.left + w / 2 : innerWidth / 2, cy = co ? b.top + h / 2 : innerHeight / 2;
  cam.x = x - (cx - innerWidth / 2) / cam.z + (still ? 0 : Math.sin(now / 7000) * 10);
  cam.y = y - (cy - innerHeight / 2) / cam.z;
}

for (const img of document.querySelectorAll('[data-icon]')) img.src = icon(img.dataset.icon);
const remember = { name: localStorage.getItem('name') ?? '', civ: localStorage.getItem('civ') ?? 'rome' };
$('civ').innerHTML = Object.entries(CIVS).map(([k, c]) => `<option value="${k}">${c.name}</option>`).join('');
Object.assign(Sanh.HINH, HINH_BAN_DO);
for (const [id, table] of [['map-kind', MAPS], ['mode', MODES], ['first-age', AGES]]) {
  $(id).innerHTML = Object.entries(table).map(([k, d]) => `<option value="${k}">${d.name ?? d}</option>`).join('');
  Sanh.nut($(id));
}
$('name').value = remember.name;
KhoDo.giuCu([['civ', remember.civ]]);
$('civ').value = remember.civ in CIVS && KhoDo.co('civ', remember.civ) ? remember.civ : 'rome';
const self = () => ({ name: $('name').value, civ: $('civ').value });
// Chiến dịch: 12 trận trong sử Việt, bảng màn ở ../chien-dich.js. Màn nào cũng cầm quân Đại Việt.
const CD = ChienDich.tao({ game: 'co-chien', anh: m => `anh/chien-dich/${m.id}.webp`, doi: () => { if (!live && CD.man) veMan(); } });
function vaoMan({ map, mode, age, dot, may, civ = 'daiviet' }) {
  send({ c: 'me', ...self(), civ, team: 0 });
  send({ c: 'set', map, mode, age, dot });
  may.forEach(([name, civ, team, level], i) => { send({ c: 'ai', level }); send({ c: 'ai', i: i + 1, level, name, civ, team }); });
  send({ c: 'go' });
}
// Trận đặt sẵn từ Trận hôm nay hoặc link thách: { map, mode, age, dot, civ, may }. null là trận thường.
let tranNgay = null;
const gonNgay = d => ({ map: d.map, mode: d.mode, age: d.age, civ: d.civ, dich: d.dich, muc: d.muc });
const vaoNgay = () => { $('error').textContent = ''; local = true; connect({ c: 'create', ...self() }); };
const THACH = window.Thach.tao({ game: 'co-chien', ten: 'Cổ Chiến', cach: {
  doc: () => tranNgay && gonNgay(tranNgay),
  hop: d => [[MAPS, d.map], [MODES, d.mode], [CIVS, d.civ], [CIVS, d.dich]].every(([b, k]) => typeof k === 'string' && Object.hasOwn(b, k)) && [0, 1].includes(d.age) && [0, 1, 2, 3].includes(d.muc) && !(d.mode === 'waves' && d.map === 'islands'),
  moTa: d => `${CIVS[d.civ].name}, ${d.mode === 'waves' ? 'giữ làng 6 đợt' : `đánh ${CIVS[d.dich].name}`}, ${MAPS[d.map].toLowerCase()}`,
  dat: (d, loi) => { doiThe('tu-do'); tranNgay = { ...gonNgay(d), dot: 6, may: [[CIVS[d.dich].name, d.dich, 1, d.muc]] }; if (loi) vaoNgay(); },
} });
THACH.homNay($('solo'), r => {
  const mot = b => { const k = Object.keys(b); return k[Math.floor(r() * k.length)]; };
  const d = { map: mot(MAPS), mode: ['normal', 'outpost', 'rich', 'waves'][Math.floor(r() * 4)], age: Math.floor(r() * 2), civ: mot(CIVS), dich: mot(CIVS), muc: 1 };
  if (d.mode === 'waves' && d.map === 'islands') d.map = 'coast'; // giặc đi bộ không qua được biển, phòng sẽ từ chối
  return d;
}, vaoNgay);
function veMan() {
  const { map, mode, age, dot, may } = CD.man.dat, t = CD.tin(), ben = (nhan, phe) => (phe.length ? [`${nhan}: ${phe.map(([ten, , , muc]) => `${ten} (${LEVELS[muc].toLowerCase()})`).join(', ')}`] : []);
  $('s-nhan').textContent = t.nhan; $('s-ten').textContent = t.ten; $('s-mo').textContent = t.mo;
  $('about').innerHTML = t.so.map(([chu, , sao]) => `<li class="sao">${sao} ${chu}</li>`).join('')
    + [`${MAPS[map]}, ${dot ? `giữ làng qua ${dot} đợt` : MODES[mode].name.toLowerCase()}, từ ${AGES[age].name}`, ...ben('Bạn', may.filter(b => !b[2])), ...ben('Địch', may.filter(b => b[2]))].map(chu => `<li class="tran">${chu}</li>`).join('');
}
const doiThe = Sanh.dau($('nhom-tab'), ma => {
  const cd = ma === 'chien-dich';
  $('phu').hidden = $('create').hidden = cd;
  $('solo').textContent = cd ? 'Vào trận' : 'Chơi với máy';
  $('loai').classList.toggle('rong', cd);
  if (cd) { CD.man ??= CD.dangLam(); Sanh.the($('loai'), CD.the(), CD.man.id, id => { CD.chon(id); veMan(); }); veMan(); }
  else {
    CD.man = null;
    Sanh.the($('loai'), Object.entries(CIVS).map(([k, c]) => ({ id: k, ten: c.name, kho: 'civ', anh: icon(QUAN[k], mauDan(k)) })), $('civ').value, k => { $('civ').value = k; dressed(); if (!live) dungQuan(); });
    dressed(); $('create').hidden = !SERVER;
  }
  if (units.size) dungQuan();
});
function dressed() {
  const c = CIVS[$('civ').value], lack = c.no.filter(t => UNITS[t]).map(t => UNITS[t].name);
  $('s-nhan').textContent = 'Dân tộc'; $('s-ten').textContent = c.name; $('s-mo').textContent = '';
  $('about').innerHTML = c.text.split(/(?<=\.) /).map(t => `<li>${t}</li>`).join('') + (lack.length ? `<li class="thieu">Không có: ${lack.join(', ')}.</li>` : '');
  localStorage.setItem('name', $('name').value);
  localStorage.setItem('civ', $('civ').value);
  if (room && !live) send({ c: 'me', ...self() });
}
$('name').onchange = $('civ').onchange = dressed;
$('ten').onchange = () => { $('name').value = $('ten').value; dressed(); };
const vao = code => ({ c: 'join', room: code, token: sessionStorage.getItem(code), cu: new Map([JSON.parse(localStorage.getItem('cc-ghe')) ?? []]).get(code), ...self() });
$('join').hidden = !SERVER;
{ // "Màn tiếp" ở bảng kết quả nạp lại trang với ?man=
  const id = new URLSearchParams(location.search).get('man');
  if (location.hash.length > 1 || !CD.chon(id)) doiThe('tu-do'); else { history.replaceState(null, '', location.pathname); doiThe('chien-dich'); }
}
$('leave').onclick = () => { send({ c: 'leave' }); const s = ws; ws = null; fail(''); s.onclose = () => {}; s.close(); };
$('join').onsubmit = e => {
  e.preventDefault();
  const code = $('code').value; tranNgay = null;
  $('error').textContent = '';
  local = false;
  connect(vao(code));
};
$('create').onclick = $('solo').onclick = e => {
  $('error').textContent = '';
  local = e.currentTarget === $('solo'); tranNgay = null;
  connect({ c: 'create', ...self() });
};
// Leaving the page ends a match that runs inside it.
addEventListener('beforeunload', e => { if (local && live && !over && !watching) e.preventDefault(); });
$('seats').onchange = ({ target: t }) => {
  const { team, civ, ai } = t.dataset;
  if (team !== undefined) send(+team === me ? { c: 'me', team: +t.value } : { c: 'side', i: +team, team: +t.value });
  else if (civ !== undefined) send({ c: 'side', i: +civ, civ: t.value });
  else send({ c: 'ai', i: +ai, level: +t.value });
};
$('seats').onclick = e => { if (e.target.dataset.kick) send({ c: 'kick', i: +e.target.dataset.kick }); };
$('map-kind').onchange = $('mode').onchange = $('first-age').onchange = () => send({ c: 'set', map: $('map-kind').value, mode: $('mode').value, age: +$('first-age').value });
$('bot').onclick = () => send({ c: 'ai', level: 1 });
$('go').onclick = async () => {
  send({ c: 'go' });
};
$('replay').onclick = () => { location.hash = (local ? 'may-' : '') + 'xem-' + room; location.reload(); };
$('link').onfocus = () => $('link').select();
$('copy').onclick = async () => {
  if (dtTouch.matches && navigator.share) try { return await navigator.share({ title: 'Cổ Chiến', text: 'Vào chơi Cổ Chiến với mình, mã phòng ' + room, url: $('link').value }); } catch (e) { if (e.name === 'AbortError') return; }
  $('link').select();
  // The clipboard API is missing on plain http addresses other than localhost.
  try { await navigator.clipboard.writeText($('link').value); } catch { document.execCommand('copy'); }
  $('copy').textContent = 'Đã chép';
};
$('again').onclick = () => { location.href = location.pathname; };

window.moSoTayCoChien?.({AGES, GOODS, UNITS, BUILDINGS, TECHS, CIVS, stats, refuse,
  current: () => ({civ: live ? players[me]?.civ : $('civ').value,
    stock: live&&!watching ? stock : null, done: live&&!watching ? finished() : new Set()})});

// ---------- tập chơi trận đầu ----------
if (window.TapChoi) {
  const cua = t => [...blds.values()].filter(b => b.o === me && b.t === t), dan = () => [...units.values()].filter(u => u.o === me && u.t === 'villager');
  const lam = t => dan().some(u => u.task === t), chonDan = () => sel.some(id => units.get(id)?.o === me && units.get(id).t === 'villager'), chonNha = t => blds.get(sel[0])?.o === me && blds.get(sel[0]).t === t;
  // Chỗ cần chỉ: vật trên bản đồ (ra ngoài màn hình thì thôi), hoặc nút trong bảng lệnh.
  const diem = (x, y, cao = 0) => { const [ix, iy] = iso(x, y), q = [(ix - cam.x) * cam.z + innerWidth / 2, (iy - cam.y - cao) * cam.z + innerHeight / 2]; return q[0] > 0 && q[0] < innerWidth && q[1] > ($('tap')?.getBoundingClientRect().bottom ?? 40) && q[1] < $('panel').getBoundingClientRect().top ? q : undefined; };
  const vat = e => e && diem(e.x + (defOf(e).w || 0) / 2, e.y + (defOf(e).w || 0) / 2, units.has(e.id) ? 14 : 0);
  // Ô trống xây được, gần nhà chính (kho gỗ thì gần rừng) và đang thấy trên màn hình.
  const choTrong = t => {
    const g = (t === 'pit' && ganNha('tree')) || cua('tc')[0], w = BUILDINGS[t].w; let gan = 1e9, ra;
    for (let x = g.x - 12; x < g.x + 13; x++) for (let y = g.y - 12; y < g.y + 13; y++) {
      const xa = Math.hypot(x - g.x, y - g.y), q = xa < gan && canPlace(t, x, y) && diem(x + w / 2, y + w / 2);
      if (q) { gan = xa; ra = q; }
    }
    return ra;
  };
  const ganNha = t => { const n = cua('tc')[0]; return n && [...res.values()].filter(r => r.t === t).sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y))[0]; };
  const nut = t => $('buttons').children[commands().findIndex(c => c.t === t)];
  // Tài nguyên cần chỉ đang khuất thì đưa màn hình tới đó, mỗi chỗ một lần để không giằng với người chơi.
  let daDua; const dua = e => { if (e && !vat(e) && daDua !== e.id) { daDua = e.id; lookAt(e); } return vat(e); };
  const chiDan = () => vat(dan().find(u => u.idle) || dan()[0]), chiHai = t => (!chonDan() ? chiDan() : dtTouch.matches && !lenhCham ? $('touch-order') : dua(ganNha(t)));
  const chiXay = t => (placing ? choTrong(placing) : chonDan() ? nut(t) : chiDan()), chiLuyen = (nha, t) => (chonNha(nha) ? nut(t) : nha === 'tc' ? $('home-base') : vat(cua(nha)[0]));
  const linh = () => [...units.values()].filter(u => u.o === me && u.t !== 'villager' && UNITS[u.t].atk).length + cua('barracks').reduce((n, b) => n + (b.q?.length || 0), 0);
  TapChoi.tao({ ten: 'co-chien', dang: () => local && live && !over && !watching && stock, buoc: [
    { cham: 'Chạm vào một người dân để chọn.', chuot: 'Bấm chuột trái vào một người dân để chọn.', xong: () => chonDan() || lam('berry'), chi: chiDan },
    { cham: 'Bấm Ra lệnh, rồi chạm bụi quả đỏ: dân sẽ hái thức ăn.', chuot: 'Bấm chuột phải vào bụi quả đỏ: dân sẽ hái thức ăn.', xong: () => lam('berry') || lam('farm'), chi: () => chiHai('berry') },
    { cham: 'Bấm nút Nhà chính, rồi bấm hình người dân để sinh thêm. Đông dân thì mau giàu.', xong: () => dan().length > 3 || cua('tc').some(b => b.q?.length), chi: () => chiLuyen('tc', 'villager') },
    { cham: 'Chọn một người dân khác, bấm Ra lệnh rồi chạm vào cây để chặt gỗ.', chuot: 'Chọn một người dân khác, bấm chuột phải vào cây để chặt gỗ.', xong: () => lam('tree'), chi: () => chiHai('tree') },
    { cham: 'Sắp hết chỗ ở. Chọn một người dân, bấm hình Nhà dân rồi chạm chỗ trống để xây.', chuot: 'Sắp hết chỗ ở. Chọn một người dân, bấm hình Nhà dân rồi bấm chỗ trống để xây.', xong: () => cua('house').length, chi: () => chiXay('house') },
    { cham: 'Xây thêm Nhà lính cũng y như vậy. Thiếu gỗ thì cho thêm dân đi chặt cây.', xong: () => cua('barracks').length, chi: () => chiXay('barracks') },
    { cham: 'Dân xây xong sẽ đứng không. Bấm Dân rảnh ở trên, bấm Ra lệnh rồi chạm vào cây hoặc bụi quả.', chuot: 'Dân xây xong sẽ đứng không. Bấm Dân rảnh ở trên, rồi bấm chuột phải vào cây hoặc bụi quả.', xong: () => cua('barracks').some(b => b.p === 1) && !dan().some(u => u.idle),
      chi: () => (units.get(sel[0])?.idle && chonDan() ? chiHai('tree') : dan().some(u => u.idle) ? $('idle') : undefined) },
    { cham: 'Chọn Nhà lính, luyện 3 lính để giữ làng.', xong: () => linh() > 2, chi: () => chiLuyen('barracks', 'clubman') },
    { cham: 'Muốn lên đời phải có 2 loại nhà. Xây thêm Kho gỗ mỏ ở sát rừng, dân đỡ phải vác gỗ đi xa.', xong: () => ['pit', 'granary', 'dock'].some(t => cua(t).length), chi: () => chiXay('pit') },
    { cham: 'Đủ 500 thức ăn thì chọn Nhà chính, bấm Lên đời để có nhà và lính mới. Nút còn mờ thì bấm vào để xem thiếu gì.', xong: () => stock.age || cua('tc').some(b => b.q?.includes('age')), chi: () => chiLuyen('tc', 'age') },
    { cham: 'Bạn biết chơi rồi! Luyện thêm quân, bấm Toàn quân, bấm Ra lệnh rồi chạm vào nhà địch. Phá hết là thắng.', chuot: 'Bạn biết chơi rồi! Luyện thêm quân, bấm Toàn quân rồi bấm chuột phải vào nhà địch. Phá hết là thắng.', chi: () => $('all-army'), ...TapChoi.doc(12) },
  ] });
}

scenery();
requestAnimationFrame(loop);
if (location.hash.length > 1) {
  local = location.hash.startsWith('#may-');
  const code = location.hash.slice(local ? 5 : 1);
  if (!local && !SERVER) fail('Chưa có máy chủ để chơi cùng bạn bè.');
  else connect(code.startsWith('xem-') ? { c: 'watch', room: code.slice(4) } : vao(code));
}

// ---------- menu MIS (../mis.js): đấu với máy thì dùng hết vì ván chạy ngay trong trang; chơi phòng thì máy chủ giữ ván nên chỉ có Tự đánh ----------
{
  const van = () => { const v = window.CoChienVan?.(); if (!v) throw Error('chưa vào trận'); return v; }, toi = () => van().players[me];
  const quan = o => { const v = van(); return [...v.units.values(), ...v.blds.values()].filter(e => (o ? e.o === me : v.players[e.o] && !v.allied(e.o, me))); };
  let hoVan = null; // trận đã nhờ máy đánh hộ
  const so = (ten, k) => ({ ten, so: () => toi()[k], dat: n => { toi()[k] = n; } });
  MIS.menu({ ten: 'co-chien', mang: () => live && !local && 'khach', muc: [
    { k: 'tuDanh', ten: 'Tự đánh', khach: 1, moi: () => { if (live && !watching && hoVan !== players) { hoVan = players; send({ c: 'tuDanh', on: true }); } }, lam: bat => { hoVan = null; if (!bat && live) send({ c: 'tuDanh', on: false }); } },
    { k: 'nhanh', ten: 'Xây, luyện, nghiên cứu tức thì', moi: () => { for (const b of van().blds.values()) if (b.o === me) { if (b.p < 1) b.p = Math.max(b.p, 0.97); if (b.queue.length) b.qt = 1e6; } } },
    { k: 'batTu', ten: 'Quân và nhà không mất máu', moi: () => { const v = van(); for (const e of quan(true)) if (!(e.p < 1)) e.hp = v.st(e.o, e.t).hp; } },
    { k: 'sang', ten: 'Mở cả bản đồ', moi: () => { const v = van(); if (!Object.hasOwn(v, 'sees')) Object.defineProperty(v, 'sees', { value: (p, e) => (p === me && MIS.bat('sang')) || Object.getPrototypeOf(v).sees.call(v, p, e) }); } },
    so('Thức ăn', 'f'), so('Gỗ', 'w'), so('Vàng', 'g'), so('Đá', 's'),
    { ten: 'Thêm quân', chon: () => Object.entries(UNITS).filter(([, u]) => u.from && u.from !== 'dock').map(([k, u]) => [k, u.name]), nut: [['Thêm 5', t => {
      const v = van(), nha = quan(true).find(b => b.w && b.p === 1); if (!nha) return 'Cần có một căn nhà đã xây xong.';
      for (let i = 0; i < 5; i++) v.spawn(me, t, nha);
    }]] },
    { ten: 'Lên đời tiếp theo', lam: () => { if (toi().age >= AGES.length - 1) return 'Đã ở đời cao nhất.'; toi().age++; } },
    { ten: 'Xoá hết quân địch', lam: () => { const v = van(); for (const e of quan(false)) if (!e.w) v.remove(e); } },
    { ten: 'Thắng nhanh', lam: () => { const v = van(); v.wave = v.dot; v.players.forEach((p, i) => { if (!v.allied(i, me)) v.quit(i); }); } },
  ] });
}
})();
})();
