// Máy cho các trò không dùng engine: caro (caro-ai.mjs), ô ăn quan, cờ thú (alpha-beta), tiến lên, sâm lốc (đánh thử nhiều ván giả định). Phỏm nhiều may rủi, đánh thử đo ra không hơn cách chấm nhanh nên không có ở đây.
import { caroAI } from "./caro-ai.mjs";
import { oaqMoves, thuOAQ } from "./o-an-quan.mjs";
import { type, beats, cardScore, river, trap } from "./rules.mjs";
import { GATE, classicHorseMoves, playClassicHorse } from "./ngua.mjs";
import { upAI } from "./co-up-may.mjs";
import { playCards } from "./tien-len.mjs";
import { playSam, boThuSam, diemSam } from "./sam.mjs";

const HET = Symbol("hết giờ"), THANG = 1e6;
const hen = (ms) => { const t = performance.now() + ms; return () => { if (performance.now() > t) throw HET; }; };

// ---- Ô ăn quan ----
export function oaqAI(s, ms, maxDepth) {
  const het = hen(ms), p = s.turn;
  let nut = 0, kq = null;
  const tim = (t, sau, al, be) => {
    if (++nut % 64 === 0) het();
    if (t.win !== null || !sau) return (t.score[p] - t.score[1 - p]) * (t.turn === p ? 1 : -1);
    const ds = oaqMoves(t, false);
    if (!ds.length) return (t.score[p] - t.score[1 - p]) * (t.turn === p ? 1 : -1);
    const con = ds.map((m) => thuOAQ(t, m)).sort((x, y) => y.score[t.turn] - x.score[t.turn]);
    for (const k of con) { const r = k.turn === t.turn ? tim(k, 0, al, be) : -tim(k, sau - 1, -be, -al); if (r > al) al = r; if (al >= be) break; }
    return al;
  };
  let ds = xao(oaqMoves(s, false)).map((m) => [0, m, thuOAQ(s, m)]); // xáo để các nước ngang điểm không lặp lại mỗi ván
  for (let sau = 1; sau <= maxDepth; sau++) {
    let al = -Infinity;
    const cham = [];
    try { for (const [, m, k] of ds) { const r = k.turn === s.turn ? tim(k, 0, al, Infinity) : -tim(k, sau - 1, -Infinity, -al); cham.push([r, m, k]); if (r > al) al = r; } } catch (e) { if (e !== HET) throw e; break; }
    ds = cham.sort((x, y) => y[0] - x[0]);
    kq = { m: ds[0][1], score: al, depth: sau };
  }
  return kq;
}

