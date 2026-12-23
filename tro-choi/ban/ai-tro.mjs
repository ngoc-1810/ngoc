// Máy cho các trò không dùng engine: caro (tìm sâu + chuỗi tứ), ô ăn quan (alpha-beta), tiến lên, sâm lốc (đánh thử nhiều ván giả định). Phỏm nhiều may rủi, đánh thử đo ra không hơn cách chấm nhanh nên không có ở đây.
import { winLine } from "./caro.mjs";
import { oaqMoves, thuOAQ } from "./o-an-quan.mjs";
import { type, beats, cardScore, pseudo } from "./rules.mjs";
import { GATE, classicHorseMoves, playClassicHorse } from "./ngua.mjs";
import { upAI } from "./co-up.mjs";
import { playCards } from "./tien-len.mjs";
import { playSam, boThuSam, diemSam } from "./sam.mjs";

const HET = Symbol("hết giờ");
const hen = (ms) => { const t = performance.now() + ms; return () => { if (performance.now() > t) throw HET; }; };

// ---- Caro: bàn chia thành các dãy 5 ô, mỗi dãy đếm quân hai bên; dãy có quân của cả hai thì vô dụng. ----
const MAU = [0, 1, 12, 90, 700, 0], THANG = 1e6, day5 = {};
function dayCuaBan(n) {
  if (day5[n]) return day5[n];
  const w = [], o = Array.from({ length: n * n }, () => []);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const er = r + dr * 4, ec = c + dc * 4;
    if (er >= n || ec < 0 || ec >= n) continue;
    const d = [0, 1, 2, 3, 4].map((k) => (r + dr * k) * n + c + dc * k);
    d.forEach((i) => o[i].push(w.length));
    w.push(d);
  }
  return (day5[n] = { w, o });
}
export function caroAI(s, ms, maxDepth) {
  const c = s.cells.slice(), n = Math.sqrt(c.length), chan = s.opt?.chan === "1", { w, o } = dayCuaBan(n);
  const a = new Int8Array(w.length), b = new Int8Array(w.length); // số quân của X (+1) và O (−1) trong từng dãy
  let het = hen(ms), diem = 0, nut = 0;
  const gt = (k) => (a[k] && b[k] ? 0 : MAU[a[k]] - MAU[b[k]]);
  const dat = (i, v, d) => {
    c[i] = d > 0 ? v : 0;
    for (const k of o[i]) { diem -= gt(k); (v > 0 ? a : b)[k] += d; diem += gt(k); }
  };
  c.forEach((v, i) => { if (v) dat(i, v, 1); });
  const an = (i, v) => { c[i] = v; const r = winLine(c, n, i, v, chan); c[i] = 0; return r; };
  // ô làm bên v thắng ngay
  const oThang = (v) => {
    const m = v > 0 ? a : b, t = v > 0 ? b : a, ra = [];
    for (let k = 0; k < w.length; k++) if (m[k] === 4 && !t[k]) { const i = w[k].find((j) => !c[j]); if (i != null && !ra.includes(i) && an(i, v)) ra.push(i); }
    return ra;
  };
  // Chuỗi tứ: liên tục tạo 4 quân bắt đối thủ chặn cho tới khi có hai đường thắng. Trả về nước đầu, −1 nếu không có.
  const chuoiTu = (v, sau) => {
    if (++nut % 64 === 0) het();
    const m = v > 0 ? a : b, t = v > 0 ? b : a, thu = new Set();
    for (let k = 0; k < w.length; k++) if (m[k] === 3 && !t[k]) for (const j of w[k]) if (!c[j]) thu.add(j);
    for (const i of thu) {
      dat(i, v, 1);
      const x = oThang(v);
      let duoc = x.length > 1 && !oThang(-v).length;
      if (x.length === 1 && sau > 1) {
        dat(x[0], -v, 1);
        const doi = winLine(c, n, x[0], -v, chan) || oThang(-v).length;
        if (!doi) duoc = oThang(v).length > 0 || chuoiTu(v, sau - 1) >= 0;
        dat(x[0], -v, -1);
      }
      dat(i, v, -1);
      if (duoc) return i;
    }
    return -1;
  };
  const chon = (v, max) => {
    const ra = [];
    for (let i = 0; i < c.length; i++) {
      if (c[i]) continue;
      let d = 0;
      for (const k of o[i]) { const m = v > 0 ? a[k] : b[k], t = v > 0 ? b[k] : a[k]; if (!t) d += (MAU[m + 1] || THANG) - MAU[m]; if (!m) d += 0.8 * ((MAU[t + 1] || THANG) - MAU[t]); }
      ra.push([d, i]);
    }
    return ra.sort((x, y) => y[0] - x[0]).slice(0, max).map((x) => x[1]);
  };
  const tim = (v, sau, al, be, xa) => {
    if (++nut % 64 === 0) het();
    if (oThang(v).length) return THANG - xa;
    const ep = oThang(-v);
    if (ep.length > 1) return -THANG + xa + 1;
    if (sau <= 0 && (!ep.length || xa > 24)) return diem * v + 40;
    const ds = ep.length ? ep : chon(v, 10);
    if (!ds.length) return 0;
    for (const i of ds) {
      dat(i, v, 1);
      const r = -tim(-v, ep.length ? sau : sau - 1, -be, -al, xa + 1);
      dat(i, v, -1);
      if (r > al) al = r;
      if (al >= be) break;
    }
    return al;
  };
  const v = s.turn ? -1 : 1, x = oThang(v), y = oThang(-v);
  if (x.length) return { i: x[0], score: THANG, depth: 1 };
  if (y.length) return { i: y[0], score: 0, depth: 1 };
  if (!c.some(Boolean)) return { i: ((n * n) >> 1) + (n % 2 ? 0 : n / 2), score: 0, depth: 1 };
  let ds = chon(v, 16), kq = { i: ds[0], score: 0, depth: 0 };
  const goc = [c.slice(), a.slice(), b.slice(), diem];
  const lui = () => { goc[0].forEach((q, i) => (c[i] = q)); a.set(goc[1]); b.set(goc[2]); diem = goc[3]; };
  if (maxDepth > 2) {
    try { het = hen(ms * 0.35); const i = chuoiTu(v, 12); if (i >= 0) return { i, score: THANG, depth: 12 }; } catch (e) { if (e !== HET) throw e; lui(); }
    // đối thủ đang có chuỗi tứ: chỉ giữ các nước phá được chuỗi
    try {
      het = hen(ms * 0.3);
      if (chuoiTu(-v, 8) >= 0) {
        const giu = ds.filter((i) => { dat(i, v, 1); const hong = chuoiTu(-v, 8) >= 0; dat(i, v, -1); return !hong; });
        if (giu.length) { ds = giu; kq.i = ds[0]; }
      }
    } catch (e) { if (e !== HET) throw e; lui(); }
  }
  het = hen(ms * 0.5);
  for (let sau = 1; sau <= maxDepth; sau++) {
    const cham = [];
    let al = -Infinity;
    try {
      for (const i of ds) { dat(i, v, 1); const r = -tim(-v, sau - 1, -Infinity, -al, 1); dat(i, v, -1); cham.push([r, i]); if (r > al) al = r; }
    } catch (e) { if (e !== HET) throw e; lui(); break; }
    cham.sort((p, q) => q[0] - p[0]);
    ds = cham.map((p) => p[1]);
    kq = { i: ds[0], score: cham[0][0], depth: sau };
    if (Math.abs(al) > THANG - 100) break;
  }
  return kq;
}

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
export function thuAI(s, list, ms, maxDepth) {
  const het = hen(ms), b = s.board.slice(), v = s.turn ? -1 : 1, qua = new Set(s.seen || []);
  let nut = 0, kq = null;
  const cham = (side) => { let d = 0; for (let i = 0; i < 63; i++) { const q = b[i]; if (q) d += q > 0 ? THU[q] + 12 * (12 - xaHang(i, 3)) : -THU[-q] - 12 * (12 - xaHang(i, 59)); } return d * side; };
  const tim = (side, sau, al, be, xa) => {
    if (++nut % 64 === 0) het();
    const ds = pseudo(b, side, true);
    if (!ds.length) return -THANG + xa;
    if (ds.some((m) => m[2] >= 100)) return THANG - xa;
    const dung = cham(side);
    if (sau <= 0) { if (dung >= be || sau < -4) return dung; if (dung > al) al = dung; }
    for (const [i, j, an] of ds.sort((x, y) => y[2] - x[2])) {
      if (sau <= 0 && !an) break;
      const cu = b[j];
      b[j] = b[i]; b[i] = 0;
      let r; try { r = -tim(-side, sau - 1, -be, -al, xa + 1); } finally { b[i] = b[j]; b[j] = cu; }
      if (r > al) al = r;
      if (al >= be) break;
    }
    return al;
  };
  let ds = xao(list.map((m, index) => [0, m, index]));
  for (let sau = 1; sau <= maxDepth; sau++) {
    const diem = [];
    let al = -Infinity;
    try {
      for (const [, m, index] of ds) {
        const [i, j] = m, cu = b[j];
        if (m[2] >= 100) return { index, score: THANG, depth: 1 };
        b[j] = b[i]; b[i] = 0;
        let r;
        try { r = -tim(-v, sau - 1, -Infinity, -al, 1); if (qua.has(b.join() + -v)) r -= 150; } finally { b[i] = b[j]; b[j] = cu; } // thế đã qua thì ngại lặp
        diem.push([r, m, index]);
        if (r > al) al = r;
      }
    } catch (e) { if (e !== HET) throw e; break; }
    ds = diem.sort((x, y) => y[0] - x[0]);
    kq = { index: ds[0][2], score: ds[0][0], depth: sau };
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
    t0.hands = t0.hands.map((h, q) => (q === p ? h : kho.slice(k, (k += h.length)).sort((a, b) => a - b)));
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
