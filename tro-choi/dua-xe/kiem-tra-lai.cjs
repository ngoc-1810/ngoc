// node kiem-tra-lai.cjs — mô phỏng game, không sử dụng như thông số kỹ thuật thực tế.
const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm");
const {taoLaiXeNangCao}=require("./lai-xe-nang-cao.js");
const {rapXe,tienXe,taoTrangThai,dapSo,DO}=vm.runInNewContext(fs.readFileSync(__dirname+"/xe.js","utf8")+"\n;({rapXe,tienXe,taoTrangThai,dapSo,DO})",{});
const dt=1/120;
const nghieng={dt,toc:20,phanhSau:1,nghieng:.48,lai:.6};
for(const [abs,lock] of [[false,true],["front",true],["both",false]]){
  const t=taoLaiXeNangCao({abs});
  assert.equal(t.buoc(nghieng).khoaSau,lock);
  assert.equal(t.buoc({...nghieng,phanhSau:0,phanhTruoc:1}).khoaTruoc,!abs);
  t.datLai();
  assert.equal(Array.from({length:950},()=>t.buoc(nghieng)).some(a=>a.nga),lock);
}
{ // phanh kết hợp không khóa bánh dù xe không có ABS, và hãm mạnh hơn lúc bị khóa
  const p={dt,toc:20,phanhTruoc:.88,phanhSau:.65}, k=taoLaiXeNangCao({}).buoc(p), c=taoLaiXeNangCao({}).buoc({...p,chongKhoa:true});
  assert(!c.khoaTruoc&&!c.khoaSau&&!c.abs&&c.ham>k.ham);
}
function bam(lop,mua,n=1){
  const t=taoLaiXeNangCao({lop});
  let q;for(let i=0;i<n;i++)q=t.buoc({dt,toc:27,ga:.9,mua});
  return q.doBam;
}
assert(bam("touring",1)>bam("slick",1));
assert(bam("slick",0,2000)>bam("touring",0,2000));
assert(bam("slick",0)<bam("touring",0));
const ar=["zin","zinpad","racing"].map(boThang=>taoLaiXeNangCao({boThang,abs:"both"}).buoc({dt,toc:15,phanhTruoc:.20}).ham);
assert(ar[1]>ar[0]&&ar[0]>ar[2]);
const xe=rapXe("cbE"), s=taoTrangThai(xe), khong=taoTrangThai(xe);
assert(xe.eClutch&&!rapXe("cb").eClutch);
assert.equal(rapXe("r15m").quick,"up");
assert.equal(rapXe("s1000rr").quick,"both");
assert(dapSo(s,xe,-1,"eclutch"));
assert(dapSo(khong,xe,-1));
for(let i=0;i<220;i++)tienXe(s,xe,{ga:1,lyHop:1,tuaTuDo:1},dt);
assert(s.tua>4500&&s.v<.01);
for(let i=0;i<120;i++)tienXe(s,xe,{ga:.58,lyHop:0},dt);
assert(s.v>1);
s.v=khong.v=12;s.doi=khong.doi=0;
assert(dapSo(s,xe,1,"quick")&&dapSo(khong,xe,1));
assert(s.doi<khong.doi);
assert.equal(DO.bi.chon.filter(x=>x.ten.startsWith("Kenzo")).length,3);
assert(new Set(DO.bi.chon.filter(x=>x.ten.startsWith("Kenzo")).map(x=>x.xa)).size===3);
console.log("OK: khóa bánh, ABS hai kênh/một kênh, vật liệu lốp, bố thắng, giữ côn, Quick Shift, E-Clutch, bi cầu.");
