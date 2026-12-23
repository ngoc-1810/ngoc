// Cờ tỉ phú 40 ô theo luật cờ tỉ phú cổ điển, tên đất Việt Nam.
// t: land | go | chest (Khí vận) | chance (Cơ hội) | tax | station | util | jail | park | gojail
const L = (n, g, p, ...r) => ({ n, t: "land", g, p, r });
export const SQUARES = [
  { n: "Xuất phát", t: "go" },
  L("Cao Bằng", 0, 60, 2, 10, 30, 90, 160, 250),
  { n: "Khí vận", t: "chest" },
  L("Lạng Sơn", 0, 60, 4, 20, 60, 180, 320, 450),
  { n: "Thuế thu nhập", t: "tax", p: 200 },
  { n: "Ga Hà Nội", t: "station", p: 200 },
  L("Thái Nguyên", 1, 100, 6, 30, 90, 270, 400, 550),
  { n: "Cơ hội", t: "chance" },
  L("Bắc Ninh", 1, 100, 6, 30, 90, 270, 400, 550),
  L("Hải Dương", 1, 120, 8, 40, 100, 300, 450, 600),
  { n: "Nhà tù", t: "jail" },
  L("Ninh Bình", 2, 140, 10, 50, 150, 450, 625, 750),
  { n: "Điện lực", t: "util", p: 150 },
  L("Thanh Hoá", 2, 140, 10, 50, 150, 450, 625, 750),
  L("Vinh", 2, 160, 12, 60, 180, 500, 700, 900),
  { n: "Ga Huế", t: "station", p: 200 },
  L("Quảng Bình", 3, 180, 14, 70, 200, 550, 750, 950),
  { n: "Khí vận", t: "chest" },
  L("Huế", 3, 180, 14, 70, 200, 550, 750, 950),
  L("Hội An", 3, 200, 16, 80, 220, 600, 800, 1000),
  { n: "Bãi đỗ xe", t: "park" },
  L("Quy Nhơn", 4, 220, 18, 90, 250, 700, 875, 1050),
  { n: "Cơ hội", t: "chance" },
  L("Nha Trang", 4, 220, 18, 90, 250, 700, 875, 1050),
  L("Đà Lạt", 4, 240, 20, 100, 300, 750, 925, 1100),
  { n: "Ga Đà Nẵng", t: "station", p: 200 },
  L("Vũng Tàu", 5, 260, 22, 110, 330, 800, 975, 1150),
  L("Cần Thơ", 5, 260, 22, 110, 330, 800, 975, 1150),
  { n: "Nhà máy nước", t: "util", p: 150 },
  L("Phú Quốc", 5, 280, 24, 120, 360, 850, 1025, 1200),
  { n: "Vào tù", t: "gojail" },
  L("Hạ Long", 6, 300, 26, 130, 390, 900, 1100, 1275),
  L("Hải Phòng", 6, 300, 26, 130, 390, 900, 1100, 1275),
  { n: "Khí vận", t: "chest" },
  L("Đà Nẵng", 6, 320, 28, 150, 450, 1000, 1200, 1400),
  { n: "Ga Sài Gòn", t: "station", p: 200 },
  { n: "Cơ hội", t: "chance" },
  L("Hà Nội", 7, 350, 35, 175, 500, 1100, 1300, 1500),
  { n: "Thuế xa xỉ", t: "tax", p: 100 },
  L("TP. Hồ Chí Minh", 7, 400, 50, 200, 600, 1400, 1700, 2000),
];
export const towns = SQUARES.map((q) => q.n);
// Bản đồ "Đường phố Sài Gòn" chép theo bàn cờ tỷ phú in xưa (Bến xe, Nguyễn Tất Thành cạnh ô Vào tù): cùng luật, chỉ đổi tên.
const PHO = { 0: "Bắt đầu", 1: "Tân Kỳ Tân Quý", 3: "Lũy Bán Bích", 5: "Bến xe Cần Giuộc", 6: "Quang Trung", 8: "Nguyễn Kiệm", 9: "Cộng Hòa",
  10: "Thăm tù", 11: "Hoàng Văn Thụ", 12: "Công ty Điện lực", 13: "Trường Chinh", 14: "Lê Đại Hành", 15: "Bến xe Miền Đông",
  16: "Nguyễn Tri Phương", 18: "Kha Vạn Cân", 19: "Phạm Thế Hiển", 20: "Bãi đậu xe miễn phí", 21: "Huỳnh Tấn Phát", 23: "Hùng Vương",
  24: "Hậu Giang", 25: "Bến xe Chợ Lớn", 26: "An Dương Vương", 27: "Nguyễn Trãi", 28: "Công ty Cấp nước", 29: "Nguyễn Tất Thành",
  31: "Hai Bà Trưng", 32: "Võ Thị Sáu", 34: "Lương Định Của", 35: "Bến xe Miền Tây", 37: "Lê Lợi", 38: "Thuế đặc biệt", 39: "Nguyễn Huệ" };
