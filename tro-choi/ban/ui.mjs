import { renderCaro } from "./caro.mjs";
import { renderOAQ } from "./o-an-quan.mjs";
import { renderHorseBoard } from "./ngua-ui.mjs";
import { HORSE_PLY_LIMIT } from "./ngua.mjs";
import {
  names,
  multiKinds,
  eloKinds,
  range,
  start,
  moves,
  bot,
  play,
  vanMoi,
  river,
  pseudo,
  trap,
  OPTIONS,
  CHAP,
  chapQuan,
} from "./rules.mjs";
import { Chess } from "./chess.mjs";
import { quanCoVua } from "./quan-co-vua.mjs";
import { cardFace, cardName, laNho } from "./bai-mat-la.mjs";
import { honSam } from "./sam.mjs";
import { xaoUp, biChieu, TEN_UP } from "./co-up.mjs";
import { xep, laAn, LUOT, nut } from "./phom.mjs";
import { SQUARES } from "./ti-phu.mjs";
import { sound, confetti, shake, bao, bayChu, nhacNen } from "./hieu-ung.mjs";
import { cd, nhip, dungCaiDat, veKho } from "./tuy-chinh.mjs";
import { DOI_THU, tangThap } from "./thap.mjs";
import { ghiNuoc, khaiCuoc, tenNuocDat } from "./bien-ban.mjs";
import { jungleLabel, junglePiece, jungleTerrain } from "./jungle-pieces.mjs";
import { renderPropertyBoard } from "./property-board.mjs";
import { bestMove, deepKinds } from "./ai-co.mjs";
import { engineMove, napSan, nghiTruoc, VO_DOI, xqSq } from "./engine.mjs";
import { cham } from "./phan-tich.mjs";
import { THE, banTuong } from "./co-the.mjs";
const $ = (id) => document.getElementById(id);
const tham = new URLSearchParams(location.search), kind = tham.get("game") || "vua";
if (!Object.hasOwn(names, kind)) {
  location.replace("?game=vua");
  throw Error("Trò chơi không hợp lệ");
}
const { Sanh } = window;
// Ba kiểu đánh bài nằm chung một thẻ, đổi kiểu bằng hàng nút dưới tên trò
const BAI = { bai: "Tiến lên", sam: "Sâm lốc", phom: "Phỏm" };
// Cờ úp cũng nằm chung thẻ Cờ tướng. Mã trò vẫn là tuong, up nên link mời, ván lưu cũ vẫn dùng được.
const CO_TUONG = { tuong: "Cờ tướng", up: "Cờ úp" };
Sanh.the($("games"), Object.entries(names).filter(([id]) => !["sam", "phom", "up"].includes(id)).map(([id, ten]) => ({ id, ten: BAI[id] ? "Đánh bài" : ten, nen: `bia/ban-${id}.svg` })), BAI[kind] ? "bai" : CO_TUONG[kind] ? "tuong" : kind, (k) => (location.search = "?game=" + k));
document.title = names[kind];
document.body.dataset.tro = kind;
const canMulti = multiKinds.has(kind);
const laBai = !!BAI[kind], cacKieu = laBai ? BAI : CO_TUONG[kind] && CO_TUONG;
$("kieu-bai").hidden = !cacKieu;
if (cacKieu) $("kieu-bai").setAttribute("aria-label", laBai ? "Kiểu đánh bài" : "Kiểu cờ tướng");
for (const [k, ten] of Object.entries(cacKieu || {})) {
  const nut = document.createElement("button");
  nut.type = "button";
  nut.textContent = ten;
  nut.setAttribute("aria-pressed", String(k === kind));
  nut.onclick = () => k !== kind && (location.search = "?game=" + k);
  $("kieu-bai").append(nut);
}
const isElo = eloKinds.has(kind);
$("o-count").hidden = !canMulti;
$("o-map").hidden = kind !== "dat";
// Tuỳ chọn luật: mỗi khoá trong OPTIONS thành một ô chọn, nhớ lựa chọn lần trước.
const OPT_TEXT = {
  kieu: ["Tính điểm", "Xếp hạng", "Đếm lá"],
  khan: ["Ù khan", "Không", "Có"],
  xep: ["Xếp quân", "Thường", "Ngẫu nhiên"],
  trang: ["Tới trắng", "Có", "Không"], thoi: ["Thối heo", "Có", "Không"],
  bao: ["Báo sâm", "Có", "Không"],
  ba: ["Về bằng 3♠", "Được", "Phạt 2 điểm"],
  so: ["Số ngựa mỗi bên", "4", "2, ván nhanh"],
  ra: ["Ra quân khi tung", "1 hoặc 6", "Chỉ 6"], da: ["Đá ngựa", "Có", "Không"],
  tien: ["Tiền đầu ván", "1.500", "1.000", "2.000", "3.000"], luot: ["Số lượt mỗi người", "40", "20", "60"], gia: ["Bỏ mua thì đấu giá", "Có", "Không"], chia: ["Chia sẵn 4 lô đất", "Không", "Có"],
  liet: ["Liệt tốt", "Có", "Không"],
  non: ["Quan non", "Có", "Không"],
  chan: ["Bị chặn 2 đầu", "Không thắng", "Vẫn thắng"],
  co: ["Cỡ bàn", "15×15", "10×10", "3×3"],
  gio: ["Đồng hồ (phút mỗi bên)", "Không"], // các mức còn lại hiện đúng số phút
};
const MO_TA = {
  vua: "Chiếu hết vua đối thủ. Máy đấu từ Elo 600 tới Vô đối: bộ não Stockfish chạy hết sức.",
  tuong: "Xe, pháo, mã qua sông vây tướng. Chữ Hán hoặc chữ Việt tuỳ chọn.",
  up: "Quân nào cũng úp mặt, lật ra mới biết là gì. Sĩ, tượng được qua sông.",
  bai: "Mười ba lá trên tay, ai hết bài trước thì thắng.",
  sam: "Mười lá, không phân chất. Đủ gan thì báo sâm ăn cả bàn.",
  phom: "Bốc, ăn, đánh. Xếp được phỏm, ít điểm lẻ nhất thì thắng.",
  ngua: "Tung xúc xắc, đưa đủ bốn ngựa về chuồng.",
  dat: "Mua đất, xây nhà, thu tiền thuê cho tới khi đối thủ cạn túi.",
  thu: "Tám con thú vượt sông, vào hang đối thủ là thắng. Máy đấu từ Elo 600 tới Vô đối.",
  caro: "Nối đủ quân liền nhau trước. Có cả bàn 3×3. Máy có mức Vô đối.",
  oaq: "Rải sỏi, ăn dân, ăn quan như hồi nhỏ.",
};
const optBox = $("chon-luat");
const OPT_KEY = "ban.tuy-chon." + kind;
let savedOpt = {};
try { savedOpt = JSON.parse(localStorage.getItem(OPT_KEY)) || {}; } catch {}
for (const [k, vals] of Object.entries(OPTIONS[kind] || {})) {
  const sel = document.createElement("select"), muc = document.createElement("div");
  sel.dataset.opt = k;
  sel.setAttribute("aria-label", OPT_TEXT[k][0]);
  vals.forEach((v, i) => sel.add(new Option(OPT_TEXT[k][i + 1] ?? v, v)));
  muc.className = "s-muc";
  muc.innerHTML = "<div><span></span></div>";
  muc.querySelector("span").textContent = OPT_TEXT[k][0];
  muc.append(sel);
  if (vals.includes(savedOpt[k])) sel.value = savedOpt[k];
  sel.onchange = () => localStorage.setItem(OPT_KEY, JSON.stringify(chosenOpt()));
  optBox.append(muc);
}
const chosenOpt = () => Object.fromEntries([...optBox.querySelectorAll("select[data-opt]")].map((x) => [x.dataset.opt, x.value]));
// Mức nào thì máy nghĩ sâu: [mili giây, độ sâu]; mức không ghi thì chỉ chấm một nước.
const NGHI = { vua: { 600: [200, 1], 1000: [300, 2], 1400: [600, 3], 1800: [1000, 5], 2200: [1800, 8], 3000: [5000, 30] }, caro: { medium: [150, 2], hard: [400, 5], super: [2000, 10], vodoi: [3500, 40] }, oaq: { medium: [150, 3], hard: [250, 5], super: [600, 12], vodoi: [3000, 40] }, bai: { medium: [60], hard: [150], super: [700] }, up: { medium: [120, 2], hard: [300, 4], super: [2500, 30] }, thu: { 1000: [150, 2], 1400: [300, 4], 1800: [700, 7], 2200: [1800, 12], 3000: [3500, 40] }, ngua: { medium: [40], hard: [60], super: [400] } };
NGHI.tuong = NGHI.vua;
NGHI.sam = NGHI.bai;
if (!isElo && !NGHI[kind]?.vodoi) $("difficulty").lastElementChild.remove(); // mức Vô đối chỉ có ở trò máy tính được sâu, không may rủi
$("o-elo").hidden = !isElo;
$("o-difficulty").hidden = isElo;
// Ai đi trước khi đấu máy (trò hai người).
const TRUOC_KEY = "ban.di-truoc." + kind;
$("o-truoc").hidden = canMulti;
try { $("di-truoc").value = localStorage.getItem(TRUOC_KEY) || "toi"; } catch {}
$("di-truoc").onchange = () => { try { localStorage.setItem(TRUOC_KEY, $("di-truoc").value); } catch {} };
// Máy chấp quân (cờ vua, cờ tướng): bạn đủ quân, máy thiếu.
const CHAP_KEY = "ban.chap." + kind, TEN_CHAP = { ma: "Mã", xe: "Xe", hau: "Hậu", xema: "Xe + Mã" };
$("o-chap").hidden = !CHAP[kind];
if (CHAP[kind]) {
  const o = $("chap");
  for (const v of ["", ...Object.keys(CHAP[kind])]) o.add(new Option(TEN_CHAP[v] || "Không", v));
  try { o.value = localStorage.getItem(CHAP_KEY) || ""; } catch {}
  if (o.selectedIndex < 0) o.value = "";
  o.addEventListener("change", () => { try { localStorage.setItem(CHAP_KEY, o.value); } catch {} });
}
optBox.classList.toggle("nhieu", optBox.querySelectorAll(".s-muc:not([hidden])").length > 3);
const chap = (van) => chapQuan(van, 1 - me, thap ? thap.chap : $("chap").value);
const nhin = () => (chung ? 0 : me); // bàn nhìn từ phía ai; hai bên chung một máy thì đứng yên một phía
const nghiem = () => voDoi() || !!thap; // không gợi ý
const benMinh = (truoc) => (canMulti ? 0 : { may: 1, luot: truoc == null ? 0 : 1 - truoc }[$("di-truoc").value] ?? 0);
for (const sel of optBox.querySelectorAll("select")) Sanh.nut(sel);
// Leo tháp: { i: tầng (0–9), và các số của tầng đó }. Hai người chung một máy: chung = true, khi đó me chạy theo lượt.
let thap = null, chung = false;
const botLevel = () => (thap ? thap.muc : isElo ? Number($("elo").value) || 1400 : $("difficulty").value || "medium");
const voDoi = () => !ws && !the && !chung && (isElo ? botLevel() >= VO_DOI : botLevel() === "vodoi"); // mức cao nhất: không gợi ý, không AI VIP chỉ nước
$("rules").textContent = $("hd-luat").textContent =
  {
    vua: "Trắng đi trước. Chọn quân rồi chọn ô sáng. Chiếu hết để thắng. Khi phong cấp, chọn quân mới. Xếp quân ngẫu nhiên (chọn ở menu, còn gọi là cờ 960): quân hàng cuối đứng lộn xộn, hai bên giống nhau, không có nhập thành.",
    tuong:
      "Đỏ đi trước. Chọn quân rồi chọn điểm đến. Mã bị cản chân, tượng không qua sông, pháo ăn qua một ngòi. Chiếu bí hoặc làm đối thủ hết nước để thắng. Lặp thế 3 lần thì hoà, nhưng bên chiếu liền tay (chiếu dai) hoặc đuổi bắt mãi một quân không có bảo vệ (đuổi dai) thì thua. Tướng và tốt được đuổi. Luật liệt tốt (bật ở menu): mỗi bên có một con tốt liệt, cùng nằm ở cột ngoài cùng (bên trái của đỏ, bên phải của đen). Hai con đứng sẵn lên một bước, đối mặt nhau, không đi được và không bị ăn, chỉ chắn đường.",
    up: "Đỏ đi trước. Bàn cờ và cách chiếu bí như cờ tướng, nhưng trừ tướng thì mọi quân đều úp mặt và đã xáo trộn. Quân úp đi nước đầu theo ô nó đang đứng (đứng ở ô xe thì đi như xe), đi xong lật ra, từ đó đi theo mặt thật. Sĩ và tượng đã lật được đi khắp bàn, qua sông được; tượng vẫn bị cản mắt. Tốt đứng bên sân nhà chỉ tiến, qua sông mới đi ngang. Ăn quân còn úp thì chỉ người ăn biết đó là quân gì. Lặp thế 3 lần thì hoà, nhưng bên chiếu liền tay thì thua. Mỗi bên 60 nước không ăn, không lật quân cũng hoà. Chơi với máy, bấm Đi lại thì các quân úp được xáo lại.",
    thu: "Vào hang đối thủ hoặc khiến đối thủ hết nước. Đi một ô ngang hoặc dọc. Từ yếu đến mạnh: chuột, mèo, chó, sói, báo, hổ, sư tử, voi. Ăn quân bằng hoặc yếu hơn. Chuột ăn voi trên cạn, voi không ăn chuột. Chuột bơi, hổ và sư tử nhảy qua sông nếu không vướng chuột. Quân trong bẫy địch mất sức phòng thủ.",
    bai: "Chơi 2, 3 hoặc 4 người, mỗi bên 13 lá. Ván đầu ai có lá thấp nhất đánh trước và phải đánh kèm lá đó. Đánh lẻ, đôi, ba, tứ quý, sảnh từ 3 lá hoặc đôi thông (không dùng heo trong dây). Đánh cùng kiểu lớn hơn, hoặc bỏ lượt: đã bỏ thì ra khỏi vòng đó. Khi mọi người khác đều bỏ, người đánh cuối mở vòng mới. Ba đôi thông chặt một heo, tứ quý chặt đôi heo và ba đôi thông, bốn đôi thông chặt cả tứ quý; bị chặt thì mất điểm heo (đen 1, đỏ 2) cho người chặt. Đánh tiếp tới khi xếp hạng hết: 4 người nhất +3, nhì +1, ba −1, bét −3 (3 người +2, 0, −2; 2 người +1, −1). Người bét còn heo trên tay bị thối heo. Tới trắng ngay khi chia: sảnh rồng, tứ quý heo, sáu đôi, năm đôi thông. Kiểu đếm lá (chọn ở menu): ai hết bài trước là xong ván, mỗi người thua trả 1 điểm một lá còn lại, chưa đánh được lá nào thì trả gấp đôi, thối heo đen thêm 2, heo đỏ thêm 4. Điểm cộng dồn khi bấm Chơi lại.",
    sam: "Chơi 2–4 người, mỗi người 10 lá, không phân chất. Ván đầu rút thăm, ván sau người thắng đi trước. Đánh lẻ, đôi, sám (ba lá), tứ quý, sảnh từ 3 lá khác chất cũng được; A-2-3 và 2-3-4 là sảnh, K-A-2 thì không. Chặn bằng bộ cùng kiểu lớn hơn hẳn, cùng số không chặn được. Tứ quý chặt được một con heo: người bị chặt mất 10 điểm. Bỏ lượt là ra khỏi vòng đó. Trước khi đánh, mỗi người được hỏi báo sâm: báo thì đi trước, đánh hết bài mà không ai chặn được thì mỗi nhà trả 20 điểm, bị chặn một lần là đền mỗi nhà 20 điểm. Người kế còn 1 lá thì bạn đánh lẻ phải ra lá to nhất. Không được để lại toàn heo. Ai hết bài trước thì thắng: người thua trả mỗi lá còn lại 1 điểm, chưa đánh được lá nào (cóng) thì trả 15, còn heo trên tay thêm 5 mỗi con. Ăn trắng ngay khi chia: tứ quý heo, sảnh rồng 10 lá, năm đôi, 10 lá cùng màu.",
    phom: "Chơi 2–4 người, mỗi người 9 lá, người đi trước 10 lá và đánh trước. Phỏm là 3–4 lá cùng số, hoặc dây từ 3 lá liền nhau cùng chất; A nhỏ nhất, K lớn nhất. Tới lượt: bốc một lá ở nọc, hoặc ăn lá người trước vừa đánh nếu ghép được thành phỏm, rồi đánh ra một lá. Lá đã ăn phải giữ trong phỏm, mỗi phỏm chỉ một lá ăn. Người cho ăn mất 1, 2, 3 điểm cho lá thứ nhất, hai, ba; lá đánh ở lượt chót mà bị ăn thì mất 4. Mỗi người đánh 4 lá: lá cuối xong thì máy tự hạ phỏm và gửi lá lẻ vào phỏm người hạ trước. Ai ít điểm lẻ nhất thì nhất (A 1 điểm, J 11, Q 12, K 13), bằng nhau thì ai hạ trước hơn. Nhì trả 1, ba trả 2, bét trả 3, móm (không có phỏm) trả 4. Bài chỉ còn dư nhiều nhất một lá là ù, mỗi nhà trả 5; ai cho ăn đủ 3 lá thì đền thay cả bàn. Ù khan (bật ở menu): bài vừa chia không có cạ nào, tức không có hai lá cùng số hay cùng chất gần nhau, thì ù ngay. Ván sau người thắng đi trước.",
    ngua: "Chơi 2–4 người, mỗi màu có bốn ngựa. Tung 1 hoặc 6 để ra quân và tung tiếp. Đi theo đường đua, không vượt quân; dừng đúng ô đối thủ để đá về bãi. Đến cửa chuồng, tung đúng số ô 1–6 để vào. Trong chuồng, lên từng ô kế tiếp khi tung đúng số ghi trên ô. Chiếm đủ bốn ô 3–6 để thắng. Ván cũ vẫn giữ luật nhanh 28 ô.",
    dat: "Chơi 2, 3 hoặc 4 người, bàn 40 ô. Mỗi bên có 1.500, qua Xuất phát nhận 200. Tung 2 xúc xắc, đổ đôi hoặc 1-6 được tung tiếp, 3 lần liền như vậy phải vào tù. Ở tù: tung ra đôi hoặc 1-6, nộp 50, hoặc sau 3 lượt tự nộp 50. Dừng ở đất, ga hay công ty còn trống thì được mua; dừng ở ô của người khác phải trả tiền thuê. Có đủ cả nhóm màu thì tiền thuê gấp đôi và được xây nhà đều nhau, 4 nhà rồi lên khách sạn. Ô Cơ hội và Khí vận rút thẻ. Không mua thì đất đem đấu giá (tắt được ở menu): mọi người lần lượt trả giá, ai trả cao nhất được đất. Bấm Nhà đất để xây, bán nhà nửa giá, cầm đất lấy nửa giá (đất cầm không thu tiền, chuộc lại thêm 10%). Bấm Đổi đất để hỏi đổi hoặc mua đất của người khác, mỗi lượt một lần. Thiếu tiền thì tự chọn bán nhà, cầm đất hoặc để máy chọn; bán hết vẫn âm là phá sản, đất về tay chủ nợ. Sau 40 lượt mỗi người, ai nhiều tài sản nhất thắng. Chạm vào ô để xem giá và tiền thuê.",
    caro: "Chọn bàn 15×15, 10×10 hoặc 3×3 ở menu. X đi trước. Hai bên lần lượt đặt quân vào ô trống. Ai có 5 quân (bàn 3×3: 3 quân) liền hàng ngang, dọc hoặc chéo trước thì thắng. Luật chặn 2 đầu (chọn ở menu): hàng 5 mà cả hai đầu đều bị quân đối thủ chặn thì không tính thắng. Kín bàn thì hòa.",
    oaq: "Mỗi bên có 5 ô dân (5 sỏi mỗi ô), hai đầu là 2 ô quan (mỗi quan 10 điểm). Tới lượt, chọn một ô dân bên mình còn sỏi và chọn chiều rải: bốc hết sỏi, rải mỗi ô một viên. Rải xong, ô kế tiếp còn sỏi thì bốc rải tiếp; nếu đó là ô quan thì mất lượt. Ô kế tiếp trống mà ô sau nó có sỏi thì ăn hết ô đó, cứ cách một ô trống lại ăn tiếp. Hết dân bên mình thì lấy 5 sỏi đã ăn rải lại (thiếu thì vay). Luật Quan non (bật tắt ở menu): ô quan chưa đủ 5 dân thì chưa được ăn. Hai ô quan hết sạch, hoặc thế bàn lặp lại sau khi mất cả hai quan, thì dừng: dân còn bên nào thuộc bên đó, nhiều điểm hơn thắng.",
  }[kind] + " Ván dài tới 500 thao tác được tính hòa.";