// ---- Cờ thú ----
const THU = [0, 500, 200, 300, 400, 550, 800, 950, 1000]; // chuột đáng giá vì ăn được voi và lội sông
const xaHang = (i, den) => Math.abs((i % 7) - 3) + Math.abs(((i / 7) | 0) - ((den / 7) | 0));
// Các bước đi tính sẵn cho từng loại quân ở từng ô: [ô tới, các ô sông phải trống để nhảy qua (sư tử, hổ)].
const DI_THU = Array.from({ length: 9 }, (_, p) => Array.from({ length: 63 }, (_, i) => {
  const ra = [];
  if (p) for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const buoc = a + d * 7, qua = []; if ((i % 7) + a < 0 || (i % 7) + a > 6 || i + d * 7 < 0 || i + d * 7 > 62) continue;
    if (p === 6 || p === 7) while (river(i + buoc * (qua.length + 1))) qua.push(i + buoc * (qua.length + 1));
    const j = i + buoc * (qua.length + 1); if (j >= 0 && j < 63 && (p === 1 || !river(j))) ra.push([j, qua]);
  }
  return ra;
}));
const diemThu = (p, i) => (p > 0 ? THU[p] + 12 * (12 - xaHang(i, 3)) : -THU[-p] - 12 * (12 - xaHang(i, 59)));
const CO_THU = 1 << 19, Z_THU = ((x) => Int32Array.from({ length: 2 * 17 * 63 + 2 }, () => { x ^= x << 13; x ^= x >>> 17; return (x ^= x << 5); }))(0x51f15e3); let nhoThu = null;
// Sinh nước theo đúng luật trong rules.mjs (có test đối chiếu). Trả về −1 nếu vào hang được ngay.
export function sinhThu(b, ben, chiAn, ra, su) {
  const nha = ben > 0 ? 59 : 3, hang = 62 - nha;
  for (let i = 0; i < 63; i++) {
    const q = b[i] * ben; if (q <= 0) continue;
    for (const [j, song] of DI_THU[q][i]) {
      const c = -b[j] * ben; if (c < 0 || j === nha || (song.length && song.some((x) => b[x]))) continue; if (j === hang) return -1;
      if (c) { if (!(trap(j) && (ben > 0 ? j > 31 : j < 31)) && (river(i) !== river(j) || (q === 8 && c === 1) || (q < c && !(q === 1 && c === 8)))) continue; ra.push((1 << 26) + ((THU[c] * 8 - THU[q]) << 12) + i * 63 + j); }
      else if (!chiAn) ra.push((Math.min(su[i * 63 + j], 8000) << 12) + i * 63 + j);
    }
  }
  return ra.length;
}
export function thuAI(s, list, ms, maxDepth) {
  const het = hen(ms), b = Int8Array.from(s.board), v = s.turn ? -1 : 1, qua = new Set(s.seen || []), N = 17 * 63;
  nhoThu ??= { k: new Int32Array(CO_THU), v: new Int32Array(CO_THU), d: new Int16Array(CO_THU), m: new Int16Array(CO_THU) }; nhoThu.k.fill(0);
  const nho = nhoThu, su = new Int32Array(63 * 63), duong = []; let nut = 0, kq = null, tong = 0, h1 = 0, h2 = 0;
  const doi = (p, i) => { const z = (p + 8) * 63 + i; h1 ^= Z_THU[z]; h2 ^= Z_THU[N + z]; }; for (let i = 0; i < 63; i++) if (b[i]) { tong += diemThu(b[i], i); doi(b[i], i); }
  const di = (i, j) => { const p = b[i], c = b[j]; if (c) { tong -= diemThu(c, j); doi(c, j); } tong += diemThu(p, j) - diemThu(p, i); doi(p, i); doi(p, j); b[j] = p; b[i] = 0; return c; };
  const lui = (i, j, c) => { const p = b[j]; tong += diemThu(p, i) - diemThu(p, j); doi(p, j); doi(p, i); b[i] = p; b[j] = c; if (c) { tong += diemThu(c, j); doi(c, j); } };
  const tim = (ben, sau, al, be, xa) => {
    if ((++nut & 127) === 0) het(); const ds = [], n = sinhThu(b, ben, sau <= 0, ds, su); if (n < 0) return THANG - xa;
    if (sau <= 0) { const dung = tong * ben; if (dung >= be || sau < -6) return dung; if (dung > al) al = dung; }
    else { if (!n) return -THANG + xa; if (duong.includes(h1)) return 0; } // lặp lại thế trên đường đang xét thì coi như ngang
    const khoa = (h2 ^ ben) | 1, k = h1 & (CO_THU - 1); let nh = -1;
    if (sau > 0 && nho.k[k] === khoa) { nh = nho.m[k]; const D = nho.d[k], loai = D & 3; if (D >> 2 >= sau) { let x = nho.v[k]; if (x > THANG - 500) x -= xa; else if (x < 500 - THANG) x += xa; if (!loai || (loai === 1 && x >= be) || (loai === 2 && x <= al)) return x; } }
    if (nh >= 0) for (let t = 0; t < n; t++) if ((ds[t] & 4095) === nh) ds[t] += 1 << 27; ds.sort((x, y) => y - x);
    const al0 = al; let tot = sau > 0 ? -THANG : al, nuoc = -1; if (sau > 0) duong.push(h1);
    try {
      for (let t = 0; t < n; t++) {
        const m = ds[t] & 4095, i = (m / 63) | 0, j = m % 63, c = di(i, j); let r;
        try { const giam = t > 3 && sau > 2 && !c ? (t > 10 ? 2 : 1) : 0; if (!t || sau <= 0) r = -tim(-ben, sau - 1, -be, -al, xa + 1); else { r = -tim(-ben, sau - 1 - giam, -al - 1, -al, xa + 1); if (r > al && (giam || r < be)) r = -tim(-ben, sau - 1, -be, -al, xa + 1); } } finally { lui(i, j, c); }
        if (r > tot) { tot = r; nuoc = m; } if (r > al) al = r; if (al >= be) { if (!c && sau > 0) su[m] += sau * sau; break; }
      }
    } finally { if (sau > 0) duong.pop(); }
    if (sau > 0) { nho.k[k] = khoa; nho.m[k] = nuoc; nho.d[k] = (sau << 2) | (tot >= be ? 1 : tot <= al0 ? 2 : 0); nho.v[k] = tot > THANG - 500 ? tot + xa : tot < 500 - THANG ? tot - xa : tot; } return tot;
  };
  let ds = xao(list.map((m, index) => [0, m, index]));
  for (let sau = 1; sau <= maxDepth; sau++) {
    const diem = []; let al = -Infinity;
    try {
      for (const [, m, index] of ds) {
        if (m[2] >= 100) return { index, score: THANG, depth: 1 };
        const c = di(m[0], m[1]); let r;
        try { const phat = qua.has(b.join() + -v) ? 150 : 0; r = -tim(-v, sau - 1, -Infinity, -(al + phat), 1) - phat; } finally { lui(m[0], m[1], c); } // thế đã qua thì ngại lặp
        diem.push([r, m, index]); if (r > al) al = r;
      }
    } catch (e) { if (e !== HET) throw e; if (diem.length > 1 && diem[0][2] === ds[0][2]) { const [t] = diem.sort((x, y) => y[0] - x[0]); kq = { index: t[2], score: t[0], depth: sau, nut }; } break; }
    ds = diem.sort((x, y) => y[0] - x[0]); kq = { index: ds[0][2], score: ds[0][0], depth: sau, nut };
    if (Math.abs(kq.score) > THANG - 100) break;
  }
  return kq;
}

