// Cờ úp: bàn cờ tướng, trừ tướng thì mọi quân úp mặt và xáo trộn. Quân úp đi nước đầu theo ô đang đứng rồi lật ra; sĩ, tượng đã lật được đi khắp bàn.
// Số trên bàn: 1..7 như cờ tướng (xe, mã, tượng, sĩ, tướng, pháo, tốt), quân úp là 10 + kiểu đi của ô, đỏ dương, đen âm.
// s.that[ô]: mặt thật của quân úp. s.an[p]: quân p đã ăn, lúc ăn còn úp thì cộng 10 (chỉ người ăn biết mặt).
const TREN = [1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 6, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7];
export const TEN_UP = ["", "Xe", "Mã", "Tượng", "Sĩ", "Tướng", "Pháo", "Tốt"];
const BO = [0, 2, 2, 2, 2, 0, 2, 5]; // mỗi bên có mấy quân mỗi loại, không kể tướng
export const LAT = 9; // chỉ dùng khi máy tính trước: quân vừa lật, chưa biết là gì

const xao = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Xáo lại mặt thật của các quân còn úp mỗi bên: dùng lúc chia bàn và lúc đi lại, để không ai đi lại mà biết trước quân.
export function xaoUp(s) {
  for (const side of [1, -1]) {
    const o = [...s.board.keys()].filter((i) => s.board[i] * side > 10), mat = xao(o.map((i) => s.that[i]));
    o.forEach((i, k) => (s.that[i] = mat[k]));
  }
}
export function startUp(s) {
  const up = (v) => (v && v !== 5 ? v + 10 : v), that = (v) => (v === 5 ? 0 : v);
  s.board = [...TREN.map((v) => -up(v) || 0), ...Array(18).fill(0), ...TREN.map(up).reverse()];
  s.that = [...TREN.map(that), ...Array(18).fill(0), ...TREN.map(that).reverse()];
  s.an = [[], []];
  s.yen = 0;
  xaoUp(s);
}
// Phần ván người p được thấy: không ai biết mặt quân úp, kể cả quân mình.
export const giauUp = (s, p) => ({ ...s, that: undefined, an: s.an.map((ds, q) => (q === p ? ds : ds.map((v) => (v > 10 ? 10 : v)))) });

// ---- Nước đi: tính sẵn đường đi từ từng ô ----
const O = [...Array(90).keys()], den = (i, a, d) => { const x = (i % 9) + a, y = ((i / 9) | 0) + d; return x < 0 || x > 8 || y < 0 || y > 9 ? -1 : y * 9 + x; };
const THANG = [[1, 0], [-1, 0], [0, 1], [0, -1]], CHEO = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const trong = (j, c) => { const x = j % 9, y = (j / 9) | 0; return x > 2 && x < 6 && (c ? y < 3 : y > 6); }; // trong cung của phe c (0 đỏ, 1 đen)
const buoc = (i, ds) => ds.map(([a, d]) => den(i, a, d)).filter((j) => j >= 0);
const TIA = O.map((i) => THANG.map(([a, d]) => { const t = []; for (let j = den(i, a, d); j >= 0; j = den(j, a, d)) t.push(j); return t; }));
const MA = O.map((i) => THANG.flatMap(([a, d]) => [1, -1].map((k) => [den(i, a, d), den(i, a ? 2 * a : k, d ? 2 * d : k)])).filter(([, j]) => j >= 0)); // [ô cản chân, ô đến]
const VOI = O.map((i) => CHEO.map(([a, d]) => [den(i, a, d), den(i, 2 * a, 2 * d)]).filter(([, j]) => j >= 0));
const SI = O.map((i) => buoc(i, CHEO)), SI_CUNG = [0, 1].map((c) => SI.map((ds) => ds.filter((j) => trong(j, c))));
const VUA = [0, 1].map((c) => O.map((i) => buoc(i, THANG).filter((j) => trong(j, c))));
const TOT = [0, 1].map((c) => O.map((i) => { const y = (i / 9) | 0; return buoc(i, [[0, c ? 1 : -1], ...((c ? y > 4 : y < 5) ? [[1, 0], [-1, 0]] : [])]); }));
// Mọi nước của phe side, mỗi nước là ô đi * 90 + ô đến, chưa xét tướng mình có bị bắt không.
function sinh(b, side) {
  const ra = [], c = side === 1 ? 0 : 1;
  for (let i = 0; i < 90; i++) {
    const v = b[i] * side;
    if (v <= 0 || v === LAT) continue;
    const p = v > 10 ? v - 10 : v, goc = i * 90;
    if (p === 1 || p === 6) for (const t of TIA[i]) {
      let ngoi = false;
      for (const j of t) {
        const q = b[j] * side;
        if (!q) { if (!ngoi) ra.push(goc + j); continue; }
        if (p === 6 && !ngoi) { ngoi = true; continue; }
        if (q < 0) ra.push(goc + j);
        break;
      }
    } else if (p === 2 || p === 3) { for (const [can, j] of (p === 2 ? MA : VOI)[i]) if (!b[can] && b[j] * side <= 0) ra.push(goc + j); }
    else {
      for (const j of p === 4 ? (v > 10 ? SI_CUNG[c] : SI)[i] : p === 5 ? VUA[c][i] : TOT[c][i]) if (b[j] * side <= 0) ra.push(goc + j);
      if (p === 5) for (const j of TIA[i][c ? 2 : 3]) if (b[j]) { if (b[j] === -5 * side) ra.push(goc + j); break; } // lộ mặt tướng
    }
  }
  return ra;
}
export const biChieu = (b, side) => sinh(b, -side).some((m) => b[m % 90] === 5 * side);