// Worker chạy AI; trình duyệt không hỗ trợ module worker thì tính ngay trên luồng chính.
let worker = null, jobs = new Map(), jobId = 0;
try {
  worker = new Worker(new URL("./ai-worker.mjs", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }) => { jobs.get(data.id)?.(data.result ?? null); jobs.delete(data.id); };
  worker.onerror = () => { worker = null; for (const lam of jobs.values()) lam(); jobs.clear(); }; // không nạp được worker thì nghĩ ngay trên trang, đừng để máy đứng im mãi
} catch {}
const think = (list, ms, depth = 30, the = s) => {
  const state = JSON.parse(JSON.stringify(the));
  const tuNghi = () => bestMove(state, list, ms, depth);
  if (!worker) return Promise.resolve(tuNghi());
  return new Promise((done) => { jobs.set(++jobId, (r = tuNghi()) => done(r)); worker.postMessage({ id: jobId, state, list, ms, depth }); });
};
// Nút ẩn góc dưới phải: bấm 20 lần bật/tắt AI VIP chỉ đường (cờ vua, cờ tướng).
const VIP_MS = 4000;
let vip = localStorage.getItem("ban.ai-vip") === "1", taps = 0, tapTimer;
if (deepKinds.has(kind)) {
  const secret = document.createElement("button");
  secret.id = "bi-mat";
  secret.type = "button";
  secret.setAttribute("aria-hidden", "true");
  secret.tabIndex = -1;
  secret.onclick = (e) => {
    document.elementsFromPoint(e.clientX, e.clientY).find((x) => x !== secret)?.closest("button")?.click(); // nút ẩn đè lên nút khác thì nút kia vẫn ăn
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => (taps = 0), 4000); // bấm liền tay, ngừng 4 giây thì đếm lại
    if (++taps < 20) return;
    taps = 0;
    vip = !vip;
    localStorage.setItem("ban.ai-vip", vip ? "1" : "0");
    hint = null;
    alert(vip ? "👑 Đã bật AI siêu VIP chỉ đường" : "Đã tắt AI VIP");
    if (s && !$("match").hidden) render(maPhong);
  };
  document.body.append(secret);
}
let hint = null, // nước AI VIP chỉ: { ply, move }
  history = [],
  chayT, // hẹn giờ tự chạy khi xem lại
  dien = [], // từng thế cờ của ván, để xem lại
  s,
  me = 0,
  ws,
  ready,
  revision,
  list = [],
  selected = [],
  timer;
