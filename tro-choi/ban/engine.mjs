// Bộ não cho máy mức cao và AI VIP: Stockfish 19 (cờ vua), Fairy-Stockfish + mạng nơ-ron (cờ tướng). Nguồn và giấy phép: engine/README.md.
import { Chess } from "./chess.mjs";
import { xuLap } from "./rules.mjs";
const here = (f) => new URL(f, import.meta.url).href;
export const VO_DOI = 3000; // mức cao nhất: bộ não chạy hết sức
// Mức trên màn hình → UCI_Elo của bộ não [cờ vua, cờ tướng]. UCI_Elo thấp thì bộ não cố tình đi bừa: để 1400 nó chỉ ngang máy JS nhìn 1 nước.
// Các bậc này đo bằng cho đấu nhau, bậc trên thắng bậc dưới rõ rệt; đổi số thì đo lại.
const SUC = { 1400: [2200, 2100], 1800: [2600, 2450], 2200: [3000, 2800] };
let chess, xq, queue = Promise.resolve();
let nhieuNhan = true; // bản Stockfish nhiều nhân; hỏng một lần thì từ đó dùng bản một nhân
const soNhan = () => Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));

function chessEngine() {
  chess ||= (() => {
    const nhieu = nhieuNhan && globalThis.crossOriginIsolated && soNhan() > 1;
    const w = new Worker(here(`engine/stockfish/stockfish-19-lite${nhieu ? "" : "-single"}.js`));
    let f = () => {};
    w.onmessage = (e) => f(String(e.data));
    const send = (c) => w.postMessage(c);
    w.onerror = () => { chess = null; if (nhieu) nhieuNhan = false; f("bestmove (none)"); };
    if (nhieu) send("setoption name Threads value " + soNhan());
    send("setoption name Hash value 64");
    return { send, listen: (g) => (f = g), tat: () => w.terminate() };
  })();
  return chess;
}
// Mạng nơ-ron 5 MB. Trình duyệt không tải hay không giải nén được thì bộ não vẫn chạy bằng cách chấm điểm cũ, yếu hơn.
async function napMang(sf) {
  try {
    const res = await fetch(here("engine/fairy/xiangqi-c07e94a5c7cb.nnue.gz"));
    if (!res.ok) return;
    const mang = new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
    sf.FS.writeFile("/xiangqi.nnue", mang);
    sf.postMessage("setoption name EvalFile value /xiangqi.nnue");
  } catch (e) { console.warn("Không nạp được mạng nơ-ron cờ tướng", e); }
}
function xqEngine() {
  // Fairy-Stockfish chạy đa luồng nên cần SharedArrayBuffer (trang phải cross-origin isolated).
  xq ||= (async () => {
    if (!globalThis.crossOriginIsolated) throw new Error("not isolated");
    if (!globalThis.Stockfish) await new Promise((ok, fail) => {
      const tag = Object.assign(document.createElement("script"), { src: here("engine/fairy/stockfish.js"), onload: ok, onerror: fail });
      document.head.append(tag);
    });
    const sf = await globalThis.Stockfish({ locateFile: (f) => here("engine/fairy/" + f) });
    let f = () => {};
    sf.addMessageListener((line) => f(String(line)));
    sf.postMessage("setoption name UCI_Variant value xiangqi");
    sf.postMessage("setoption name Threads value " + soNhan());
    sf.postMessage("setoption name Hash value 64");
    await napMang(sf);
    return { send: (c) => sf.postMessage(c), listen: (g) => (f = g) };
  })();
  xq.catch(() => { xq = null; }); // mất mạng giữa chừng thì lần sau thử lại
  return xq;
}
// Tải sẵn bộ não ngay khi vào ván, để nước đầu khỏi chờ.
export const napSan = (kind) => (kind === "tuong" ? xqEngine().then(() => true, () => false) : Promise.resolve(!!chessEngine()));

// Cờ tướng: bàn 9×10, ô 0 ở góc trên trái (bên đen); ký hiệu UCI: cột a–i, hàng 1–10 tính từ bên đỏ.
const xqSq = (i) => "abcdefghi"[i % 9] + (10 - Math.floor(i / 9));
function xqFen({ board, turn }) {
  const rows = [];
  for (let y = 0; y < 10; y++) {
    let row = "", empty = 0;
    for (let x = 0; x < 9; x++) {
      const v = board[y * 9 + x];
      if (!v) { empty++; continue; }
      if (empty) row += empty;
      empty = 0;
      const c = " RNBAKCP*"[Math.abs(v)]; // tốt liệt (8) không đi, không bị ăn, chỉ cản đường: đúng nghĩa ô tường (*)
      row += v > 0 ? c : c.toLowerCase();
    }
    rows.push(row + (empty || ""));
  }
  return rows.join("/") + (turn ? " b" : " w") + " - - 0 1";
}
// Bộ não cần biết các nước vừa đi thì mới tránh lặp thế (đang hơn) hoặc chủ động lặp (đang kém).
// Trả về lệnh position: thế cũ nhất còn nhớ, rồi các nước dẫn tới thế hiện tại.
export function viTriTuong(s) {
  const the = (s.seen || []).map((x) => { const m = x.match(/^(.*,-?\d)(-?1)$/); return { board: m[1].split(",").map(Number), turn: m[2] === "1" ? 0 : 1 }; });
  if (the.at(-1)?.board.join() !== s.board.join()) return "position fen " + xqFen(s);
  const di = the.slice(1).map(({ board }, i) => { const cu = the[i].board, j = board.findIndex((v, k) => v && v !== cu[k]); return xqSq(cu.findIndex((v, k) => v && !board[k])) + xqSq(j); });
  return "position fen " + xqFen(the[0]) + (di.length ? " moves " + di.join(" ") : "");
}
export function viTriVua(s) {
  const lui = Number(s.fen.split(" ")[4]) || 0, the = [...(s.seen || []), s.fen].slice(-1 - lui), di = []; // quá lần ăn quân, đi tốt gần nhất thì không lặp lại được nữa
  for (let i = 1; i < the.length; i++) {
    const m = new Chess(the[i - 1]).moves({ verbose: true }).find((x) => x.after === the[i]);
    if (!m) return "position fen " + s.fen;
    di.push(m.from + m.to + (m.promotion || ""));
  }
  return "position fen " + the[0] + (di.length ? " moves " + di.join(" ") : "");
}

