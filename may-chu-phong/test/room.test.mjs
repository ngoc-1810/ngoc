import net from 'node:net';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import test from 'node:test';
import WebSocket from 'ws';
import {makeServer} from '../server.mjs';
const origin='http://localhost:8000';
const later=ms=>new Promise(r=>setTimeout(r,ms));
async function connect(url){
  const s=new WebSocket(url,{origin}); const q=[];s.on('message',b=>q.push(JSON.parse(b)));
  await once(s,'open');
  const next=async(type,fn=()=>true)=>{for(let i=0;i<350;i++){const n=q.findIndex(m=>m.type===type&&fn(m));if(n>=0)return q.splice(n,1)[0];await later(8);}throw Error('Không nhận '+type);};
  const id=(await next('welcome')).id;
  return {s,id,next,send:(type,args={})=>s.send(JSON.stringify({type,...args}))};
}
test('origin, room, ready, countdown, relay, checkpoints, results, replay and host transfer',{timeout:12000},async t=>{
  const app=makeServer({origins:origin,countdown:90});t.after(()=>app.stop());
  app.httpServer.listen(0,'127.0.0.1');await once(app.httpServer,'listening');
  const base='127.0.0.1:'+app.httpServer.address().port,url='ws://'+base+'/ws';
  assert.equal((await fetch('http://'+base+'/healthz')).status,200);
  const wrong=new WebSocket(url,{origin:'https://example.org'});
  assert.match((await once(wrong,'error'))[0].message,/403/);
  const a=await connect(url),b=await connect(url);
  a.send('create',{name:'Ngọc',track:'sai-gon'});const room=await a.next('room',m=>m.players.length===1);assert.match(room.code,/^[A-Z2-9]{7}$/);assert.equal(room.checkpointCount,4);
  b.send('join',{code:room.code,name:'Bạn'});assert.equal((await b.next('room')).hostId,a.id);
  b.send('start');await b.next('error',m=>m.code==='host_only');
  a.send('start');await a.next('error',m=>m.code==='not_ready');
  a.send('ready',{ready:true});b.send('ready',{ready:true});await a.next('room',m=>m.players.every(p=>p.ready));
  a.send('start');await a.next('room',m=>m.phase==='countdown');await b.next('room',m=>m.phase==='race');
  a.send('state',{x:3,y:1,z:5,h:.1,v:7,model:'wave'});assert.equal((await b.next('state')).x,3);
  a.send('checkpoint',{index:2});a.send('finish');await later(1050);
  for(let index=0;index<4;index++){a.send('checkpoint',{index});b.send('checkpoint',{index});}
  a.send('finish');b.send('finish');const done=await a.next('room',m=>m.phase==='finished');assert(done.players.every(p=>p.finishedMs>=1000&&p.checkpoint===3));
  assert.equal(done.round,1);
  assert.deepEqual(done.players.map(p=>p.points),[10,7]);
  a.send('reset');const next=await b.next('room',m=>m.phase==='lobby'&&m.players.every(p=>!p.ready));
  assert.equal(next.round,2);assert.deepEqual(next.players.map(p=>p.points),[10,7]);
  for(const round of [2,3]){
    a.send('ready',{ready:true});b.send('ready',{ready:true});await a.next('room',m=>m.round===round&&m.players.every(p=>p.ready));
    a.send('start');await b.next('room',m=>m.round===round&&m.phase==='race');
    await later(1020);
    for(let index=0;index<4;index++){a.send('checkpoint',{index});b.send('checkpoint',{index});}
    b.send('finish');await later(12);a.send('finish');
    const r=await a.next('room',m=>m.round===round&&m.phase==='finished');
    assert.equal(r.players[0].points,10+7*(round-1));assert.equal(r.players[1].points,7+10*(round-1));
    a.send('reset');await b.next('room',m=>m.phase==='lobby'&&m.round===(round===3?1:3)&&!m.players.some(p=>p.ready));
  }
  a.send('leave');await a.next('left');assert.equal((await b.next('room',m=>m.players.length===1)).hostId,b.id);
});
test('rớt mạng giữ chỗ, đúng khoá mới vào lại được, quá hạn thì mất chỗ',{timeout:12000},async t=>{
  const app=makeServer({origins:origin,countdown:60,giu:400});t.after(()=>app.stop());
  app.httpServer.listen(0,'127.0.0.1');await once(app.httpServer,'listening');
  const url='ws://127.0.0.1:'+app.httpServer.address().port+'/ws',ka='khoa-cua-a-dai-16-chu',kb='khoa-cua-b-dai-16-chu';
  const a=await connect(url),b=await connect(url);
  a.send('create',{name:'An',track:'sai-gon',key:ka});const {code}=await a.next('room');
  b.send('join',{code,name:'Bình',key:kb});await a.next('room',m=>m.players.length===2);
  a.send('ready',{ready:true});b.send('ready',{ready:true});await a.next('room',m=>m.players.every(p=>p.ready));a.send('start');await b.next('room',m=>m.phase==='race');
  b.send('checkpoint',{index:0});await a.next('room',m=>m.players[1].checkpoint===0);
  b.s.terminate();await a.next('room',m=>m.players[1].away);
  const la=await connect(url);la.send('join',{code,key:'khoa-doan-mo-khong-dung',lai:true});await la.next('error',m=>m.code==='room_missing');
  const b2=await connect(url);b2.send('join',{code,key:kb,lai:true});await b2.next('welcome',m=>m.id===b.id);
  const r=await b2.next('room');assert.deepEqual([r.players[1].id,r.players[1].name,r.players[1].checkpoint,r.players[1].away],[b.id,'Bình',0,false]);
  b2.send('state',{x:1,y:1,z:1,h:0,v:1,model:'wave',qd:88});assert.equal((await a.next('state')).qd,88);
  await later(500);b2.send('checkpoint',{index:1});await a.next('room',m=>m.players.length===2&&m.players[1].checkpoint===1);
  a.s.terminate();const con=await b2.next('room',m=>m.players.length===1);assert.equal(con.hostId,b.id);
});