const colors = ["coral", "blue", "green", "amber"];
const ten = (p) => {
  if (chung) return BEN[kind]?.[p] || "Người " + (p + 1);
  if (p === me) return "Bạn";
  if (thap && s.count === 2) return DOI_THU[thap.i][1];
  if (!ws) return s.count > 2 ? "Máy " + p : "Máy";
  const g = ghe[p];
  return g?.ten ? g.ten + (g.may ? " (máy)" : "") : g?.may ? "Máy " + (p + 1) : s.count > 2 ? "Người " + (p + 1) : "Bạn kia";
};
// Luật chơi ghi "Người k" theo số ghế; đổi sang tên đang hiện trên bàn.
const doiTen = (chu) => chu.replace(/(Nhất|Nhì|Ba|Bét|[Nn]gười) (\d)/g, (_, w, n) => (/người/i.test(w) ? "" : w + " ") + ten(n - 1));
function button(parent, label, fn, cls = "") {
  const el = document.createElement("button");
  el.textContent = label;
  el.className = cls;
  el.onclick = fn;
  parent.append(el);
  return el;
}
function send(i) {
  if (!ready || s.turn !== me || !list[i]) return;
  if (ws) {
    gui({ move: i, revision });
    list = [];
  } else {
    play(s, list[i]);
    render();
  }
}
const chosenCount = () => (canMulti ? Number($("count").value) || 2 : 2);
const saveKey = "webshare.ban.solo.v1." + kind;
let memorySave = null;
function readSave() {
  try {
    const v = JSON.parse(memorySave ?? localStorage.getItem(saveKey));
    const a = v?.state;
    if (!a || a.kind !== kind || a.win !== null || !Number.isInteger(a.ply) || a.ply < 0 || a.ply >= (a.kind === "ngua" ? HORSE_PLY_LIMIT : a.kind === "dat" ? 1e5 : 500) || (a.kind === "dat" && a.owner?.length !== 40) || (a.kind === "ngua" && a.horseRules !== 2) ||
        !Number.isInteger(a.turn) || a.turn < 0 || a.turn >= a.count ||
        !Number.isInteger(a.count) || a.count < 2 || a.count > (canMulti ? 4 : 2)) return null;
    if (!Array.isArray(moves(a))) return null;
    return v;
  } catch { return null; }
}
function storeSave() {
  if (the) return; // giải cờ thế không đè lên ván đang lưu
  memorySave = s.win === null ? JSON.stringify({ state:s, level:botLevel(), me, chung, tang: thap?.i }) : "null";
  try {
    if (s.win !== null) localStorage.removeItem(saveKey);
    else localStorage.setItem(saveKey, memorySave);
  } catch {}
}
// Thành tích đấu với máy trên máy này: [thắng, thua, hoà].
const TT_KEY = "ban.thanh-tich." + kind;
function thanhTich() {
  try { const v = JSON.parse(localStorage.getItem(TT_KEY)); if (Array.isArray(v) && v.length === 3 && v.every(Number.isInteger)) return v; } catch {}
  return [0, 0, 0];
}
// Bàn bài rộng ngang: trên điện thoại thì mở toàn màn hình và khoá ngang (Android). iPhone không cho, bàn dọc vẫn chơi được.
async function xoayNgang() {
  if (!laBai || !matchMedia("(pointer: coarse)").matches) return;
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.({ navigationUI: "hide" });
    await screen.orientation?.lock?.("landscape");
  } catch {}
}
function refreshResume() {
  const v = readSave(), resume = $("resume");
  $("mo-thap").querySelector("span").textContent = `Leo tháp ${daQua()}/10`;
  resume.hidden = !v;
  const [thang, thua, hoa] = thanhTich(), tong = thang + thua + hoa;
  Sanh.tin({ nhan: canMulti ? "2–4 người · Chơi theo lượt" : "Hai người · Chơi theo lượt", ten: laBai ? "Đánh bài" : CO_TUONG[kind] ? "Cờ tướng" : names[kind], mo: MO_TA[kind],
    so: tong ? [["Thắng máy", thang / tong, thang + "/" + tong + " ván"]] : [], ky: hoa ? "Hoà " + hoa + " ván" : "" });
  if (v) resume.textContent = "Tiếp tục ván · lượt " + (v.state.ply + 1);
}
$("solo").onclick = () => {
  if (readSave() && !confirm("Bắt đầu ván mới sẽ thay ván đã lưu. Tiếp tục?")) return;
  xoayNgang();
  history = [];
  thap = null; chung = false;
  me = benMinh();
  s = chap(start(kind, chosenCount(), $("map").value, chosenOpt()));
  ready = true;
  render();
};
// ---------- Cờ thế ----------
let the = null; // { i, n, khoa: nước đầu đúng, sai } khi đang giải
const THE_KEY = "ban.co-the." + kind;
const daGiai = () => { try { const v = JSON.parse(localStorage.getItem(THE_KEY)); if (Array.isArray(v)) return new Set(v); } catch {} return new Set(); };
const soThe = (i) => 1 + THE[kind].filter(([n], k) => n < THE[kind][i][0] || (n === THE[kind][i][0] && k < i)).length; // số hiện cho người chơi: xếp theo số nước, khác thứ tự lưu
const conNuoc = () => the.n - Math.floor((s.ply + 1) / 2); // số nước bạn còn được đi
if (THE[kind]) {
  $("mo-the").hidden = false;
  $("mo-the").onclick = () => {
    const xong = daGiai();
    $("ct-ten").textContent = `Cờ thế · ${xong.size}/${THE[kind].length}`;
    const ngay = theNgay(), nn = document.createElement("div"), bn = button(nn, `Thế hôm nay: chiếu bí trong ${THE[kind][ngay][0]} nước`, () => { $("co-the").close(); moThe(ngay, true); }, "ct-ngay" + (ngayXong() ? " xong" : ""));
    bn.type = "button";
    bn.append(Object.assign(document.createElement("small"), { textContent: ngayXong() ? "Đã giải, mai có thế mới" : `Giải được thì nhận ${KhoDo.chu(THUONG_NGAY)}` }));
    $("ct-ds").replaceChildren(nn, ...[1, 2, 3].flatMap((n) => {
      const h = document.createElement("h3"), o = document.createElement("div");
      h.textContent = `Chiếu bí trong ${n} nước`;
      o.className = "ct-luoi";
      THE[kind].forEach(([so], i) => {
        if (so !== n) return;
        const b = button(o, String(soThe(i)), () => { $("co-the").close(); moThe(i); }, xong.has(i) ? "xong" : "");
        b.type = "button";
        if (xong.has(i)) b.setAttribute("aria-label", `Thế ${soThe(i)}, đã giải`);
      });
      return [h, o];
    }));
    $("co-the").showModal();
  };
}
// Thế hôm nay: ai mở cũng gặp cùng một thế, đổi lúc 0 giờ. Mỗi ngày thưởng một lần.
const THUONG_NGAY = 50, NGAY_KEY = "ban.the-ngay." + kind;
const theNgay = () => Math.floor(Thach.gieo("ban-" + kind, Thach.ngay())() * THE[kind].length);
const ngayXong = () => { try { return localStorage.getItem(NGAY_KEY) === String(Thach.ngay()); } catch { return false; } };
function thuongNgay() {
  if (ngayXong()) return;
  try { localStorage.setItem(NGAY_KEY, String(Thach.ngay())); } catch { return; } // không nhớ được thì đừng thưởng, kẻo giải mãi một thế
  KhoDo.cong(THUONG_NGAY, " vì giải được Thế hôm nay");
}
// ---------- Leo tháp ----------
const THAP_KEY = "ban.thap." + kind;
const daQua = () => { try { return Math.min(10, Math.max(0, Math.floor(Number(localStorage.getItem(THAP_KEY))) || 0)); } catch { return 0; } };
const chuLai = () => (thap ? (s.win === me ? (thap.i < 9 ? "Lên tầng " + (thap.i + 2) : "Đấu lại") : "Phục thù") : "Chơi lại");
const loiThap = (thang) => (thang ? (thap.i < 9 ? `Đã qua tầng ${thap.i + 1}. Tầng trên là ${DOI_THU[thap.i + 1][1]}.` : "Bạn đã lên tới đỉnh tháp!") : `${DOI_THU[thap.i][1]} vẫn giữ tầng ${thap.i + 1}. Thử lại bao nhiêu lần cũng được.`);
function quaTang(cho) {
  if (thap.i < daQua()) return; // tầng cũ đánh lại thì chỉ có tiền thắng ván thường
  try { localStorage.setItem(THAP_KEY, String(thap.i + 1)); } catch { return; }
  const { thuong, i } = thap;
  KhoDo.cong(thuong, ` vì qua tầng ${i + 1}`, cho + 2800); // đợi lời báo tiền thắng ván hiện xong
}
function moTang(i) {
  history = []; dien = []; hint = null; clockSide = null;
  the = null; chung = false;
  thap = { i, ...tangThap(kind, i) };
  me = thap.me;
  do s = chap(start(kind, thap.count, $("map").value, thap.opt)); while (s.win !== null); // tới trắng lúc chia thì chia lại: ván chưa đi nước nào không được ghi là qua tầng
  ready = true;
  render();
}
$("mo-thap").onclick = () => {
  const qua = daQua(), TEN = { easy: "Dễ", medium: "Vừa", hard: "Khó", super: "Siêu khó", vodoi: "Vô đối", 3000: "Vô đối" };
  $("th-ten").textContent = `Leo tháp · ${qua}/10`;
  $("th-ds").replaceChildren(...DOI_THU.map(([mat, ten, loi], i) => {
    const t = tangThap(kind, i), b = document.createElement("button"), chu = document.createElement("span"), E = (the, x) => Object.assign(document.createElement(the), { textContent: x });
    b.type = "button"; b.disabled = i > qua; b.className = i < qua ? "xong" : i === qua ? "toi" : "";
    chu.append(E("b", `${i + 1}. ${ten}`), E("small", [TEN[t.muc] || "Elo " + t.muc, t.count > 2 && t.count + " người", t.chap && "chấp bạn " + TEN_CHAP[t.chap].toLowerCase(), t.opt.co && `bàn ${t.opt.co}×${t.opt.co}`].filter(Boolean).join(" · ")), E("em", i > qua ? "Thắng tầng dưới để gặp" : loi));
    b.append(E("i", i > qua ? "🔒" : mat), chu, E("strong", i < qua ? "✓" : "+" + t.thuong));
    b.onclick = () => { if (readSave() && !confirm("Vào tháp sẽ thay ván đã lưu. Tiếp tục?")) return; $("thap").close(); xoayNgang(); moTang(i); };
    return b;
  }).reverse());
  $("thap").showModal();
  $("th-ds").children[9 - Math.min(9, qua)].scrollIntoView({ block: "center" });
};
// ---------- Hai bên chung một máy ----------
const CHUNG = !laBai && kind !== "up"; // bài và cờ úp có phần phải giấu, không chơi chung màn hình được
$("chung-may").hidden = !CHUNG;
$("chung").onclick = () => {
  if (readSave() && !confirm("Bắt đầu ván mới sẽ thay ván đã lưu. Tiếp tục?")) return;
  $("choi-mang").close();
  history = []; dien = []; hint = null; clockSide = null;
  thap = null; chung = true;
  s = start(kind, chosenCount(), $("map").value, chosenOpt());
  ready = true;
  render();
};
function moThe(i, ngay = false) {
  const [n, fen, khoa] = THE[kind][i];
  thap = null; chung = false;
  the = { i, n, khoa, sai: false, ngay };
  history = []; dien = []; hint = null; clockSide = null;
  s = start(kind, 2, null, { liet: "0", gio: "0" });
  if (kind === "vua") s.fen = fen; else s.board = banTuong(fen);
  me = 0;
  ready = true;
  render();
}
const theSau = () => { const xong = daGiai(), n = THE[kind].length; for (let k = 1; k <= n; k++) if (!xong.has((the.i + k) % n)) return (the.i + k) % n; return (the.i + 1) % n; };
$("resume").onclick = () => {
  const v = readSave();
  if (!v) { refreshResume(); return; }
  xoayNgang();
  const level = $(isElo ? "elo" : "difficulty");
  if ([...level.options].some(o => o.value === String(v.level))) level.value = String(v.level);
  if (canMulti) $("count").value = String(v.state.count);
  level.veNut();
  $("count").veNut();
  history = [];
  s = v.state;
  chung = !!v.chung && !!CHUNG;
  thap = DOI_THU[v.tang] ? { i: v.tang, ...tangThap(kind, v.tang) } : null;
  me = !canMulti && v.me === 1 ? 1 : 0;
  ready = true;
  render();
};
function lobby(message = "") {
  clearTimeout(timer);
  clockSide = null;
  ready = false;
  const socket = ws;
  ws = null;
  if (socket) {
    if (socket.readyState === 1) socket.send('{"leave":true}'); // rời hẳn, khác với rớt mạng
    socket.close();
  }
  nhoPhong(null);
  clearTimeout(henNoi); clearTimeout(henHoi);
  matLuc = 0; revision = -1; ghe = [];
  s = the = thap = null; chung = false;
  list = []; dien = []; clearTimeout(chayT); $("match").classList.remove("xem-lai");
  $("match").hidden = true;
  $("menu").hidden = false;
  document.body.classList.remove("dang-choi");
  $("ket-qua").hidden = true;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  $("error").textContent = message;
  pending(false);
  refreshResume();
  trungBay();
  ($("resume").hidden ? $("solo") : $("resume")).focus({ preventScroll: true });
}
$("exit").onclick = () => {
  if (ws && !confirm("Rời phòng đang chơi?")) return;
  lobby();
};
function pending(value) {
  for (const el of $("menu").querySelectorAll("button,input,select"))
    if (!el.closest("#khung-ban")) el.disabled = value; // bàn trưng bày ở sảnh rồi chuyển sang trận, đừng khoá thẻ kết quả theo
}
// ---------- Phòng online ----------
const KHOA_PHONG = "webshare.ban.phong";
let phong = null, // phòng đang ở: { code, key }. Nhớ theo thẻ trình duyệt nên tải lại trang vẫn về đúng ghế
  ghe = [], songNguoi = 0, // ghế từng người do máy chủ báo; số người thật còn trong phòng
  connecting = false, rot = null, nghe = true, matLuc = 0, henNoi, henHoi;
function nhoPhong(v) {
  phong = v;
  try { v ? sessionStorage.setItem(KHOA_PHONG, JSON.stringify({ ...v, kind })) : sessionStorage.removeItem(KHOA_PHONG); } catch {}
}
const gui = (tin) => { if (ws?.readyState === 1) ws.send(JSON.stringify(tin)); };
const khoaMoi = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
async function connect(code, key = khoaMoi()) {
  if (connecting) return;
  connecting = true;
  const lai = !!phong; // đang chơi mà rớt mạng: giữ bàn trên màn hình
  if (!lai) {
    $("choi-mang").close();
    pending(true);
    $("error").textContent = "Đang kết nối…";
  }
  try {
    let address;
    if (location.pathname.startsWith("/ban/"))
      address = location.origin.replace("http", "ws");
    else {
      const { SERVER } = await import("../co-chien/may-chu.js");
      address =
        SERVER ||
        (["localhost", "127.0.0.1"].includes(location.hostname)
          ? "ws://" + location.hostname + ":3000"
          : "");
    }
    if (!address) {
      lobby("Trang này chưa cấu hình máy chủ phòng. Bạn vẫn có thể chơi với máy.");
      return;
    }
    const url = new URL("/ban/ws", address);
    const socket = (ws = new WebSocket(url));
    const timeout = setTimeout(() => fail("Máy chủ phòng chưa phản hồi. Thử lại hoặc chơi với máy."), lai ? 8000 : 75000);
    const thuc = setTimeout(() => { if (socket === ws && !phong) $("error").textContent = "Máy chủ miễn phí đang thức dậy, chờ khoảng 1 phút…"; }, 4000);
    socket.onopen = () => gui({ kind, code, key, ten: $("ten-toi").value.trim(), count: chosenCount(), map: $("map").value, opt: chosenOpt() });
    const fail = (rot = (message) => {
      if (socket !== ws) return;
      clearTimeout(timeout); clearTimeout(thuc);
      socket.onclose = null;
      socket.close();
      if (phong) matMang(); else lobby(message);
    });
    socket.onclose = () => fail("Mất kết nối với máy chủ phòng.");
    socket.onmessage = (e) => {
      if (socket !== ws) return;
      let msg;
      try { msg = JSON.parse(e.data); } catch { return lobby("Máy chủ trả về dữ liệu không hợp lệ."); }
      nghe = true;
      if (msg?.error) return lobby(msg.error);
      if (msg?.con) return;
      if (msg?.cam) return hienCam(...msg.cam);
      if (msg?.state?.kind !== kind) return lobby("Máy chủ trả về dữ liệu không hợp lệ.");
      clearTimeout(timeout); clearTimeout(thuc);
      const vuaNoi = matLuc > 0;
      matLuc = 0;
      nhoPhong({ code: msg.code, key });
      ghe = msg.ghe || [];
      songNguoi = msg.nguoi || msg.count;
      dongY = msg.again || 0;
      if (!vuaNoi && msg.ready && msg.revision === revision && msg.state.win !== null) return doiVan(); // hết ván: chỉ có người bấm Ván mới hoặc ra vào, bàn không đổi
      clearTimeout(chayT); $("match").classList.remove("xem-lai"); // đang xem lại ván cũ thì thôi
      s = msg.state;
      me = msg.p;
      ready = msg.ready;
      revision = msg.revision;
      undoAsk = msg.undoAsk;
      // Phòng online: máy chủ giữ giờ, máy này chỉ đếm lùi từ lúc nhận tin.
      clockAt = Date.now();
      clockSide = s.clock && ready && s.win === null ? s.turn : null;
      render(msg.code);
    };
  } catch {
    lobby("Kiểm tra lại địa chỉ máy chủ phòng.");
  } finally {
    connecting = false;
  }
}
// Rớt mạng: giữ nguyên bàn trên màn hình, cứ 1,5 giây thử vào lại ghế cũ, quá 2 phút thì thôi.
function matMang() {
  matLuc ||= Date.now();
  if (Date.now() - matLuc > 12e4) return lobby("Mất kết nối với máy chủ phòng.");
  ready = false;
  clockSide = null;
  clearTimeout(timer);
  if (!khung.querySelector(".mat-mang")) {
    const b = document.createElement("div");
    b.className = "mat-mang";
    b.setAttribute("role", "alert");
    b.textContent = "Mất mạng, đang vào lại phòng…";
    khung.append(b);
  }
  clearTimeout(henNoi);
  henNoi = setTimeout(noiLai, 1500);
}
const noiLai = () => { if (phong && ws?.readyState > 1) connect(phong.code, phong.key); };
// Mở lại màn hình hoặc có mạng lại: vào phòng ngay. Đường truyền có thể đã chết lúc máy ngủ mà trình duyệt chưa biết nên hỏi thử.
function tinhDay() {
  if (!phong || document.hidden) return;
  if (matLuc) { matLuc = Date.now(); clearTimeout(henNoi); return noiLai(); }
  const hoi = rot;
  nghe = false;
  gui({ hoi: 1 });
  clearTimeout(henHoi);
  henHoi = setTimeout(() => { if (!nghe && hoi === rot) hoi(); }, 4000);
}
document.addEventListener("visibilitychange", tinhDay);
addEventListener("online", tinhDay);
setInterval(() => matLuc || tinhDay(), 15000); // Render báo đóng chậm cả chục giây, đổi wifi sang 4G có khi không báo: tự hỏi đều cho chắc

// Phòng chờ: mã to, ghế nào có người, nút gửi link mời, thêm máy cho đủ người.
function phongCho(code) {
  const the = (lop, chu, ten = "div") => { const e = document.createElement(ten); e.className = lop; e.textContent = chu; return e; };
  const hop = the("phong-cho", ""), hang = the("pc-ghe", ""), tong = s.count || 2;
  for (let p = 0; p < tong; p++) {
    const g = ghe[p], o = the("pc-o" + (g ? "" : " trong") + (g?.vang ? " vang" : ""), "");
    o.append(the("seat-face", g ? MAT_MAY[p] : "?", "span"), the("", g ? ten(p) : "Còn trống", "b"));
    if (g?.vang) o.append(the("", "mất mạng", "small"));
    hang.append(o);
  }
  hop.append(the("", "Mã phòng"), the("pc-ma", code, "b"), hang);
  khung.append(hop);
  const link = `${location.origin}${location.pathname}?game=${kind}&phong=${code}`;
  const chep = async (nut, chu) => {
    try { await navigator.clipboard.writeText(chu); nut.textContent = "Đã chép"; } catch { $("note").textContent = "Máy không cho chép, bạn đọc mã phòng cho bạn bè nhé."; }
  };
  button(actions, "Gửi link mời", async (e) => {
    const nut = e.target;
    if (!navigator.share) return chep(nut, link);
    try { await navigator.share({ title: names[kind], text: `Vào chơi ${names[kind]} với mình, mã phòng ${code}`, url: link }); } catch (x) { if (x.name !== "AbortError") chep(nut, link); }
  }, "primary");
  button(actions, "Chép mã", (e) => chep(e.target, code), "phu");
  if (ghe.length > 1) button(actions, `Thêm ${tong - ghe.length} máy, chơi luôn`, () => gui({ themMay: true }));
}

