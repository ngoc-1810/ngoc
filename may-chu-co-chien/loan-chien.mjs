// Phòng Loạn chiến: máy chủ chỉ chuyển tin. Chủ phòng chạy cả trận (máy, đạn, máu) và gửi ảnh chụp trận cho khách;
// khách gửi vị trí xe của mình và lệnh bắn cho chủ phòng.
import { randomInt } from "node:crypto";
import { WebSocketServer } from "ws";

const rooms = new Map();
const MAX_PLAYERS = 8, MAX_ROOMS = 100;
const GIU = 60_000; // rớt mạng thì giữ chỗ ngần này
const send = (ws, data) => { if (ws?.readyState === 1) ws.send(typeof data === "string" ? data : JSON.stringify(data)); };

// Mỗi chỗ: { ws, key, hen }. ws null là đang mất mạng. Khoá do máy người chơi tự tạo, đưa lại đúng khoá thì về đúng chỗ.
const toiKhach = (room, tin) => { for (const p of room.peers.values()) send(p.ws, tin); };
function roi(room, cho, id) {
  clearTimeout(cho.hen);
  if (cho === room.host) {
    if (rooms.get(room.code) !== room) return;
    rooms.delete(room.code);
    for (const p of room.peers.values()) { clearTimeout(p.hen); send(p.ws, { t: "closed", error: "Chủ phòng đã rời trận." }); p.ws?.close(); }
  } else if (room.peers.delete(id)) send(room.host.ws, { t: "left", id });
}

export function relay(ws) {
  let room = null, cho = null, id = -1, budget = 80, last = Date.now();
  ws.on("message", (raw) => {
    // chống spam: tối đa ~60 tin mỗi giây
    const now = Date.now();
    budget = Math.min(80, budget + ((now - last) / 1000) * 60);
    last = now;
    if ((budget -= 1) < 0) return;
    // Tin từ người lạ: sai kiểu thì chỉ đóng đường truyền đó, đừng để lỗi văng ra làm sập cả máy chủ.
    try {
      const msg = JSON.parse(raw);
      if (msg && typeof msg === "object") nhan(msg);
    } catch (err) { if (!(err instanceof SyntaxError)) console.error(err); ws.close(); }
  });
  function nhan(msg) {
    if (!room) {
      const name = typeof msg.name === "string" ? [...msg.name.replace(/\p{C}/gu, "").trim()].slice(0, 14).join("") : "";
      const key = typeof msg.key === "string" && msg.key.length >= 16 && msg.key.length <= 64 ? msg.key : null;
      if (msg.t === "create") {
        if (rooms.size >= MAX_ROOMS) return send(ws, { t: "error", error: "Máy chủ đang đầy, thử lại sau." });
        let code;
        do code = String(randomInt(100000, 1000000)); while (rooms.has(code));
        cho = { ws, key };
        room = { code, host: cho, peers: new Map(), next: 1 };
        rooms.set(code, room);
        id = 0;
        return send(ws, { t: "room", code, id, host: true });
      }
      if (msg.t === "join") {
        const found = rooms.get(String(msg.code));
        if (msg.lai) { // vào lại sau khi rớt mạng
          const [soCho, cu] = (key && found && [[0, found.host], ...found.peers].find(([, c]) => c.key === key)) || [];
          if (!cu) return send(ws, { t: "error", error: "Phòng đã đóng." });
          room = found; id = soCho; cho = cu;
          const truoc = cu.ws;
          clearTimeout(cu.hen);
          cu.ws = ws;
          truoc?.close();
          send(ws, { t: "room", code: room.code, id, host: id === 0 });
          if (id === 0) {
            toiKhach(room, { t: "chu", mat: false });
            for (let i = 1; i < room.next; i++) { const p = room.peers.get(i); send(ws, { t: !p ? "left" : p.ws ? "ve" : "mat", id: i, chu: true }); } // chủ phòng lỡ tin lúc mất mạng: báo lại từng khách
          }
          else if (room.host.ws) send(room.host.ws, { t: "ve", id });
          else send(ws, { t: "chu", mat: true });
          return;
        }
        if (!found) return send(ws, { t: "error", error: "Không tìm thấy phòng này." });
        if (found.peers.size + 1 >= MAX_PLAYERS) return send(ws, { t: "error", error: "Phòng đã đủ " + MAX_PLAYERS + " người." });
        if (!found.host.ws) return send(ws, { t: "error", error: "Chủ phòng đang mất mạng, chờ chút rồi vào lại." });
        room = found;
        id = room.next++;
        cho = { ws, key };
        room.peers.set(id, cho);
        send(ws, { t: "room", code: room.code, id, host: false });
        return send(room.host.ws, { t: "peer", id, name, team: msg.team === 1 ? 1 : 0 });
      }
      return;
    }
    if (cho.ws !== ws) return;
    if (msg.t === "hoi") return send(ws, { t: "con" });
    if (msg.t === "leave") { cho.ws = null; return roi(room, cho, id); }
    if (cho === room.host) {
      // chủ phòng: gửi tất cả khách, hoặc một khách (to)
      const out = JSON.stringify(msg);
      if (Number.isInteger(msg.to)) send(room.peers.get(msg.to)?.ws, out);
      else toiKhach(room, out);
    } else send(room.host.ws, { t: "from", id, d: msg });
  }
  ws.on("close", () => {
    if (!room || cho.ws !== ws) return;
    cho.ws = null;
    if (!cho.key) return roi(room, cho, id);
    cho.hen = setTimeout(roi, GIU, room, cho, id);
    cho.hen.unref?.();
    if (cho === room.host) toiKhach(room, { t: "chu", mat: true });
    else send(room.host.ws, { t: "mat", id });
  });
}

const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024, perMessageDeflate: true });
wss.on("connection", (ws) => {
  ws.alive = true;
  ws.on("pong", () => { ws.alive = true; });
  ws.on("error", () => ws.terminate());
  relay(ws);
});
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); }
}, 20_000).unref();
export const upgradeLoanChien = (req, socket, head) => wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
