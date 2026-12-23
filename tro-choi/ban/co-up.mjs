// Cờ úp: bàn cờ tướng, trừ tướng thì mọi quân úp mặt và xáo trộn. Quân úp đi nước đầu theo ô đang đứng rồi lật ra; sĩ, tượng đã lật được đi khắp bàn.
// Số trên bàn: 1..7 như cờ tướng (xe, mã, tượng, sĩ, tướng, pháo, tốt), quân úp là 10 + kiểu đi của ô, đỏ dương, đen âm.
// s.that[ô]: mặt thật của quân úp. s.an[p]: quân p đã ăn, lúc ăn còn úp thì cộng 10 (chỉ người ăn biết mặt).
const TREN = [1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 6, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7];
export const TEN_UP = ["", "Xe", "Mã", "Tượng", "Sĩ", "Tướng", "Pháo", "Tốt"];
const BO = [0, 2, 2, 2, 2, 0, 2, 5]; // mỗi bên có mấy quân mỗi loại, không kể tướng
const LAT = 9; // chỉ dùng khi máy tính trước: quân vừa lật, chưa biết là gì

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
export function lapThe(s, b, p, chieu) {
  const the = b.join() + (p ? 1 : -1), seen = [...(s.seen || [s.board.join() + (p ? -1 : 1)]), the], lien = [...(s.lien || [0, 0])];
  lien[p] = chieu ? lien[p] + 1 : 0;
  if (seen.filter((x) => x === the).length < 3) return { seen, lien, win: null };
  const vong = (seen.length - 1 - seen.indexOf(the)) / 2, dai = [0, 1].filter((q) => lien[q] >= vong);
  return dai.length === 1
    ? { seen, lien, win: 1 - dai[0], note: `Người ${dai[0] + 1} chiếu dai, xử thua` }
    : { seen, lien, win: 2, note: "Lặp thế 3 lần, hoà" };
}
const GIA = [0, 900, 420, 230, 230, 0, 450, 120], TB = 340; // TB: quân úp đáng giá trung bình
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

