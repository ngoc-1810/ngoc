import { randomInt } from "node:crypto";
import { names, multiKinds, start, moves, play } from "../tro-choi/ban/rules.mjs";
const rooms = new Map();
const send = (ws, data) => {
  if (ws.readyState === 1) ws.send(JSON.stringify(data));
};
export function table(ws) {
  let room;
  function update() {
    const s = room.state;
    room.players.forEach((player, p) => {
      const state = s.hands
        ? { ...s, hands: s.hands.map((h, i) => (i === p ? h : h.length)) }
        : s;
      send(player, {
        code: room.code,
        p,
        state,
        revision: room.revision,
        ready: room.players.length === room.count,
        count: room.count,
      });
    });
  }
  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return ws.close();
    }
    if (!msg || typeof msg !== "object") return;
    const error = (error) => send(ws, { error });
    if (!room) {
      if (!Object.hasOwn(names, msg.kind)) return ws.close();
      if (msg.code) {
        const found = rooms.get(msg.code);
        if (!found || found.state.kind !== msg.kind)
          return error("Không tìm thấy mã trong trò này.");
        if (found.players.length === found.count) return error("Phòng đã đủ người.");
        room = found;
      } else {
        if (rooms.size >= 200) return error("Máy chủ đang đầy.");
        let code;
        do {
          code = String(randomInt(10000000, 100000000));
        } while (rooms.has(code));
        const count = multiKinds.has(msg.kind) ? Math.min(4, Math.max(2, Number(msg.count) || 2)) : 2;
        room = { players: [], count, state: start(msg.kind, count, msg.map, msg.opt), code, revision: 0 };
        rooms.set(code, room);
      }
      room.players.push(ws);
      return update();
    }
    const s = room.state;
    if (
      room.players.length !== room.count ||
      room.players[s.turn] !== ws ||
      msg.revision !== room.revision ||
      !Number.isInteger(msg.move)
    )
      return;
    const move = moves(s)[msg.move];
    if (!move) return;
    play(s, move);
    room.revision++;
    update();
  });
  ws.on("close", () => {
    if (!room || !rooms.delete(room.code)) return;
    for (const peer of room.players)
      if (peer !== ws) {
        send(peer, { error: "Bạn chơi đã rời phòng." });
        peer.close();
      }
  });
}
