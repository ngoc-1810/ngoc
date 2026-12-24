// Nén lưới của dung.py thành một tệp nhị phân mỗi con: node goi.mjs <thư mục tạm> <thư mục ra> <đường dẫn meshoptimizer> [tên...]
// Tệp: 4 byte độ dài phần đầu JSON, phần đầu, rồi các khối nén meshopt. Giải nén ở ../thu.js.
import { readFileSync, writeFileSync, readdirSync, copyFileSync } from "node:fs";
const [, , vao, ra, thuVien, ...ten] = process.argv;
const { MeshoptEncoder: E } = await import(thuVien + "/meshopt_encoder.js");
await E.ready;
for (const t of ten.length ? ten : readdirSync(vao).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5))) {
  const d = JSON.parse(readFileSync(`${vao}/${t}.json`)), khoi = [], lod = [];
  let o = 0;
  const co = Math.max(...d.lod[0].p.map(Math.abs)) / 32767;
  for (const l of d.lod) {
    const f = new Uint32Array(l.f), n = l.p.length / 3, [doi, dung] = E.reorderMesh(f, true, true), V = {}, xep = (m, k, M, kk = k) => { const a = new M(dung * kk); for (let i = 0; i < n; i++) if (doi[i] !== 0xffffffff) for (let j = 0; j < k; j++) a[doi[i] * kk + j] = m(l, i * k + j); return a; };
    V.p = xep((l, i) => Math.round(l.p[i] / co), 3, Int16Array, 4); V.n = xep((l, i) => l.n[i], 3, Int8Array, 4); V.u = xep((l, i) => l.u[i], 2, Uint16Array); V.j = xep((l, i) => l.j[i], 4, Uint8Array); V.w = xep((l, i) => l.w[i], 4, Uint8Array);
    const m = { v: dung, i: f.length, k: [] };
    for (const k of "pnujw") { const b = new Uint8Array(V[k].buffer), z = E.encodeVertexBuffer(b, dung, b.length / dung); m.k.push([o, z.length, b.length / dung]); khoi.push(z); o += z.length; }
    const z = E.encodeIndexBuffer(new Uint8Array(new Uint16Array(f).buffer), f.length, 2); m.k.push([o, z.length, 2]); khoi.push(z); o += z.length;
    if (dung > 65535) throw new Error("quá nhiều đỉnh");
    lod.push(m);
  }
  let dau = Buffer.from(JSON.stringify({ co, noi: d.noi, coVay: d.co, dai: +({ raptor: 0.013, "than-lan-bay": 0, huou: 0.013 }[d.ten] ?? 0.028 * Math.cbrt(Math.max(...d.xuong.map((x) => x[2][1])))).toFixed(4), da: d.da, xuong: d.xuong.map(([a, b, p]) => [a, b, p.map((x) => +x.toFixed(4))]), lod }));
  dau = Buffer.concat([dau, Buffer.alloc((4 - (dau.length % 4)) % 4, 32)]);
  const c = Buffer.alloc(4); c.writeUInt32LE(dau.length);
  writeFileSync(`${ra}/${t}.bin`, Buffer.concat([c, dau, ...khoi]));
  for (const x of ["", "-n"]) copyFileSync(`${vao}/${t}${x}.webp`, `${ra}/${t}${x}.webp`);
  console.log(t, lod.map((l) => l.i / 3 + "/" + l.v).join(" "), Math.round((o + dau.length) / 1024) + " KB");
}