export const MAPS = { tinh: "Tỉnh thành Việt Nam", pho: "Đường phố Sài Gòn" };
export const nameOf = (s, i) => (s.map === "pho" && PHO[i]) || towns[i];
// Bàn in Đường phố: công ty giá 200, thuế thu nhập trả 10% tài sản hoặc 200.
export const price = (i, s) => (s?.map === "pho" && SQUARES[i].t === "util" ? 200 : SQUARES[i].p || 0);
export const houseCost = (i) => 50 * (Math.floor(i / 10) + 1);
export const JAIL = 10, BAIL = 50, START_MONEY = 1500, TURNS_EACH = 40;
const buyable = (i) => ["land", "station", "util"].includes(SQUARES[i].t);
const group = (g) => SQUARES.flatMap((q, i) => (q.t === "land" && q.g === g ? [i] : []));
const nextOf = (from, type) => { for (let k = 1; k <= 40; k++) if (SQUARES[(from + k) % 40].t === type) return (from + k) % 40; };
// [chữ, hành động]: số = cộng/trừ tiền, "go"/"jail"/"back3"/"station"/ô số đích, "repair", "birthday"
const CHANCE = [["Tiến tới Xuất phát", "to:0"], ["Vào tù ngay", "jail"], ["Lùi lại 3 ô", "back3"], ["Đi tới ga gần nhất", "station"],
  ["Ngân hàng trả cổ tức", 50], ["Phạt chạy quá tốc độ", -15], ["Du lịch tới Hà Nội", "to:37"], ["Sửa nhà: 25 mỗi nhà, 100 mỗi khách sạn", "repair"],
  ["Trúng xổ số", 150], ["Đi tới Huế", "to:18"]];
const CHEST = [["Ngân hàng tính nhầm có lợi cho bạn", 200], ["Trả viện phí", -100], ["Được thừa kế", 100], ["Đóng học phí", -50],
  ["Hoàn thuế", 20], ["Vào tù ngay", "jail"], ["Tiến tới Xuất phát", "to:0"], ["Sinh nhật: mỗi người tặng bạn 10", "birthday"],
  ["Bán cổ phiếu", 50], ["Đóng bảo hiểm", -50]];

// Thẻ bàn Đường phố: chữ chép từ ảnh bàn in (dịch từ bộ thẻ cờ tỷ phú cổ điển), lá nào ảnh mờ thì theo bộ cổ điển.
const CHANCE_PHO = [["Được bầu làm giám đốc: trả mỗi người 50", "chairman"], ["Sửa chữa nhà: trả 25 mỗi nhà, 100 mỗi khách sạn", "repair:25:100"],
  ["Nhà Bank lộn tiền: lãnh 50", 50], ["Vào tù: đi thẳng vào tù, không đi ngang ô Bắt đầu, không được lãnh 200", "jail"],
  ["Bể giàn mái lợp: trả 15", -15], ["Gặp lại cố nhân: lãnh 150", 150], ["Tiến tới ô Bắt đầu", "to:0"], ["Đi tới Hậu Giang", "to:24"],
  ["Đi tới Hoàng Văn Thụ", "to:11"], ["Đi tới bến xe gần nhất", "station"], ["Đi tới công ty gần nhất", "util"], ["Lùi lại 3 ô", "back3"],
  ["Đi tới Bến xe Cần Giuộc", "to:5"], ["Đi tới Nguyễn Huệ", "to:39"], ["Ra tù miễn phí: giữ thẻ này tới khi cần", "free"]];
