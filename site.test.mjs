import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
const WebSocket = createRequire(new URL('./may-chu-phong/package.json',import.meta.url))('ws');

test('Render chỉ chạy phòng cho website bên ngoài', {timeout:15000}, async t => {
  const child = spawn(process.execPath, ['server.mjs'], {env:{...process.env,PORT:'0'}});
  t.after(() => child.kill());
  const [log] = await once(child.stdout, 'data');
  const origin = 'http://127.0.0.1:' + String(log).trim().split(' ').at(-1);
  assert.deepEqual(await (await fetch(origin + '/healthz')).json(), {ok:true,protocol:1});
  for (const path of ['/index.html','/du-lieu/game.js','/tro-choi/ban/', '/may-chu-co-chien/server.js','/.git/config'])
    assert.equal((await fetch(origin + path)).status,404,path);
  const blocked = new WebSocket(origin.replace('http','ws')+'/ban/ws',{origin:'https://example.org'});
  assert.match((await once(blocked,'error'))[0].message,/403/);
  async function create(path, msg, accepts) {
    const ws = new WebSocket(origin.replace('http','ws')+path,{origin:'https://ngoct1810.dpdns.org'});
    t.after(()=>ws.terminate());
    return new Promise((resolve,reject)=>{
      ws.on('error',reject);
      ws.on('open',()=>ws.send(JSON.stringify(msg)));
      ws.on('message',data=>{
        const reply=JSON.parse(data);
        if (accepts(reply)) resolve(reply);
      });
    });
  }
  assert.match((await create('/ws',{type:'create',name:'Ngọc',track:'sai-gon'},m=>m.type==='room')).code,/^[A-Z2-9]{7}$/);
  assert.match((await create('/co-chien/ws',{c:'create'},m=>m.k==='room')).room,/^\d{8}$/);
  assert.match((await create('/ban/ws',{kind:'vua'},m=>m.code)).code,/^\d{8}$/);
});
