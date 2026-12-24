// Bá Vô: biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên.

const { $, an, bao, bang, dongBang } = NhapVai,
  D = BVD,
  XE = Object.keys(D.XE),
  PHU = Object.keys(D.PHU),
  DAO = Object.keys(D.DAO),
  MAP = Object.keys(D.BAN_DO),
  KHOA = "ngoc.ba-vo.1",
  cu = NhapVai.doc(KHOA) || {},
  co = Object.hasOwn,
  ngau = (a) => a[Math.floor(Math.random() * a.length)];
const baPhu = (d) => {
    const x = Array.isArray(d) ? [...new Set(d)].filter((k) => co(D.PHU, k)).slice(0, 3) : [];
    return x.length === 3 ? x : ["giap", "dan", "xich"];
  },
  nguyen = (v, a, b, m) => (Number.isInteger(v) && v >= a && v <= b ? v : m);
const hs = {
    xe: co(D.XE, cu.xe) ? cu.xe : "trau",
    son: nguyen(cu.son, 0, D.SON.length - 1, 0),
    phu: baPhu(cu.phu),
    dao: co(D.DAO, cu.dao) ? cu.dao : "cuu",
    do: co(D.DO, cu.do) ? cu.do : "khong",
    vet: co(D.VET, cu.vet) ? cu.vet : "bui",
    che: co(D.CHE, cu.che) ? cu.che : "diem",
    map: cu.map && co(D.BAN_DO, cu.map) ? cu.map : "",
    muc: co(D.MUC, cu.muc) ? cu.muc : "vua",
    so: nguyen(cu.so, 1, 4, 3),
    thang: nguyen(cu.thang, 0, 1e6, 0),
    tran: nguyen(cu.tran, 0, 1e6, 0),
    tt: Object.fromEntries(XE.map((k) => [k, nguyen(cu.tt?.[k], 0, 1e6, 0)])), // điểm thành thạo từng xe
    tay: { rung: nguyen(cu.tay?.rung, 0, 1, 1), may: nguyen(cu.tay?.may, 0, 1, 1), tuBan: nguyen(cu.tay?.tuBan, 0, 1, 0) }, // rung màn, rung máy, tự bắn
    cd: D.CHIEN_DICH.map((_, i) => nguyen(cu.cd?.[i], 0, 3, 0)), // sao từng màn chiến dịch
  },
  luu = () => NhapVai.ghi(KHOA, hs);
KhoDo.giuCu([["xe", hs.xe], ...hs.phu.map((k) => ["phu", k]), ["dao", hs.dao], ["do", hs.do], ["vet", hs.vet]]);
const HINH = {
  dan: "phitieu",
  luot: "gio",
  song: "no",
  khien: "khien",
  hoi: "hoiDoi",
  tang: "x2",
  vung: "bom",
  min: "gai",
  tru: "bua",
  keo: "troi",
  tuong: "giap",
  trao: "doiCho",
  cuon: "giap",
  den: "mat",
  nhay: "bay",
};
// Bậc thành thạo của từng xe: tới đủ điểm thì lên bậc, mỗi bậc được thưởng một lần.
const BAC = [
    [0, "Tập lái"],
    [6, "Quen tay"],
    [18, "Vững lái"],
    [40, "Lão luyện"],
    [80, "Bậc thầy"],
    [140, "Bá Vô"],
  ],
  bacCua = (n) => BAC.findLastIndex(([m]) => n >= m);
const ve = BVVe.tao($("c"));
ve.cam.rung = hs.tay.rung;
let s = null,
  minh = null,
  demo = true,
  khach = false,
  cauHinh = null,
  van = 0,
  dem = 0,
  du = 0,
  tich = [],
  lenhKhach = new Map(),
  daXem = new Map(),
  pheToi = 0,
  het = 0,
  xinLuc = -9e9,
  daBao = null;
const lenh = { x: 0, y: 0, n: 0, xa: 1, ban: false, ky: 0 };
let bam = [0, 0, 0, 1],
  ngam = null,
  chuot = null,
  chuotGiu = false,
  dungTay = false,
  soKy = 0,
  soBan = 0,
  guc_ = null, // lần gục gần nhất của mình: ai hạ, ai góp sức
  xemDiem = false; // đang mở bảng điểm giữa trận
MucHinh.khiDoi = () => dispatchEvent(new Event("resize")); // đổi mức đồ hoạ là vẽ lại ngay