// ---- Máy: alpha-beta. Nước lật quân ở gốc tính trung bình theo các quân còn có thể ra; lật sâu trong cây thì coi là quân giá trung bình chưa đi được. ----
const HET = Symbol("hết giờ"), BI = 1e6;
// Các loại quân úp của phe side còn có thể là gì, theo những gì người đang đi (s.turn) biết. Không đụng tới s.that.
function tuiUp(s, side) {
  const con = BO.slice(), an = s.an[side === 1 ? 1 : 0];
  for (const v of s.board) if (v * side > 0 && v * side < LAT && v * side !== 5) con[v * side]--;
  const biet = side !== (s.turn ? -1 : 1); // quân địch mình ăn thì biết mặt; quân mình bị ăn lúc còn úp thì không
  for (const v of an) if (v < LAT) con[v]--; else if (biet) con[v - 10]--;
  return con;
}
export function upAI(s, list, ms, maxDepth = 30) {
  const han = performance.now() + ms, ta = s.turn ? -1 : 1, goc = Int16Array.from(s.board), b = goc.slice(), tui = tuiUp(s, ta), tuiDich = tuiUp(s, -ta);
  const tb = (t) => { const n = t.reduce((a, k) => a + k, 0); return n ? t.reduce((a, k, i) => a + k * GIA[i], 0) / n : 0; }, tbTa = tb(tui), tbDich = tb(tuiDich);
  const su = new Int32Array(8100), qua = new Set(s.seen || []);
  let nut = 0;
  const giaTri = (v, side) => (v < LAT ? GIA[v] : (side === ta ? tbTa : tbDich) * (v === LAT ? 1 : 0.92)); // giữ quân úp mãi thì phí, lật ra lời hơn chút
  const cham = (side) => {
    let d = 0;
    for (let i = 0; i < 90; i++) {
      const v = b[i];
      if (!v) continue;
      const cua = v > 0 ? 1 : -1, q = v * cua, y = cua === 1 ? 9 - ((i / 9) | 0) : (i / 9) | 0, x = Math.abs((i % 9) - 4); // y: đã tiến mấy hàng
      let k = giaTri(q, cua);
      if (q === 7) k += y > 4 ? (y > 8 ? 30 : 70 + (y - 5) * 15 - x * 8) : 0;
      else if (q === 1 || q === 2 || q === 6) k += (y > 0 ? 18 : 0) + (4 - x) * 3 + (q !== 6 && y > 4 ? 15 : 0);
      else if (q === 3 || q === 4) k += y > 4 ? 30 - x * 3 : 0;
      else if (q === 5) k -= y * 15;
      d += k * cua;
    }
    return d * side;
  };
  const xep = (ds, side) => { const d = ds.map((m) => { const v = b[m % 90]; return [v ? 1e7 + giaTri(Math.abs(v), -side) * 16 - giaTri(Math.abs(b[(m / 90) | 0]), side) : su[m], m]; }); return d.sort((x, y) => y[0] - x[0]).map((x) => x[1]); };
  const tim = (side, sau, al, be, xa) => {
    if (++nut % 512 === 0 && performance.now() > han) throw HET;
    let ds = sinh(b, side);
    for (const m of ds) if (b[m % 90] === -5 * side) return BI - xa;
    if (sau <= 0) {
      const dung = cham(side);
      if (dung >= be || sau < -5) return dung;
      if (dung > al) al = dung;
      ds = ds.filter((m) => b[m % 90]);
    }
    let hay = sau <= 0 ? al : -BI + xa;
    for (const m of xep(ds, side)) {
      const i = (m / 90) | 0, j = m % 90, v = b[i], cu = b[j];
      b[j] = v * side > 10 ? LAT * side : v; b[i] = 0;
      const r = -tim(-side, sau - 1, -be, -al, xa + 1);
      b[i] = v; b[j] = cu;
      if (r > hay) hay = r;
      if (r > al) al = r;
      if (al >= be) { if (!cu) su[m] += sau * sau; break; }
    }
    return hay;
  };
  const tong = tui.reduce((a, k) => a + k, 0);
  const xu = new Map(list.map((m) => { const c = diTruoc(goc, m); return [m, lapThe(s, c, s.turn, biChieu(c, -ta)).win]; })); // nước làm ván dừng vì lặp thế
  let ds = xao(list.map((m, index) => [m[2], m, index])).sort((x, y) => y[0] - x[0]), kq = null;
  for (let sau = 1; sau <= maxDepth && ds.length; sau++) {
    const diem = [];
    let al = -Infinity;
    try {
      for (const [, m, index] of ds) {
        const [i, j] = m, up = b[i] * ta > 10;
        const thu = (v, a) => { b[j] = v * ta; b[i] = 0; const r = -tim(-ta, sau - 1, -Infinity, -a, 1); b[i] = goc[i]; b[j] = goc[j]; return r; };
        let r;
        if (!up && xu.get(m) !== null) r = xu.get(m) === 2 ? 0 : xu.get(m) === s.turn ? BI - 1 : 1 - BI;
        else if (!up) { r = thu(goc[i] * ta, al); if (qua.has(diTruoc(goc, m).join() + -ta)) r = Math.min(r, 0) - 60; } // thế đã qua thì ngại lặp
        else {
          r = thu(LAT, al - 250); // kém xa nước tốt nhất thì khỏi tính từng mặt
          if (r > al - 250) { r = 0; for (let k = 1; k < 8; k++) if (tui[k]) r += thu(k, -Infinity) * tui[k] / tong; }
        }
        diem.push([r, m, index]);
        if (r > al) al = r;
      }
    } catch (e) { b.set(goc); if (e !== HET) throw e; break; }
    ds = diem.sort((x, y) => y[0] - x[0]);
    kq = { index: ds[0][2], score: ds[0][0], depth: sau };
    if (Math.abs(kq.score) > BI - 100) break;
    if (sau === 3) ds.length = Math.min(ds.length, 14); // sâu hơn thì chỉ xét các nước đứng đầu
  }
  return kq;
}
const diTruoc = (b, [i, j]) => { const c = [...b]; c[j] = c[i]; c[i] = 0; return c; };
