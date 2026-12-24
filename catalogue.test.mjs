import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('Danh mục và các đường dẫn trò chơi hiện có khớp nhau', () => {
  const root = new URL('./', import.meta.url);
  const read = file => readFileSync(new URL(file,root),'utf8');
  let ten; const list = [];
  runInNewContext(read('du-lieu/game.js'), { themMuc: (_,games) => {ten = games;} });
  for (const t of ten) runInNewContext(read(`tro-choi/${t}/gioi-thieu.js`), { themGame: (...the) => { for (const x of the) { assert.ok(x.link['Trình duyệt'].startsWith(`tro-choi/${t}/`),x.ten); list.push({...x,noi:`tro-choi/${t}/bia/`}); } } });
  assert.equal(list.length,20);
  // Trang chủ tải trước mọi tệp danh mục và có ảnh thu nhỏ cho mọi ảnh bìa: thiếu thì web vẫn chạy nhưng chậm.
  const {muc} = runInNewContext(read('du-lieu/cau-hinh.js') + ';WEB'), trang = read('index.html');
  assert.deepEqual([...trang.matchAll(/rel="preload" href="([^"]+)" as="script"/g)].map(m => m[1]),
    [...muc.map(m => `du-lieu/${m}.js`), ...ten.map(t => `tro-choi/${t}/gioi-thieu.js`)]);
  for (const x of list) if (x.anh.endsWith('.jpg')) assert.ok(existsSync(new URL(x.noi+'nho/'+x.anh.replace('.jpg','.webp'),root)),'Chạy python3 giao-dien/anh-nho.py: '+x.anh);
  for (const item of list) {
    assert.ok(item.nhomGame,item.ten);
    const link = new URL(item.link['Trình duyệt'],root);
    assert.equal(link.protocol,'file:');
    assert.ok(existsSync(link),item.ten);
    for(const photo of [item.anh,...(item.anhThem||[])]) {
      assert.ok(existsSync(new URL(item.noi+photo,root)),photo);
    }
  }
});

test('Cài như app và chơi khi mất mạng: file khai báo, biểu tượng, file cất sẵn đều có thật', () => {
  const root = new URL('./', import.meta.url), read = file => readFileSync(new URL(file,root),'utf8');
  const app = JSON.parse(read('manifest.webmanifest'));
  for (const icon of app.icons) assert.ok(existsSync(new URL(icon.src,root)),icon.src);
  assert.ok(read('index.html').includes('manifest.webmanifest'));
  for (const game of ['ban','co-chien','chien-si','loan-chien','dua-xe','linh-thu','phao-may','ky-hiep','ba-vo','vuon-may','di-tich-rong','solo','dao-sinh-ton']) {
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

test('Trò chia nhỏ: tệp nào trong du-lieu và man-hinh cũng được trang nạp, đúng một lần', () => {
  const root = new URL('./tro-choi/', import.meta.url);
  for (const game of ['ky-hiep','linh-thu','phao-may','ba-vo','vuon-may','di-tich-rong','dao-sinh-ton']) {
    const page = readFileSync(new URL(`${game}/index.html`,root),'utf8'), nap = [...page.matchAll(/<script src="((?:du-lieu|man-hinh)\/[\w-]+\.js)"/g)].map(m => m[1]);
    const co = ['du-lieu','man-hinh'].flatMap(d => readdirSync(new URL(`${game}/${d}/`,root)).map(f => d+'/'+f)).filter(f => f !== 'du-lieu/tat-ca.js');
    assert.deepEqual([...nap].sort(),co.sort(),game);
    const node = readFileSync(new URL(`${game}/du-lieu/tat-ca.js`,root),'utf8'); // Node nạp cùng thứ tự với trang
    assert.deepEqual(nap.filter(f => f.startsWith('du-lieu')),[...node.matchAll(/"([\w-]+)"[,\]]/g)].map(m => `du-lieu/${m[1]}.js`),game);
  }
});

test('Trò nào cũng có toàn màn hình; khung chơi ngang chỉ nhận trò trong thư mục của mình', () => {
  const read = file => readFileSync(new URL(file, import.meta.url),'utf8');
  for (const t of readdirSync(new URL('./tro-choi/', import.meta.url))) if (existsSync(new URL(`./tro-choi/${t}/index.html`, import.meta.url)))
    assert.match(read(`./tro-choi/${t}/index.html`), /tai-khoan\.js"><\/script>\s*<script src="\.\.\/xoay-ngang\.js"/, t);
  const mau = new RegExp(/const noi = \/(.+?)\/\.exec/.exec(read('./tro-choi/ngang.html'))[1].replaceAll('\\/','/'));
  for (const tot of ['#solo/','#ban/?game=bai','#ky-hiep/?phong=12#a']) assert.match(tot, mau);
  for (const xau of ['','#//la.vn/','#https://la.vn/','#javascript:alert(1)/','#../','#solo']) assert.doesNotMatch(xau, mau);
});
