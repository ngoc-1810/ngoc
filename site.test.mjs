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

test('Cổ Chiến online: hai người vào trận, thế quân và tuần tra dùng cùng máy chủ', {timeout:15000}, async t => {
  const child = spawn(process.execPath, ['server.mjs'], {env:{...process.env,PORT:'0'}});
  t.after(() => child.kill());
  const [log] = await once(child.stdout,'data');
  const base = 'ws://127.0.0.1:' + String(log).trim().split(' ').at(-1) + '/co-chien/ws';
  async function connect() {
    const ws = new WebSocket(base,{origin:'https://ngoct1810.dpdns.org'});
    t.after(()=>ws.terminate());
    let seq=0; const frames=[];
    ws.on('message', data=>{frames.push([++seq,JSON.parse(data)]); if(frames.length>50)frames.shift();});
    await once(ws,'open');
    const emit = o=>{const mark=seq;ws.send(JSON.stringify(o));return mark;};
    async function recv(pred, mark=0) {
      const end=Date.now()+4500;
      while(Date.now()<end) {
        const found=frames.find(([n,m])=>n>mark&&pred(m));
        if(found)return found[1];
        await new Promise(r=>setTimeout(r,20));
      }
      assert.fail('Không nhận được trạng thái trận Cổ Chiến');
    }
    return {emit,recv};
  }
  const a=await connect();
  const room=await a.recv(m=>m.k==='room',a.emit({c:'create',name:'Mot',civ:'daiviet'}));
  const b=await connect();
  await b.recv(m=>m.k==='room',b.emit({c:'join',room:room.room,name:'Hai',civ:'rome'}));
  await a.recv(m=>m.k==='lobby'&&m.seats.length===2);
  await a.recv(m=>m.k==='lobby'&&m.opts.mode==='outpost',a.emit({c:'set',mode:'outpost'}));
  const started=a.emit({c:'go'});
  const [sa,sb]=await Promise.all([a.recv(m=>m.k==='start',started),b.recv(m=>m.k==='start')]);
  assert.deepEqual([sa.p,sb.p],[0,1]);
  assert.equal(sa.size,sb.size);
  const snap=await a.recv(m=> m.k==='snap'&&m.u.some(u=>u.o===0&&u.t==='scout'), started);
  const scout=snap.u.find(u=>u.o===0&&u.t==='scout');
  const stance=a.emit({c:'stance',stance:'hold',ids:[scout.id]});
  await a.recv(m=>m.k==='snap'&&m.u.some(u=>u.id===scout.id&&u.stance==='hold'),stance);
  const patrol=a.emit({c:'move',patrol:true,ids:[scout.id],x:Math.min(sa.size-3,Math.floor(scout.x)+7),y:Math.floor(scout.y)});
  await a.recv(m=>m.k==='snap'&&m.u.some(u=>u.id===scout.id&&u.route?.[0]?.[2]===2),patrol);
  const stop=a.emit({c:'stop',ids:[scout.id]});
  await a.recv(m=>m.k==='snap'&&m.u.some(u=>u.id===scout.id&&!u.route),stop);
  assert.equal((await b.recv(m=>m.k==='snap'&&m.who.length===2)).who.length,2);
});

test('Máy chủ Cổ Chiến chạy riêng chỉ cho WebSocket từ trang được phép và đúng đường dẫn', {timeout:10000}, async t => {
  const child=spawn(process.execPath,['may-chu-co-chien/server.js'],{env:{...process.env,PORT:'0'}});
  t.after(()=>child.kill());
  const [log]=await once(child.stdout,'data');
  const port=/:(\d+)\s*$/.exec(String(log))[1], origin='http://localhost:'+port, base='ws://localhost:'+port;
  for(const [path,o,status] of [['/ban/ws','https://example.invalid','403'],['/unknown',origin,'404']]) {
    const ws=new WebSocket(base+path,{origin:o}); t.after(()=>ws.terminate());
    assert.match((await once(ws,'error'))[0].message,new RegExp(status));
  }
  const ok=new WebSocket(base+'/ban/ws',{origin});t.after(()=>ok.terminate());await once(ok,'open');
  assert.equal((await fetch(origin+'/tro-choi/ban/')).headers.get('X-Content-Type-Options'),'nosniff');
});