// Biểu cảm và câu nói nhanh: gửi số thứ tự, máy chủ báo cho cả phòng.
const CAM = ["😀", "😂", "😮", "😭", "😡", "👍", "❤️", "🎉", "Nhanh lên!", "Hay quá!", "Hên thôi!", "Chịu thua!"];
CAM.forEach((chu, i) => button($("cam-ds"), chu, () => { gui({ cam: i }); $("cam-ds").hidden = true; }, i > 7 ? "chu" : ""));
$("cam-nut").onclick = (e) => { e.stopPropagation(); $("cam-ds").hidden = !$("cam-ds").hidden; };
document.addEventListener("click", (e) => { if (!$("cam-ds").contains(e.target)) $("cam-ds").hidden = true; });
function hienCam(p, i) {
  if (!CAM[i] || $("match").hidden) return;
  const cho = [...$("match").querySelectorAll(`[data-ghe="${p}"]`)].find((e) => e.getClientRects().length) || khung, r = cho.getBoundingClientRect();
  const b = document.createElement("div");
  b.className = "cam-bong" + (i > 7 ? " chu" : "");
  b.textContent = CAM[i];
  $("match").append(b);
  const w = b.offsetWidth, h = b.offsetHeight, kep = (v, max) => Math.max(6, Math.min(v, max - 6));
  b.style.left = kep(r.left + r.width / 2 - w / 2, innerWidth - w) + "px";
  b.style.top = kep(cho === khung ? r.top + 20 : r.top + r.height / 2 - h / 2, innerHeight - h) + "px";
  if (p !== me) sound("card");
  setTimeout(() => b.remove(), 2600);
}

$("host").onclick = () => { xoayNgang(); connect(""); };
$("join").onsubmit = (e) => {
  e.preventDefault();
  xoayNgang();
  connect($("code").value);
};
pending(false);
refreshResume();
if (kind === "ngua") {
  const theme = document.createElement("link");
  theme.rel = "stylesheet";
  theme.href = new URL("./ngua.css", import.meta.url);
  document.head.append(theme);
}
const board = $("board"),
  actions = $("actions"),
  khung = $("khung-ban");
