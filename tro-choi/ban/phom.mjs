// Phỏm (tá lả): 9 lá mỗi người, người đi trước 10 lá. Mỗi lượt bốc hoặc ăn một lá rồi đánh một lá; đủ 4 lượt thì hạ phỏm, gửi bài, tính điểm lá lẻ.
// Lá bài như tiến lên (c >> 2: 0 là 3 ... 11 là A, 12 là 2), nhưng ở đây A nhỏ nhất (1 điểm), K lớn nhất (13 điểm).
export const nut = (c) => (((c >> 2) + 2) % 13) + 1;
const theoNut = (a, b) => nut(a) - nut(b) || (a % 4) - (b % 4);
export const LUOT = 4, PHAT_U = 5, PHAT_MOM = 4;
const tong = (ds) => ds.reduce((n, c) => n + nut(c), 0);
// Mọi phỏm có thể có trong bài: 3–4 lá cùng số, hoặc dây từ 3 lá liền cùng chất.
function cacPhom(h) {
  const ra = [], so = {}, chat = [[], [], [], []];
  for (const c of h) { (so[nut(c)] ||= []).push(c); chat[c % 4].push(c); }
  for (const g of Object.values(so)) {
    if (g.length > 2) ra.push(g);
    if (g.length === 4) g.forEach((x) => ra.push(g.filter((y) => y !== x)));
  }
  for (const g of chat) {
    g.sort(theoNut);
    for (let a = 0; a < g.length; a++) for (let b = a + 1; b < g.length && nut(g[b]) === nut(g[b - 1]) + 1; b++) if (b - a > 1) ra.push(g.slice(a, b + 1));
  }
  return ra;
}
// Cách xếp ít điểm lẻ nhất. an: các lá đã ăn, lá nào cũng phải nằm trong phỏm và mỗi phỏm chỉ một lá ăn. Không xếp nổi thì null.
export function xep(h, an = []) {
  const ds = cacPhom(h).filter((p) => p.filter((c) => an.includes(c)).length < 2);
  let hay = null;
  const thu = (i, con, phom) => {
    if (!an.some((c) => con.includes(c))) { const diem = tong(con); if (!hay || diem < hay.diem) hay = { phom, le: con, diem }; }
    for (; i < ds.length; i++) if (ds[i].every((c) => con.includes(c))) thu(i + 1, con.filter((c) => !ds[i].includes(c)), [...phom, ds[i]]);
  };
  thu(0, h, []);
  hay?.le.sort(theoNut);
  return hay;
}
export function startPhom(s, boBai, dau) {
  const n = s.count;
  s.hands = Array.from({ length: n }, (_, i) => boBai.splice(0, i === dau ? 10 : 9).sort(theoNut));
  Object.assign(s, { turn: dau, buoc: "danh", noc: boBai.slice(0, LUOT * n - 1), rac: s.hands.map(() => []), an: s.hands.map(() => []), ha: s.hands.map(() => null), thuTu: [], luot: 0, chot: false, tally: Array(n).fill(0) });
  if (xep(s.hands[dau]).le.length < 2) return u(s, dau);
  // Ù khan (bật ở menu): chín lá đầu không có cạ nào thì ù ngay. Xét từ người đi trước.
  const k = s.opt?.khan === "1" ? s.hands.map((_, i) => (dau + i) % n).find((p) => khongCa(s.hands[p])) : undefined;
  if (k === undefined) return;
  s.tally = s.tally.map((_, q) => (q === k ? PHAT_U * (n - 1) : -PHAT_U));
  s.win = k;
  s.note = `Người ${k + 1} ù khan! Bài không có cạ nào`;
}
// Cạ: hai lá cùng số, hoặc cùng chất cách nhau không quá 2 số (còn chờ được thành phỏm).
export const khongCa = (h) => h.every((a, i) => h.every((b, j) => i >= j || (nut(a) !== nut(b) && (a % 4 !== b % 4 || Math.abs(nut(a) - nut(b)) > 2))));
const truoc = (s, p) => (p + s.count - 1) % s.count;
export const laAn = (s) => s.rac[truoc(s, s.turn)].at(-1); // lá người trước vừa đánh
const luotChot = (s) => s.luot >= s.count * (LUOT - 1); // lần đánh tới là lần cuối của người đang đi
// Mọi cặp lá ghép với c thành phỏm: hai lá cùng số, hoặc hai lá cùng chất liền dây.
const la = (n, chat) => ((n + 10) % 13) * 4 + chat; // ngược của nut
const CAP = Array.from({ length: 52 }, (_, c) => {
  const n = nut(c), k = c % 4, so = [0, 1, 2, 3].filter((x) => x !== k).map((x) => la(n, x));
  return [[so[0], so[1]], [so[0], so[2]], [so[1], so[2]], ...[[-2, -1], [-1, 1], [1, 2]].filter(([a, b]) => n + a > 0 && n + b < 14).map((d) => d.map((x) => la(n + x, k)))];
});
// Máy chấm lá đánh ra: lá to đánh trước, giữ lá còn nhiều cửa thành phỏm. Mỗi cửa đáng 6 điểm (dò bằng máy tự đấu); né lá người sau dễ ăn thì đo ra không lợi.
function diemDanh(s, c, le) {
  if (!le.includes(c)) return -30 - nut(c);
  const ra = (x) => !s.ra?.includes(x) && !s.ha.some((d) => d?.some((f) => f.includes(x))), h = s.hands[s.turn];
  let cho = 0;
  for (const [a, b] of CAP[c]) {
    const x = le.includes(a), y = le.includes(b);
    if ((x && ra(b) && !h.includes(b)) || (y && ra(a) && !h.includes(a))) cho++;
  }
  return (nut(c) - (luotChot(s) ? 0 : 6 * cho)) / 3; // chia 3 cho vừa độ nhiễu của các mức máy trong bot()
}
export function phomMoves(s) {
  const p = s.turn, h = s.hands[p], an = s.an[p];
  if (s.buoc === "boc") {
    const c = laAn(s), x = xep([...h, c], [...an, c]);
    return [["boc", null, 0], ...(x ? [["an", null, 14]] : [])];
  }
  const { le } = xep(h, an);
  return h.filter((c) => !an.includes(c) && xep(h.filter((x) => x !== c), an)).map((c) => ["danh", [c], diemDanh(s, c, le)]);
}
function u(s, p) {
  const den = s.an[p].length > 2 ? truoc(s, p) : -1, ca = PHAT_U * (s.count - 1); // cho ăn 3 lá rồi người ta ù thì đền cả bàn
  s.tally = s.tally.map((v, k) => v + (k === p ? ca : den < 0 ? -PHAT_U : k === den ? -ca : 0));
  s.win = p;
  const x = xep(s.hands[p], s.an[p]);
  s.ha[p] = x.phom; s.hands[p] = x.le;
  s.note = `Người ${p + 1} ù!` + (den < 0 ? "" : ` Người ${den + 1} cho ăn 3 lá, đền cả bàn`);
}
// Hạ phỏm rồi gửi lá lẻ vào phỏm của những người đã hạ trước.
function ha(s, p) {
  const x = xep(s.hands[p], s.an[p]);
  s.ha[p] = x.phom.map((f) => [...f]);
  s.thuTu.push(p);
  s.hands[p] = s.hands[p].filter((c) => !x.phom.some((f) => f.includes(c)));
  if (!x.phom.length) return 0; // móm thì không được gửi
  let gui = 0;
  for (let lai = true; lai; ) {
    lai = false;
    for (const c of s.hands[p]) for (const f of s.ha.flatMap((d) => d || [])) {
      if (lai || !cacPhom([...f, c]).some((y) => y.length === f.length + 1)) continue;
      f.push(c); f.sort(theoNut); gui++; lai = true;
      s.hands[p] = s.hands[p].filter((y) => y !== c);
    }
  }
  return gui;
}
// a: boc | an | danh. Trả về người đi tiếp.
export function playPhom(s, a, b, ten) {
  const p = s.turn;
  if (a !== "danh") {
    if (a === "boc") { s.hands[p].push(s.noc.pop()); s.note = "Bốc bài"; }
    else {
      const q = truoc(s, p), c = s.rac[q].pop();
      s.hands[p].push(c); s.an[p].push(c);
      const gia = s.chot ? 4 : s.an[p].length; // ăn lá chốt 4 điểm, còn lại lá thứ mấy thì bấy nhiêu điểm
      s.tally[q] -= gia; s.tally[p] += gia;
      s.note = `Ăn ${ten(c)}${s.chot ? " (cây chốt)" : ""}, người ${q + 1} mất ${gia} điểm`;
    }
    s.hands[p].sort(theoNut);
    s.buoc = "danh";
    if (xep(s.hands[p], s.an[p])?.le.length < 2) u(s, p);
    return p;
  }
  const c = b[0], chot = luotChot(s);
  s.hands[p] = s.hands[p].filter((x) => x !== c);
  s.rac[p].push(c);
  (s.ra ||= []).push(c);
  s.note = "Đánh " + ten(c);
  s.buoc = "boc";
  s.luot++;
  s.chot = chot;
  if (chot) {
    const gui = ha(s, p);
    s.note += s.ha[p].length ? ` · Hạ ${s.ha[p].length} phỏm${gui ? `, gửi ${gui} lá` : ""}` : " · Móm";
  }
  if (s.luot === s.count * LUOT) ketVan(s);
  return (p + 1) % s.count;
}
function ketVan(s) {
  const diem = s.hands.map(tong), mom = s.ha.map((d) => !d.length);
  const hang = [...s.thuTu].sort((a, b) => mom[a] - mom[b] || (mom[a] ? 0 : diem[a] - diem[b])); // bằng điểm thì ai hạ trước hơn
  hang.forEach((k, i) => { if (!i) return; const phat = mom[k] ? PHAT_MOM : i; s.tally[k] -= phat; s.tally[hang[0]] += phat; });
  s.win = hang[0];
  s.cuoi = s.note; // nước cuối, cho biên bản
  s.note = hang.map((k, i) => `${["Nhất", "Nhì", "Ba", "Bét"][i === s.count - 1 && i ? 3 : i]} ${k + 1} (${mom[k] ? "móm" : diem[k] + " điểm lẻ"})`).join(", ");
}