const CHEST_PHO = [["Trả tiền sửa đường: 40 mỗi nhà, 115 mỗi khách sạn", "repair:40:115"], ["Đoạt giải Á hậu: lãnh 10", 10],
  ["Nhà Bank lộn tiền: lãnh 200", 200], ["Tiến tới ô Bắt đầu", "to:0"], ["Trả tiền bác sĩ 50", -50], ["Bán cổ phiếu: lãnh 50", 50],
  ["Vào tù", "jail"], ["Quỹ ngày lễ: lãnh 100", 100], ["Hoàn thuế thu nhập: lãnh 20", 20], ["Sinh nhật: mỗi người tặng 10", "birthday"],
  ["Bảo hiểm nhân thọ: lãnh 100", 100], ["Trả viện phí 100", -100], ["Đóng học phí 50", -50], ["Phí tư vấn: lãnh 25", 25], ["Được thừa kế: lãnh 100", 100], ["Ra tù miễn phí: giữ thẻ này tới khi cần", "free"]];
export function startDat(count, map, opt = {}) {
  const n = Array.from({ length: count });
  return { map: map === "pho" ? "pho" : "tinh", round: 0, pos: n.map(() => 0), money: n.map(() => Number(opt.tien) || START_MONEY), turnsEach: Number(opt.luot) || TURNS_EACH, owner: SQUARES.map(() => -1), houses: SQUARES.map(() => 0),
    out: n.map(() => false), jail: n.map(() => 0), free: n.map(() => 0), cam: SQUARES.map(() => 0), hoi: null, nghi: n.map(() => -99), daHoi: false, dbl: 0, dice: null, buy: false, again: false, card: "" };
}
// Ván nhanh: chia sẵn mỗi người 4 lô, mỗi lô một nhóm màu khác nhau để không ai có trọn nhóm ngay từ đầu.
export function chiaDat(s, rand) {
  const con = SQUARES.flatMap((q, i) => (q.t === "land" ? [i] : [])), n = s.pos.length;
  for (let k = 0; k < 4 * n; k++) {
    const p = k % n, co = SQUARES.flatMap((q, i) => (s.owner[i] === p ? [q.g] : [])), hop = con.filter((i) => !co.includes(SQUARES[i].g)), i = hop[rand(hop.length)];
    con.splice(con.indexOf(i), 1);
    s.owner[i] = p;
  }
}
export function rent(s, i, sum) {
  if (s.cam?.[i]) return 0; // đất đang cầm không thu tiền
  const q = SQUARES[i], o = s.owner[i], mine = (t) => SQUARES.filter((x, j) => x.t === t && s.owner[j] === o).length;
  if (q.t === "station") return 25 * 2 ** (mine("station") - 1);
  if (q.t === "util") return sum * (mine("util") === 2 ? 10 : 4);
  const h = s.houses[i];
  return h ? q.r[h] : q.r[0] * (group(q.g).every((j) => s.owner[j] === o) ? 2 : 1);
}
const canBuild = (s, p, i) => {
  const q = SQUARES[i];
  if (q.t !== "land" || s.owner[i] !== p || s.houses[i] >= 5 || s.money[p] < houseCost(i)) return false;
  const g = group(q.g);
  return g.every((j) => s.owner[j] === p && !s.cam?.[j]) && s.houses[i] <= Math.min(...g.map((j) => s.houses[j])); // xây đều
};
// ---- Cầm đất, bán nhà, đổi đất ----
const gop = (i) => (SQUARES[i].t === "land" ? group(SQUARES[i].g) : [i]);
const trong = (s, i) => gop(i).every((j) => !s.houses[j]); // nhóm chưa có nhà thì mới cầm hoặc đổi được
export const tienCam = (i, s) => price(i, s) / 2;
export const tienChuoc = (i, s) => Math.ceil(tienCam(i, s) * 1.1);
const BU = [0, 50, 100, 200, 300, 400, 600, 800, -50, -100, -200, -300, -400]; // tiền bù khi đổi: dương là người hỏi trả thêm
const chuNhom = (owner, i) => { const g = gop(i), o = owner[g[0]]; return g.length > 1 && o >= 0 && g.every((j) => owner[j] === o) ? o : -1; };
// Giá trị đất của người p: giá mua, đất cầm còn nửa, đủ nhóm đáng gấp nhiều, sắp đủ nhóm nhích lên, ga đi theo bộ.
function giaTri(s, p, owner) {
  let v = 0;
  owner.forEach((o, i) => {
    if (o !== p) return;
    const q = SQUARES[i], g = q.t === "land" ? group(q.g) : SQUARES.flatMap((x, j) => (x.t === q.t ? [j] : [])), co = g.filter((j) => owner[j] === p).length;
    v += price(i, s) * (s.cam?.[i] ? 0.5 : 1) * (q.t !== "land" ? 0.8 + 0.2 * co : co === g.length ? 2.6 : co === g.length - 1 ? 1.25 : 1);
  });
  return v;
}
// Lợi của người p nếu đổi: hỏi lấy đất i, đưa đất j (−1 là không đưa), người hỏi bù t. Đối thủ được lợi cũng tính là hại một phần.
export function loiDoi(s, a, i, j, t, p) {
  const b = s.owner[i], sau = s.owner.slice();
  sau[i] = a;
  if (j >= 0) sau[j] = b;
  const la = giaTri(s, a, sau) - giaTri(s, a, s.owner) - t, lb = giaTri(s, b, sau) - giaTri(s, b, s.owner) + t;
  return p === a ? la - 0.35 * Math.max(0, lb) : lb - 0.35 * Math.max(0, la);
}
const doiDuoc = (s, i) => s.owner[i] >= 0 && trong(s, i);
// Mọi lời hỏi hợp lệ: ["doi", i, điểm, j, tiền]. Máy chỉ nhắm lời hỏi giúp nó đủ nhóm mà bên kia cũng có lời.
function loiHoi(s) {
  const p = s.turn, a = [];
  if (s.daHoi) return a;
  const cua = SQUARES.flatMap((q, i) => (s.owner[i] === p && doiDuoc(s, i) ? [i] : []));
  let tot = null, diem = 30;
  const nghiDu = s.round - (s.nghi?.[p] ?? -99) >= 5 * s.count;
  SQUARES.forEach((q, i) => {
    const o = s.owner[i];
    if (o < 0 || o === p || !doiDuoc(s, i)) return;
    const quanTam = gop(i).length > 1 && gop(i).every((k) => k === i || s.owner[k] === p);
    for (const j of [-1, ...cua]) for (const t of BU) {
      if ((j < 0 && t <= 0) || t > s.money[p] || -t > s.money[o]) continue;
      const m = ["doi", i, -50, j, t];
      a.push(m);
      if (!nghiDu || !quanTam || s.money[p] - t < 100) continue;
      const lb = loiDoi(s, p, i, j, t, o), la = loiDoi(s, p, i, j, t, p);
      if (lb > 0 && la > diem) { diem = la; tot = m; }
    }
  });
  if (tot) tot[2] = 3;
  return a;
}
// ---- Đấu giá: đất không ai mua thì mọi người lần lượt trả giá, còn một người thì người đó lấy. ----
const BUOC_GIA = [10, 50, 100];
const loiThem = (s, p, i) => { const sau = s.owner.slice(); sau[i] = p; return giaTri(s, p, sau) - giaTri(s, p, s.owner); };
function giaMoves(s, p) {
  const { dat, cao } = s.gia, tran = Math.min(loiThem(s, p, dat), s.money[p] - 80);
  const a = BUOC_GIA.filter((b) => cao + b <= s.money[p]).map((b) => ["tra", cao + b, cao + b <= tran * (b > 10 ? 0.7 : 1) ? 3 + b / 25 : -50]);
  return [...a, ["thoi", null, 0]];
}
function moGia(s, p, dat) {
  const n = s.count, con = Array.from({ length: n }, (_, k) => (p + 1 + k) % n).filter((k) => !s.out[k] && s.money[k] >= BUOC_GIA[0]);
  if (!con.length) return -1;
  s.gia = { dat, cao: 0, ai: -1, con, ve: p };
  s.note += " · Đấu giá " + nameOf(s, dat);
  return con[0];
}
// Trả về người trả giá kế tiếp, −1 khi đã xong.
function traGia(s, p, tien) {
  const g = s.gia, k = g.con.indexOf(p);
  if (tien) { g.cao = tien; g.ai = p; s.note = "Người " + (p + 1) + " trả " + tien; }
  else { g.con = g.con.filter((x) => x !== p); s.note = "Người " + (p + 1) + " thôi trả giá"; }
  if (g.con.length > 1 || (g.con.length && g.ai < 0)) return g.con[(tien ? k + 1 : k) % g.con.length];
  if (g.ai >= 0) { s.owner[g.dat] = g.ai; s.money[g.ai] -= g.cao; s.note += " · Người " + (g.ai + 1) + " được " + nameOf(s, g.dat) + " giá " + g.cao; }
  else s.note += " · Không ai mua " + nameOf(s, g.dat);
  return -1;
}
// Bán nhà, cầm đất gom được tối đa bao nhiêu.
const gomDuoc = (s, p) => s.owner.reduce((n, o, i) => n + (o === p ? s.houses[i] * houseCost(i) / 2 + (s.cam[i] ? 0 : tienCam(i, s)) : 0), 0);
function banCam(s, p) {
  const a = [];
  for (let i = 0; i < 40; i++) {
    if (s.owner[i] !== p) continue;
    if (!s.cam?.[i] && trong(s, i)) a.push(["cam", i, -50]);
    if (s.houses[i] && s.houses[i] >= Math.max(...gop(i).map((j) => s.houses[j]))) a.push(["ban", i, -50]);
  }
  return a;
}
export function datMoves(s) {
  const p = s.turn, cash = s.money[p];
  if (s.gia) return giaMoves(s, p);
  if (s.ket) return [["tu-dong", null, 3], ...banCam(s, p)];
  if (s.hoi) {
    const { tu, lay, dua, bu } = s.hoi, loi = loiDoi(s, tu, lay, dua, bu, p);
    return [["dong-y", null, loi > 0 ? 3 : -50], ["tu-choi", null, 0]];
  }
  if (s.buy) {
    const i = s.pos[p], q = SQUARES[i], left = cash - price(i, s);
    // đất giúp gom nhóm (hoặc chặn người khác gom) đáng giữ tiền ít hơn
    const g = q.t === "land" ? group(q.g).filter((j) => j !== i).map((j) => s.owner[j]) : [];
    const key = g.length && g.every((o) => o === g[0] && o >= 0);
    return [["buy", null, left >= (key ? 0 : 150) ? 2 : left >= 60 ? 0.5 : -1], ["pass"]];
  }
  const late = s.round > (s.turnsEach || TURNS_EACH) * s.money.length / 2; // nửa sau ván: ở tù an toàn hơn đi lại
  const a = [["roll", null, 0]];
  if (s.jail[p] && s.free?.[p]) a.push(["free", null, late ? -1 : 2]);
  if (s.jail[p] && cash >= BAIL) a.push(["bail", null, late ? -0.5 : 1]);
  for (let i = 0; i < 40; i++) if (canBuild(s, p, i)) a.push(["build", i, cash - houseCost(i) >= 200 ? 1.5 + (s.houses[i] === 2 ? 0.5 : 0) : -1]);
  for (let i = 0; i < 40; i++) if (s.owner[i] === p && s.cam?.[i] && cash >= tienChuoc(i, s)) a.push(["chuoc", i, cash - tienChuoc(i, s) >= 250 ? 1.4 : -50]);
  a.push(...banCam(s, p), ...loiHoi(s));
  return a;
}
const worth = (s, k) => s.money[k] + s.owner.reduce((n, o, i) => n + (o === k ? price(i, s) * (s.cam?.[i] ? 0.5 : 1) + s.houses[i] * houseCost(i) : 0), 0);
function pay(s, p, amount, to = -1) {
  s.money[p] -= amount;
  if (to >= 0) s.money[to] += amount;
  if (s.money[p] < 0) (s.no ||= {})[p] = to; // nợ ai thì phá sản đất về tay người đó
}
function toJail(s, p) {
  s.pos[p] = JAIL;
  s.jail[p] = 1;
  s.again = false;
  s.note += " · Vào tù!";
}
function moveTo(s, p, i, rand, sum) {
  if (i < s.pos[p]) { s.money[p] += 200; s.note += " · Qua Xuất phát +200"; }
  s.pos[p] = i;
  land(s, p, rand, sum);
}
// Xử lý ô vừa dừng. Trả true khi đang chờ người chơi quyết mua.
function land(s, p, rand, sum) {
  const i = s.pos[p], q = SQUARES[i], mul = s.mul;
  s.mul = "";
  s.note += " · " + nameOf(s, i);
  if (q.t === "gojail") return toJail(s, p);
  if (q.t === "tax") {
    const t = s.map === "pho" && i === 4 ? Math.min(200, Math.floor(worth(s, p) / 10)) : q.p; // tự chọn cách rẻ hơn như người chơi khôn
    pay(s, p, t);
    s.note += " −" + t;
    return;
  }
  if (q.t === "chance" || q.t === "chest") {
    const pho = s.map === "pho", deck = q.t === "chance" ? (pho ? CHANCE_PHO : CHANCE) : pho ? CHEST_PHO : CHEST, [text, act] = deck[rand(deck.length)];
    s.card = q.n + ": " + text;
    s.note += " · " + text;
    if (typeof act === "number") pay(s, p, -act); // qua pay để nợ ngân hàng không bị tính cho chủ nợ cũ
    else if (act === "jail") toJail(s, p);
    else if (act === "back3") { s.pos[p] = (i + 37) % 40; land(s, p, rand, sum); }
    else if (act === "free") s.free[p] = (s.free[p] || 0) + 1;
    // thẻ "gần nhất" theo luật cổ điển: bến xe trả gấp đôi, công ty trả 10 lần số xúc xắc
    else if (act === "station") { s.mul = "station"; moveTo(s, p, nextOf(i, "station"), rand, sum); }
    else if (act.startsWith("to:")) moveTo(s, p, Number(act.slice(3)), rand, sum);
    else if (act === "util") { s.mul = "util"; moveTo(s, p, nextOf(i, "util"), rand, sum); }
    else if (act.startsWith("repair")) {
      const [, house = 25, hotel = 100] = act.split(":").map(Number);
      pay(s, p, s.owner.reduce((n, o, j) => n + (o === p ? (s.houses[j] === 5 ? hotel : house * s.houses[j]) : 0), 0));
    } else if (act === "chairman") s.out.forEach((gone, k) => { if (!gone && k !== p) pay(s, p, 50, k); });
    else if (act === "birthday") s.out.forEach((gone, k) => { if (!gone && k !== p) pay(s, k, 10, p); });
    return;
  }
  if (!buyable(i)) return;
  const o = s.owner[i];
  if (o === -1) { if (s.money[p] >= price(i, s)) s.buy = true; else if (s.opt?.gia === "1") s.cho = i; return; }
  if (o !== p) { const r = mul === "station" ? 2 * rent(s, i, sum) : mul === "util" ? 10 * sum : rent(s, i, sum); pay(s, p, r, o); s.note += " · trả " + r; }
}
// Hết tiền: bán nhà nửa giá, rồi cầm đất; vẫn âm thì phá sản, đất và tiền còn lại về chủ nợ (nợ ngân hàng thì trả ngân hàng).
function settle(s, k) {
  for (let i = 39; i >= 0 && s.money[k] < 0; i--)
    while (s.owner[i] === k && s.houses[i] && s.money[k] < 0) { s.houses[i]--; s.money[k] += houseCost(i) / 2; }
  for (const i of SQUARES.map((_, i) => i).filter((i) => s.owner[i] === k && !s.cam[i]).sort((x, y) => (chuNhom(s.owner, x) === k) - (chuNhom(s.owner, y) === k) || price(x, s) - price(y, s))) {
    if (s.money[k] >= 0) break;
    s.cam[i] = 1;
    s.money[k] += tienCam(i, s);
    s.note += " · Cầm " + nameOf(s, i);
  }
  if (s.money[k] >= 0) return;
  const chu = s.no?.[k] ?? -1, nhan = chu >= 0 && !s.out[chu] && s.money[chu] >= 0 ? chu : -1;
  s.out[k] = true;
  s.owner.forEach((o, i) => { if (o === k) { s.owner[i] = nhan; s.houses[i] = 0; if (nhan < 0) s.cam[i] = 0; } });
  if (nhan >= 0) s.money[nhan] += s.money[k]; // chủ nợ chỉ nhận phần thật sự trả được
  s.note += " · Người " + (k + 1) + " phá sản" + (nhan >= 0 ? ", đất về Người " + (nhan + 1) : "");
}
export function playDat(s, [a, b, , dua, bu], rand, nextTurn) {
  const p = s.turn, count = s.count;
  s.card = "";
  s.cam ||= SQUARES.map(() => 0); // ván lưu trước khi có luật cầm đất
  s.nghi ||= s.money.map(() => -99);
  if (a === "cam") { s.cam[b] = 1; s.money[p] += tienCam(b, s); s.note = "Cầm " + nameOf(s, b) + " lấy " + tienCam(b, s); return traNo(s, p, nextTurn, count); }
  if (a === "chuoc") { s.cam[b] = 0; pay(s, p, tienChuoc(b, s)); s.note = "Chuộc " + nameOf(s, b) + " −" + tienChuoc(b, s); return p; }
  if (a === "ban") { s.houses[b]--; s.money[p] += houseCost(b) / 2; s.note = "Bán nhà ở " + nameOf(s, b) + " +" + houseCost(b) / 2; return traNo(s, p, nextTurn, count); }
  if (a === "tu-dong") { s.ket = false; s.note = "Tự bán để trả nợ"; settle(s, p); return end(s, p, nextTurn, count); }
  if (a === "tra" || a === "thoi") {
    const ke = traGia(s, p, a === "tra" ? b : 0), ve = s.gia.ve;
    if (ke >= 0) return ke;
    s.gia = null;
    return end(s, ve, nextTurn, count);
  }
  if (a === "doi") {
    s.hoi = { tu: p, lay: b, dua, bu };
    s.daHoi = true;
    s.note = "Người " + (p + 1) + " hỏi đổi đất với Người " + (s.owner[b] + 1);
    return s.owner[b];
  }
  if (a === "dong-y" || a === "tu-choi") {
    const { tu, lay, dua: j, bu: t } = s.hoi;
    s.hoi = null;
    if (a === "tu-choi") { s.nghi[tu] = s.round; s.note = "Người " + (p + 1) + " từ chối đổi"; return tu; }
    s.owner[lay] = tu;
    if (j >= 0) s.owner[j] = p;
    s.money[tu] -= t;
    s.money[p] += t;
    s.note = "Đổi xong: Người " + (tu + 1) + " nhận " + nameOf(s, lay) + (j >= 0 ? ", Người " + (p + 1) + " nhận " + nameOf(s, j) : "") + (t ? " · bù " + Math.abs(t) : "");
    return tu;
  }
  if (a === "build") {
    s.houses[b]++;
    pay(s, p, houseCost(b));
    s.note = (s.houses[b] === 5 ? "Xây khách sạn ở " : "Xây nhà ở ") + nameOf(s, b);
    return p;
  }
  if (a === "free") { s.free[p]--; s.jail[p] = 0; s.note = "Dùng thẻ Ra tù miễn phí"; return p; }
  if (a === "bail") { pay(s, p, BAIL); s.jail[p] = 0; s.note = "Nộp " + BAIL + " ra tù"; return p; }
  if (a === "buy" || a === "pass") {
    s.buy = false;
    if (a === "buy") { s.owner[s.pos[p]] = p; pay(s, p, price(s.pos[p], s)); s.note += " · Đã mua"; }
    else if (s.opt?.gia === "1") { const ke = moGia(s, p, s.pos[p]); if (ke >= 0) return ke; }
  } else {
    const d1 = rand(6) + 1, d2 = rand(6) + 1, sum = d1 + d2, double = d1 === d2 || d1 * d2 === 6 && sum === 7; // luật cờ tỷ phú Việt: đôi hoặc 1-6 được đi tiếp
    s.dice = [d1, d2];
    s.note = d1 + " + " + d2 + (double ? (d1 === d2 ? " (đôi)" : " (1-6)") + " · được đi tiếp" : "");
    s.again = false;
    if (s.jail[p]) {
      if (!double && s.jail[p] < 3) { s.jail[p]++; s.note += " · Vẫn ở tù"; return end(s, p, nextTurn, count); }
      if (!double) { pay(s, p, BAIL); s.note += " · Nộp " + BAIL + " ra tù"; }
      s.jail[p] = 0;
    } else if (double && ++s.dbl === 3) {
      toJail(s, p);
      return end(s, p, nextTurn, count);
    } else s.again = double;
    const to = (s.pos[p] + sum) % 40;
    if (to < s.pos[p]) { s.money[p] += 200; s.note += " · Qua Xuất phát +200"; }
    s.pos[p] = to;
    land(s, p, rand, sum);
    if (s.buy) return p;
    if (s.cho != null) { const i = s.cho; s.cho = null; const ke = s.money[p] < 0 ? -1 : moGia(s, p, i); if (ke >= 0) return ke; }
  }
  return end(s, p, nextTurn, count);
}
// Đang kẹt tiền: bán, cầm tới khi hết âm thì đi tiếp.
function traNo(s, p, nextTurn, count) {
  if (!s.ket || s.money[p] < 0) return p;
  s.ket = false;
  return end(s, p, nextTurn, count);
}
function end(s, p, nextTurn, count) {
  // người đang đi thiếu tiền mà còn đủ của để bán: cho tự chọn bán gì
  if (s.money[p] < 0 && !s.out[p] && gomDuoc(s, p) + s.money[p] >= 0) { s.ket = true; s.note += " · Thiếu " + -s.money[p]; return p; }
  s.out.forEach((_, k) => { if (s.money[k] < 0 && !s.out[k]) settle(s, k); });
  const alive = s.out.flatMap((gone, k) => (gone ? [] : [k]));
  if (alive.length === 1) { s.win = alive[0]; return p; }
  if (s.again && !s.out[p] && !s.jail[p]) return p;
  s.dbl = 0;
  s.again = false;
  s.daHoi = false;
  if (++s.round >= (s.turnsEach || TURNS_EACH) * count) {
    const scores = alive.map((k) => [k, worth(s, k)]).sort((x, y) => y[1] - x[1]);
    s.win = scores[1] && scores[0][1] === scores[1][1] ? count : scores[0][0];
  }
  return nextTurn(p); // sau đấu giá, người vừa bấm chưa chắc là người tung xúc xắc
}