// ---- Cờ cá ngựa: chơi thử nhiều đoạn ngắn sau mỗi nước, chọn nước trung bình lời nhất ----
const chamNgua = (s, p) => s.horses.reduce((d, t, k) => d + t.reduce((n, v) => n + (v < 0 ? -15 : v + (v > GATE ? 30 : 0)), s.win === k ? 300 : 0) * (k === p ? 1 : -1 / (s.horses.length - 1)), 0);
export function nguaAI(s, list, ms, xa = 15 * s.horses.length) {
  if (typeof list[0][0] !== "number") return null; // tung xúc xắc hay hết nước thì khỏi nghĩ
  const p = s.turn, tong = list.map(() => 0), het = performance.now() + ms, mat = [], xuc = (i) => (mat[i] ??= 1 + ((Math.random() * 6) | 0));
  let lan = 0;
  while (list.length > 1 && performance.now() < het) {
    mat.length = 0; // cùng một chuỗi xúc xắc cho mọi nước để so công bằng
    list.forEach((m, k) => {
      const t = { ...s, horses: s.horses.map((h) => h.slice()), note: "" };
      let i = 0;
      const tung = () => xuc(i++);
      playClassicHorse(t, m, tung);
      while (i < xa && t.win === null) {
        playClassicHorse(t, ["roll"], tung);
        playClassicHorse(t, classicHorseMoves(t).reduce((a, b) => (b[2] > a[2] ? b : a)), tung);
      }
      tong[k] += chamNgua(t, p);
    });
    lan++;
  }
  const index = tong.indexOf(Math.max(...tong));
  return { index, score: lan ? tong[index] / lan : 0, depth: lan };
}

