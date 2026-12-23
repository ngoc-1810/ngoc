// Máy cờ úp: alpha-beta đào sâu dần, có bảng nhớ thế cờ, bỏ lượt thử, rút độ sâu cho nước ít hứa hẹn (cùng cách với co-tuong.mjs).
// Nước lật quân ở gốc tính trung bình theo các quân còn có thể ra; lật sâu trong cây thì coi là quân giá trung bình chưa đi được.
import { GIA, LAT, biChieu as chieuBan, lapThe, tuiUp } from "./co-up.mjs";

const MATE = 1e6, TRAN = 3000, HET = Symbol("hết giờ"); // TRAN: chặn điểm chiếu hết khi lấy trung bình, để 1/15 cơ may không lấn át hết
// Bàn 16×16 có viền: ô (x, y) nằm ở (y + 3) * 16 + x + 3. Mã quân cộng 17 để làm chỉ số bảng.
const O = (i) => (((i / 9) | 0) + 3) * 16 + (i % 9) + 3, VE = (o) => ((o >> 4) - 3) * 9 + (o & 15) - 3;
const TRONG = new Uint8Array(256), CUNG = new Uint8Array(256);
for (let i = 0; i < 90; i++) { const x = i % 9, y = (i / 9) | 0; TRONG[O(i)] = 1; if (x > 2 && x < 6 && (y < 3 || y > 6)) CUNG[O(i)] = 1; }
const THANG = [-16, -1, 1, 16], CHEO = [-17, -15, 15, 17];
const MA = [[-16, -33], [-16, -31], [16, 31], [16, 33], [-1, -18], [-1, 14], [1, -14], [1, 18]]; // [chân bị cản, chỗ tới]
const LUI_MA = [[-17, -33], [-15, -31], [15, 31], [17, 33], [-17, -18], [15, 14], [-15, -14], [17, 18]]; // nhìn ngược từ tướng
let hat = 20261223; const so = () => { hat ^= hat << 13; hat ^= hat >>> 17; hat ^= hat << 5; return hat; };
const Z1 = Array.from({ length: 35 }, () => Int32Array.from({ length: 256 }, so)), Z2 = Array.from({ length: 35 }, () => Int32Array.from({ length: 256 }, so));
const CO_BANG = 1 << 19; let bang = null; // bảng nhớ dùng lại vùng nhớ giữa các lượt
const loai = (v) => { const a = v < 0 ? -v : v; return a > 10 ? a - 10 : a; }; // cách đi của quân, quân úp đi theo ô đang đứng
const LON = [0, 1, 1, 0, 0, 0, 1, 0, 0, 0];

