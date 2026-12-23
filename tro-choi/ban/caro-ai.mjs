// Máy caro. Mỗi ô trống nhớ sẵn: nếu đặt quân vào đây thì mỗi hướng thành thế gì (tứ, tam mở, nhị mở…), của cả hai bên. Đặt hay nhấc một quân
// chỉ phải sửa các ô cách nó tối đa 5 ô. Nhờ vậy tìm được sâu: alpha-beta có bảng nhớ thế, ở lá thử tiếp chuỗi tứ (liên tục tạo 4 quân bắt đối thủ chặn).
const HET = Symbol("hết giờ"), THANG = 1e6, MU = [1, 3, 9, 27, 81, 243, 729, 2187, 6561, 19683];
// Thế của một hướng, từ yếu tới mạnh.
const KHONG = 0, DON = 1, NHI = 2, NHI_MO = 3, TAM = 4, TAM_MO = 5, TU = 6, TU_MO = 7, NAM = 8;
// Điểm của từng thế ở 16 bit thấp, số lần có thế mạnh ở các bit cao; cộng bốn hướng lại là biết ngay ô đó tạo được gì.
const GOI = [0, 2, 6, 16, 22, 60, 90, 300, 900].map((d, k) => d + (k === TAM_MO ? 1 << 16 : k === TU ? 1 << 19 : k === TU_MO ? 1 << 22 : k === NAM ? 1 << 25 : 0));
const coNam = (g) => g >= 1 << 25, coTu = (g) => g >= 1 << 19, tuDoi = (g) => g >= 1 << 20; // tuDoi: tứ mở, hoặc hai tứ một lúc

// Bảng tra: 10 ô quanh ô giữa (5 ô mỗi phía), mỗi ô 0 trống, 1 quân mình, 2 quân kia hoặc mép bàn. Dãy nhiều quân hơn có số lớn hơn nên tính từ số lớn về.
const bangThe = {};
function bang(chan) {
  if (bangThe[chan]) return bangThe[chan];
  const T = new Uint8Array(59049), w = new Uint8Array(11);
  for (let ma = 59048; ma >= 0; ma--) {
    let m = ma; for (let k = 0; k < 10; k++) { w[k < 5 ? k : k + 1] = m % 3; m = (m / 3) | 0; }
    w[5] = 1; let a = 5, b = 5; while (a > 0 && w[a - 1] === 1) a--; while (b < 10 && w[b + 1] === 1) b++;
    if (b - a >= 4 && !(chan && w[a - 1] === 2 && w[b + 1] === 2)) { T[ma] = NAM; continue; }
    let cao = 0; for (let k = 0; k < 10; k++) if (!w[k < 5 ? k : k + 1]) cao = Math.max(cao, T[ma + MU[k]]);
    if (cao === NAM) { // tứ mở: đối thủ đặt vào bất cứ đâu thì vẫn còn chỗ thành năm
      let mo = true; for (let k = 0; mo && k < 10; k++) if (!w[k < 5 ? k : k + 1]) { const t = T[ma + 2 * MU[k]]; mo = t === TU || t === TU_MO; } T[ma] = mo ? TU_MO : TU;
    } else T[ma] = cao >= TU ? cao - 2 : cao === TAM_MO ? NHI_MO : cao === TAM ? NHI : cao === NHI_MO ? DON : KHONG;
  }
  return (bangThe[chan] = T);
}

// Bảng nhớ thế đã xét, dùng chung giữa các lần gọi để khỏi xin bộ nhớ lại.
const GIAM = Int8Array.from({ length: 64 }, (_, k) => (k > 12 ? 4 : k > 7 ? 3 : k > 5 ? 2 : 1)); // nước xếp càng sau thì xét càng nông trước, thấy hay mới xét kỹ lại
const CO = 1 << 19; let nho = null, doi = 0;
const ngauNhien = ((x) => () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return x | 0; })(0x2f6e2b1);
const Z = Int32Array.from({ length: 2 * 2 * 625 }, ngauNhien);

