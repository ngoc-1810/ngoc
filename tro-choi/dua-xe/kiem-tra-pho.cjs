// Chạy: node kiem-tra-pho.cjs. Mô phỏng luồng xe không cần WebGL.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const {taoGiaoThong} = vm.runInNewContext(fs.readFileSync(path.join(__dirname,"giao-thong.js"),"utf8")+"\n;({taoGiaoThong})",{
  kep:(v,a,b)=>Math.max(a,Math.min(b,v)),goc:a=>Math.atan2(Math.sin(a),Math.cos(a))
});
const ds = [-90,-60,-30,0,30,60,90];
const duong = ds.flatMap((x,i)=>[
  {r:10,mot:i%2,p:ds.map(z=>[x,z])},
  {r:10,mot:0,p:ds.map(z=>[z,x])}
]);
const duongGan=x=>Math.min(...ds.map(q=>Math.abs(q-x)));
const pho = {
  duong,cua:ds.map(x=>({x:x+8,z:15,u:0,v:1,l:11,nha:true})),
  tim:(x,z)=>({kc:Math.min(duongGan(x),duongGan(z))-5}),
  chamNha:()=>false,chamNuoc:()=>false,ngoai:()=>false
};
const ve={batDau(){},ketThuc(){},veXe(){},veNguoi(){}};
const ban={x:0,z:0,huong:0,s:{v:0}};
let truoc=[Infinity,Infinity];
for(const buoi of ["ngay","chieu","dem"]){
  const t=taoGiaoThong(pho,ve,buoi,ban);
  t.capNhat(0,[]);
  assert(t.nguoi.length<truoc[1]);
  truoc=[t.xe.length,t.nguoi.length];
  if(buoi==="ngay")assert(t.xe.some(b=>b.oto)&&t.xe.some(b=>!b.oto)&&t.nguoi.some(b=>b.nha));
  if(buoi==="dem")assert(t.nguoi.length<=3);
  let chay=0,bo=0;
  for(let i=0;i<300;i++){
    t.capNhat(.1,[],i===125);
    for(const b of t.xe){
      assert(Number.isFinite(b.x+b.z+b.h));
      if(b.r.d.mot)assert(b.r.v>0);
      if(b.v>1)chay++;
    }
    for(const b of t.nguoi){
      assert(pho.tim(b.x,b.z).kc>0);
      if(!b.dung)bo++;
    }
  }
  assert(bo>0);
  assert(buoi==="ngay"?chay>0:t.xe.length===0); // buổi tối không có xe cộ
  console.log(buoi,truoc[0],"xe,",truoc[1],"người");
}
