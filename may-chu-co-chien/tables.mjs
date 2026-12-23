import { randomInt, randomUUID } from "node:crypto";
import { names, multiKinds, eloKinds, start, moves, play, vanMoi, bot } from "../tro-choi/ban/rules.mjs";
import { giauUp } from "../tro-choi/ban/co-up.mjs";
const rooms = new Map();
// Mất mạng thì giữ ghế bao lâu: đang chơi 2 phút, đang chờ người 10 phút (chủ phòng hay chuyển sang Zalo gửi mã).
const GIU = 12e4, GIU_CHO = 6e5;
// Trò nhiều người: vắng quá ngần này mà tới lượt thì máy đi thay cho khỏi chờ.
const THAY = 2e4;
// Máy nghĩ bao lâu: đủ để màn hình người chơi diễn xong nước trước.
const NGHI = { ngua: 2600, dat: 3000 };
const CAM = 12; // số biểu cảm, khớp với danh sách trong ui.mjs
const send = (ws, data) => {
  if (ws?.readyState === 1) ws.send(JSON.stringify(data));
};
const hen = (viec, ms) => {
  const t = setTimeout(() => { try { viec(); } catch (err) { console.error(err); } }, ms); // một ván hỏng không được kéo sập các ván khác
  t.unref?.();
  return t;
};
// Mỗi ghế: { ws, key, ten, may, vang, hen }. ws null là đang mất mạng, may là máy chơi thay.
const du = (room) => room.ghe.length === room.count;
const nguoi = (room) => room.ghe.filter((g) => !g.may).length;

// Đồng hồ do máy chủ giữ: trừ giờ bên vừa đi, hẹn giờ báo hết giờ cho bên đang đi.
function tick(room) {
  const s = room.state, now = Date.now();
  clearTimeout(room.flag);
  if (!s.clock) return;
  if (room.at != null && room.mover != null) s.clock[room.mover] = Math.max(0, s.clock[room.mover] - (now - room.at));
  room.at = now;
  room.mover = s.win === null ? s.turn : null;
  if (room.mover === null) return;
  room.flag = hen(() => {
    s.clock[room.mover] = 0;
    s.win = 1 - room.mover;
    s.note = "Hết giờ!";
    s.ply++;
    room.revision++;
    room.ask = null;
    tick(room);
    update(room);
  }, s.clock[room.mover]);
}
function update(room) {
  const s = room.state, ghe = room.ghe.map((g) => ({ ten: g.ten, may: !!g.may, vang: !g.may && !g.ws }));
  room.ghe.forEach((g, p) => {
    // giấu bài người khác, nọc, mặt quân úp; hết ván thì lật hết
    const state = s.kind === "up" && s.win === null ? giauUp(s, p) : s.hands && s.win === null
      ? { ...s, hands: s.hands.map((h, i) => (i === p ? h : h.length)), ...(s.noc && { noc: s.noc.length }) }
      : s;
    send(g.ws, {
      code: room.code,
      p,
      state,
      revision: room.revision,
      ready: du(room),
      count: room.count,
      undoAsk: room.ask ?? null,
      again: room.again?.size || 0,
      nguoi: nguoi(room),
      ghe,
    });
  });
  diThay(room);
}
// Tới lượt máy, hoặc lượt người vắng ở trò nhiều người: máy chủ đi giúp.
function diThay(room) {
  clearTimeout(room.di);
  const s = room.state, g = room.ghe[s.turn];
  if (!du(room) || s.win !== null || !(g.may || (!g.ws && multiKinds.has(s.kind))) || !room.ghe.some((x) => x.ws)) return;
  const nghi = NGHI[s.kind] || 1000;
  room.di = hen(() => danh(room, bot(moves(s))), g.may ? nghi : Math.max(nghi, g.vang + THAY - Date.now()));
}
function danh(room, i) {
  const s = room.state, move = moves(s)[i];
  if (!move) return;
  if (eloKinds.has(s.kind)) room.past = [...room.past.slice(-40), structuredClone(s)];
  play(s, move);
  room.revision++;
  room.ask = null;
  tick(room);
  update(room);
}
// Mọi người còn lại đều bấm Ván mới thì chia ván mới trong cùng phòng. Trò hai người thì đổi bên.
function vanSau(room) {
  if (!room.again?.size || room.again.size < nguoi(room)) return;
  const s = room.state;
  room.again = room.ask = room.at = room.mover = null;
  room.past = [];
  room.state = vanMoi(s);
  if (!multiKinds.has(s.kind)) room.ghe.reverse();
  datGio(room);
  room.revision++;
  tick(room);
}
function datGio(room) {
  const min = Number(room.state.opt?.gio) || 0;
  if (min) room.state.clock = [min * 6e4, min * 6e4];
}
function dong(room, error) {
  rooms.delete(room.code);
  clearTimeout(room.flag);
  clearTimeout(room.di);
  for (const g of room.ghe) {
    clearTimeout(g.hen);
    if (!g.ws) continue;
    send(g.ws, { error });
    g.ws.close();
  }
}
// Rời hẳn, hoặc vắng quá lâu: trò nhiều người thì máy ngồi vào chơi tiếp, trò hai người thì đóng phòng.
function roi(room, g) {
  clearTimeout(g.hen);
  g.ws = null;
  if (!du(room)) room.ghe.splice(room.ghe.indexOf(g), 1);
  else if (multiKinds.has(room.state.kind)) {
    g.may = true;
    room.again?.delete(g);
  } else return dong(room, "Bạn chơi đã rời phòng.");
  if (!nguoi(room)) return dong(room);
  vanSau(room);
  update(room);
}
function giuGhe(room, g) {
  clearTimeout(g.hen);
  g.hen = hen(() => roi(room, g), du(room) ? GIU : GIU_CHO);
}
function batDau(room) {
  for (const g of room.ghe) if (!g.ws && !g.may) giuGhe(room, g);
  tick(room);
}