khung.dataset.kind = kind;
khung.classList.toggle("la-bai", laBai);
const mine = () => ready && s.win === null && s.turn === me;
let maPhong, choT;
// Bàn đang diễn hoạt cảnh: giấu nút và ô gợi ý.
function cho(ms) {
  clearTimeout(choT);
  $("match").classList.toggle("cho", ms > 0);
  if (ms > 0) choT = setTimeout(() => $("match").classList.remove("cho"), ms);
}
// Vẽ bàn theo ván s, trả số mili giây hoạt cảnh.
function veBan() {
  if (kind === "caro") return renderCaro({ board, s, list, canMove: mine(), send, button, hint: hint?.move, thu: () => { sound("cham"); $("note").textContent = "Chạm lại ô đó để đánh, chạm ô khác để đổi."; } }), 0;
  if (kind === "dat") return renderPropertyBoard(board, actions, s, me, list, mine(), send, button, ten, $("minh"), !ws && !chung);
  if (kind === "oaq") return renderOAQ({ board, actions, s, me: nhin(), list, canMove: mine(), send, button, hint: hint?.move, hx: { tieng: sound, bayChu, nhip }, diem });
  if (s.hands) return cards();
  if (s.horses) return renderHorseBoard({ board, actions, state: s, me, canMove: mine(), list, send, ten });
  return grid();
}
// Ván mẫu để trưng bày: thế cờ giữa ván cho bàn có quân, có nhà.
function vanMau() {
  const buoc = { vua: 0, tuong: 14, up: 16, bai: 0, sam: 0, phom: 0, ngua: 90, dat: 70, thu: 14, caro: chosenOpt().co === "3" ? 4 : 18, oaq: 3 }[kind];
  for (let lan = 0; ; lan++) {
    s = start(kind, chosenCount(), $("map").value, chosenOpt());
    if (kind === "vua" && s.opt.xep !== "1") s.fen = "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 6";
    for (let i = 0; i < buoc && s.win === null; i++) { const m = moves(s); play(s, m[bot(m, "hard")]); }
    if (s.win === null || lan > 8) break;
  }
  s.last = s.line = null;
  s.ply = 1e6; // không phải nước vừa đi, khỏi diễn hoạt cảnh
}
// Bàn thật dựng nghiêng giữa sảnh. Có ván dở thì bày đúng thế cờ đó, đổi luật thì bày ván mẫu.
function trungBay(e) {
  const luu = !e && readSave();
  if (luu) s = luu.state;
  else vanMau();
  list = []; selected = []; hint = null; me = 0; ready = false;
  board.replaceChildren();
  if (laBai) {
    board.className = "cards-table quat";
    for (const v of { bai: [35, 39, 43, 47, 51], sam: [47, 48, 49, 50, 51], phom: [19, 23, 27, 31, 35] }[kind]) { const la = document.createElement("span"); la.className = "playing-card red"; cardFace(la, v); board.append(la); }
  } else veBan();
  s = null;
  for (const x of khung.querySelectorAll(".phong, .xx-ban, .phong-cho, .mat-mang")) x.remove();
  if (!khung.inert) { $("s-giua").append(khung); khung.inert = true; }
}
$("chon-luat").addEventListener("change", trungBay);
{ // kéo để xoay bàn
  const o = $("s-giua"); let x = null, goc = -16;
  o.addEventListener("pointerdown", (e) => { x = e.clientX; });
  o.addEventListener("pointermove", (e) => { if (x === null) return; goc += (e.clientX - x) * 0.3; x = e.clientX; o.style.setProperty("--g", goc + "deg"); });
}
function render(code) {
  clearTimeout(timer);
  maPhong = code;
  if (!laBai) selected = []; // bài: giữ các lá đang chọn sẵn trong lúc đợi lượt
  if (hint && hint.ply !== s?.ply) hint = null;
  if (hint) selected = [hint.move[0]];
  if (chung && s.win === null) me = s.turn;
  if (!ws) storeSave();
  if (khung.inert) { // từ sảnh vào ván: trả bàn về khung trận
    $("minh").before(khung);
    khung.inert = false;
  }
  $("menu").hidden = true;
  $("match").hidden = false;
  document.body.classList.add("dang-choi");
  $("ket-qua").hidden = true;
  $("exit").setAttribute("aria-label", ws ? "Rời phòng" : s.win === null ? "Tạm dừng" : "Về menu");
  $("cam-nut").hidden = !ws || !ready;
  $("mode").textContent = the ? `Cờ thế ${soThe(the.i)} · ${the.n} nước` : names[kind].replace(" miền Nam", "") + (chung ? " · Hai bên một máy" : thap ? ` · Tầng ${thap.i + 1}` : voDoi() ? " · Vô đối" : isElo && !ws ? " · Elo " + $("elo").value : "") + (s.thieu ? " · Chấp " + s.thieu.q.map((q) => ({ n: "mã", r: "xe", q: "hậu", 1: "xe", 2: "mã" })[q]).join(", ") : "");
  const luot = !ready
    ? `Chờ đủ người (${ghe.length}/${s.count || 2})`
    : s.win === (s.count || 2)
      ? "Hòa ván này"
      : s.win !== null
        ? chung ? ten(s.win) + " thắng!" : s.win === me
          ? "Bạn thắng!"
          : "Bạn thua"
        : mine() && !chung
          ? "Lượt của bạn"
          : ws || chung
            ? "Lượt của " + ten(s.turn)
            : ten(s.turn) + " đang nghĩ…";
  const vang = ws && ready && s.win === null ? ghe.findIndex((g) => g.vang) + 1 : 0; // số ghế + 1 của người đang mất mạng
  const hetNuoc = the && s.win === null && !mine() && conNuoc() < 1;
  $("status").textContent = !the ? luot : hetNuoc ? "Hết nước, chưa chiếu bí" : s.win === me ? "Giải đúng!" : s.win !== null ? "Chưa đúng" : mine() ? `Chiếu bí trong ${conNuoc()} nước` : luot;
  $("status").dataset.luot = s.win === null && mine() ? "minh" : "";
  $("note").textContent = !ready
    ? "Gửi link mời, bạn bè bấm vào là tới thẳng phòng này."
    : vang ? `📡 ${ten(vang - 1)} mất mạng, ${canMulti ? "vắng quá 20 giây thì máy đi thay" : "chờ vào lại tối đa 2 phút"}.`
    : the?.sai && s.win === null ? "Nước vừa rồi chưa đúng, đối thủ thoát được. Bấm Đi lại để thử nước khác" : doiTen(s.note);
  for (const x of khung.querySelectorAll(".phong, .xx-ban, .phong-cho, .mat-mang")) x.remove();
  board.replaceChildren();
  actions.replaceChildren();
  if (!ready) {
    for (const id of ["doi", "minh"]) $(id).hidden = true;
    board.className = "";
    phongCho(code);
    return;
  }
  while (dien.at(-1)?.[0] >= s.ply) dien.pop(); // đi lại hoặc ván mới thì bỏ các thế sau
  dien.push([s.ply, JSON.stringify(s), ...ghiBien()]);
  veBien();
  dai();
  showClock();
  list = mine() || !ws ? moves(s) : [];
  const ms = veBan();
  cho(ms);
  // AI VIP: tới lượt bạn thì tự tìm nước rất sâu và sáng ô đi, ô đến.
  if (vip && !the && !nghiem() && deepKinds.has(kind) && mine() && list.length) {
    if (hint) $("note").textContent = "👑 AI VIP chỉ: " + hint.text;
    else {
      $("note").textContent = "👑 AI VIP đang tính nước…";
      const ply = s.ply, state = s;
      // Stockfish / Fairy-Stockfish; trình duyệt không chạy được thì dùng AI của web
      engineMove(JSON.parse(JSON.stringify(s)), list, VIP_MS).catch(() => think(list, VIP_MS)).then((r) => {
        if (s !== state || s.ply !== ply || !r) return;
        const m = list[r.index];
        hint = { ply, move: m, text: (kind === "vua" ? m[0] + " → " + m[1] : "đi quân sáng màu") + " · " + (r.engine || "AI web") + " · độ sâu " + r.depth };
        render(maPhong);
      });
    }
  }
  // Đi lại (chơi với máy): nhớ thế cờ mỗi lần tới lượt bạn, bấm thì quay về lượt trước của bạn.
  if (!ws && !canMulti && !Number(s.opt?.gio) && !thap) { // Vô đối cũng được đi lại (người dùng dặn), chỉ leo tháp thì không
    const now = JSON.stringify(s);
    if (mine() && history.at(-1) !== now) history.push(now);
    if (history.length > (mine() ? 1 : 0) && (mine() || s.win !== null))
      button(actions, "↶ Đi lại", () => {
        if (mine()) history.pop();
        s = JSON.parse(history.pop()); // render sẽ đẩy lại thế này vào history
        if (the) the.sai = false;
        if (kind === "up") xaoUp(s); // đi lại không được biết trước quân úp
        clockSide = null;
        render();
      }, "phu");
  }
  if (!ws && GOI_Y.has(kind) && mine() && !hint && !nghiem()) button(actions, "💡 Gợi ý", goiY, "phu");
  if (coDaRa()) button(actions, kind === "up" ? "Quân chưa lật" : "Bài đã ra", moDaRa, "phu");
  // Xin đi lại khi online: bên kia đồng ý thì máy chủ lùi về trước nước của bạn.
  if (ws && ready && isElo && s.win === null) {
    const say = (undo) => gui({ undo });
    if (undoAsk === me) actions.append("Đang chờ bạn kia cho đi lại…");
    else if (undoAsk === 1 - me) {
      actions.append("Bạn kia xin đi lại. ");
      button(actions, "✔ Cho đi lại", () => say("yes"));
      button(actions, "✖ Không", () => say("no"));
    } else if (s.ply > (me === 0 ? 0 : 1)) button(actions, "↶ Xin đi lại", () => say("ask"));
  }
  if (s.win !== null) {
    button(actions, the ? (s.win === me ? "Thế sau" : "Thử lại") : ws ? chuVan() : chuLai(), choiLai, "primary");
    if (dien.length > 2) button(actions, "⏮ Xem lại", () => xemLai(0), "phu");
    ketQua(ms, luot);
  }
  feedback(ms);
  if (!ws && !the && deepKinds.has(kind) && botLevel() >= 1400) { // tải trong lúc bạn đang nghĩ; mức Vô đối thì nghĩ trước luôn
    if (voDoi() && mine()) nghiTruoc(JSON.parse(JSON.stringify(s))); else napSan(kind);
  }
  // cá ngựa không có nước nào thì tự chuyển lượt, phỏm không ăn được thì tự bốc, khỏi bắt bấm
  if (mine() && list.length === 1 && ((kind === "ngua" && list[0][0] === "pass") || list[0][0] === "boc")) {
    const state = s, ply = s.ply;
    timer = setTimeout(() => { if (s === state && s.ply === ply) send(0); }, ms + 900);
  }
  if (hetNuoc) button(actions, "Thử lại", () => moThe(the.i), "primary");
  else if (s.win === null && !ws && !mine())
    timer = setTimeout(async () => {
      const state = s, ply = s.ply, [lau, depth] = the ? [4000, 2 * conNuoc() + 1] : NGHI[kind]?.[botLevel()] || [0];
      const ms = Math.min(lau, s.clock ? Math.max(60, s.clock[s.turn] / 25) : lau); // có đồng hồ thì chia đều giờ, đừng để thua vì hết giờ
      // Cờ vua, cờ tướng từ Elo 1400: bộ não thật (Stockfish), sức theo SUC trong engine.mjs. Dưới 1400: máy JS nhìn 1–2 nước. Trình duyệt không chạy được thì dùng máy tính nước của web.
      const nham = !the && botLevel() === 600 && Math.random() < 0.35; // mức thấp nhất: thỉnh thoảng đi vội như người mới chơi
      const r = !ms || nham ? null : !the && deepKinds.has(kind) && botLevel() >= 1400 ? await naoNghi(ms, depth) : await think(list, ms, depth);
      if (s !== state || s.ply !== ply || s.win !== null) return;
      if (the && r && r.score > -1e6 + 2 * conNuoc() + 1 && (r.depth >= depth || r.score < -9e5)) the.sai = true; // tìm đủ sâu mà không bị chiếu bí kịp số nước còn lại
      play(s, list[r ? r.index : bot(list, botLevel())]);
      render();
    }, Math.max(550, ms + 300));
}
async function naoNghi(ms, depth) {
  const state = s, ds = list;
  napSan(kind).then(() => clearTimeout(cham));
  const cham = setTimeout(() => { if (s === state && !mine()) $("note").textContent = "Máy đang tải bộ não, chỉ lâu ở lần đầu…"; }, 1500);
  return engineMove(JSON.parse(JSON.stringify(s)), ds, ms, botLevel()).catch(() => think(ds, ms, depth, state)).finally(() => clearTimeout(cham));
}
function choiLai() {
  if (the) return moThe(s.win === me ? theSau() : the.i);
  if (ws) return gui({ again: true });
  if (thap) return moTang(s.win === me && thap.i < 9 ? thap.i + 1 : thap.i);
  history = [];
  clockSide = null;
  s = vanMoi(s);
  me = chung ? s.turn : benMinh(me);
  if (!chung) chap(s);
  render();
}
// Online: đủ người bấm Ván mới thì máy chủ chia ván mới; chưa đủ thì ghi số người đã bấm.
let dongY = 0;
const chuVan = () => "Ván mới" + (dongY ? ` (${dongY}/${songNguoi} người đồng ý)` : "");
function doiVan() {
  $("kq-lai").textContent = chuVan();
  const b = !$("match").classList.contains("xem-lai") && actions.querySelector(".primary");
  if (b) b.textContent = chuVan();
}
// Gợi ý một nước tốt khi đấu với máy: cờ vua, cờ tướng tính sâu; các trò khác lấy nước máy mức khó nhất sẽ đi.
const GOI_Y = new Set(["vua", "tuong", "up", "thu", "caro", "oaq", "bai", "sam", "phom", "ngua", "dat"]);
async function goiY(e) {
  const state = s, ply = s.ply;
  e.target.disabled = true;
  const khoa = the && !s.ply ? list.findIndex((m) => (kind === "vua" ? m[0] + m[1] : xqSq(m[0]) + xqSq(m[1])) === the.khoa) : -1;
  const r = khoa >= 0 ? { index: khoa } : the ? await think(list, 4000, 2 * conNuoc()) : deepKinds.has(kind) ? await engineMove(JSON.parse(JSON.stringify(s)), list, 1000).catch(() => think(list, 900, 6, state)) : NGHI[kind] ? (await think(list, 900, 14)) || { index: bot(list, "super") } : { index: bot(list, "super") };
  if (s !== state || s.ply !== ply || !r || !mine()) return;
  const m = list[r.index];
  const loi = { khong: "chưa đủ chắc để báo sâm", sam: "bài này báo sâm được", boc: "bốc bài", an: "ăn lá này" }[m[0]];
  if (loi) return void ($("note").textContent = "Gợi ý: " + loi + ".");
  if (laBai) return chonBai(m[1] || []);
  if (kind === "dat") return void ($("note").textContent = "Gợi ý: " + tenNuocDat(s, m) + ".");
  if (kind === "ngua") return void ($("note").textContent = "Gợi ý: " + (m[0] === "roll" ? "tung xúc xắc" : s.horses[me][m[0]] < 0 ? "ra quân" : `đi ngựa ${m[0] + 1}`) + ".");
  hint = { ply, move: m };
  render();
}
// Bài đã ra (tiến lên, sâm, phỏm) và quân chưa lật (cờ úp): chỉ đếm những gì ai cũng đã thấy trên bàn, không nhìn bài ai.
const daThay = () => new Set([...(s.ra || []), ...(s.rac || []).flat(), ...(s.an || []).flat(), ...(s.ha || []).flat(2).filter(Number.isInteger)]);
const coDaRa = () => s.win === null && (kind === "up" || kind === "phom" || !!s.ra);
function moDaRa() {
  const E = (the, lop, chu = "") => Object.assign(document.createElement(the), { className: lop, textContent: chu }), o = $("dr-ds");
  $("dr-ten").textContent = kind === "up" ? "Quân chưa lật" : "Bài đã ra";
  if (kind === "up") {
    $("dr-chu").textContent = "Những quân chưa ai lật mặt. Quân bị ăn lúc còn úp vẫn nằm trong số này, trừ khi chính bạn ăn.";
    o.className = "dr-up";
    o.replaceChildren(...[me, 1 - me].map((p) => {
      const h = E("div", "dr-hang"), phe = p ? -1 : 1;
      h.append(E("b", "", p === me ? "Của bạn" : "Của " + ten(p)));
      [0, 2, 2, 2, 2, 0, 2, 5].forEach((n, k) => {
        const con = n - s.board.filter((v) => v === k * phe).length - s.an[1 - p].filter((v) => v === k || (p !== me && v === k + 10)).length;
        if (n && con > 0) { const x = E("span", ""); x.append(glyph(k * phe), E("small", "", "×" + con)); h.append(x); }
      });
      return h;
    }));
  } else {
    const ra = daThay(), minh = new Set(s.hands[me]);
    $("dr-chu").textContent = `Đã ra ${ra.size} lá. Lá mờ là đã ra, lá viền vàng đang ở tay bạn, còn lại là chưa thấy.`;
    o.className = "dr-bai";
    o.replaceChildren(...range(52).map((v) => { const l = laNho(v); if (ra.has(v)) l.classList.add("roi"); else if (minh.has(v)) l.classList.add("minh"); return l; }));
  }
  $("da-ra").showModal();
}
let ketT;
// Thẻ kết quả hiện giữa bàn sau khi hoạt cảnh cuối diễn xong.
function ketQua(ms, chu) {
  clearTimeout(ketT);
  const state = s;
  ketT = setTimeout(() => {
    if (s !== state || $("match").hidden) return;
    const thang = s.win === me, hoa = s.win === (s.count || 2), hop = $("ket-qua");
    hop.dataset.kq = thang || (chung && !hoa) ? "thang" : hoa ? "hoa" : "thua";
    $("kq-hinh").textContent = thang || (chung && !hoa) ? "🏆" : hoa ? "🤝" : "💪";
    $("kq-chu").textContent = the ? (thang ? "Giải đúng!" : "Chưa đúng") : chu;
    $("kq-y").textContent = the ? `Cờ thế ${soThe(the.i)} · đã giải ${daGiai().size}/${THE[kind].length}` : thap ? loiThap(thang) : doiTen(s.note);
    $("kq-lai").textContent = !the ? (ws ? chuVan() : chuLai()) : thang ? "Thế sau" : "Thử lại";
    const [a, b, c] = thanhTich();
    $("kq-tt").textContent = ws || the || chung ? "" : `Thắng ${a} · Thua ${b}` + (c ? " · Hoà " + c : "");
    $("kq-lai-xem").hidden = dien.length < 3; $("kq-lai-xem").textContent = coPhanTich() ? "Xem lại và phân tích" : "Xem lại từng nước";
    hop.hidden = false;
    $("kq-lai").focus({ preventScroll: true });
  }, ms + 900);
}
$("kq-lai").onclick = choiLai;
// Xem lại ván vừa xong: vẽ từng thế đã nhớ, không đụng tới ván đã lưu. Bấm thoát thì về thế cuối.
function xemLai(i, chay = i === 0) {
  clearTimeout(chayT); clearTimeout(ketT); clearTimeout(timer);
  const cuoi = dien.length - 1, state = JSON.parse(dien[i][1]);
  $("ket-qua").hidden = true;
  s = state; ready = false; list = []; selected = []; hint = null;
  $("match").classList.add("xem-lai");
  for (const x of khung.querySelectorAll(".phong, .xx-ban, .phong-cho, .mat-mang")) x.remove();
  board.replaceChildren(); actions.replaceChildren(); dai();
  if (coPhanTich()) phanTich();
  const nen = pt?.kq.loi[i + 1] && pt.ds[i].tot; // nước kế là nước sai: sáng nước nên đi
  if (nen) { hint = { ply: s.ply, move: nen }; selected = [nen[0]]; }
  const ms = veBan(); cho(0);
  actions.replaceChildren(); $("minh").hidden = true;
  $("status").textContent = `Nước ${i}/${cuoi}`;
  const sai = pt?.kq.loi[i];
  $("note").textContent = [sai && `${sai.ten} của ${BEN[kind][pt.ds[i - 1].turn]}. ◀ xem nước nên đi.`, nen && `Nên đi theo ô sáng${kind === "vua" ? `: ${nen[0]} → ${nen[1]}` : ""}.`].filter(Boolean).join(" ") || doiTen(s.note || "");
  vePhanTich(i);
  const nut = (chu, ten, den, tat) => { const b = button(actions, chu, () => xemLai(den, false)); b.setAttribute("aria-label", ten); b.disabled = tat; };
  nut("⏮", "Về đầu ván", 0, i === 0); nut("◀", "Nước trước", Math.max(0, i - 1), i === 0);
  const c = button(actions, chay && i < cuoi ? "⏸" : "▶ Chạy", () => (chay && i < cuoi ? xemLai(i, false) : xemLai(i < cuoi ? i : 0, true)), "primary");
  c.setAttribute("aria-label", chay && i < cuoi ? "Dừng" : "Tự chạy"); c.classList.toggle("dang-chay", chay && i < cuoi);
  nut("▶|", "Nước sau", Math.min(cuoi, i + 1), i === cuoi); nut("⏭", "Tới cuối ván", cuoi, i === cuoi);
  button(actions, "Xong", () => { clearTimeout(chayT); $("match").classList.remove("xem-lai"); s = JSON.parse(dien[cuoi][1]); ready = true; render(maPhong); });
  if (chay && i < cuoi) chayT = setTimeout(() => s === state && xemLai(i + 1, true), Math.max(650, ms + 250));
}
// Phân tích ván cờ vua, cờ tướng khi xem lại: worker chấm lần lượt từng thế, chỗ nghi sai thì tính lại sâu hơn.
const BEN = { vua: ["Trắng", "Đen"], tuong: ["Đỏ", "Đen"], thu: ["Đỏ", "Lam"], caro: ["X", "O"], oaq: ["Người 1", "Người 2"] };
// [độ sâu và thời gian lượt nhanh], [lượt kỹ], hệ số đổi điểm về thang "100 là một tốt"
const CHAM = { vua: [[350, 4], [1200, 6], 1], thu: [[250, 30], [900, 30], 1], caro: [[250, 30], [900, 30], 0.5], oaq: [[200, 30], [700, 30], 45] };
CHAM.tuong = CHAM.vua;
const coPhanTich = () => !!CHAM[kind] && !!worker && !the && !(s.cells?.length < 100);
let pt = null; // { cuoi: thế cuối của ván, ds: từng thế, kq: kết quả chấm, chay, xong }
async function phanTich() {
  const cuoi = dien.at(-1)[1];
  if (pt?.cuoi !== cuoi) {
    const ds = dien.map(([ply, chu]) => { const the = JSON.parse(chu); return { the, ply, turn: the.turn, win: the.win, muc: 0 }; });
    pt = { cuoi, ds, kq: cham(ds) };
  }
  if (pt.chay || pt.xong) return;
  const p = pt, con = () => pt === p && $("match").classList.contains("xem-lai"), ban = (t) => (kind === "vua" ? t.fen : JSON.stringify([t.board, t.cells, t.pits, t.score, t.turn]));
  // lượt 1: nhìn nhanh cả ván. Lượt 2: tính kỹ hai thế trước và sau mỗi nước nghi sai.
  const tinh = async (i, muc) => {
    const d = p.ds[i];
    if (d.win !== null || d.muc >= muc) return true;
    const l = moves(d.the), r = await think(l, ...CHAM[kind][muc - 1], d.the);
    if (!r) return con();
    Object.assign(d, { v: r.score * CHAM[kind][2], tot: l[r.index], muc });
    if (p.ds[i + 1]) { const thu = JSON.parse(JSON.stringify(d.the)); play(thu, d.tot); p.ds[i + 1].trung = ban(thu) === ban(p.ds[i + 1].the); }
    p.kq = cham(p.ds);
    if (con()) vePhanTich();
    return con();
  };
  p.chay = true;
  let tiep = true;
  for (let i = 0; tiep && i < p.ds.length; i++) tiep = await tinh(i, 1);
  for (let i = 1; tiep && i < p.ds.length; i++) if (p.kq.loi[i]) tiep = (await tinh(i - 1, 2)) && (await tinh(i, 2));
  p.chay = false; p.xong = tiep;
  if (tiep) xemLai(nuocXem, !!actions.querySelector(".dang-chay")); // vẽ lại cho hiện lời nhắc của nước đang xem
  else if (con()) phanTich(); // thoát ra rồi vào lại đúng lúc đang dở
}
// Biên bản: mỗi thế trong dien nhớ thêm chữ ghi nước vừa đi và người đi. Chỉ hiện khi cột bên còn chỗ (khung.css).
function ghiBien() {
  const cu = dien.at(-1) && JSON.parse(dien.at(-1)[1]);
  return cu && cu.ply < s.ply && cu.kind === s.kind ? [ghiNuoc(cu, s), cu.turn] : ["", -1];
}
function veBien() {
  const ds = dien.filter((d) => d[3] >= 0 && d[2]), hop = $("bien-ban"), doi = !canMulti;
  hop.hidden = !ds.length;
  if (hop.hidden) return;
  const khai = khaiCuoc(kind, dien[0][0] === 0 && !the && s.opt?.xep !== "1" ? ds.slice(0, 12).map((d) => d[2]) : []);
  $("bb-khai").textContent = khai || "Biên bản";
  $("bb-ds").className = doi ? "doi" : "";
  $("bb-ds").replaceChildren(...ds.slice(-80).map((d) => { const e = document.createElement("li"); if (doi) { const n = document.createElement("small"); n.textContent = Math.ceil(d[0] / 2) + "."; if (d[0] % 2) e.append(n); e.append(d[2]); } else { const b = document.createElement("b"); b.textContent = ten(d[3]) + ": "; const chu = doiTen(d[2]); e.append(b, chu.startsWith(ten(d[3]) + " ") ? chu.slice(ten(d[3]).length + 1) : chu); } return e; }));
  $("bb-ds").scrollTop = 1e6;
}
let nuocXem = 0;
function vePhanTich(i = nuocXem) {
  nuocXem = i;
  const el = $("phan-tich");
  el.hidden = !pt || pt.cuoi !== dien.at(-1)?.[1];
  if (el.hidden) return;
  const { kq: { p, loi, dung }, ds } = pt, n = ds.length - 1, X = (k) => ((k / n) * 100).toFixed(2), Y = (v) => (40 - v * 40).toFixed(1);
  const co = p.flatMap((v, k) => (v === null ? [] : [[k, v]])), xongMot = ds.filter((d) => d.muc || d.win !== null).length;
  $("pt-hinh").innerHTML = (co.length ? `<path d="M${X(co[0][0])} 40${co.map(([k, v]) => `L${X(k)} ${Y(v)}`).join("")}L${X(co.at(-1)[0])} 40z" class="duoi"/>` : "")
    + `<path d="M0 20H100" class="giua"/><path d="M${X(i)} 0V40" class="day"/>`;
  $("pt-cham").replaceChildren(...Object.entries(loi).map(([k, l]) => { const c = document.createElement("i"); c.dataset.muc = l.muc; c.style.left = X(k) + "%"; c.style.top = 100 - p[k] * 100 + "%"; return c; }));
  $("pt-keo").max = n; $("pt-keo").value = i;
  $("pt-chu").textContent = pt.xong ? "Đi chuẩn: " + [0, 1].map((b) => `${BEN[kind][b]}${b === me && !chung ? " (bạn)" : ""} ${dung[b] ?? "–"}%`).join(" · ") : xongMot < ds.length ? `Đang chấm ${xongMot}/${ds.length} thế…` : "Đang xem kỹ nước nghi sai…";
}
$("pt-keo").oninput = (e) => xemLai(+e.target.value, false);
$("kq-lai-xem").onclick = () => xemLai(0);
$("kq-xem").onclick = () => ($("ket-qua").hidden = true);
$("kq-menu").onclick = () => lobby();
// Thanh tên hai bên của trò hai người: quân đang cầm, quân đã ăn, điểm, đồng hồ.
const GIA = { vua: { p: 1, n: 3, b: 3, r: 5, q: 9 }, tuong: [0, 9, 4, 2, 2, 0, 5, 1, 0] };
function quanNho(v, side) {
  if (kind === "vua") return quanCoVua(v, side ? "b" : "w");
  if (kind === "thu") return junglePiece(side ? -v : v);
  return glyph(side ? -v : v);
}
function biAn(p) { // quân của bên kia mà bên p đã ăn
  if (kind === "up") return s.an[p].map((v) => (v < 10 ? v : s.win !== null || p === me ? v - 10 || 10 : 10)).sort((a, b) => a - b); // 10: quân úp chưa biết mặt
  const q = 1 - p, dau = {}, con = {};
  const dem = (o, ds) => ds.forEach((x) => (o[x] = (o[x] || 0) + 1));
  if (kind === "vua") {
    const chu = (fen) => [...fen.split(" ")[0]].filter((x) => (q ? /[a-z]/ : /[A-Z]/).test(x)).map((x) => x.toLowerCase());
    dem(dau, chu(new Chess().fen()));
    dem(con, chu(s.fen));
    for (const k of "qrbn") if (con[k] > dau[k]) { con.p = (con.p || 0) + con[k] - dau[k]; con[k] = dau[k]; } // tốt đã phong cấp
  } else {
    const cua = (b) => b.filter((v) => (q ? v < 0 : v > 0)).map(Math.abs);
    dem(dau, cua(banDau ||= start(kind, 2, null, s.opt).board));
    dem(con, cua(s.board));
  }
  if (s.thieu?.ben === q) for (const k of s.thieu.q) dau[k]--; // quân chấp không phải quân bị ăn
  return Object.entries(dau).flatMap(([k, n]) => Array(Math.max(0, n - (con[k] || 0))).fill(kind === "vua" ? k : Number(k)));
}
let banDau;
function dai() {
  for (const [id, p] of [["doi", 1 - nhin()], ["minh", nhin()]]) {
    const el = $(id);
    el.hidden = canMulti;
    if (canMulti) continue;
    el.className = "dai" + (s.turn === p && s.win === null ? " luot" : "");
    const mat = document.createElement("span"), chu = document.createElement("b"), an = document.createElement("span"), gio = document.createElement("span");
    mat.className = "mat";
    if (kind === "caro") mat.innerHTML = p ? "◯" : "✕", mat.classList.add(p ? "o" : "x");
    else if (kind === "oaq") mat.textContent = p === me && !chung ? "🙂" : thap ? DOI_THU[thap.i][0] : chung ? "🙂" : ws ? "😎" : "🤖";
    else mat.append(quanNho({ vua: "k", tuong: 5, up: 5, thu: 8 }[kind], p));
    chu.textContent = ten(p) + (chung ? "" : { vua: [" · Trắng", " · Đen"], tuong: [" · Đỏ", " · Đen"], up: [" · Đỏ", " · Đen"], thu: [" · Đỏ", " · Lam"], caro: [" · X", " · O"] }[kind]?.[p] || "");
    if (thap && p !== me && kind !== "oaq") chu.prepend(DOI_THU[thap.i][0] + " ");
    an.className = "an";
    if (kind === "oaq") { an.classList.add("diem"); an.dataset.p = p; }
    else if (kind !== "caro") {
      const ds = biAn(p), gia = GIA[kind];
      an.append(...ds.map((v) => quanNho(v, 1 - p)));
      if (gia) {
        const hon = ds.reduce((n, v) => n + gia[v], 0) - biAn(1 - p).reduce((n, v) => n + gia[v], 0);
        if (hon > 0) { const h = document.createElement("small"); h.textContent = "+" + hon; an.append(h); }
      }
    }
    gio.className = "gio";
    gio.dataset.side = p;
    el.dataset.ghe = p;
    gio.hidden = true;
    el.replaceChildren(mat, chu, an, gio);
  }
}
const diem = (ds) => { for (const e of document.querySelectorAll(".diem")) e.textContent = ds[e.dataset.p] + " điểm"; };
// Đồng hồ cờ: trừ thời gian bên vừa đi mỗi lần vẽ, hết giờ thì thua.
let clockSide = null, clockAt = 0, undoAsk = null;
const fmt = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
function showClock() {
  const min = Number(s.opt?.gio) || 0;
  if (!min || (ws && !s.clock)) { clockSide = null; return; }
  if (!ws) {
    s.clock ||= [min * 6e4, min * 6e4];
    const now = Date.now();
    if (clockSide !== null) s.clock[clockSide] -= now - clockAt;
    clockSide = s.win === null ? s.turn : null;
    clockAt = now;
  }
  for (const e of document.querySelectorAll(".gio")) { e.hidden = false; e.textContent = fmt(s.clock[e.dataset.side]); }
  tickClock();
}
function tickClock() {
  if (!s || clockSide === null || $("match").hidden) return;
  const left = Math.max(0, s.clock[clockSide] - (Date.now() - clockAt)), el = document.querySelector(`.gio[data-side="${clockSide}"]`);
  if (!el) return;
  el.textContent = fmt(left);
  el.classList.toggle("gap", left < 20000);
  if (left <= 0 && !ws) { // online: chờ máy chủ báo hết giờ
    s.clock[clockSide] = 0;
    s.win = 1 - clockSide;
    s.note = "Hết giờ!";
    clockSide = null;
    s.ply++;
    render();
  }
}
setInterval(tickClock, 250);
// Tiếng, rung, pháo giấy lúc hết ván. Tiếng của từng nước do mỗi bàn tự phát khớp với hoạt cảnh; caro và bài thì phát ở đây.
let fxPly = -1, fxWin = null;
function feedback(ms) {
  if (s.ply !== fxPly && fxPly >= 0 && s.ply > fxPly) {
    if (kind === "caro") sound("move");
    else if (s.hands && s.note.startsWith("Bỏ lượt")) sound("nhac");
    if (s.win !== null && fxWin === null) {
      const hoa = s.win === (s.count || 2), thang = s.win === me || (chung && !hoa);
      const xong = the && daGiai(), moi = !the || (thang && !xong.has(the.i));
      if (the && thang) try { localStorage.setItem(THE_KEY, JSON.stringify([...xong.add(the.i)])); } catch {}
      if (the?.ngay && thang) thuongNgay();
      if (thap && thang) quaTang(ms + 900);
      if (!ws && !the && !chung && !s.thieu) try { const t = thanhTich(); t[thang ? 0 : hoa ? 2 : 1]++; localStorage.setItem(TT_KEY, JSON.stringify(t)); } catch {}
      if (!hoa) sound(thang ? "win" : "lose", (ms + 400) / 1000);
      if (moi && !chung) HoSo.ghi({ game: "ban", thang }, ms + 900); // giải lại thế cũ thì không cộng điểm nữa
      if (thang) setTimeout(confetti, ms + 500);
      else if (!hoa) shake(khung, 10, ms + 300);
    }
  }
  fxPly = s.ply;
  fxWin = s.win;
}
// Bảng cài đặt: đổi màu thì chỉ đổi CSS, đổi kiểu quân hay ô gợi ý thì vẽ lại bàn.
const hopCaiDat = $("cai-dat");
MucHinh.khiDoi = () => {}; // bàn cờ vẽ bằng trang web, đổi mức là kiểu trong style.css đổi theo
$("cd-ds").after(MucHinh.hang(hopCaiDat, { khung: false }));
const doiCai = (k) => {
  if (k === "nhac") nhacNen();
  if (k === "am") sound("move");
  if (k === "chu" || k === "goi") s ? render(maPhong) : trungBay();
};
const veCaiDat = () => { $("cd-ds").replaceChildren(); dungCaiDat($("cd-ds"), kind, doiCai); }; // dựng lại mỗi lần mở, vì có thể vừa mua thêm màu
$("mo-kho").onclick = () => { $("kho-vi").replaceChildren(KhoDo.vi()); veKho($("kho-ds"), kind, doiCai); $("kho-do").showModal(); };
for (const b of document.querySelectorAll(".mo-cai-dat")) b.onclick = () => { veCaiDat(); const ngu = $("lang-switch"); if (ngu) $("cd-ds").before(ngu); hopCaiDat.showModal(); };
$("cd-dong").onclick = () => hopCaiDat.close();
hopCaiDat.onclick = (e) => { if (e.target === hopCaiDat) hopCaiDat.close(); };
// trình duyệt chỉ cho phát tiếng sau lần chạm đầu
addEventListener("pointerdown", nhacNen, { once: true });
// Xoay máy: bàn bài xếp lại số hàng lá trên tay.
matchMedia("(orientation: portrait)").addEventListener("change", () => { if (laBai && s && ready && !$("match").hidden) render(maPhong); });
// Vẽ lại cả bàn mỗi nước, nên nhớ lần vẽ trước để quân trượt, quân bị ăn bay đi và bài bay từ tay ra bàn.
let shownPly = -1, truocO = new Map(), vuaTha = false, vuaKeo = false;
const giamO = (r) => [r.x + r.width / 2, r.y + r.height / 2];
// Nhấc el từ chỗ cũ (khung chữ nhật from) sang chỗ hiện tại, hơi nhấc lên giữa đường.
function slide(el, from, ms, tre = 0, xoay = 0) {
  if (!el?.animate || !from || !ms) return;
  const to = el.getBoundingClientRect(), [x, y] = giamO(to), [a, b] = giamO(from), k = from.width / to.width || 1;
  const o = el.closest(".tile") || el;
  o.style.zIndex = 6;
  el.animate([{ transform: `translate(${a - x}px,${b - y}px) scale(${k}) rotate(${xoay}deg)` },
    { transform: `translate(${(a - x) / 2}px,${(b - y) / 2 - to.height * 0.16}px) scale(${(k + 1) / 2 * 1.16}) rotate(${xoay / 2}deg)`, offset: 0.5 }, { transform: getComputedStyle(el).transform }],
    { duration: ms, delay: tre, fill: "backwards", easing: "cubic-bezier(.35,.1,.25,1)" }).onfinish = () => (o.style.zIndex = "");
}
const HAN = [" 俥傌相仕帥砲兵兵", " 車馬象士將炮卒卒"], VIET = ["", "Xe", "Mã", "Tượng", "Sĩ", "Tướng", "Pháo", "Tốt", "Tốt"];
function glyph(v) {
  const p = document.createElement("span"), k = Math.abs(v), viet = cd.chu === "viet";
  p.className = "piece-glyph" + (k > 9 ? " up" : "") + (v < 0 ? " den" : " do") + (k === 8 ? " liet" : "") + (viet ? " viet" : "");
  p.textContent = k > 9 ? "" : viet ? VIET[k] : HAN[+(v < 0)][k];
  return p;
}
// Cờ úp: quân còn úp trượt tới ô mới rồi lật mặt. Trả về lúc lật xong.
function latQuan(o, quan, tu, ms, lau) {
  const lung = glyph(quan.classList.contains("den") ? -11 : 11);
  lung.classList.add("dang-lat");
  o.append(lung);
  slide(lung, tu, ms);
  lung.animate([{ scale: "1 1" }, { scale: "0 1.08" }], { duration: lau / 2, delay: ms, fill: "forwards", easing: "ease-in" }).onfinish = () => lung.remove();
  quan.animate([{ scale: "0 1.08" }, { scale: "1.12 1.12", offset: 0.7 }, { scale: "1 1" }], { duration: lau, delay: ms + lau / 2, fill: "backwards" });
  sound("card", (ms + lau / 2) / 1000);
  return ms + lau * 1.5;
}
function grid() {
  const royal = kind === "vua",
    animal = kind === "thu",
    up = kind === "up",
    w = royal ? 8 : animal ? 7 : 9;
  const c = royal ? new Chess(s.fen) : null;
  const pieces = c ? c.board().flat() : up && s.win !== null && s.that ? s.board.map((v, i) => (Math.abs(v) > 9 && s.that[i] ? Math.sign(v) * s.that[i] : v)) : s.board; // cờ úp hết ván thì lật hết
  const key = (i) => (royal ? "abcdefgh"[i % 8] + (8 - Math.floor(i / 8)) : i);
  const phe = s.turn ? -1 : 1;
  const chieu = s.win === null && (royal ? c.isCheck() : up ? biChieu(s.board, phe) : kind === "tuong" && pseudo(s.board, -phe, false).some(([, j]) => s.board[j] === 5 * phe));
  board.className = "grid " + (up ? "tuong up" : kind);
  board.style.setProperty("--w", w);
  if (chieu) $("note").textContent += ($("note").textContent ? " · " : "") + "Chiếu!";
  const cuaMinh = (id) => mine() && list.some((m) => String(m[0]) === id);
  const toSang = () => {
    for (const t of board.querySelectorAll(".tile")) {
      const den = selected.length && mine() && list.some((m) => m[0] === selected[0] && String(m[1]) === t.dataset.id);
      t.classList.toggle("chosen", t.dataset.id === String(selected[0]));
      t.classList.toggle("target", !!den && cd.goi);
      t.setAttribute("aria-pressed", String(t.dataset.id === String(selected[0])));
      t.setAttribute("aria-label", t.dataset.ten + (den ? ", Có thể đi tới" : ""));
    }
  };
  const chon = (id) => { selected = String(selected[0]) === id || !id ? [] : [royal ? id : Number(id)]; if (selected.length) sound("cham"); toSang(); };
  const diToi = (id, tha) => {
    const targets = list.filter((m) => m[0] === selected[0] && String(m[1]) === id);
    if (!mine() || !targets.length) return false;
    vuaTha = tha;
    if (targets.length === 1) send(list.indexOf(targets[0]));
    else { // phong cấp: chọn quân ngay trên bàn
      khung.querySelector(".phong")?.remove();
      const h = document.createElement("div");
      h.className = "phong";
      for (const m of targets) button(h, "", () => send(list.indexOf(m))).append(quanCoVua(m[3], me ? "b" : "w"));
      h.childNodes.forEach((b, i) => b.setAttribute("aria-label", "Phong " + { q: "Hậu", b: "Tượng", r: "Xe", n: "Mã" }[targets[i][3]]));
      khung.append(h);
    }
    return true;
  };
  for (const idx of range(pieces.length)) {
    const i = nhin() ? pieces.length - 1 - idx : idx,
      v = pieces[i],
      id = key(i);
    const side = royal ? +(v?.color === "b") : +(v < 0);
    const terrain = animal ? jungleTerrain(i, river(i), trap(i)) : null;
    const tile = button(board, "", () => {
      if (vuaKeo || !mine() || diToi(String(id), false)) return;
      if (cuaMinh(String(id))) chon(String(id));
      else {
        if (v && (royal ? side === me : v * phe > 0)) { sound("sai"); tile.firstElementChild.animate?.([0, -4, 4, -2, 0].map((x) => ({ translate: x + "px" })), 240); } // quân mình nhưng không có nước đi
        chon("");
      }
    }, "tile " + (v ? colors[side] : ""));
    const viTri = royal ? id : "Hàng " + (Math.floor(i / w)+1) + ", cột " + (i % w + 1);
    const tenQuan = royal && v
      ? ({ k:"Vua",q:"Hậu",r:"Xe",b:"Tượng",n:"Mã",p:"Tốt" })[v.type] + (side ? " đen" : " trắng")
      : kind === "tuong" && v
        ? ["", "Xe", "Mã", "Tượng", "Sĩ", "Tướng", "Pháo", "Tốt", "Tốt liệt"][Math.abs(v)] + (side ? " đen" : " đỏ")
        : up && v ? (Math.abs(v) > 9 ? `Quân úp ${side ? "đen" : "đỏ"}, đi như ${TEN_UP[Math.abs(v) - 10]}` : TEN_UP[Math.abs(v)] + (side ? " đen" : " đỏ"))
        : animal ? jungleLabel(v) : "";
    tile.dataset.ten = [viTri, terrain?.label, tenQuan || "Ô trống"].filter(Boolean).join(", ");
    if (up && s.win !== null && Math.abs(s.board[i]) > 9) tile.classList.add("con-up");
    if (v) tile.append(animal ? junglePiece(v) : royal ? quanCoVua(v.type, v.color) : glyph(v));
    if (royal) {
      const toaDo = (lop, chu) => { const r = document.createElement("span"); r.className = lop; r.textContent = chu; tile.append(r); };
      if (idx % 8 === 0) toaDo("coord-rank", 8 - Math.floor(i / 8));
      if (idx >= 56) toaDo("coord-file", "abcdefgh"[i % 8]);
    }
    tile.dataset.id = id;
    if (((i % w) + Math.floor(i / w)) % 2) tile.classList.add("dark");
    if (terrain) tile.classList.add(...terrain.classes);
    if (hint && hint.move[1] === id) tile.classList.add("hint");
    if (s.last?.includes(id)) tile.classList.add("last");
    if (chieu && v && (royal ? v.type === "k" && side === s.turn : v === 5 * phe)) tile.classList.add("chieu");
  }
  toSang();

  // Kéo thả: nhấc quân theo ngón tay hoặc chuột, thả vào ô đi được là đi.
  board.onpointerdown = (e) => {
    const tile = e.target.closest?.(".tile"), quan = tile?.firstElementChild;
    if (e.button || !tile || !cuaMinh(tile.dataset.id) || $("match").classList.contains("cho")) return;
    let keo = false, tren = null;
    const di = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const dx = ev.clientX - e.clientX, dy = ev.clientY - e.clientY;
      if (!keo && Math.hypot(dx, dy) < 8) return;
      if (!keo) { keo = true; if (String(selected[0]) !== tile.dataset.id) chon(tile.dataset.id); quan.classList.add("dang-keo"); tile.style.zIndex = 8; }
      quan.style.transform = `translate(${dx}px,${dy - (ev.pointerType === "touch" ? tile.offsetHeight * 0.6 : 0)}px) scale(1.35)`; // chạm: nâng quân lên khỏi ngón tay
      const o = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.(".tile");
      if (o !== tren) { tren?.classList.remove("tren"); tren = o?.classList.contains("target") ? o : null; tren?.classList.add("tren"); }
    };
    const tha = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      removeEventListener("pointermove", di); removeEventListener("pointerup", tha); removeEventListener("pointercancel", tha);
      if (!keo) return;
      vuaKeo = true;
      setTimeout(() => (vuaKeo = false)); // bỏ qua cú click đi kèm lúc thả tay
      const o = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.(".tile");
      if (ev.type === "pointerup" && o && diToi(o.dataset.id, true)) return;
      tren?.classList.remove("tren");
      quan.classList.remove("dang-keo");
      quan.style.transform = tile.style.zIndex = "";
    };
    addEventListener("pointermove", di); addEventListener("pointerup", tha); addEventListener("pointercancel", tha);
  };

  let ms = 0;
  if (s.last && s.ply === shownPly + 1) {
    const at = (id) => board.querySelector(`.tile[data-id="${id}"]`), k = nhip();
    const [a, b] = s.last, den = at(b), quan = den.firstElementChild, biAn = truocO.get(String(b)), nguoi = den.classList.contains("blue") ? 1 : 0;
    ms = vuaTha ? 0 : 330 * k;
    slide(quan, at(a).getBoundingClientRect(), ms);
    if (s.lat && k) ms = latQuan(den, quan, at(a).getBoundingClientRect(), ms, 220 * k);
    if (royal && /^O-O/.test(s.note)) { // nhập thành: xe chạy theo vua
      const h = b[1], [tu, toi] = b[0] === "g" ? ["h", "f"] : ["a", "d"];
      slide(at(toi + h).firstElementChild, at(tu + h).getBoundingClientRect(), 330 * k, ms * 0.4);
    }
    if (biAn && k) { // quân bị ăn bay về khay của bên ăn
      const ma = document.createElement("div"), khay = $(nguoi === nhin() ? "minh" : "doi").querySelector(".an").getBoundingClientRect(), [x, y] = giamO(den.getBoundingClientRect());
      ma.className = "bi-an";
      ma.append(biAn);
      den.append(ma);
      den.style.zIndex = 5;
      ma.animate([{ transform: "none" }, { transform: `translate(${(khay.x + 20 - x) / 2}px,${(khay.y - y) / 2 - 30}px) rotate(160deg) scale(1.1)`, offset: 0.45 }, { transform: `translate(${khay.x + 20 - x}px,${khay.y + khay.height / 2 - y}px) rotate(340deg) scale(.4)`, opacity: 0.4 }],
        { duration: 520 * k, delay: ms * 0.85, fill: "both", easing: "ease-in" }).onfinish = () => { ma.remove(); den.style.zIndex = ""; };
    }
    sound(biAn ? "capture" : "move", ms * 0.0009);
    if (biAn) shake(khung, 3, ms);
    if (chieu) { sound("check", ms / 1000 + 0.12); bao(khung, royal ? "Chiếu!" : "Chiếu tướng!", ms); }
  }
  vuaTha = false;
  truocO = new Map([...board.querySelectorAll(".tile")].filter((t) => t.matches(".coral, .blue")).map((t) => [t.dataset.id, t.firstElementChild]));
  shownPly = s.ply;
  return ms;
}

