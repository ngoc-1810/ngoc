// Máy cờ tướng viết bằng JS: dùng cho gợi ý, cờ thế, phân tích ván, và làm máy dự phòng khi trình duyệt không chạy được bộ não trong engine.mjs.
// Tìm alpha-beta đào sâu dần, có bảng nhớ thế cờ, bỏ lượt thử, rút độ sâu cho nước ít hứa hẹn. Bảng điểm quân HOC học từ mạng nơ-ron.
import { HOC } from "./co-tuong-hoc.mjs";
import { xuLap } from "./rules.mjs";

const MATE = 1e6, HET = Symbol("hết giờ");
// Bàn 16×16 có viền để khỏi xét tràn mép: ô (x, y) nằm ở (y + 3) * 16 + x + 3.
const O = (i) => (((i / 9) | 0) + 3) * 16 + (i % 9) + 3, VE = (o) => ((o >> 4) - 3) * 9 + (o & 15) - 3;
const TRONG = new Uint8Array(256), CUNG = new Uint8Array(256); // trong bàn; trong cung
for (let i = 0; i < 90; i++) { const x = i % 9, y = (i / 9) | 0; TRONG[O(i)] = 1; if (x > 2 && x < 6 && (y < 3 || y > 6)) CUNG[O(i)] = 1; }
const THANG = [-16, -1, 1, 16], CHEO = [-17, -15, 15, 17];
const MA = [[-16, -33], [-16, -31], [16, 31], [16, 33], [-1, -18], [-1, 14], [1, -14], [1, 18]]; // [chân bị cản, chỗ tới]
const LUI_MA = [[-17, -33], [-15, -31], [15, 31], [17, 33], [-17, -18], [15, 14], [-15, -14], [17, 18]]; // nhìn ngược từ tướng: [chân của mã địch, chỗ mã địch đứng]
const GIA = [0, 900, 420, 200, 200, 10000, 450, 100, 0]; // chỉ để sắp thứ tự nước ăn quân
// DIEM[quân + 8][ô]: điểm nhìn từ phe đỏ. Bảng học đối xứng trái phải nên chỉ giữ 5 cột.
const DIEM = Array.from({ length: 17 }, () => new Int16Array(256));
for (let t = 1; t < 8; t++) for (let i = 0; i < 90; i++) {
  const x = i % 9, y = (i / 9) | 0, v = HOC[t - 1][y * 5 + Math.min(x, 8 - x)];
  DIEM[8 + t][O(i)] = v; DIEM[8 - t][O(89 - i)] = -v;
}
// Mã băm 2 × 32 bit cho từng quân ở từng ô.
let hat = 20261223; const so = () => { hat ^= hat << 13; hat ^= hat >>> 17; hat ^= hat << 5; return hat; };
const Z1 = Array.from({ length: 17 }, () => Int32Array.from({ length: 256 }, so)), Z2 = Array.from({ length: 17 }, () => Int32Array.from({ length: 256 }, so));
const CO_BANG = 1 << 19; let bang = null; // bảng nhớ dùng lại giữa các lượt