export function upAI(s, list, ms, maxDepth = 30) {
  const han = performance.now() + ms, ta = s.turn ? -1 : 1, b = new Int8Array(256), tui = tuiUp(s, ta), tuiDich = tuiUp(s, -ta), tong = tui.reduce((a, k) => a + k, 0);
  const tb = (t) => { const n = t.reduce((a, k) => a + k, 0); return n ? t.reduce((a, k, i) => a + k * GIA[i], 0) / n : 0; }, tbTa = tb(tui), tbDich = tb(tuiDich);
  const giaTri = (v) => { const a = Math.abs(v), t = v * ta > 0 ? tbTa : tbDich; return a < LAT ? GIA[a] : a === LAT ? t : t * 0.92; }; // giữ quân úp mãi thì phí, lật ra lời hơn chút
  const GT = new Int16Array(35), DIEM = Array.from({ length: 35 }, () => new Int16Array(256)); // DIEM[quân + 17][ô]: điểm nhìn từ phe đỏ
  for (let v = -17; v <= 17; v++) {
    const q = Math.abs(v), cua = Math.sign(v); if (!v || q === 8 || q === 10) continue;
    GT[v + 17] = q === 5 ? 10000 : giaTri(v);
    for (let i = 0; i < 90; i++) {
      const y = cua === 1 ? 9 - ((i / 9) | 0) : (i / 9) | 0, x = Math.abs((i % 9) - 4); let k = q === 5 ? -y * 15 : giaTri(v); // y: đã tiến mấy hàng
      if (q === 7) k += y > 4 ? (y > 8 ? 30 : 70 + (y - 5) * 15 - x * 8) : 0;
      else if (q === 1 || q === 2 || q === 6) k += (y > 0 ? 18 : 0) + (4 - x) * 3 + (q !== 6 && y > 4 ? 15 : 0);
      else if (q === 3 || q === 4) k += y > 4 ? 30 - x * 3 : 0;
      DIEM[v + 17][O(i)] = k * cua;
    }
  }
  let ben = ta, diem = 0, h1 = 0, h2 = 0, nut = 0; const tuong = [0, 0], quan = [0, 0]; // [đen, đỏ]. quan: số xe, mã, pháo (kể cả đang úp) để biết khi nào được bỏ lượt thử
  const doi = (v, o, k) => { diem += DIEM[v + 17][o] * k; h1 ^= Z1[v + 17][o]; h2 ^= Z2[v + 17][o]; if (LON[loai(v)]) quan[v > 0 ? 1 : 0] += k; };
  s.board.forEach((v, i) => { if (!v) return; const o = O(i); b[o] = v; doi(v, o, 1); if (Math.abs(v) === 5) tuong[v > 0 ? 1 : 0] = o; });
  bang ||= { k: new Int32Array(CO_BANG), v: new Int32Array(CO_BANG), m: new Uint16Array(CO_BANG), d: new Int8Array(CO_BANG), c: new Uint8Array(CO_BANG) };
  bang.k.fill(0);
  const su = new Int32Array(65536), giet = Array.from({ length: 128 }, () => [0, 0]), bai = Array.from({ length: 128 }, () => new Int32Array(200)), hang = Array.from({ length: 128 }, () => new Int32Array(200));
  // Đường đã đi: mã băm, nước dẫn tới có chiếu không, có ăn hay lật quân không (đã ăn, lật thì thế cũ không lặp lại được).
  const D1 = new Int32Array(900), D2 = new Int32Array(900), DC = new Uint8Array(900), DA = new Uint8Array(900); let cuoi = -1;
  const ghi = (chieu, an) => { D1[++cuoi] = h1; D2[cuoi] = h2; DC[cuoi] = chieu ? 1 : 0; DA[cuoi] = an ? 1 : 0; };

  function biChieu(v) { // tướng phe v có đang bị ăn không
    const t = tuong[v > 0 ? 1 : 0], c = (o) => { const q = b[o]; return q * v < 0 ? loai(q) : 0; };
    for (const h of THANG) {
      let o = t + h; while (TRONG[o] && !b[o]) o += h;
      if (!TRONG[o]) continue;
      const q = c(o);
      if (q === 1 || (q === 5 && (h === 16 || h === -16)) || (q === 7 && o === t + h && h !== (v > 0 ? 16 : -16))) return true;
      for (o += h; TRONG[o] && !b[o]; o += h);
      if (TRONG[o] && c(o) === 6) return true;
    }
    for (const h of CHEO) if (b[t + h] * v === -4 || (!b[t + h] && c(t + 2 * h) === 3)) return true;
    for (const [chan, cho] of LUI_MA) if (!b[t + chan] && c(t + cho) === 2) return true;
    return false;
  }
  function sinh(ds, an) { // mỗi nước là (từ << 8 | tới). an: chỉ nước ăn quân
    let n = 0; const v = ben;
    const them = (tu, toi) => { if (!TRONG[toi]) return; const q = b[toi]; if (q * v > 0 || (an && !q)) return; ds[n++] = (tu << 8) | toi; };
    for (let tu = 51; tu < 204; tu++) {
      const w = b[tu] * v; if (w <= 0 || w === LAT) continue;
      const q = w > 10 ? w - 10 : w;
      if (q === 1 || q === 6) for (const h of THANG) {
        let o = tu + h; for (; TRONG[o] && !b[o]; o += h) if (!an) ds[n++] = (tu << 8) | o;
        if (!TRONG[o]) continue;
        if (q === 1) { them(tu, o); continue; }
        for (o += h; TRONG[o] && !b[o]; o += h); them(tu, o);
      } else if (q === 2) { for (const [chan, cho] of MA) if (!b[tu + chan]) them(tu, tu + cho); }
      else if (q === 3) { for (const h of CHEO) if (!b[tu + h]) them(tu, tu + 2 * h); }
      else if (q === 4) { for (const h of CHEO) if (w < 10 || CUNG[tu + h]) them(tu, tu + h); }
      else if (q === 5) { for (const h of THANG) if (CUNG[tu + h]) them(tu, tu + h); }
      else { them(tu, tu - 16 * v); if (v > 0 ? tu < 128 : tu >= 128) { them(tu, tu - 1); them(tu, tu + 1); } }
    }
    return n;
  }
  // moi: quân đặt xuống ô tới. Quân úp đi sâu trong cây thì thành LAT.
  function di(m, moi) { const tu = m >> 8, toi = m & 255, q = b[tu], a = b[toi]; if (a) doi(a, toi, -1); doi(q, tu, -1); doi(moi, toi, 1); b[toi] = moi; b[tu] = 0; if (q === 5 * ben) tuong[ben > 0 ? 1 : 0] = toi; ben = -ben; return a; }
  function lui(m, q, a) { const tu = m >> 8, toi = m & 255; doi(b[toi], toi, -1); doi(q, tu, 1); if (a) doi(a, toi, 1); b[tu] = q; b[toi] = a; ben = -ben; if (q === 5 * ben) tuong[ben > 0 ? 1 : 0] = tu; }
  const raGi = (q) => (q > 10 ? LAT : q < -10 ? -LAT : q);
  const dem = () => { if ((++nut & 1023) === 0 && performance.now() > han) throw HET; };
  function lap(ply) { // thế đã gặp: hoà, hoặc thắng thua nếu một bên chiếu liền tay
    let minh = 1, dich = 1;
    for (let i = cuoi, luot = 0; i > 0 && !DA[i]; i--, luot++) {
      if (!(luot & 1)) { dich &= DC[i]; continue; }
      minh &= DC[i]; if (D1[i - 1] === h1 && D2[i - 1] === h2) return minh === dich ? 0 : minh ? ply - MATE / 2 : MATE / 2 - ply;
    }
    return null;
  }
  function lay(ds, dc, n, i) { let k = i; for (let j = i + 1; j < n; j++) if (dc[j] > dc[k]) k = j; const m = ds[k]; ds[k] = ds[i]; dc[k] = dc[i]; ds[i] = m; return m; }
  const doiQuan = (m) => GT[b[m & 255] + 17] * 16 - GT[b[m >> 8] + 17];
  function tinhLang(alpha, beta, ply) { // chỉ xét ăn quân
    dem(); const dung = diem * ben; if (dung >= beta || ply > 100) return dung; let nhat = dung; if (dung > alpha) alpha = dung;
    const ds = bai[ply], dc = hang[ply], n = sinh(ds, true); for (let i = 0; i < n; i++) dc[i] = doiQuan(ds[i]);
    for (let i = 0; i < n; i++) {
      const m = lay(ds, dc, n, i); if (dung + GT[b[m & 255] + 17] + 160 < alpha) continue;
      const q = b[m >> 8], a = di(m, raGi(q)); if (biChieu(-ben)) { lui(m, q, a); continue; }
      const v = -tinhLang(-beta, -alpha, ply + 1); lui(m, q, a);
      if (v > nhat) { nhat = v; if (v >= beta) return v; if (v > alpha) alpha = v; }
    }
    return nhat;
  }
  function tim(sau, alpha, beta, ply, boLuot) {
    dem(); const l = lap(ply); if (l !== null) return l;
    const chieu = biChieu(ben); if (chieu) sau++; if (sau <= 0 || ply > 60) return tinhLang(alpha, beta, ply);
    const kh = (h1 ^ (ben > 0 ? 0 : 0x5bd1e995)) & (CO_BANG - 1), khoa = h2 ^ (ben > 0 ? 0 : 0x2545f491) || 1, a0 = alpha; let nho = 0;
    if (bang.k[kh] === khoa) {
      nho = bang.m[kh]; const v0 = bang.v[kh], v = v0 > MATE - 200 ? v0 - ply : v0 < 200 - MATE ? v0 + ply : v0, c = bang.c[kh];
      if (bang.d[kh] >= sau && (c === 0 || (c === 1 && v >= beta) || (c === 2 && v <= alpha))) return v;
    }
    if (boLuot && !chieu && sau > 2 && beta < MATE / 2 && quan[ben > 0 ? 1 : 0] > 1 && diem * ben >= beta) {
      ben = -ben; ghi(false, true); const v = -tim(sau - 3 - (sau > 6 ? 1 : 0), -beta, 1 - beta, ply + 1, false); cuoi--; ben = -ben; if (v >= beta && v < MATE / 2) return v;
    }
    const ds = bai[ply], dc = hang[ply], n = sinh(ds, false), [g1, g2] = giet[ply];
    for (let i = 0; i < n; i++) { const m = ds[i]; dc[i] = m === nho ? 2e9 : b[m & 255] ? 1e9 + doiQuan(m) : m === g1 ? 9e8 : m === g2 ? 8e8 : su[m]; }
    let nhat = -MATE + ply + 1, nuoc = 0, da = 0; // hết nước đi là thua
    for (let i = 0; i < n; i++) {
      const m = lay(ds, dc, n, i), q = b[m >> 8], a = di(m, raGi(q)); if (biChieu(-ben)) { lui(m, q, a); continue; }
      const ep = biChieu(ben); ghi(ep, a || q > 10 || q < -10); let v;
      if (!da) v = -tim(sau - 1, -beta, -alpha, ply + 1, true);
      else {
        const rut = sau > 2 && da > 3 && !a && !ep && !chieu ? 1 + (da > 12 && sau > 4 ? 1 : 0) + (sau > 6 && da > 6 ? 1 : 0) : 0;
        v = -tim(sau - 1 - rut, -alpha - 1, -alpha, ply + 1, true); if (v > alpha && (rut || v < beta)) v = -tim(sau - 1, -beta, -alpha, ply + 1, true);
      }
      cuoi--; lui(m, q, a); da++;
      if (v > nhat) {
        nhat = v; nuoc = m; if (v > alpha) alpha = v;
        if (v >= beta) { if (!a) { if (g1 !== m) giet[ply] = [m, g1]; su[m] += sau * sau; if (su[m] > 5e8) su.fill(0); } break; }
      }
    }
    if (Math.abs(nhat) < MATE / 2 - 200 || Math.abs(nhat) > MATE - 200) { bang.k[kh] = khoa; bang.v[kh] = nhat > MATE - 200 ? nhat + ply : nhat < 200 - MATE ? nhat - ply : nhat; bang.m[kh] = nuoc; bang.d[kh] = sau; bang.c[kh] = nhat <= a0 ? 2 : nhat >= beta ? 1 : 0; }
    return nhat;
  }
  // Các thế đã qua từ lần ăn, lật gần nhất, để biết nước nào là lặp lại.
  const nay = s.board.join(), qua = (s.seen || []).map((x) => { const m = x.match(/^(.*,-?\d+)(-?1)$/); return [m[1], Number(m[2])]; });
  if (qua.at(-1)?.[0] !== nay) qua.push([nay, ben]);
  for (const [chu, luot] of qua) {
    const ban = chu.split(",").map(Number), g1 = h1, g2 = h2; h1 = h2 = 0; ban.forEach((v, i) => { if (v) { h1 ^= Z1[v + 17][O(i)]; h2 ^= Z2[v + 17][O(i)]; } });
    ghi(chieuBan(ban, luot), false); h1 = g1; h2 = g2;
  }
  DA[0] = 1;

  let goc = list.map((l, index) => {
    const [i, j] = l, up = s.board[i] * ta > 10, c = s.board.slice(); c[j] = c[i]; c[i] = 0;
    return { m: (O(i) << 8) | O(j), index, up, d: l[2] + Math.random() * 0.01, xu: up ? null : lapThe(s, c, s.turn, chieuBan(c, -ta)).win }; // xu: nước làm ván dừng vì lặp thế
  }).sort((x, y) => y.d - x.d), kq = null;
  const giu = [b.slice(), diem, h1, h2, ...tuong, ...quan, cuoi];
  for (let sau = 1; sau <= maxDepth && goc.length; sau++) {
    let alpha = -MATE;
    try {
      for (const g of goc) {
        const q = b[g.m >> 8], thu = (v, al, be) => { const a = di(g.m, v * ta); ghi(biChieu(ben), a || g.up); const r = -tim(sau - 1, -be, -al, 1, true); cuoi--; lui(g.m, q, a); return r; };
        if (g.xu !== null) g.r = g.xu === 2 ? 0 : g.xu === s.turn ? MATE - 1 : 1 - MATE;
        else if (!g.up) { g.r = alpha > -MATE ? thu(q * ta, alpha, alpha + 1) : MATE; if (g.r > alpha) g.r = thu(q * ta, alpha, MATE); }
        else {
          g.r = thu(LAT, alpha - 251, alpha - 250); // kém xa nước tốt nhất thì khỏi tính từng mặt
          if (g.r > alpha - 251) { g.r = 0; for (let k = 1; k < 8; k++) if (tui[k]) g.r += Math.max(-TRAN, Math.min(TRAN, thu(k, -MATE, MATE))) * tui[k] / tong; }
        }
        if (g.r > alpha) alpha = g.r;
      }
    } catch (e) { if (e !== HET) throw e; b.set(giu[0]); [, diem, h1, h2, tuong[0], tuong[1], quan[0], quan[1], cuoi] = giu; ben = ta; break; }
    goc.sort((x, y) => y.r - x.r);
    kq = { index: goc[0].index, score: goc[0].r, depth: sau, nut };
    if (Math.abs(kq.score) > MATE - 100) break;
    if (sau === 4) goc = goc.slice(0, 16); // sâu hơn thì chỉ xét các nước đứng đầu
  }
  return kq;
}
