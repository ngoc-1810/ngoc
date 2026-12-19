import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('Danh mục và các đường dẫn trò chơi hiện có khớp nhau', () => {
  const root = new URL('./', import.meta.url);
  const read = file => readFileSync(new URL(file,root),'utf8');
  let list;
  runInNewContext(read('du-lieu/game.js'), { themMuc: (_,games) => {list = games;} });
  assert.equal(list.length,10);
  const wrapper = read('tro-choi/choi.html');
  const ids = [...wrapper.matchAll(/\["([a-z]+)",\s*\["[^"]+",\s*"https:/g)].map(m=>m[1]).sort();
  const linked = [];
  for (const item of list) {
    assert.ok(item.nhomGame,item.ten);
    const link = new URL(item.link['Trình duyệt'],root);
    assert.equal(link.protocol,'file:');
    assert.ok(existsSync(link),item.ten);
    if (link.pathname.endsWith('/choi.html')) linked.push(link.searchParams.get('game'));
    for(const photo of [item.anh,...(item.anhThem||[])]) {
      assert.ok(existsSync(new URL('anh/game/'+photo,root)),photo);
    }
  }
  assert.deepEqual(linked.sort(),ids);
  assert.deepEqual(ids,['hexgl','tower']);
});