test('một máy mở quá 96 kết nối thì bị chặn ở mọi trò, đóng bớt thì vào lại được',{timeout:12000},async t=>{
  const mo=[],app=makeServer({origins:origin,gameUpgrade:(req,socket)=>{mo.push(socket);socket.write('HTTP/1.1 101 OK\r\n\r\n');}});
  t.after(()=>{for(const s of mo)s.destroy();return app.stop();});
  await new Promise(r=>app.httpServer.listen(0,'127.0.0.1',r));
  const noi=ip=>new Promise((ok,hong)=>{const c=net.connect(app.httpServer.address().port,'127.0.0.1',()=>c.write(`GET /ban/ws HTTP/1.1\r\nHost: x\r\nOrigin: ${origin}\r\nConnection: Upgrade\r\nUpgrade: websocket\r\ncf-connecting-ip: ${ip}\r\n\r\n`));c.on('error',hong);c.once('data',d=>ok({c,ma:d.toString().slice(9,12)}));t.after(()=>c.destroy());});
  const ds=[];for(let i=0;i<96;i++)ds.push(await noi('1.1.1.1'));
  assert.ok(ds.every(x=>x.ma==='101'));
  assert.equal((await noi('1.1.1.1')).ma,'503');
  assert.equal((await noi('2.2.2.2')).ma,'101');
  mo[0].destroy();await new Promise(r=>setTimeout(r,50));
  assert.equal((await noi('1.1.1.1')).ma,'101');
});

test('mỗi khóa vào lại chỉ được gắn với một người trong phòng',{timeout:6000},async t=>{
  const app=makeServer({origins:origin});t.after(()=>app.stop());
  await new Promise(r=>app.httpServer.listen(0,'127.0.0.1',r));
  const url='ws://127.0.0.1:'+app.httpServer.address().port+'/ws',key='khoa-vao-lai-123456789';
  const a=await connect(url),b=await connect(url);
  a.send('create',{name:'An',track:'sai-gon',key});const {code}=await a.next('room');
  b.send('join',{code,name:'Binh',key});
  await b.next('error',m=>m.code==='duplicate_key');
  await later(750); b.send('join',{code,name:'Binh',key:'khoa-moi-123456789'});
  assert.equal((await b.next('room')).players.length,2);
});