let truocBai = new Map(), chong = [], chonBai = () => {};
const MAT_MAY = ["🦊", "🐼", "🐯", "🐨"];
const matMay = (p) => (thap && s.count === 2 ? DOI_THU[thap.i][0] : MAT_MAY[p]);
function cards() {
  const count = s.hands.length, k = nhip(), moi = s.ply === shownPly + 1, chia = !s.ply && shownPly !== 0;
  selected = selected.filter((v) => s.hands[me].includes(v));
  board.className = "cards-table n" + count + (kind === "phom" ? " phom" : "") + (s.win !== null ? " het" : "");
  const diemCua = (p) => (s.tally ? `${s.tally[p] > 0 ? "+" : s.tally[p] < 0 ? "−" : ""}${Math.abs(s.tally[p])} điểm` : "");
  const the = (lop, chu = "", ten = "span") => { const e = document.createElement(ten); e.className = lop; e.textContent = chu; return e; };
  const phom = kind === "phom", hoi = kind === "sam" && s.hoi < count; // hoi: đang hỏi báo sâm
  // Bài đã bày ra của một người chơi phỏm: phỏm đã hạ, lá đã ăn còn giữ trên tay, lá đã đánh.
  const khay = (p, lop = "") => {
    const k = the("khay " + lop), them = (lop, ds) => { if (ds.length) { const h = the(lop); h.append(...ds.map(laNho)); k.append(h); } };
    s.ha[p]?.forEach((f) => them("k-phom", f));
    if (!s.ha[p]) them("k-an", s.an[p]);
    them("k-rac", s.rac[p]);
    return k;
  };
  // Ghế theo chiều đánh: người kế tiếp ngồi bên phải.
  const ghe = new Map();
  range(count - 1).forEach((j) => {
    const p = (me + 1 + j) % count, n = s.hands[p].length ?? s.hands[p], hang = s.done?.indexOf(p) ?? -1;
    const seat = the("seat " + [["tren"], ["phai", "trai"], ["phai", "tren", "trai"]][count - 2][j] + (s.turn === p && s.win === null ? " active-turn" : "") + (ws && ghe[p]?.vang ? " vang" : ""), "", "div");
    seat.dataset.ghe = p;
    if ((s.win !== null || MIS.bat("coi")) && Array.isArray(s.hands[p]) && n) { // hết ván hoặc bật Coi bài: lật bài còn lại trên tay
      seat.classList.add("lat");
      const con = the("khay"), h = the("k-con");
      h.append(...s.hands[p].map(laNho)); con.append(h);
      seat.append(the("seat-face", matMay(p)), the("seat-name", ten(p)), con);
      seat.children[1].append(the("", diemCua(p), "small"));
      if (phom) seat.append(khay(p));
      board.append(seat); ghe.set(p, seat);
      return;
    }
    const fan = the("mini-fan");
    fan.setAttribute("aria-hidden", "true");
    for (let i = 0; i < n; i++) { const la = document.createElement("i"); la.style.setProperty("--g", (i - (n - 1) / 2) * 5 + "deg"); fan.append(la); }
    const ten1 = the("seat-name", ten(p));
    ten1.append(the("", diemCua(p), "small"));
    seat.append(the("seat-face", matMay(p)), ten1, fan, the("seat-so", hang >= 0 ? (kind === "sam" ? "Hết bài" : "Hết bài, thứ " + (hang + 1)) : n + " lá"));
    if (phom) seat.append(khay(p));
    if (kind === "sam" && n === 1 && s.win === null) seat.append(the("seat-bo nong", "Báo 1!", "em"));
    if (s.sam === p) seat.append(the("seat-bo nong", "Báo sâm", "em"));
    if (s.passed?.[p] && hang < 0) seat.append(the("seat-bo", "Bỏ lượt", "em"));
    board.append(seat);
    ghe.set(p, seat);
  });

  const felt = the("table-center", "", "div");
  if (phom) phomGiua(felt, the);
  else if (!s.table.length) chong = [];
  else if (chong.at(-1)?.join() !== s.table.join()) chong = [...chong.slice(-2), s.table];
  if (hoi) felt.append(the("table-hint", mine() ? `Báo sâm không? Đánh hết bài không ai chặn được thì mỗi nhà trả 20 điểm, bị chặn thì bạn đền.` : ten(s.turn) + " đang tính báo sâm…", "p"));
  else if (!phom) felt.append(the("table-hint", s.table.length ? (s.lead >= 0 ? "Bài của " + ten(s.lead) : "Bài trên bàn") : kind === "bai" && !s.ply && mine() ? "Lượt đầu: đánh kèm " + cardName(s.hands[me][0]) : s.win === null ? "Vòng mới, " + (mine() ? "bạn đánh gì cũng được" : ten(s.turn) + " đánh trước") : "", "p"));
  if (!phom) chong.forEach((bo, j) => {
    const cu = j < chong.length - 1, pile = the("cards-pile" + (cu ? " cu" : ""), "", "div");
    pile.style.setProperty("--xoay", ((bo[0] * 7 + bo.length * 5) % 15) - 7 + "deg"); // mỗi bộ nằm nghiêng một kiểu, cố định theo lá
    if (cu) pile.setAttribute("aria-hidden", "true");
    else { pile.setAttribute("role", "img"); pile.setAttribute("aria-label", bo.map(cardName).join(", ")); }
    pile.style.setProperty("--n", bo.length);
    for (const value of bo) {
      const el = the("playing-card table-card" + (value % 4 >= 2 ? " red" : ""));
      el.dataset.card = value;
      cardFace(el, value);
      pile.append(el);
    }
    felt.append(pile);
  });
  board.append(felt);

  const cua = the("cua-minh" + (mine() ? " active-turn" : ""), "", "div"), picked = the("da-chon");
  picked.setAttribute("role", "status");
  const dong = the("hand-title", "", "div");
  dong.dataset.ghe = me;
  dong.append(the("", `Bạn · ${s.hands[me].length} lá` + (s.tally ? " · " + diemCua(me) : "")), ...(phom ? [khay(me, "cua-toi")] : []), picked);
  const hand = the("cards-hand", "", "div"), la = new Map();
  const hit = button(actions, "Đánh bài", () => {}, "primary");
  const nuoc = (a) => (mine() ? list.findIndex((m) => m[0] === a) : -1);
  hit.hidden = s.win !== null || (mine() && (hoi || (phom && s.buoc === "boc")));
  if (nuoc("pass") >= 0) button(actions, "Bỏ lượt", () => send(0));
  if (nuoc("an") >= 0) button(actions, "Ăn " + cardName(laAn(s)), () => send(nuoc("an")), "primary");
  if (nuoc("boc") >= 0) button(actions, "Bốc bài", () => send(nuoc("boc")), nuoc("an") < 0 ? "primary" : "");
  if (hoi && mine()) { button(actions, "Không báo", () => send(nuoc("khong")), "primary"); button(actions, "Báo sâm!", () => send(nuoc("sam"))); }
  const capNhat = () => {
    for (const [v, el] of la) { const co = selected.includes(v); el.classList.toggle("card-picked", co); el.setAttribute("aria-pressed", String(co)); }
    const i = mine() ? list.findIndex((m) => m[1]?.join() === selected.join()) : -1;
    hit.disabled = i < 0;
    hit.onclick = () => { selected = []; send(i); };
    picked.textContent = !selected.length ? "" : i >= 0 || !mine() ? "Đã chọn " + selected.length + " lá" : phom ? (s.buoc === "boc" ? "Bốc hoặc ăn trước đã" : "Lá này thuộc phỏm đã ăn, không đánh được")
      : kind === "sam" && honSam(selected, s.table) ? (selected.length === 1 && selected[0] >> 2 < s.hands[me].at(-1) >> 2 ? "Người kế còn 1 lá hoặc chỉ còn lại heo: không đánh được" : "Không được để lại toàn heo")
      : s.table.length ? "Bộ này không chặn được" : "Chưa thành bộ";
  };
  const lat = (v, bat) => { selected = (bat ? [...(phom ? [] : selected.filter((x) => x !== v)), v] : selected.filter((x) => x !== v)).sort((a, b) => a - b); sound("cham"); capNhat(); };
  chonBai = (ds) => { selected = [...ds]; if (!ds.length) $("note").textContent = "Gợi ý: nên bỏ lượt, giữ bài đẹp lại."; capNhat(); };
  // phỏm: xếp các phỏm đang có lên trước, lá lẻ theo sau
  const nhom = phom ? xep(s.hands[me], s.ha[me] ? [] : s.an[me]) : null, thuoc = new Set(nhom?.phom.flat());
  const bai = nhom ? [...nhom.phom.flat(), ...nhom.le] : s.hands[me], hai = khung.clientWidth < 560 && bai.length > 7, giua = hai ? Math.ceil(bai.length / 2) : bai.length;
  for (const hang of [bai.slice(0, giua), bai.slice(giua)]) {
    if (!hang.length) continue;
    const h = the("hang", "", "div");
    h.style.setProperty("--n", hang.length);
    hang.forEach((value, i) => {
      const x = i - (hang.length - 1) / 2, goc = Math.min(2.4, 22 / hang.length);
      const el = button(h, "", (e) => e.detail || lat(value, !selected.includes(value)), "playing-card" + (value % 4 >= 2 ? " red" : "")); // chuột và ngón tay đi đường pointerdown bên dưới
      el.style.setProperty("--g", x * goc + "deg");
      el.style.setProperty("--h", x * x * goc * 0.42 + "px");
      el.setAttribute("aria-label", cardName(value));
      el.dataset.card = value;
      if (thuoc.has(value)) el.classList.add("trong-phom");
      if (phom && s.an[me].includes(value)) el.classList.add("la-an");
      cardFace(el, value);
      la.set(value, el);
    });
    hand.append(h);
  }
  // Chạm một lá để chọn, vuốt ngang qua nhiều lá để chọn cả dãy.
  hand.onpointerdown = (e) => {
    const dau = e.target.closest?.(".playing-card");
    if (!dau || e.button || s.win !== null) return;
    const bat = !dau.classList.contains("card-picked"), qua = new Set();
    const cham = (el) => { if (!el || qua.has(el) || !hand.contains(el)) return; qua.add(el); lat(Number(el.dataset.card), bat); };
    cham(dau);
    const di = (ev) => cham(document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.(".playing-card"));
    const het = () => { removeEventListener("pointermove", di); removeEventListener("pointerup", het); removeEventListener("pointercancel", het); };
    addEventListener("pointermove", di); addEventListener("pointerup", het); addEventListener("pointercancel", het);
  };
  cua.append(dong, hand);
  board.append(cua);
  capNhat();

  let ms = 0;
  if (phom && moi) ms = phomDien(felt, la, ghe, k);
  else if (moi && !phom && s.table.length && !s.note.startsWith("Bỏ lượt")) {
    // lá mới đánh bay từ tay mình hoặc từ ghế người đánh ra giữa bàn
    const tu = ghe.get(s.lead)?.querySelector(".mini-fan, .khay").getBoundingClientRect();
    felt.querySelectorAll(".cards-pile:not(.cu) .table-card").forEach((el, j) => slide(el, truocBai.get(Number(el.dataset.card)) || tu, 360 * k, j * 35 * k, s.lead === me ? 0 : 140));
    ms = k ? 360 * k + s.table.length * 35 * k : 0;
    sound("card", ms * 0.0005);
    if (s.chop) { bao(khung, "Chặt!", ms * 0.8); sound("capture", ms / 1000, 1.3); shake(board, 9, ms); }
    if (s.note.includes("Báo 1!")) sound("nhac", ms / 1000);
  } else if (moi && s.note.endsWith("báo sâm!")) { bao(khung, "Báo sâm!", 0); sound("check"); ms = 900 * k; }
  else if (chia && k) {
    const [x, y] = giamO(felt.getBoundingClientRect());
    [...la.values()].forEach((el, j) => {
      const [a, b] = giamO(el.getBoundingClientRect());
      el.animate?.([{ transform: `translate(${x - a}px,${y - b}px) rotate(180deg) scale(.5)`, opacity: 0 }, { transform: getComputedStyle(el).transform, opacity: 1 }], { duration: 320 * k, delay: j * 55 * k, fill: "backwards", easing: "cubic-bezier(.2,.7,.3,1)" });
      sound("card", j * 0.055 * k, 0.45);
    });
    ms = (320 + 55 * la.size) * k;
  }
  truocBai = new Map([...la].map(([v, el]) => [v, el.getBoundingClientRect()]));
  shownPly = s.ply;
  return ms;
}
// Giữa bàn phỏm: nọc bài và lá người trước vừa đánh.
function phomGiua(felt, the) {
  const con = s.noc.length ?? s.noc, q = (s.turn + s.count - 1) % s.count, v = s.buoc === "boc" ? s.rac[q].at(-1) : undefined;
  const luot = Math.min(LUOT, Math.floor(s.luot / s.count) + 1), an = mine() && list.some((m) => m[0] === "an");
  felt.append(the("table-hint", s.win !== null ? "" : `Lượt ${luot}/${LUOT}${luot === LUOT ? ": đánh xong là hạ bài" : ""} · ` + (mine() ? (s.buoc === "danh" ? "bạn chọn một lá để đánh" : an ? "ăn lá này hoặc bốc" : "không ăn được, tự bốc…") : ten(s.turn) + (s.buoc === "danh" ? " đang chọn lá đánh" : " đang bốc bài")), "p"));
  const hang = the("phom-giua", "", "div");
  const boc = button(hang, "", () => { const i = list.findIndex((m) => m[0] === "boc"); if (mine() && i >= 0) send(i); }, "noc" + (con ? "" : " het"));
  boc.append(the("noc-so", con)); boc.setAttribute("aria-label", `Nọc còn ${con} lá, bấm để bốc`);
  if (v !== undefined) {
    const el = button(hang, "", () => { const i = list.findIndex((m) => m[0] === "an"); if (mine() && i >= 0) send(i); }, "playing-card table-card" + (v % 4 >= 2 ? " red" : "") + (an ? " an-duoc" : ""));
    el.setAttribute("aria-label", cardName(v) + (an ? ", bấm để ăn" : "")); el.dataset.card = v; cardFace(el, v);
  } else hang.append(the("cho-la"));
  felt.append(hang);
}
// Hoạt cảnh phỏm: lá đánh ra bay từ tay hoặc ghế vào giữa, lá bốc bay từ nọc, lá ăn bay từ giữa về.
function phomDien(felt, la, ghe, k) {
  const ai = s.buoc === "boc" ? (s.turn + s.count - 1) % s.count : s.turn, cho = ghe.get(ai)?.querySelector(".mini-fan, .khay"), ms = 340 * k;
  const giua = felt.querySelector(".table-card"), noc = felt.querySelector(".noc").getBoundingClientRect(), an = s.note.startsWith("Ăn"), u = s.note.includes(" ù!");
  if (s.buoc === "boc" && !u) slide(giua, truocBai.get(Number(giua?.dataset.card)) || cho?.getBoundingClientRect(), ms, 0, 140);
  else if (ai === me) { for (const [v, el] of la) if (!truocBai.has(v)) slide(el, an ? felt.querySelector(".cho-la")?.getBoundingClientRect() : noc, ms); }
  else if (cho && k) { // người khác bốc hoặc ăn: một lá nhỏ bay về ghế
    const c = an && s.an[ai].length ? laNho(s.an[ai].at(-1)) : Object.assign(document.createElement("i"), { className: "la-up" });
    c.classList.add("bay"); cho.append(c); slide(c, an ? felt.querySelector(".cho-la")?.getBoundingClientRect() || noc : noc, ms); setTimeout(() => c.remove(), ms + 40);
  }
  sound("card", ms * 0.0005);
  if (an) { sound("capture", ms / 1000, 1.2); bao(khung, "Ăn!", ms * 0.8); }
  if (u) { bao(khung, "Ù!", ms); shake(board, 9, ms); }
  return ms;
}
trungBay();

