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
