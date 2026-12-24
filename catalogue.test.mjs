import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('Danh mục và các đường dẫn trò chơi hiện có khớp nhau', () => {
  const root = new URL('./', import.meta.url);
  const read = file => readFileSync(new URL(file,root),'utf8');
  let list;
  runInNewContext(read('du-lieu/game.js'), { themMuc: (_,games) => {list = games;} });
  assert.equal(list.length,20);
  for (const item of list) {
    assert.ok(item.nhomGame,item.ten);
    const link = new URL(item.link['Trình duyệt'],root);
    assert.equal(link.protocol,'file:');
    assert.ok(existsSync(link),item.ten);
    for(const photo of [item.anh,...(item.anhThem||[])]) {
      assert.ok(existsSync(new URL('anh/game/'+photo,root)),photo);
    }
  }
});

test('Cài như app và chơi khi mất mạng: file khai báo, biểu tượng, file cất sẵn đều có thật', () => {
  const root = new URL('./', import.meta.url), read = file => readFileSync(new URL(file,root),'utf8');
  const app = JSON.parse(read('manifest.webmanifest'));
  for (const icon of app.icons) assert.ok(existsSync(new URL(icon.src,root)),icon.src);
  assert.ok(read('index.html').includes('manifest.webmanifest'));
  for (const game of ['ban','co-chien','chien-si','loan-chien','dua-xe','linh-thu','phao-may','ky-hiep','ba-vo','vuon-may']) {
    const page = read(`tro-choi/${game}/index.html`), tag = page.match(/giao-dien\/app\.js"(?: data-them="([^"]*)")?/);
    assert.ok(tag,game);
    for (const file of (tag[1] || '').split(' ').filter(Boolean)) assert.ok(existsSync(new URL(`tro-choi/${game}/${file}`,root)),file);
  }
  // Một trang mở bằng nhiều địa chỉ thì chỉ cất một bản; file có ?v= thì giữ nguyên.
  const self = { location: 'https://a.b/tro-choi/ban/sw-coi.js', addEventListener() {} };
  const [khoa, goc] = runInNewContext(read('sw.js') + ';[khoa, goc]', { self, URL });
  assert.equal(goc,'https://a.b/');
  for (const file of ['du-lieu/game.js','anh/logo/logo.svg']) { assert.ok(read('sw.js').includes(file),file); assert.ok(existsSync(new URL(file,root)),file); }
  for (const page of ['?game=vua','index.html?game=tuong&phong=1','#x']) assert.equal(khoa('https://a.b/tro-choi/ban/'+page),'https://a.b/tro-choi/ban/');
  assert.equal(khoa('https://a.b/tro-choi/ban/ui.mjs?v=1'),'https://a.b/tro-choi/ban/ui.mjs?v=1');
});
