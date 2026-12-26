import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { taoBanOffline } from './tao-ban-offline.mjs';

const dir = fileURLToPath(new URL('.', import.meta.url));
const compare = (name, make) => {
  const work = mkdtempSync(join(tmpdir(), 'co-chien-offline-'));
  try {
    for (const f of ['rules', 'ai', 'sim', 'rooms', 'art', 'local', 'client', 'may-chu']) {
      cpSync(join(dir, f + '.js'), join(work, f + '.js'));
    }
    const p = join(work, name + '.js');
    writeFileSync(p, make(readFileSync(p, 'utf8')));
    return taoBanOffline(work);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
};

test('the committed offline bundle is byte-for-byte generated from the current modules', () => {
  const out = taoBanOffline();
  assert.equal(out, readFileSync(join(dir, 'mot-file.js'), 'utf8'));
  assert.match(out, /const __cc_may_chu = \{ SERVER: '' \}/);
  assert.match(out, /let N = 72;/);
  assert.match(out, /__cc_localPromise \?\?=/);
  assert.doesNotMatch(out, /\bimport\s*\(/);
});

test('rebuild incorporates authoritative gameplay changes', () => {
  const out = compare('rules', s => s.replace('export let N = 72;', 'export let N = 73;'));
  assert.match(out, /let N = 73;/);
  assert.notEqual(out, taoBanOffline());
});

test('unsupported module syntax and unknown exports fail without generating silently', () => {
  assert.throws(() => compare('ai', s => s + "\nimport './oops.js';\n"), /unsupported module syntax/);
  assert.throws(() => compare('ai', s => "import { Unknown } from './rules.js';\n" + s), /missing import/);
  assert.throws(() => compare('client', s => s.replace("import('./local.js')", 'null')), /expected exactly one lazy import/);
});
test('lệnh tuDanh: máy đánh hộ người chơi, tắt đi thì thôi', async () => {
  const { Game } = await import('./sim.js'), { LENH } = await import('./rooms.js');
  const choi = on => {
    const g = new Game({ players: [{ team: 0 }, { team: 1 }], seed: 7 });
    if (on) g.command(0, { c: 'tuDanh', on: true });
    for (let i = 0; i < 900; i++) g.step();
    return [0, 1].map(p => [...g.units.values()].filter(u => u.o === p && u.t === 'villager').length + [...g.blds.values()].filter(b => b.o === p).length);
  };
  const [ho, minh] = choi(true), [khong] = choi(false);
  assert.ok(ho > minh && ho > khong, `${ho} ${minh} ${khong}`);
  assert.ok(!LENH || [...LENH].includes('tuDanh'));
});