// ---- Tiến lên, sâm lốc ----
// Các bộ đáng đánh từ tay bài h: đủ kiểu, mỗi kiểu lấy lá nhỏ, lá chốt thử mọi chất.
export function boBai(h, table) {
  const r = Array.from({ length: 13 }, () => []), ra = [];
  for (const c of h) r[c >> 2].push(c);
  const loai = table.length ? type(table) : 0, can = (k) => !loai || loai === k || (k === 4 || k >= 36);
  for (const g of r) {
    if (can(1)) for (const c of g) ra.push([c]);
    if (can(2) && g.length > 1) { for (let i = 1; i < g.length; i++) ra.push([g[0], g[i]]); if (g.length > 2) ra.push([g.at(-2), g.at(-1)]); }
    if (can(3) && g.length > 2) { ra.push(g.slice(0, 3)); if (g.length > 3) ra.push(g.slice(1)); }
    if (g.length === 4) ra.push(g);
  }
  for (let a = 0; a < 12; a++) for (let b = a; b < 12 && r[b].length; b++) {
    const d = b - a + 1;
    if (d >= 3 && can(10 + d)) { const dau = r.slice(a, b).map((g) => g[0]); for (const c of r[b]) ra.push([...dau, c]); }
  }
  for (let a = 0; a < 12; a++) for (let b = a; b < 12 && r[b].length > 1; b++) if (b - a >= 2) ra.push(r.slice(a, b + 1).flatMap((g, i, x) => (i < x.length - 1 ? g.slice(0, 2) : g.slice(-2))));
  return table.length ? ra.filter((x) => beats(x, table)) : ra;
}
const xao = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Bộ được chấm cao nhất trong ds; đang phải chặn mà không bộ nào đáng thì bỏ lượt.
function boHay(t, ds, diem) {
  let tot = null, d = t.table.length ? 0 : -1e9;
  for (const y of ds) { const q = diem(t, t.turn, y) + Math.random() * 20; if (q > d) { d = q; tot = y; } }
  return tot ? ["play", tot] : ["pass"];
}
// Mỗi trò bài: bo là các bộ đáng thử, may là nước máy đi nhanh khi thử ván, di là đi một nước.
const BAI = {
  bai: { bo: (t) => boBai(t.hands[t.turn], t.table), may: (t) => boHay(t, BAI.bai.bo(t), cardScore), di: (t, m) => playCards(t, m[1], "", (h, x) => x.length > 0 && type(h) !== type(x)) },
  sam: { bo: boThuSam, may: (t) => (t.hoi < t.count ? ["khong"] : boHay(t, boThuSam(t), diemSam)), di: (t, m) => playSam(t, m[0], m[1], "") },
};
const sao = (x) => (Array.isArray(x) ? x.map(sao) : x);
const saoBai = (s) => ({ ...Object.fromEntries(Object.entries(s).map(([k, v]) => [k, sao(v)])), win: null, tally: s.tally.map(() => 0) });
export function baiAI(s, list, ms) {
  if (list.length === 1 || !s.tally) return { index: 0, score: 0, depth: 0 };
  const { bo, may, di } = BAI[s.kind], p = s.turn, thay = new Set([...s.hands[p], ...(s.ra || []), ...s.table]);
  const an = Array.from({ length: 52 }, (_, c) => c).filter((c) => !thay.has(c)); // các lá mình không thấy
  // chọn khoảng chục nước đáng thử, luôn có Bỏ lượt
  const hay = new Set(bo(s).map((x) => x.sort((a, b) => a - b).join())), choi = (t, m) => { t.turn = di(t, m); t.ply++; };
  let thu = list.map((m, i) => ({ i, m, tong: 0, n: 0 })).filter((x) => x.m[0] !== "play" || hay.has(x.m[1].join()));
  if (!thu.length) return null;
  thu = [...thu.filter((x) => x.m[0] === "pass"), ...thu.filter((x) => x.m[0] !== "pass").sort((a, b) => b.m[2] - a.m[2]).slice(0, 14)];
  const cuoi = performance.now() + ms;
  let vong = 0;
  while (performance.now() < cuoi && vong < 400) {
    const kho = xao([...an]), t0 = saoBai(s); // chia đại các lá chưa thấy cho người khác, không nhìn tay bài thật
    let k = 0;
    t0.hands = t0.hands.map((h, q) => (q === p ? h : kho.slice(k, (k += h.length ?? h)).sort((a, b) => a - b))); // ở phòng online, tay bài người khác chỉ là số lá
    for (const x of thu) {
      const t = saoBai(t0);
      choi(t, x.m);
      for (let b = 0; t.win === null && b < 200; b++) choi(t, may(t));
      x.tong += t.tally[p];
      x.n++;
    }
    if (++vong % 40 === 0 && thu.length > 3) thu = thu.sort((a, b) => b.tong / b.n - a.tong / a.n).slice(0, Math.max(3, Math.ceil(thu.length * 0.6)));
  }
  thu.sort((a, b) => b.tong / b.n - a.tong / a.n);
  return { index: thu[0].i, score: thu[0].tong / thu[0].n, depth: vong };
}

// Cùng kiểu trả về với bestMove: { index trong moves(s), score, depth } hoặc null.
export function nghiTro(s, list, ms, maxDepth) {
  const r = nghi(s, list, ms, maxDepth);
  return r && r.index >= 0 ? r : null;
}
function nghi(s, list, ms, maxDepth) {
  if (BAI[s.kind]) return baiAI(s, list, ms);
  if (s.kind === "ngua") return nguaAI(s, list, ms);
  if (s.kind === "thu") return thuAI(s, list, ms, maxDepth);
  if (s.kind === "up") return upAI(s, list, ms, maxDepth);
  if (s.kind === "caro" && s.cells.length > 9) { const r = caroAI(s, ms, maxDepth); return { ...r, index: list.findIndex((m) => m[0] === r.i) }; }
  if (s.kind === "oaq") { const r = oaqAI(s, ms, maxDepth); return r && { ...r, index: list.findIndex((m) => m[0] === r.m[0] && m[1] === r.m[1]) }; }
  return null;
}
