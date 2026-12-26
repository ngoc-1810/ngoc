// Tài khoản trên mạng, chạy ở Cloudflare. Mỗi tên đăng nhập là một kho riêng (Durable Object), không ai đọc lẫn của ai.
// Mật khẩu không bao giờ tới đây: trình duyệt băm 600.000 vòng rồi mới gửi (giao-dien/tai-khoan.js), ở đây băm thêm với muối riêng.
const TOI_DA = 1_900_000, PHIEN = 500, SAI = 10, SAI_CHUNG = 100, TAO_MOI_NGAY = 20, NGAY = 864e5;
const TEN = /^[a-z0-9_]{3,20}$/, KHOA = /^[0-9a-f]{64}$/;
const tra = (ma, o) => new Response(JSON.stringify(o), { status: ma, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const loi = (ma, l) => tra(ma, { loi: l });
const hex = (b) => [...new Uint8Array(b)].map((n) => n.toString(16).padStart(2, "0")).join("");
const bam = async (chu) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chu)));
// Safari trên iPhone tự xoá localStorage của trang 7 ngày không mở. Thẻ đăng nhập nằm thêm trong cookie của máy chủ thì vẫn còn, trang lấy lại qua /api/tk/-/nho.
const BANH = "tk", banh = (r, ten, the) => { r.headers.append("Set-Cookie", `${BANH}=${the ? ten + "." + the : ""}; Path=/api/tk; Max-Age=${the ? 400 * 86400 : 0}; HttpOnly; Secure; SameSite=Strict`); return r; };
const ngau = () => hex(crypto.getRandomValues(new Uint8Array(32)));

// Tệp cài app: tên, số mảnh và độ nặng (byte, để máy hiện phần trăm tải và biết khi tải thiếu). Cloudflare không nhận tệp quá 25 MB nên trong thư mục tai mỗi tệp cắt thành mảnh 20 MB, ở đây nối lại lúc gửi.
const TAI = { "QuanLy.ipa": [1, 16603411], "QuanLy.apk": [4, 72425205] };
async function guiTep(ten, env) {
  const [so, nang] = TAI[ten], manh = await Promise.all(Array.from({ length: so }, (_, i) => env.TEP.fetch(`https://tep/tai/${ten}.${i + 1}`)));
  if (manh.some((r) => r.status !== 200)) return loi(503, "Chưa lấy được tệp, thử lại sau.");
  const { readable, writable } = new FixedLengthStream(nang);
  (async () => { for (const r of manh) await r.body.pipeTo(writable, { preventClose: true }); await writable.close(); })().catch(() => {}); // người tải bấm huỷ
  return new Response(readable, { headers: { "Content-Type": ten.endsWith(".apk") ? "application/vnd.android.package-archive" : "application/octet-stream", "Content-Disposition": `attachment; filename="${ten}"`, "Cache-Control": "no-cache" } });
}

export default {
  async fetch(yc, env) {
    const u = new URL(yc.url), [, api, tk, ten, viec, du] = u.pathname.split("/");
    if (api !== "api") return env.TEP.fetch(yc);
    if (tk === "ban") return new Response(env.BAN.id, { headers: { "Cache-Control": "no-store" } }); // mã bản đang chạy, sw.js hỏi
    if (tk === "tai" && Object.hasOwn(TAI, ten) && viec === undefined && yc.method === "GET") return guiTep(ten, env);
    const nho = ten === "-" && viec === "nho";
    if (tk !== "tk" || du !== undefined || !(nho || (TEN.test(ten || "") && VIEC.has(viec)))) return loi(404, "Không có.");
    if (yc.method !== "POST") return loi(405, "Chỉ nhận POST.");
    const tu = yc.headers.get("Origin");
    if (tu && tu !== u.origin) return loi(403, "Sai trang.");
    if (!(Number(yc.headers.get("Content-Length")) <= TOI_DA + 1000)) return loi(413, "Bản lưu quá lớn.");
    const ip = yc.headers.get("CF-Connecting-IP") || "?", kho = (t) => env.TK.get(env.TK.idFromName(t));
    if (nho) {
      const [, t, the] = (yc.headers.get("Cookie") || "").match(/(?:^|; )tk=([a-z0-9_]{3,20})\.([0-9a-f]{64})(?:;|$)/) || [];
      if (!t) return tra(200, {});
      const r = await kho(t).fetch("https://kho/xem", { method: "POST", body: JSON.stringify({ the, v: -1 }), headers: { ten: t } });
      return r.status === 200 ? tra(200, { ...(await r.json()), ten: t, the }) : banh(tra(200, {}), t);
    }
    // Tên đăng nhập không có dấu hai chấm nên không trùng với kho đếm theo địa chỉ mạng.
    if (viec === "tao" && (await kho("ip:" + ip).fetch("https://kho/dem", { method: "POST" })).status !== 200) return loi(429, "Hôm nay mạng này đã tạo quá nhiều tài khoản. Mai thử lại.");
    return kho(ten).fetch(new Request("https://kho/" + viec, { method: "POST", body: yc.body, headers: { ip, ten }, duplex: "half" }));
  },
};
const VIEC = new Set(["tao", "vao", "ra", "xem", "luu", "doimk", "xoa"]);

