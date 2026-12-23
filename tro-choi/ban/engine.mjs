// AI VIP dùng engine mạnh nhất có sẵn: Stockfish 19 (cờ vua), Fairy-Stockfish (cờ tướng). Giấy phép GPL-3, xem engine/.
import { xuLap } from "./rules.mjs";
const here = (f) => new URL(f, import.meta.url).href;
let chess, xq, queue = Promise.resolve();

function chessEngine() {
  if (!chess) {
    const w = new Worker(here("engine/stockfish/stockfish-19-lite-single.js"));
    chess = { send: (c) => w.postMessage(c), listen: (f) => (w.onmessage = (e) => f(String(e.data))) };
  }
  return chess;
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
    sf.postMessage("setoption name Threads value " + Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)));
    sf.postMessage("setoption name Hash value 64");
    return { send: (c) => sf.postMessage(c), listen: (g) => (f = g) };
  })();
  return xq;
}

// Cờ tướng: bàn 9×10, ô 0 ở góc trên trái (bên đen); ký hiệu UCI: cột a–i, hàng 1–10 tính từ bên đỏ.
const xqSq = (i) => "abcdefghi"[i % 9] + (10 - Math.floor(i / 9));
function xqFen(s) {
  const rows = [];
  for (let y = 0; y < 10; y++) {
    let row = "", empty = 0;
    for (let x = 0; x < 9; x++) {
      const v = s.board[y * 9 + x];
      if (!v) { empty++; continue; }
      if (empty) row += empty;
      empty = 0;
      const c = " RNBAKCPP"[Math.abs(v)]; // tốt liệt (8) gửi như tốt thường, chặn bằng searchmoves
      row += v > 0 ? c : c.toLowerCase();
    }
    rows.push(row + (empty || ""));
  }
  return rows.join("/") + (s.turn ? " b" : " w") + " - - 0 1";
}

// Trả về { index trong list, depth, engine } hoặc ném lỗi nếu engine không chạy được trên trình duyệt này.
export function engineMove(s, list, ms) {
  const job = queue.then(async () => {
    const xiangqi = s.kind === "tuong", e = xiangqi ? await xqEngine() : chessEngine();
    const fen = xiangqi ? xqFen(s) : s.fen;
    // chỉ cho engine xét nước hợp lệ theo luật của web (ví dụ tốt liệt không đi, không bị ăn)
    // và bỏ nước chiếu dai bị xử thua, vì engine không biết các thế đã qua
    const duoc = xiangqi ? list.filter((m) => xuLap(s, m) !== 1 - s.turn) : list;
    const only = xiangqi ? " searchmoves " + (duoc.length ? duoc : list).map(([a, b]) => xqSq(a) + xqSq(b)).join(" ") : "";
    return new Promise((done, fail) => {
      let depth = 0;
      const timer = setTimeout(() => fail(new Error("engine timeout")), ms + 8000);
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
      e.send("position fen " + fen);
      e.send("go movetime " + ms + only);
    });
  });
  queue = job.catch(() => {});
  return job;
}
export { xqFen, xqSq };