export function timCoTuong(s, ms, maxDepth = 30) {
  const b = new Int8Array(256), han = performance.now() + ms, tat = maxDepth >= 30; // tat: được phép tìm tắt. Cờ thế giới hạn độ sâu và cần kết quả chính xác nên không tắt
  let ben = s.turn ? -1 : 1, diem = 0, h1 = 0, h2 = 0, nut = 0, quan = [0, 0]; // quan: số xe, mã, pháo mỗi bên, để biết khi nào được bỏ lượt thử
  const tuong = [0, 0]; // ô của tướng đen, đỏ
  s.board.forEach((v, i) => { if (!v) return; const o = O(i); b[o] = v; diem += DIEM[v + 8][o]; h1 ^= Z1[v + 8][o]; h2 ^= Z2[v + 8][o]; const k = v > 0 ? 1 : 0; if (Math.abs(v) === 5) tuong[k] = o; if ([1, 2, 6].includes(Math.abs(v))) quan[k]++; });
  bang ||= { k: new Int32Array(CO_BANG), v: new Int32Array(CO_BANG), m: new Uint16Array(CO_BANG), d: new Int8Array(CO_BANG), c: new Uint8Array(CO_BANG) };
  bang.k.fill(0);
  const su = new Int32Array(65536), giet = Array.from({ length: 64 }, () => [0, 0]), bai = Array.from({ length: 128 }, () => new Int32Array(140)), hang = Array.from({ length: 128 }, () => new Int32Array(140));
  // Đường đã đi, mỗi mục là một thế: mã băm, nước dẫn tới nó có chiếu không, có ăn quân không. Dùng để biết lặp thế, chiếu dai.
  const D1 = new Int32Array(900), D2 = new Int32Array(900), DC = new Uint8Array(900), DA = new Uint8Array(900); let cuoi = -1;
  const ghi = (chieu, an) => { D1[++cuoi] = h1; D2[cuoi] = h2; DC[cuoi] = chieu ? 1 : 0; DA[cuoi] = an ? 1 : 0; };

  // Ô tướng của phe v (1 đỏ, -1 đen) có đang bị ăn không.
  function biChieu(v) {
    const t = tuong[v > 0 ? 1 : 0], d = -v;
    for (const h of THANG) {
      let o = t + h, q = b[o];
      while (TRONG[o] && !q) { o += h; q = b[o]; }
      if (!TRONG[o]) continue;
      if (q === d || (q === 5 * d && (h === 16 || h === -16)) || (q === 7 * d && o === t + h && h !== (v > 0 ? 16 : -16))) return true; // tốt địch đứng trước mặt hoặc bên cạnh
      for (o += h; TRONG[o] && !b[o]; o += h);
      if (TRONG[o] && b[o] === 6 * d) return true;
    }
    for (const [chan, cho] of LUI_MA) if (b[t + cho] === 2 * d && !b[t + chan]) return true;
    return false;
  }
  // Sinh nước cho phe đang đi. an: chỉ nước ăn quân. Mỗi nước là (từ << 8 | tới).
  function sinh(ds, an) {
    let n = 0; const v = ben;
    const them = (tu, toi) => { const q = b[toi]; if (q * v > 0 || q === 8 || q === -8 || (an && !q)) return; ds[n++] = (tu << 8) | toi; };
    for (let tu = 51; tu < 204; tu++) {
      const q = b[tu] * v; if (q <= 0 || !TRONG[tu]) continue;
      if (q === 1 || q === 6) for (const h of THANG) {
        let o = tu + h; for (; TRONG[o] && !b[o]; o += h) if (!an) ds[n++] = (tu << 8) | o;
        if (!TRONG[o]) continue;
        if (q === 1) { them(tu, o); continue; }
        for (o += h; TRONG[o] && !b[o]; o += h); if (TRONG[o]) them(tu, o);
      } else if (q === 2) { for (const [chan, cho] of MA) if (TRONG[tu + cho] && !b[tu + chan]) them(tu, tu + cho); }
      else if (q === 3) { for (const h of CHEO) { const o = tu + 2 * h; if (TRONG[o] && !b[tu + h] && (v > 0 ? o >= 128 : o < 128)) them(tu, o); } }
      else if (q === 4) { for (const h of CHEO) if (CUNG[tu + h]) them(tu, tu + h); }
      else if (q === 5) { for (const h of THANG) if (CUNG[tu + h]) them(tu, tu + h); }
      else if (q === 7) { const t = tu - 16 * v; if (TRONG[t]) them(tu, t); if (v > 0 ? tu < 128 : tu >= 128) for (const h of [-1, 1]) if (TRONG[tu + h]) them(tu, tu + h); }
    }
    return n;
  }
  function di(m) { // trả về quân bị ăn
    const tu = m >> 8, toi = m & 255, q = b[tu], a = b[toi];
    if (a) { diem -= DIEM[a + 8][toi]; h1 ^= Z1[a + 8][toi]; h2 ^= Z2[a + 8][toi]; const k = Math.abs(a); if (k === 1 || k === 2 || k === 6) quan[a > 0 ? 1 : 0]--; }
    diem += DIEM[q + 8][toi] - DIEM[q + 8][tu]; h1 ^= Z1[q + 8][tu] ^ Z1[q + 8][toi]; h2 ^= Z2[q + 8][tu] ^ Z2[q + 8][toi];
    b[toi] = q; b[tu] = 0; if (q === 5) tuong[1] = toi; else if (q === -5) tuong[0] = toi; ben = -ben; return a;
  }
  function lui(m, a) {
    const tu = m >> 8, toi = m & 255, q = b[toi]; ben = -ben; b[tu] = q; b[toi] = a; if (q === 5) tuong[1] = tu; else if (q === -5) tuong[0] = tu;
    diem += DIEM[q + 8][tu] - DIEM[q + 8][toi]; h1 ^= Z1[q + 8][tu] ^ Z1[q + 8][toi]; h2 ^= Z2[q + 8][tu] ^ Z2[q + 8][toi];
    if (a) { diem += DIEM[a + 8][toi]; h1 ^= Z1[a + 8][toi]; h2 ^= Z2[a + 8][toi]; const k = Math.abs(a); if (k === 1 || k === 2 || k === 6) quan[a > 0 ? 1 : 0]++; }
  }
  const dem = () => { if ((++nut & 1023) === 0 && performance.now() > han) throw HET; };
  // Thế này đã gặp trên đường đi chưa. Trả về điểm cho bên đang đi: hoà, hoặc thắng thua nếu một bên chiếu liền tay.
  function lap(ply) {
    let ta = 1, dich = 1; // mọi nước của mình, của địch trong vòng lặp đều là chiếu
    for (let i = cuoi, luot = 0; i > 0 && !DA[i]; i--, luot++) {
      if (!(luot & 1)) { dich &= DC[i]; continue; }
      ta &= DC[i]; if (D1[i - 1] === h1 && D2[i - 1] === h2) return ta === dich ? 0 : ta ? ply - MATE / 2 : MATE / 2 - ply;
    }
    return null;
  }
  // Lấy dần nước điểm cao nhất, khỏi sắp cả danh sách.
  function lay(ds, dc, n, i) { let k = i; for (let j = i + 1; j < n; j++) if (dc[j] > dc[k]) k = j; const m = ds[k]; ds[k] = ds[i]; dc[k] = dc[i]; ds[i] = m; return m; }
  function tinhLang(alpha, beta, ply) { // chỉ xét ăn quân, để khỏi chấm điểm giữa lúc đang đổi quân
    dem(); const dung = diem * ben; if (dung >= beta || ply > 100) return dung; let nhat = dung; if (dung > alpha) alpha = dung;
    const ds = bai[ply], dc = hang[ply], n = sinh(ds, true); for (let i = 0; i < n; i++) dc[i] = GIA[Math.abs(b[ds[i] & 255])] * 16 - GIA[Math.abs(b[ds[i] >> 8])];
    for (let i = 0; i < n; i++) {
      const m = lay(ds, dc, n, i); if (dung + GIA[Math.abs(b[m & 255])] + 160 < alpha) continue;
      const a = di(m); if (biChieu(-ben)) { lui(m, a); continue; } const v = -tinhLang(-beta, -alpha, ply + 1); lui(m, a);
      if (v > nhat) { nhat = v; if (v >= beta) return v; if (v > alpha) alpha = v; }
    }
    return nhat;
  }
  function tim(sau, alpha, beta, ply, boLuot) {
    dem(); if (ply) { const l = lap(ply); if (l !== null) return l; }
    const chieu = biChieu(ben); if (chieu) sau++; if (sau <= 0 || ply > 60) return tinhLang(alpha, beta, ply);
    const kh = (h1 ^ (ben > 0 ? 0 : 0x5bd1e995)) & (CO_BANG - 1), khoa = h2 ^ (ben > 0 ? 0 : 0x2545f491) || 1, a0 = alpha; let nho = 0;
    if (bang.k[kh] === khoa) {
      nho = bang.m[kh]; const v0 = bang.v[kh], v = v0 > MATE - 200 ? v0 - ply : v0 < 200 - MATE ? v0 + ply : v0;
      if (ply && bang.d[kh] >= sau) { const c = bang.c[kh]; if (c === 0 || (c === 1 && v >= beta) || (c === 2 && v <= alpha)) return v; }
    }
    // Bỏ một lượt mà vẫn quá tốt thì khỏi tìm tiếp. Không làm khi còn ít quân lớn, vì lúc đó nhường lượt có khi lại lợi.
    if (tat && boLuot && !chieu && sau > 2 && ply && beta < MATE / 2 && quan[ben > 0 ? 1 : 0] > 1 && diem * ben >= beta) {
      ben = -ben; ghi(false, true); const v = -tim(sau - 3 - (sau > 6 ? 1 : 0), -beta, 1 - beta, ply + 1, false); cuoi--; ben = -ben; if (v >= beta && v < MATE / 2) return v;
    }
    const ds = bai[ply], dc = hang[ply], n = sinh(ds, false), [g1, g2] = giet[ply];
    for (let i = 0; i < n; i++) { const m = ds[i], a = Math.abs(b[m & 255]); dc[i] = m === nho ? 2e9 : a ? 1e9 + GIA[a] * 16 - GIA[Math.abs(b[m >> 8])] : m === g1 ? 9e8 : m === g2 ? 8e8 : su[m]; }
    let nhat = -MATE + ply + 1, nuoc = 0, da = 0; // hết nước đi là thua
    for (let i = 0; i < n; i++) {
      const m = lay(ds, dc, n, i), a = di(m); if (biChieu(-ben)) { lui(m, a); continue; }
      const ep = biChieu(ben); ghi(ep, a); let v;
      if (!da) v = -tim(sau - 1, -beta, -alpha, ply + 1, true);
      else {
        const rut = tat && sau > 2 && da > 3 && !a && !ep && !chieu ? 1 + (da > 12 && sau > 4 ? 1 : 0) + (sau > 6 && da > 6 ? 1 : 0) : 0;
        v = -tim(sau - 1 - rut, -alpha - 1, -alpha, ply + 1, true); if (v > alpha && (rut || v < beta)) v = -tim(sau - 1, -beta, -alpha, ply + 1, true);
      }
      cuoi--; lui(m, a); da++;
      if (v > nhat) {
        nhat = v; nuoc = m; if (v > alpha) alpha = v;
        if (v >= beta) { if (!a) { if (g1 !== m) giet[ply] = [m, g1]; su[m] += sau * sau; if (su[m] > 5e8) su.fill(0); } break; }
      }
    }
    if (Math.abs(nhat) < MATE / 2 - 200 || Math.abs(nhat) > MATE - 200) { bang.k[kh] = khoa; bang.v[kh] = nhat > MATE - 200 ? nhat + ply : nhat < 200 - MATE ? nhat - ply : nhat; bang.m[kh] = nuoc; bang.d[kh] = sau; bang.c[kh] = nhat <= a0 ? 2 : nhat >= beta ? 1 : 0; }
    return nhat;
  }
  // Các thế đã qua trong ván (từ lần ăn quân gần nhất), để biết đi nước nào là lặp lại.
  const nay = s.board.join(), qua = (s.seen || []).map((x) => { const m = x.match(/^(.*,-?\d)(-?1)$/); return [m[1], Number(m[2])]; });
  if (qua.at(-1)?.[0] !== nay) qua.push([nay, ben]);
  const giu = [b.slice(), h1, h2, tuong[0], tuong[1], ben];
  for (const [chu, luot] of qua) {
    b.fill(0); h1 = h2 = 0; chu.split(",").forEach((v, i) => { v = +v; if (!v) return; const o = O(i); b[o] = v; h1 ^= Z1[v + 8][o]; h2 ^= Z2[v + 8][o]; if (Math.abs(v) === 5) tuong[v > 0 ? 1 : 0] = o; });
    ghi(biChieu(luot), false);
  }
  b.set(giu[0]); [, h1, h2, tuong[0], tuong[1], ben] = giu; DA[0] = 1;

  let goc = []; const ds = bai[127], n0 = sinh(ds, false);
  for (let i = 0; i < n0; i++) { const m = ds[i], a = di(m); if (!biChieu(-ben)) goc.push({ m, d: a ? GIA[Math.abs(a)] : 0, xu: xuLap(s, [VE(m >> 8), VE(m & 255)]) }); lui(m, a); }
  if (!goc.length) return null;
  goc.sort((x, y) => y.d - x.d); let kq = null;
  for (let sau = 1; sau <= maxDepth; sau++) {
    let alpha = -MATE, nhat = null;
    try {
      for (const g of goc) {
        const a = di(g.m); let v; ghi(biChieu(ben), a);
        if (g.xu !== null) v = g.xu === 2 ? 0 : g.xu === s.turn ? MATE - 1 : 1 - MATE; // nước làm ván dừng vì lặp thế
        else if (!nhat) v = -tim(sau - 1, -MATE, -alpha, 1, true);
        else { v = -tim(sau - 1, -alpha - 1, -alpha, 1, true); if (v > alpha) v = -tim(sau - 1, -MATE, -alpha, 1, true); }
        cuoi--; lui(g.m, a);
        if (!nhat || v > alpha) { alpha = v; nhat = g; kq = { from: VE(g.m >> 8), to: VE(g.m & 255), score: v, depth: sau }; }
      }
    } catch (e) { if (e !== HET) throw e; break; } // hết giờ giữa chừng: nước tốt nhất của lần sâu trước luôn được xét đầu tiên nên kq vẫn đáng tin
    goc = [nhat, ...goc.filter((g) => g !== nhat)];
    if (Math.abs(alpha) > MATE - 100) break;
  }
  if (kq) kq.nut = nut;
  return kq;
}