export function table(ws) {
  let room, ghe;
  ws.on("message", (raw) => {
    // Tin từ người lạ: sai kiểu thì chỉ đóng đường truyền đó, đừng để lỗi văng ra làm sập cả máy chủ.
    try {
      const msg = JSON.parse(raw);
      if (msg && typeof msg === "object") nhan(msg);
    } catch (err) {
      if (!(err instanceof SyntaxError)) console.error(err);
      ws.close();
    }
  });
  function nhan(msg) {
    const error = (error) => send(ws, { error });
    if (!room) {
      if (typeof msg.kind !== "string" || !Object.hasOwn(names, msg.kind)) return ws.close();
      // Khoá riêng của máy người chơi: rớt mạng hay tải lại trang thì đưa khoá này để ngồi lại đúng ghế.
      const key = typeof msg.key === "string" && msg.key.length >= 16 && msg.key.length <= 64 ? msg.key : randomUUID();
      const ten = typeof msg.ten === "string" ? [...msg.ten.replace(/\p{C}/gu, "").trim()].slice(0, 14).join("") : "";
      if (msg.code) {
        const found = rooms.get(msg.code);
        if (!found || found.state.kind !== msg.kind)
          return error("Không tìm thấy mã trong trò này.");
        const cu = found.ghe.find((g) => g.key === key);
        if (cu) {
          const truoc = cu.ws;
          clearTimeout(cu.hen);
          room = found;
          ghe = cu;
          cu.ws = ws;
          cu.may = false;
          if (truoc) {
            send(truoc, { error: "Bạn đã mở phòng này ở chỗ khác." });
            truoc.close();
          }
          return update(room);
        }
        if (du(found)) return error("Phòng đã đủ người.");
        room = found;
      } else {
        if (rooms.size >= 200) for (const r of rooms.values()) if (!r.ghe.some((g) => g.ws)) { dong(r); break; }
        if (rooms.size >= 200) return error("Máy chủ đang đầy.");
        let code;
        do {
          code = String(randomInt(10000000, 100000000));
        } while (rooms.has(code));
        const count = multiKinds.has(msg.kind) ? Math.min(4, Math.max(2, Number(msg.count) || 2)) : 2;
        room = { ghe: [], count, state: start(msg.kind, count, msg.map, msg.opt), code, revision: 0, past: [] };
        datGio(room);
        rooms.set(code, room);
      }
      room.ghe.push((ghe = { ws, key, ten }));
      if (du(room)) batDau(room); // đủ người mới bắt đầu tính giờ
      return update(room);
    }
    if (ghe.ws !== ws) return;
    const s = room.state, p = room.ghe.indexOf(ghe);
    if (msg.hoi) return send(ws, { con: true }); // máy người chơi hỏi xem đường truyền còn sống không
    if (msg.leave) return roi(room, ghe);
    if (msg.cam !== undefined) {
      if (!Number.isInteger(msg.cam) || msg.cam < 0 || msg.cam >= CAM || Date.now() - (ghe.cam || 0) < 1000) return;
      ghe.cam = Date.now();
      for (const g of room.ghe) send(g.ws, { cam: [p, msg.cam] });
      return;
    }
    // Thiếu người: có từ 2 người trở lên thì được cho máy ngồi vào các chỗ trống.
    if (msg.themMay) {
      if (du(room) || room.ghe.length < 2) return;
      while (!du(room)) room.ghe.push({ ws: null, may: true, ten: "" });
      batDau(room);
      return update(room);
    }
    if (msg.again) {
      if (s.win === null || !du(room)) return;
      (room.again ||= new Set()).add(ghe);
      vanSau(room);
      return update(room);
    }
    // Xin đi lại (cờ 2 người): người này xin, người kia đồng ý thì lùi về trước nước gần nhất của người xin.
    if (msg.undo && eloKinds.has(s.kind) && du(room)) {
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
          tick(room);
        }
        room.ask = null;
      } else if (msg.undo === "no" && room.ask === 1 - p) room.ask = null;
      else return;
      return update(room);
    }
    if (!du(room) || s.turn !== p || msg.revision !== room.revision || !Number.isInteger(msg.move)) return;
    danh(room, msg.move);
  }
  ws.on("close", () => {
    if (!room || ghe.ws !== ws || rooms.get(room.code) !== room) return;
    ghe.ws = null;
    ghe.vang = Date.now();
    giuGhe(room, ghe);
    update(room);
  });
}