// Tên hiện cho bạn chơi thấy, nhớ trên máy này và dùng chung với Cổ Chiến.
$("ten-toi").value = (localStorage.getItem("name") || "").slice(0, 14);
$("ten-toi").onchange = (e) => localStorage.setItem("name", e.target.value.trim());
// Tải lại trang giữa ván thì về lại phòng cũ; mở từ link mời thì vào thẳng phòng.
{
  let cu = null;
  try { cu = JSON.parse(sessionStorage.getItem(KHOA_PHONG)); } catch {}
  const moi = tham.get("phong");
  if (moi) { tham.delete("phong"); window.history.replaceState(null, "", "?" + tham); }
  if (cu?.kind === kind && (!moi || moi === cu.code)) connect(cu.code, cu.key);
  else if (/^\d{8}$/.test(moi || "")) {
    const key = khoaMoi();
    try { sessionStorage.setItem(KHOA_PHONG, JSON.stringify({ code: moi, key, kind })); } catch {} // trang có thể tự tải lại một lần khi mới mở, nhớ khoá trước để không ngồi hai ghế
    connect(moi, key);
  }
}

// ---------- Menu MIS (../mis.js) ----------
{
  const van = () => { if (!s || s.win !== null || $("match").hidden || the) throw Error("chưa vào ván"); return s; };
  const veLai = () => { if (s && !$("match").hidden) render(maPhong); };
  const dich = () => range(s.count || 2).filter((p) => p !== me);
  // Chia lại những lá còn trên tay mọi người (phỏm: cả nọc). dep: mình lấy bài mạnh nhất. Lá đã ăn ở phỏm thì giữ nguyên.
  const chiaLai = (dep) => {
    van();
    const giu = s.hands.map((h, p) => (s.an?.[p] || []).filter((c) => h.includes(c))), so = s.hands.map((h, p) => h.length - giu[p].length);
    const kho = [...s.hands.flatMap((h, p) => h.filter((c) => !giu[p].includes(c))), ...(s.noc || [])];
    for (let i = kho.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [kho[i], kho[j]] = [kho[j], kho[i]]; }
    if (dep) {
      // Bài lá: nhiều bộ cùng số và lá to. Phỏm: bộ ba cùng số, còn lại lấy lá ít nút.
      const dem = (c) => kho.filter((x) => x >> 2 === c >> 2).length, diem = new Map(kho.map((c) => [c, kind === "phom" ? (dem(c) > 2 ? 100 : 0) - (c >> 2) : (c >> 2) + (dem(c) > 3 ? 6 : 0)]));
      kho.sort((a, b) => diem.get(b) - diem.get(a) || b - a);
    }
    for (const p of [me, ...dich()]) s.hands[p] = [...giu[p], ...kho.splice(0, so[p])].sort((a, b) => (kind === "phom" ? nut(a) - nut(b) : 0) || a - b);
    if (s.noc) s.noc = kho;
    veLai();
  };
  const bai = [
    { k: "coi", ten: "Coi bài người khác", lam: veLai },
    { ten: "Xáo lại bài mọi người", lam: () => chiaLai(false) },
    { ten: "Đổi lấy bài đẹp nhất", lam: () => chiaLai(true) },
  ];
  const co = [
    { ten: "Máy giỏi nhất đi thay một nước", lam: () => {
      van();
      if (!mine() || !list.length) return "Chờ tới lượt bạn.";
      const state = s, ply = s.ply;
      (deepKinds.has(kind) ? engineMove(JSON.parse(JSON.stringify(s)), list, 1200).catch(() => think(list, 1200)) : Promise.resolve(null)).then((r) => { if (s === state && s.ply === ply && mine()) send(r ? r.index : bot(list, "super")); });
      return "Đang tìm nước đi…";
    } },
  ];
  // Các bàn cờ giữ quân trong s.board, số dương là bên đi trước. Vua, tướng (5) và hang không đụng tới.
  if (["tuong", "up", "thu"].includes(kind)) co.push({ ten: "Bỏ quân mạnh nhất của máy", lam: () => {
    van();
    const gia = (v) => (kind === "thu" ? v : { 1: 1, 2: 4, 3: 2, 4: 1, 6: 9 }[v % 10] || 3), ben = me ? 1 : -1;
    const ds = [...s.board.keys()].filter((i) => s.board[i] * ben > 0 && (kind === "thu" || Math.abs(s.board[i]) !== 5)).sort((a, b) => gia(Math.abs(s.board[b])) - gia(Math.abs(s.board[a])));
    if (ds.length < 2) return "Máy không còn quân để bỏ.";
    s.board[ds[0]] = 0; if (s.that) s.that[ds[0]] = 0;
    veLai();
  } });
  const them = kind === "dat" ? [
    { ten: "Tiền của bạn", so: () => s.money[me], dat: (n) => { van(); s.money[me] = n; veLai(); } },
    { ten: "Đất đai", chon: () => s.owner.flatMap((o, i) => (SQUARES[i].t === "land" ? [[i, SQUARES[i].n + (o === me ? " (của bạn)" : "")]] : [])), nut: [["Lấy", (i) => { van(); s.owner[i] = me; veLai(); }], ["Bỏ", (i) => { van(); s.owner[i] = -1; s.houses[i] = 0; veLai(); }]] },
  ] : kind === "ngua" ? [{ ten: "Tung ra 6", lam: () => { van(); if (!mine() || !s.die) return "Tung xúc xắc trước rồi bấm nút này."; s.die = 6; s.note = "Xúc xắc 6"; veLai(); } }] : [];
  // Tự đánh: nghĩ hết sức rồi đi như người bấm, nên chơi phòng cũng dùng được.
  let nghiHo = false;
  const tuDanh = async () => {
    if (nghiHo || $("match").hidden || !mine() || !list.length || $("match").classList.contains("cho")) return;
    nghiHo = true;
    try {
      const state = s, ply = s.ply, ds = list, may = (ms, sau) => think(ds, ms, sau, state);
      const khoa = the && !s.ply ? ds.findIndex((m) => (kind === "vua" ? m[0] + m[1] : xqSq(m[0]) + xqSq(m[1])) === the.khoa) : -1;
      const nghi = ds.length < 2 ? null : khoa >= 0 ? { index: khoa } : the ? may(4000, 2 * conNuoc()) : deepKinds.has(kind) ? engineMove(JSON.parse(JSON.stringify(s)), ds, 1500).catch(() => may(1500, 30)) : NGHI[kind] ? may(1200, 40) : null;
      const [r] = await Promise.all([nghi, new Promise((xong) => setTimeout(xong, 600))]);
      if (MIS.bat("tuDanh") && s === state && s.ply === ply && list === ds && mine()) send(r?.index >= 0 ? r.index : bot(ds, "super"));
    } finally { nghiHo = false; }
  };
  MIS.menu({ ten: "ban-" + kind, mang: () => ws && "khach", muc: [ // máy chủ giữ ván, nên ở phòng chỉ còn các mục đi nước hợp lệ
    { k: "tuDanh", ten: "Tự đánh", khach: 1, moi: tuDanh },
    ...(["bai", "sam", "phom"].includes(kind) ? bai : [...co, ...them]),
    { ten: "Thắng nhanh", lam: () => { van(); s.win = me; s.ply++; s.note = "Thắng nhanh bằng menu MIS"; render(maPhong); } },
  ] });
}
