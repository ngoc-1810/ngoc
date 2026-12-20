// All graphics are drawn by code, so the game ships no image files.
import { N, BUILDINGS, UNITS } from './rules.js';

export const TEAM = ['#2f6fd8', '#d4382c', '#3f9a3a', '#e0b52c', '#8a4bc2', '#e2762a', '#1fa3a3', '#93908a', '#d85a9a', '#6c8b2c', '#c9a46a']; // the last one is for animals
const R = 2; // sprites are drawn at double size to stay sharp when zoomed in
const INK = '#2a1c10';

// Tile position to screen position. One tile is a 64 x 32 diamond.
export const iso = (x, y, z = 0) => [(x - y) * 32, (x + y) * 16 - z];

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

export const blit = (g, s, x, y) => g.drawImage(s.c, x - s.ax, y - s.ay, s.w, s.h);

// Is the sprite painted at this point? (x, y relative to its anchor)
export function solid(s, x, y) {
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
    onWall(g, 0.8, 1.9, 2.2, 1.9, len => { g.fillStyle = '#1d120a'; for (const x of [10, 22, 34]) g.fillRect(x, -56, 6, 10); });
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
    onWall(g, 0.3, 1.3, 2.7, 1.3, len => { for (const x of [8, 27, 46, 65]) { g.fillStyle = '#1d120a'; g.fillRect(x, -32, 10, 27); } });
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

export function building(t, o, age = 0) {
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
export function site(w, wet) {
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

export function nature(t, id) {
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
export const FRAMES = 8;

// act: 0 idle, 1 walk, 2 chop, 3 mine, 4 pick or farm, 5 hammer, 6 fight
export function unit(t, o, act, frame, f, task) {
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
export function ground(water) {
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
export function icon(t, o = 0) {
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