export class TaiKhoan {
  constructor(ctx) { this.kho = ctx.storage; }
  async fetch(yc) {
    const viec = new URL(yc.url).pathname.slice(1);
    if (viec === "dem") return this.dem();
    let d;
    try { const chu = await yc.text(); if (chu.length > TOI_DA + 1000) return loi(413, "Bản lưu quá lớn."); d = JSON.parse(chu); } catch { d = null; }
    if (!d || typeof d !== "object") return loi(400, "Yêu cầu hỏng.");
    this.ten = yc.headers.get("ten");
    return this[viec](d, yc.headers.get("ip"));
  }
  async dem() {
    const n = (await this.kho.get("dem")) || 0;
    if (n >= TAO_MOI_NGAY) return loi(429, "");
    if (!n) await this.kho.setAlarm(Date.now() + NGAY);
    await this.kho.put("dem", n + 1);
    return tra(200, {});
  }
  // Chỉ kho đếm mới hẹn giờ. Xét "ho" để không bao giờ xoá nhầm kho của người chơi.
  async alarm() { if (!(await this.kho.get("ho"))) await this.kho.deleteAll(); }

  async tao(d) {
    if (!KHOA.test(d.khoa)) return loi(400, "Yêu cầu hỏng.");
    const muoi = ngau(), the = ngau(), ho = { muoi, bam: await bam(muoi + d.khoa), phien: [await bam(the)], v: 0, luc: 0 };
    if (await this.kho.get("ho")) return loi(409, "Tên này có người dùng rồi. Chọn tên khác.");
    await this.kho.put("ho", ho);
    return banh(tra(200, { the, v: 0 }), this.ten, the);
  }
  // Đúng mật khẩu thì trả hồ sơ, sai thì trả lời từ chối. Đếm lần sai theo máy, thêm một mức chung để nhiều máy không cùng dò.
  async dungMk(khoa, ip) {
    if (!KHOA.test(khoa)) return loi(400, "Yêu cầu hỏng.");
    const may = (await bam("ip" + ip)).slice(0, 16), gio = Date.now(), truoc = await this.kho.get("ho");
    if (!truoc) return loi(401, "Sai tên hoặc mật khẩu.");
    const thu = await bam(truoc.muoi + khoa);
    const ho = await this.kho.get("ho"), sai = ((await this.kho.get("sai")) || []).filter((x) => gio - x[1] < 9e5);
    if (sai.filter((x) => x[0] === may).length >= SAI || sai.length >= SAI_CHUNG) return loi(429, "Sai mật khẩu quá nhiều lần. Chờ 15 phút rồi thử lại.");
    if (ho?.bam === thu) return ho;
    await this.kho.put("sai", [...sai, [may, gio]]);
    return loi(401, "Sai tên hoặc mật khẩu.");
  }
  async suaVi(ho, nhanQua) {
    // Chỉ cập nhật bản lưu hiện có một lần khi đăng nhập thành công.
    if (ho.v > 0 && !ho.daDatViGame && nhanQua) {
      let byte;
      try {
        const ds = JSON.parse(await this.banLuu());
        if (!Array.isArray(ds) || !ds.every(e => Array.isArray(e) && e.length === 2)) throw Error();
        const muc = ds.filter(([k]) => k === "ngoc.kho-do");
        if (muc.length > 1) throw Error();
        const kho = muc.length ? JSON.parse(muc[0][1]) : {};
        if (!kho || typeof kho !== "object" || Array.isArray(kho)) throw Error();
        // Đặt một lần cho các ví trong KhoDo, kể cả trò chưa mở.
        const vi = { ...kho.vi };
        for (const tro of "solo ba-vo phao-may dua-xe loan-chien chien-si ky-hiep linh-thu dao-sinh-ton ban co-chien".split(" ")) vi[tro] = 5000;
        const web = ho.quaKho20261225 && kho.web < 1000000 ? kho.web : 1000;
        const moi = JSON.stringify({ ...kho, web, du: 1, vi, xuCu: 5000 });
        if (muc.length) muc[0][1] = moi;
        else ds.push(["ngoc.kho-do", moi]);
        byte = new TextEncoder().encode(JSON.stringify(ds));
      } catch { /* Giữ nguyên bản lưu nếu khác định dạng. */ }
      if (byte && byte.length <= TOI_DA) {
        ho.v++; ho.luc = Date.now(); ho.quaKho20261225 = ho.daSuaVi = ho.daDatViGame = true;
        await this.kho.put({ ho, luu: byte });
        return true;
      }
    }
    return false;
  }
  async dungVi() { return await bam(this.ten) === "838d6c97d19763d6038883b2823bd6097068468cfe9789821ca14c5f897eccc1"; }
  async vao(d, ip) {
    const nhanQua = await this.dungVi();
    const the = ngau(), dau = await bam(the), ho = await this.dungMk(d.khoa, ip);
    if (ho instanceof Response) return ho;
    ho.phien = [dau, ...ho.phien].slice(0, PHIEN);
    if (!await this.suaVi(ho, nhanQua)) await this.kho.put("ho", ho);
    return banh(tra(200, { the, v: ho.v, luc: ho.luc, luu: await this.banLuu() }), this.ten, the);
  }
  // Cất dạng byte: chữ tiếng Việt để nguyên chuỗi thì chiếm gấp đôi, dễ quá mức 2 MB của một ô.
  async banLuu() { const b = await this.kho.get("luu"); return b && new TextDecoder().decode(b); }
  async phien(the) {
    const dau = await bam(String(the)), ho = await this.kho.get("ho");
    return ho?.phien.includes(dau) ? { ho, dau } : null;
  }
  async ra(d) {
    const p = await this.phien(d.the);
    if (p) { p.ho.phien = p.ho.phien.filter((x) => x !== p.dau); await this.kho.put("ho", p.ho); }
    return banh(tra(200, {}), this.ten);
  }
  async xem(d) {
    const nhanQua = await this.dungVi();
    const p = await this.phien(d.the);
    if (!p) return loi(401, "Cần đăng nhập lại.");
    await this.suaVi(p.ho, nhanQua);
    return banh(tra(200, { v: p.ho.v, luc: p.ho.luc, luu: p.ho.v === d.v ? undefined : await this.banLuu() }), this.ten, d.the);
  }
  // Máy gửi kèm số bản nó đang dựa vào. Máy khác đã lưu bản mới hơn thì từ chối, không đè.
  async luu(d) {
    const p = await this.phien(d.the);
    if (!p) return loi(401, "Cần đăng nhập lại.");
    if (typeof d.luu !== "string") return loi(400, "Yêu cầu hỏng.");
    const byte = new TextEncoder().encode(d.luu);
    if (byte.length > TOI_DA) return loi(413, "Bản lưu quá lớn.");
    if (d.v !== p.ho.v) return tra(409, { v: p.ho.v, luc: p.ho.luc });
    p.ho.v++; p.ho.luc = Date.now();
    await this.kho.put({ ho: p.ho, luu: byte });
    return tra(200, { v: p.ho.v, luc: p.ho.luc });
  }
  // Đổi mật khẩu thì mọi máy khác phải đăng nhập lại.
  async doimk(d, ip) {
    if (!KHOA.test(d.moi)) return loi(400, "Yêu cầu hỏng.");
    const muoi = ngau(), the = ngau(), bamMoi = await bam(muoi + d.moi), phien = [await bam(the)], ho = await this.dungMk(d.khoa, ip);
    if (ho instanceof Response) return ho;
    await this.kho.put("ho", { ...ho, muoi, bam: bamMoi, phien });
    return banh(tra(200, { the }), this.ten, the);
  }
  async xoa(d, ip) {
    const ho = await this.dungMk(d.khoa, ip);
    if (ho instanceof Response) return ho;
    await this.kho.deleteAll();
    return banh(tra(200, {}), this.ten);
  }
}
