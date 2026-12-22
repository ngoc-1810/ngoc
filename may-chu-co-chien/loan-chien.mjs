// Phòng Loạn chiến: máy chủ chỉ chuyển tin. Chủ phòng chạy cả trận (máy, đạn, máu) và gửi ảnh chụp trận cho khách;
// khách gửi vị trí xe của mình và lệnh bắn cho chủ phòng.
import { randomInt } from "node:crypto";
import { WebSocketServer } from "ws";

const rooms = new Map();
const MAX_PLAYERS = 8, MAX_ROOMS = 100;
const send = (ws, data) => { if (ws.readyState === 1) ws.send(typeof data === "string" ? data : JSON.stringify(data)); };

export function relay(ws) {
  let room = null, id = -1, budget = 80, last = Date.now();
  ws.on("message", (raw) => {
    // chống spam: tối đa ~60 tin mỗi giây
    const now = Date.now();
    budget = Math.min(80, budget + ((now - last) / 1000) * 60);
    last = now;
    if ((budget -= 1) < 0) return;
    let msg;
    try { msg = JSON.parse(raw); } catch { return ws.close(); }
    if (!msg || typeof msg !== "object") return;
    const name = String(msg.name || "").slice(0, 16);
    if (!room) {
      if (msg.t === "create") {
        if (rooms.size >= MAX_ROOMS) return send(ws, { t: "error", error: "Máy chủ đang đầy, thử lại sau." });
        let code;
        do code = String(randomInt(100000, 1000000)); while (rooms.has(code));
        room = { code, host: ws, peers: new Map(), next: 1 };
        rooms.set(code, room);
        id = 0;
        return send(ws, { t: "room", code, id, host: true });
      }
      if (msg.t === "join") {
        const found = rooms.get(String(msg.code));
        if (!found) return send(ws, { t: "error", error: "Không tìm thấy phòng này." });
        if (found.peers.size + 1 >= MAX_PLAYERS) return send(ws, { t: "error", error: "Phòng đã đủ " + MAX_PLAYERS + " người." });
        room = found;
        id = room.next++;
        room.peers.set(id, ws);
        send(ws, { t: "room", code: room.code, id, host: false });
        return send(room.host, { t: "peer", id, name, team: msg.team === 1 ? 1 : 0 });
      }
      return;
    }
    if (ws === room.host) {
      // chủ phòng: gửi tất cả khách, hoặc một khách (to)
      const out = JSON.stringify(msg);
      if (Number.isInteger(msg.to)) { const p = room.peers.get(msg.to); if (p) send(p, out); }
      else for (const p of room.peers.values()) send(p, out);
    } else send(room.host, { t: "from", id, d: msg });
  });
  ws.on("close", () => {
    if (!room) return;
    if (ws === room.host) {
      rooms.delete(room.code);
      for (const p of room.peers.values()) { send(p, { t: "closed", error: "Chủ phòng đã rời trận." }); p.close(); }
    } else {
      room.peers.delete(id);
      send(room.host, { t: "left", id });
    }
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
