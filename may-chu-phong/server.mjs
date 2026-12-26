import http from 'node:http';
import {isIP} from 'node:net';
import {randomInt, randomUUID} from 'node:crypto';
import {WebSocketServer, WebSocket} from 'ws';
import {pathToFileURL} from 'node:url';
const TRACKS=new Set(['sai-gon','da-nang','ha-noi']);
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CP=4, SIZE=10, ROUNDS=3;
const DEFAULT_ORIGINS='https://ngoct1810.dpdns.org,https://ngoc-1810.github.io,http://localhost:8000,http://127.0.0.1:8000';
const goodName=s=>typeof s==='string'?s.normalize('NFKC').trim().replace(/\s+/gu,' '):'';
const nameOK=s=>s.length>=2&&s.length<=22&&/^[\p{L}\p{M}\p{N} _.-]+$/u.test(s);
const number=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;
export function makeServer({gameUpgrade,origins=process.env.ALLOWED_ORIGINS??DEFAULT_ORIGINS,countdown=5000,raceTtl=900000,idleTtl=2700000,giu=60000}={}){
  const allow=new Set(origins.split(',').map(x=>x.trim()).filter(Boolean));
  const rooms=new Map(),peers=new Map(),remotes=new Map();let sockets=0;
  const httpServer=http.createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
    if(req.method==='GET'&&['/','/healthz'].includes(req.url)){
      res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({ok:true,protocol:1}));
    }
    res.writeHead(404);res.end();
  });
  const wss=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false,clientTracking:false});
  const reject=(socket,status)=>socket.end('HTTP/1.1 '+status+'\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
  httpServer.on('upgrade',(req,socket,head)=>{
    const origin=req.headers.origin;
    if(!allow.has(origin))return reject(socket,'403 Forbidden');
    const game=gameUpgrade&&['/', '/co-chien/ws', '/ban/ws', '/loan-chien/ws'].includes(req.url);
    if(!game&&req.url!=='/ws')return reject(socket,'404 Not Found');
    // Trên Render, remoteAddress là máy trung gian; địa chỉ người chơi nằm ở cf-connecting-ip.
    const forwarded=req.headers['cf-connecting-ip'];
    const ip=typeof forwarded==='string'&&isIP(forwarded)?forwarded:req.socket.remoteAddress||'?';
    if(sockets>=400||(remotes.get(ip)||0)>=96)return reject(socket,'503 Service Unavailable');
    sockets++;remotes.set(ip,(remotes.get(ip)||0)+1);
    socket.once('close',()=>{sockets--;const n=remotes.get(ip)-1;if(n)remotes.set(ip,n);else remotes.delete(ip);});
    if(game)return gameUpgrade(req,socket,head);
    wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws));
  });
  const send=(p,m)=>{
    if(p.ws.readyState!==WebSocket.OPEN)return;
    if(p.ws.bufferedAmount>65536){p.ws.terminate();return;}
    p.ws.send(JSON.stringify(m),err=>{if(err)p.ws.terminate();});
  };
  const error=(p,code,message)=>send(p,{type:'error',code,message});
  const snap=r=>({type:'room',code:r.code,track:r.track,checkpointCount:CP,round:r.round,maxRounds:ROUNDS,hostId:r.hostId,phase:r.phase,startsAt:r.startsAt,serverNow:Date.now(),players:[...r.players.values()].map(({id,name,away,ready,checkpoint,finishedMs,points,wins,sumMs})=>({id,name,away,ready,checkpoint,finishedMs,points,wins,sumMs,dnf:r.phase==='finished'&&finishedMs===null}))});
  const broadcast=r=>{const m=snap(r);for(const p of r.players.values())send(p,m);};
  const clear=r=>{clearTimeout(r.timer);r.timer=null;};
  function endRace(r){
    if(r.phase==='finished')return;
    clear(r);
    [...r.players.values()].filter(p=>p.finishedMs!==null).sort((a,b)=>a.finishedMs-b.finishedMs).forEach((p,i)=>{
      p.points+=(i===0?10:i===1?7:i===2?5:Math.max(1,6-i));
      p.wins+=Number(i===0);p.sumMs+=p.finishedMs;
    });
    r.phase='finished';r.touched=Date.now();broadcast(r);
  }
  // Rớt mạng: giữ chỗ một lúc. Khoá do máy người chơi tự tạo, đưa lại đúng khoá thì nhận lại đúng chỗ, điểm và mốc đã qua.
  function mat(p){
    if(!p.room||!p.key)return leave(p);
    p.away=true;if(p.room.phase==='lobby')p.ready=false;
    p.hen=setTimeout(leave,giu,p);p.hen.unref();broadcast(p.room);
  }
  function vaoLai(p,q,now){
    const r=q.room;clearTimeout(q.hen);q.room=null;q.ws.terminate();
    for(const k of ['id','name','key','ready','checkpoint','finishedMs','points','wins','sumMs','series'])p[k]=q[k];
    Object.assign(p,{room:r,away:false,lastState:0});
    r.players.set(p.id,p);r.touched=now;send(p,{type:'welcome',id:p.id});broadcast(r);
  }
  function leave(p,tell=false){
    const r=p.room;p.room=null;
    if(r){
      r.players.delete(p.id);r.touched=Date.now();
      if(!r.players.size){clear(r);rooms.delete(r.code);}
      else{
        if(r.hostId===p.id)r.hostId=r.players.keys().next().value;
        if(r.phase==='countdown'&&r.players.size<2){clear(r);r.phase='lobby';r.startsAt=null;for(const q of r.players.values())q.ready=false;}
        if(r.phase==='lobby'&&r.players.size<2&&r.round>1){r.round=1;for(const q of r.players.values())Object.assign(q,{points:0,wins:0,sumMs:0,ready:false});}
        if(r.phase==='race'&&[...r.players.values()].every(q=>q.finishedMs!==null))endRace(r);
        else broadcast(r);
      }
    }
    if(tell)send(p,{type:'left'});
  }
  function admit(p,r,name){
    Object.assign(p,{room:r,name,away:false,ready:false,checkpoint:-1,finishedMs:null,lastState:0});
    if(!Number.isFinite(p.points)||p.series!==r.code)Object.assign(p,{series:r.code,points:0,wins:0,sumMs:0});
    r.players.set(p.id,p);r.touched=Date.now();broadcast(r);
  }
  function codeMoi(){let c;do{c=Array.from({length:7},()=>ABC[randomInt(ABC.length)]).join('');}while(rooms.has(c));return c;}
  function rate(p,now){p.rate=Math.min(38,p.rate+(now-p.rateAt)*.025);p.rateAt=now;if(p.rate<1)return false;p.rate--;return true;}
  function handle(p,m,now){
    if(!m||typeof m!=='object'||Array.isArray(m)||typeof m.type!=='string')return error(p,'invalid','Tin không hợp lệ.');
    const {type}=m;
    if(type==='ping'){if(number(m.at,0,1e15))send(p,{type:'pong',at:m.at,serverNow:now});return;}
    if(type==='leave')return leave(p,true);
    if(type==='create'||type==='join'){
      if(p.room)return error(p,'in_room','Bạn đang ở trong phòng.');
      if(now-p.lastAdmission<700)return error(p,'throttled','Đợi một chút rồi thử lại.');
      p.lastAdmission=now;
      const key=typeof m.key==='string'&&m.key.length>=16&&m.key.length<=64?m.key:null;
      if(m.lai){
        const q=key&&typeof m.code==='string'&&[...rooms.get(m.code)?.players.values()??[]].find(k=>k.key===key);
        return q?vaoLai(p,q,now):error(p,'room_missing','Phòng đã đóng hoặc bạn mất mạng quá lâu.');
      }
      p.key=key;
      const name=goodName(m.name);
      if(!nameOK(name))return error(p,'invalid_name','Dùng 2–22 ký tự: chữ, số, khoảng trắng, dấu chấm, gạch dưới hoặc gạch ngang.');
      let r;
      if(type==='create'){
        if(!TRACKS.has(m.track))return error(p,'invalid_track','Đường đua không được hỗ trợ.');
        if(rooms.size>=128)return error(p,'capacity','Máy chủ đã đủ phòng.');
        const code=codeMoi();r={code,track:m.track,round:1,hostId:p.id,phase:'lobby',startsAt:null,touched:now,players:new Map(),timer:null};rooms.set(code,r);
      }else{
        const code=typeof m.code==='string'?m.code.trim().toUpperCase():'';
        r=/^[A-HJ-NP-Z2-9]{7}$/.test(code)&&rooms.get(code);
        if(!r)return error(p,'room_missing','Không tìm thấy mã phòng.');
        if(r.phase!=='lobby'||r.round>1)return error(p,'room_running','Giải đã bắt đầu. Bạn có thể vào khi mở giải mới.');
        if(r.players.size>=SIZE)return error(p,'room_full','Phòng đã đủ 10 người.');
        if(key&&[...r.players.values()].some(q=>q.key===key))return error(p,'duplicate_key','Khoá vào lại đã được dùng. Hãy vào lại phòng.');
        if([...r.players.values()].some(q=>q.name.toLocaleLowerCase('vi')===name.toLocaleLowerCase('vi')))return error(p,'name_taken','Biệt danh này đã có trong phòng.');
      }
      return admit(p,r,name);
    }
    const r=p.room;
    if(!r)return error(p,'no_room','Bạn chưa vào phòng.');
    if(type==='ready'){
      if(r.phase!=='lobby'||typeof m.ready!=='boolean')return error(p,'invalid_ready','Chỉ sẵn sàng trong phòng chờ.');
      if(p.ready!==m.ready){p.ready=m.ready;r.touched=now;broadcast(r);}return;
    }
    if(type==='start'){
      if(p.id!==r.hostId)return error(p,'host_only','Chỉ chủ phòng có thể bắt đầu.');
      if(r.phase!=='lobby'||r.players.size<2||[...r.players.values()].some(q=>!q.ready))return error(p,'not_ready','Cần ít nhất 2 tay đua và tất cả đã sẵn sàng.');
      r.phase='countdown';r.startsAt=now+countdown;r.touched=now;
      r.timer=setTimeout(()=>{r.phase='race';broadcast(r);r.timer=setTimeout(()=>endRace(r),raceTtl);r.timer.unref();},countdown);
      r.timer.unref();broadcast(r);return;
    }
    if(type==='reset'){
      if(p.id!==r.hostId)return error(p,'host_only','Chỉ chủ phòng có thể mở lượt mới.');
      if(r.phase!=='finished')return error(p,'race_active','Chờ lượt đua kết thúc.');
      const datLai=r.round>=ROUNDS;
      clear(r);r.phase='lobby';r.startsAt=null;r.touched=now;r.round=datLai?1:r.round+1;
      for(const q of r.players.values()){
        Object.assign(q,{ready:false,checkpoint:-1,finishedMs:null,lastState:0});
        if(datLai)Object.assign(q,{points:0,wins:0,sumMs:0});
      }
      broadcast(r);return;
    }
    if(type==='state'){
      if(!['race','countdown'].includes(r.phase)||now-p.lastState<45)return;
      const {x,y,z,h,v,model}=m,qd=number(m.qd,-1000,1e6)?m.qd:undefined; // qd: quãng đường đã đi, để xếp hạng khi đang đua
      if(!number(x,-20000,20000)||!number(z,-20000,20000)||!number(y,-80,200)||!number(h,-7,7)||!number(v,0,160)||typeof model!=='string'||!/^[a-z0-9_-]{1,28}$/i.test(model))return;
      p.lastState=now;
      for(const q of r.players.values())if(q!==p)send(q,{type:'state',id:p.id,x,y,z,h,v,model,qd});
      return;
    }
    if(type==='checkpoint'){
      if(r.phase!=='race'||p.finishedMs!==null||!Number.isInteger(m.index)||m.index!==p.checkpoint+1||m.index>=CP)return;
      p.checkpoint=m.index;broadcast(r);return;
    }
    if(type==='finish'){
      if(r.phase!=='race'||p.finishedMs!==null||p.checkpoint!==CP-1||now-r.startsAt<1000)return;
      p.finishedMs=now-r.startsAt;
      if([...r.players.values()].every(q=>q.finishedMs!==null))endRace(r);else broadcast(r);
      return;
    }
    error(p,'unknown_type','Lệnh không được hỗ trợ.');
  }
  wss.on('connection',ws=>{
    const id=randomUUID(),now=Date.now();
    const p={ws,id,room:null,rate:38,rateAt:now,alive:true,lastAdmission:0};
    peers.set(id,p);
    ws.on('pong',()=>{p.alive=true;});ws.on('error',()=>ws.terminate());
    ws.on('message',(data,binary)=>{
      if(binary)return ws.close(1003,'text only');
      const at=Date.now();if(!rate(p,at))return;
      let m;try{m=JSON.parse(data.toString());}catch{return error(p,'json','Tin không đúng định dạng.');}
      try{handle(p,m,at);}catch(err){console.error('message',err);ws.close();} // tin của người lạ không được làm sập máy chủ
    });
    ws.on('close',()=>{mat(p);peers.delete(id);});
    send(p,{type:'welcome',id});
  });
  const sweep=setInterval(()=>{
    for(const p of peers.values()){
      if(!p.alive){p.ws.terminate();continue;}
      p.alive=false;if(p.ws.readyState===WebSocket.OPEN)p.ws.ping();
    }
    const now=Date.now();
    for(const r of rooms.values())if((r.phase==='lobby'||r.phase==='finished')&&now-r.touched>idleTtl){
      for(const p of [...r.players.values()]){error(p,'expired','Phòng đã đóng do không hoạt động.');leave(p,true);}
    }
  },20000);sweep.unref();
  function stop(){clearInterval(sweep);for(const r of rooms.values())clear(r);for(const p of peers.values())p.ws.terminate();return new Promise(resolve=>httpServer.close(resolve));}
  return {httpServer,stop};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const port=Number(process.env.PORT||8080);
  const app=makeServer();app.httpServer.listen(port,process.env.HOST||'0.0.0.0',()=>console.log('ngoclamweb room server: '+port));
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{app.stop().then(()=>process.exit(0));});
}