export function caroAI(s, ms, maxDepth) {
  const n = Math.sqrt(s.cells.length), T = bang(s.opt?.chan === "1" ? 1 : 0), W = n + 10, N = W * W, HUONG = [1, W, W + 1, W - 1], het = performance.now() + ms;
  nho ??= { k: new Int32Array(CO), v: new Int32Array(CO), d: new Int32Array(CO), m: new Int16Array(CO) }; doi = (doi + 1) & 127; nho.k.fill(0);
  const q = new Int8Array(N).fill(3), ma = new Uint16Array(N * 8), the = new Uint8Array(N * 8), g = [new Int32Array(N), new Int32Array(N)], tong = [0, 0], nam = [0, 0], tu2 = [0, 0], o = []; let h1 = 0, h2 = 0, nut = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const i = (r + 5) * W + c + 5; q[i] = 0; o.push(i); }
  const dem = (b, x, d) => { tong[b] += d * (x & 0xffff); if (coNam(x)) nam[b] += d; if (tuDoi(x)) tu2[b] += d; };
  for (const i of o) for (let b = 0; b < 2; b++) { let x = 0; for (let d = 0; d < 4; d++) { let m = 0; for (let k = 1; k <= 5; k++) { if (q[i - k * HUONG[d]]) m += 2 * MU[5 - k]; if (q[i + k * HUONG[d]]) m += 2 * MU[4 + k]; } const j = (b * 4 + d) * N + i; ma[j] = m; x += GOI[(the[j] = T[m])]; } g[b][i] = x; dem(b, x, 1); }
  // Đặt (dau = 1) hoặc nhấc (dau = −1) quân bên v ở ô i.
  function dat(i, v, dau) {
    h1 ^= Z[v * 625 + i]; h2 ^= Z[1250 + v * 625 + i];
    if (dau > 0) { q[i] = v + 1; dem(0, g[0][i], -1); dem(1, g[1][i], -1); }
    for (let d = 0; d < 4; d++) for (let p = -5; p <= 5; p++) {
      if (!p) continue; const j = i + p * HUONG[d], x = q[j]; if (x === 3) continue; const mu = dau * MU[p < 0 ? 4 - p : 5 - p]; // ô i nằm phía ngược lại khi nhìn từ j
      for (let b = 0; b < 2; b++) { const c = (b * 4 + d) * N + j; ma[c] += b === v ? mu : 2 * mu; if (x) continue; const t = T[ma[c]], cu = the[c]; if (t !== cu) { const g0 = g[b][j], g1 = g0 + GOI[t] - GOI[cu]; the[c] = t; g[b][j] = g1; dem(b, g0, -1); dem(b, g1, 1); } }
    }
    if (dau < 0) { q[i] = 0; for (let b = 0; b < 2; b++) { let x = 0; for (let d = 0; d < 4; d++) { const c = (b * 4 + d) * N + i; x += GOI[(the[c] = T[ma[c]])]; } g[b][i] = x; dem(b, x, 1); } }
  }
  s.cells.forEach((x, k) => { if (x) dat(o[k], x > 0 ? 0 : 1, 1); });
  const ra = (i, score, depth) => ({ i: ((i / W) | 0) * n - 5 * n + (i % W) - 5, score, depth, nut }), oNam = (b, tru = -1) => { for (const i of o) if (i !== tru && !q[i] && coNam(g[b][i])) return i; return -1; };
  const tick = () => { if ((++nut & 255) === 0 && performance.now() > het) throw HET; };

  // Chuỗi tứ của bên v: trả về nước đầu tiên của chuỗi thắng, 0 nếu không có. Vào hàm thì v chưa thắng ngay được.
  function chuoiTu(v, sau) {
    tick(); const b = 1 - v, ep = nam[b] ? oNam(b) : 0; if (nam[b] > 1) return 0;
    if (tu2[v] && !ep) for (const i of o) if (!q[i] && tuDoi(g[v][i])) return i;
    if (sau <= 0) return 0;
    for (const i of o) {
      if (q[i] || !coTu(g[v][i]) || (ep && i !== ep)) continue; dat(i, v, 1); let thang = false;
      if (!nam[b]) { if (nam[v] > 1) thang = true; else if (nam[v]) { const c = oNam(v); dat(c, b, 1); thang = nam[v] > 0 || chuoiTu(v, sau - 1) > 0; dat(c, b, -1); } }
      dat(i, v, -1); if (thang) return i;
    }
    return 0;
  }
  const xep = new Int32Array(40 * N);
  function tim(v, sau, al, be, xa) {
    tick(); const b = 1 - v; if (nam[v]) return THANG - xa - 1; if (nam[b] > 1) return -THANG + xa + 2; if (xa > 38) return 0;
    if (nam[b]) { const i = oNam(b); dat(i, v, 1); let r; try { r = -tim(b, sau, -be, -al, xa + 1); } finally { dat(i, v, -1); } return r; }
    if (tu2[v]) return THANG - xa - 3;
    const k = h1 & (CO - 1), khoa = (h2 ^ v) | 1; let dau = 0;
    if (nho.k[k] === khoa) { dau = nho.m[k]; const D = nho.d[k], loai = D & 3; if (D >> 2 >= sau) { let x = nho.v[k]; if (x > THANG - 500) x -= xa; else if (x < 500 - THANG) x += xa; if (loai === 0 || (loai === 1 && x >= be) || (loai === 2 && x <= al)) return x; } }
    if (sau <= 0) { const x = chuoiTu(v, 10) ? THANG - 5 : tong[v] - tong[b] + (tong[v] >> 3) + 30; nho.k[k] = khoa; nho.m[k] = dau; nho.d[k] = 0; nho.v[k] = x; return x > THANG - 500 ? x - xa : x; }
    // Đối thủ đang có tam mở (nước sau thành tứ mở): chỉ xét nước chặn hoặc nước tự tạo tứ.
    const cho = tu2[b] > 0, dauO = xa * N; let sl = 0;
    if (cho) { const c = chuoiTu(v, 8); if (c) return THANG - xa - 5; }
    for (const i of o) { if (q[i]) continue; const x = g[v][i], y = g[b][i]; if (cho ? !coTu(x) && !coTu(y) : !(x | y)) continue; xep[dauO + sl++] = ((i === dau ? 1 << 20 : Math.min(1 << 18, 2 * (x & 0xffff) + (y & 0xffff) + (coTu(x) ? 60 : 0))) << 10) | i; }
    if (!sl) return 0; const ds = xep.subarray(dauO, dauO + sl).sort(), het_ = Math.max(0, sl - (cho ? 40 : sau > 5 ? 22 : 16)); let tot = -THANG, nuoc = 0; const al0 = al;
    for (let k2 = sl - 1, thu = 0; k2 >= het_; k2--, thu++) {
      const i = ds[k2] & 1023; dat(i, v, 1); let r;
      try {
        const giam = !cho && sau > 2 && thu > 2 && !nam[v] ? Math.min(sau - 2, GIAM[thu]) : 0;
        if (!thu) r = -tim(b, sau - 1, -be, -al, xa + 1); else { r = -tim(b, sau - 1 - giam, -al - 1, -al, xa + 1); if (r > al && giam) r = -tim(b, sau - 1, -al - 1, -al, xa + 1); if (r > al && r < be) r = -tim(b, sau - 1, -be, -al, xa + 1); }
      } finally { dat(i, v, -1); }
      if (r > tot) { tot = r; nuoc = i; } if (r > al) al = r; if (al >= be) break;
    }
    nho.k[k] = khoa; nho.m[k] = nuoc; nho.d[k] = (sau << 2) | (tot >= be ? 1 : tot <= al0 ? 2 : 0); nho.v[k] = tot > THANG - 500 ? tot + xa : tot < 500 - THANG ? tot - xa : tot; return tot;
  }

  const v = s.turn ? 1 : 0, b = 1 - v; if (!s.cells.some(Boolean)) return ra(o[((n * n) >> 1) + (n % 2 ? 0 : n / 2)], 0, 1);
  const co = o.filter((i) => q[i]); if (co.length === 1) { const k = o.indexOf(co[0]), x = k % n, y = (k / n) | 0; return ra(co[0] + (x < n / 2 ? 1 : -1) + (y < n / 2 ? W : -W), 0, 1); } // đi thứ hai: đặt chéo sát quân đầu, thế đỡ tốt nhất
  if (nam[v]) return ra(oNam(v), THANG, 1); if (nam[b]) return ra(oNam(b), nam[b] > 1 ? -THANG : 0, 1);
  let goc = o.filter((i) => !q[i]).map((i) => [2 * (g[v][i] & 0xffff) + (g[b][i] & 0xffff), i]).sort((x, y) => y[0] - x[0]).map((x) => x[1]).slice(0, 45), kq = [goc[0], 0, 0];
  try {
    if (maxDepth > 2) { const i = chuoiTu(v, 16); if (i) return ra(i, THANG, 16); }
    for (let sau = 1; sau <= maxDepth; sau++) {
      let al = -THANG, tot = goc[0]; const diem = new Map();
      for (const [t, i] of goc.entries()) { dat(i, v, 1); let r; try { r = t ? -tim(b, sau - 1, -al - 1, -al, 1) : -tim(b, sau - 1, -THANG, THANG, 1); if (t && r > al) r = -tim(b, sau - 1, -THANG, -al, 1); } finally { dat(i, v, -1); } diem.set(i, r); if (r > al) { al = r; tot = i; if (sau > 1 && t) kq = [i, r, sau]; } }
      kq = [tot, al, sau]; if (Math.abs(al) > THANG - 500) break; goc = [tot, ...goc.filter((i) => i !== tot)];
    }
  } catch (e) { if (e !== HET) throw e; }
  return ra(...kq);
}
