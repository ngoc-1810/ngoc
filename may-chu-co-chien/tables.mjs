import { randomInt } from "node:crypto";
import { names, multiKinds, eloKinds, start, moves, play, vanMoi } from "../tro-choi/ban/rules.mjs";
const rooms = new Map();
const send = (ws, data) => {
  if (ws.readyState === 1) ws.send(JSON.stringify(data));
};
export function table(ws) {
  let room;
  // Đồng hồ do máy chủ giữ: trừ giờ bên vừa đi, hẹn giờ báo hết giờ cho bên đang đi.
  function tick() {
    const s = room.state, now = Date.now();
    clearTimeout(room.flag);
    if (!s.clock) return;
    if (room.at != null && room.mover != null) s.clock[room.mover] = Math.max(0, s.clock[room.mover] - (now - room.at));
    room.at = now;
    room.mover = s.win === null ? s.turn : null;
    if (room.mover === null) return;
    room.flag = setTimeout(() => {
      s.clock[room.mover] = 0;
      s.win = 1 - room.mover;
      s.note = "Hết giờ!";
      s.ply++;
      room.revision++;
      room.ask = null;
      tick();
      update();
    }, s.clock[room.mover]);
  }
  function update() {
    const s = room.state;
    room.players.forEach((player, p) => {
      // giấu bài người khác và nọc; hết ván thì lật hết
      const state = s.hands && s.win === null
        ? { ...s, hands: s.hands.map((h, i) => (i === p ? h : h.length)), ...(s.noc && { noc: s.noc.length }) }
        : s;
      send(player, {
        code: room.code,
        p,
        state,
        revision: room.revision,
        ready: room.players.length === room.count,
        count: room.count,
        undoAsk: room.ask ?? null,
        again: room.again?.size || 0,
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
        room = { players: [], count, state: start(msg.kind, count, msg.map, msg.opt), code, revision: 0, past: [] };
        const min = Number(room.state.opt?.gio) || 0;
        if (min) room.state.clock = [min * 6e4, min * 6e4];
        rooms.set(code, room);
      }
      room.players.push(ws);
      if (room.players.length === room.count) tick(); // đủ người mới bắt đầu tính giờ
      return update();
    }
    const s = room.state, p = room.players.indexOf(ws);
    // Hết ván: đủ mọi người bấm Ván mới thì chia ván mới trong cùng phòng. Trò hai người thì đổi bên.
    if (msg.again) {
      if (s.win === null || room.players.length !== room.count) return;
      (room.again ||= new Set()).add(ws);
      if (room.again.size === room.count) {
        room.again = room.ask = room.at = room.mover = null;
        room.past = [];
        room.state = vanMoi(s);
        if (!multiKinds.has(s.kind)) room.players.reverse();
        const min = Number(s.opt?.gio) || 0;
        if (min) room.state.clock = [min * 6e4, min * 6e4];
        room.revision++;
        tick();
      }
      return update();
    }
    // Xin đi lại (cờ 2 người): người này xin, người kia đồng ý thì lùi về trước nước gần nhất của người xin.
    if (msg.undo && eloKinds.has(s.kind) && room.players.length === room.count) {
      if (msg.undo === "ask" && room.ask == null && room.past.some((x) => x.turn === p)) room.ask = p;
      else if (msg.undo === "yes" && room.ask === 1 - p) {
        let back;
        do back = room.past.pop(); while (back && back.turn !== room.ask);
        if (back) {
          back.clock = s.clock; // giờ không được trả lại
          back.note = "Đã cho đi lại";
          room.state = back;
          room.mover = null;
          room.revision++;
          tick();
        }
        room.ask = null;
      } else if (msg.undo === "no" && room.ask === 1 - p) room.ask = null;
      else return;
      return update();
    }
    if (
      room.players.length !== room.count ||
      room.players[s.turn] !== ws ||
      msg.revision !== room.revision ||
      !Number.isInteger(msg.move)
    )
      return;
    const move = moves(s)[msg.move];
    if (!move) return;
    if (eloKinds.has(s.kind)) room.past = [...room.past.slice(-40), structuredClone(s)];
    play(s, move);
    room.revision++;
    room.ask = null;
    tick();
    update();
  });
  ws.on("close", () => {
    if (room) clearTimeout(room.flag);
    if (!room || !rooms.delete(room.code)) return;
    for (const peer of room.players)
      if (peer !== ws) {
        send(peer, { error: "Bạn chơi đã rời phòng." });
        peer.close();
      }
  });
}