// Mức Vô đối: nghĩ tiếp trong lúc người chơi đang nghĩ. Kết quả nằm lại trong bảng nhớ của bộ não nên lượt sau tìm được sâu hơn.
const DOAN_MS = 20000; // nghĩ lâu hơn thì điện thoại nóng máy
let dungDoan = null, doanThe = "", soLuot = 0;
export function nghiTruoc(s) {
  const the = s.kind === "tuong" ? viTriTuong(s) : viTriVua(s), luot = soLuot;
  if (the === doanThe) return; // bàn vẽ lại nhiều lần trong một lượt
  doanThe = the;
  queue = queue.then(async () => {
    const e = s.kind === "tuong" ? await xqEngine() : chessEngine();
    if (luot !== soLuot) return; // người chơi đã đi rồi
    await new Promise((xong) => {
      const hen = setTimeout(() => e.send("stop"), DOAN_MS), bo = setTimeout(xong, DOAN_MS + 5000);
      dungDoan = () => e.send("stop");
      e.listen((line) => { if (line.startsWith("bestmove")) { clearTimeout(hen); clearTimeout(bo); xong(); } });
      e.send("setoption name UCI_LimitStrength value false");
      e.send(the);
      e.send("go infinite");
    });
    dungDoan = null;
  }).catch(() => {});
}
// Trả về { index trong list, depth, engine } hoặc ném lỗi nếu bộ não không chạy được trên trình duyệt này. elo: từ VO_DOI trở lên là đánh hết sức.
export function engineMove(s, list, ms, elo = VO_DOI) {
  soLuot++; doanThe = ""; dungDoan?.();
  const job = queue.then(async () => {
    const xiangqi = s.kind === "tuong", e = xiangqi ? await xqEngine() : chessEngine();
    // chỉ cho xét nước hợp lệ theo luật của web, và bỏ nước chiếu dai, đuổi dai bị xử thua (bộ não tính lặp thế hơi khác luật web)
    const duoc = xiangqi ? list.filter((m) => xuLap(s, m) !== 1 - s.turn) : list;
    const thang = xiangqi ? list.findIndex((m) => xuLap(s, m) === s.turn) : -1;
    if (thang >= 0) return { index: thang, depth: 1, engine: "Luật lặp thế" }; // địch vừa chiếu dai hay đuổi dai, lặp lại là thắng
    const only = xiangqi ? " searchmoves " + (duoc.length ? duoc : list).map(([a, b]) => xqSq(a) + xqSq(b)).join(" ") : "";
    return new Promise((done, fail) => {
      let depth = 0;
      const timer = setTimeout(() => {
        if (!xiangqi) { e.tat(); chess = null; nhieuNhan = false; } // bản nhiều nhân treo thì lần sau dùng bản một nhân
        fail(new Error("engine timeout"));
      }, ms + 8000);
      e.listen((line) => {
        const d = line.match(/^info depth (\d+)/);
        if (d) depth = +d[1];
        const b = line.match(/^bestmove (\S+)/);
        if (!b) return;
        clearTimeout(timer);
        const mv = b[1];
        const index = xiangqi
          ? list.findIndex(([a, c]) => xqSq(a) + xqSq(c) === mv)
          : list.findIndex((m) => m[0] + m[1] + (m[3] || "") === mv);
        index < 0 ? fail(new Error("bestmove " + mv)) : done({ index, depth, engine: xiangqi ? "Fairy-Stockfish" : "Stockfish 19" });
      });
      e.send("setoption name UCI_LimitStrength value " + (elo < VO_DOI));
      if (elo < VO_DOI) e.send("setoption name UCI_Elo value " + (SUC[elo]?.[xiangqi ? 1 : 0] || elo));
      e.send(xiangqi ? viTriTuong(s) : viTriVua(s));
      e.send("go movetime " + ms + only);
    });
  });
  queue = job.catch(() => {});
  return job;
}
export { xqFen, xqSq };