// Lặp thế sau khi người p đi ra bàn b, dùng chung cho cờ úp và cờ tướng. chieu: nước này có chiếu không.
// Thế lặp 3 lần: bên nào chiếu ở mọi nước trong vòng lặp thì thua, không ai hoặc cả hai cùng chiếu thì hoà.
// duoi (chỉ cờ tướng): không ai chiếu dai thì hỏi thêm ai đuổi dai. nhac: lặp lần 2 đã ghi lời nhắc cho bên sắp thua.
export function lapThe(s, b, p, chieu, duoi, nhac) {
  const the = b.join() + (p ? 1 : -1), seen = [...(s.seen || [s.board.join() + (p ? -1 : 1)]), the], lien = [...(s.lien || [0, 0])];
  lien[p] = chieu ? lien[p] + 1 : 0;
  const lan = seen.filter((x) => x === the).length;
  if (lan < (nhac ? 2 : 3)) return { seen, lien, win: null };
  const dau = seen.indexOf(the), vong = (seen.length - 1 - dau) / 2;
  let dai = [0, 1].filter((q) => lien[q] >= vong), loi = "chiếu dai";
  if (!dai.length && duoi) { dai = duoi(seen.slice(dau)); loi = "đuổi dai"; }
  if (lan < 3) return { seen, lien, win: null, note: dai.length === 1 ? `Người ${dai[0] + 1} đang ${loi}, lặp thêm lần nữa là thua` : "" };
  return dai.length === 1
    ? { seen, lien, win: 1 - dai[0], note: `Người ${dai[0] + 1} ${loi}, xử thua` }
    : { seen, lien, win: 2, note: "Lặp thế 3 lần, hoà" };
}
export const GIA = [0, 900, 420, 230, 230, 0, 450, 120], TB = 340; // TB: quân úp đáng giá trung bình
const gia = (v) => (v >= LAT ? TB : GIA[v]);
export function upMoves(s) {
  const b = s.board, side = s.turn ? -1 : 1, ra = [];
  for (const m of sinh(b, side)) {
    const i = (m / 90) | 0, j = m % 90, up = b[i] * side > 10, sau = b.slice();
    sau[j] = up ? LAT * side : b[i];
    sau[i] = 0;
    let mat = 0, chet = false;
    for (const k of sinh(sau, -side)) { const v = sau[k % 90] * side; if (v === 5) { chet = true; break; } if (v > 0) mat = Math.max(mat, gia(v)); }
    if (!chet) ra.push([i, j, (gia(Math.abs(b[j])) - 0.9 * mat) / 100 + (up ? 0.3 : 0)]); // điểm cho các mức máy chỉ nhìn một nước
  }
  return ra;
}
export function playUp(s, [i, j]) {
  const p = s.turn, side = p ? -1 : 1, truoc = s.board, b = truoc.slice(), up = b[i] * side > 10, mat = Math.abs(b[j]), moi = up ? side * s.that[i] : b[i];
  if (mat) s.an[p].push(mat > 10 ? 10 + s.that[j] : mat);
  b[j] = moi; b[i] = 0;
  s.that[i] = s.that[j] = 0;
  s.board = b;
  s.last = [i, j];
  s.lat = up;
  s.note = [up && "Lật ra " + TEN_UP[Math.abs(moi)], mat > 10 && "Ăn một quân úp"].filter(Boolean).join(" · ");
  // Ăn hoặc lật quân thì thế cũ không lặp lại được nữa. Mỗi bên 60 nước không ăn, không lật thì hoà.
  if (up || mat) { s.yen = 0; s.seen = []; } else s.yen++;
  const lap = lapThe({ ...s, board: truoc }, b, p, biChieu(b, -side));
  s.seen = lap.seen; s.lien = lap.lien;
  if (lap.win !== null) { s.win = lap.win; s.note = lap.note; } else if (s.yen >= 120) { s.win = 2; s.note = "60 nước không ăn quân, hoà"; }
}

// Các loại quân úp của phe side còn có thể là gì, theo những gì người đang đi (s.turn) biết. Không đụng tới s.that.
export function tuiUp(s, side) {
  const con = BO.slice(), an = s.an[side === 1 ? 1 : 0];
  for (const v of s.board) if (v * side > 0 && v * side < LAT && v * side !== 5) con[v * side]--;
  const biet = side !== (s.turn ? -1 : 1); // quân địch mình ăn thì biết mặt; quân mình bị ăn lúc còn úp thì không
  for (const v of an) if (v < LAT) con[v]--; else if (biet) con[v - 10]--;
  return con;
}
