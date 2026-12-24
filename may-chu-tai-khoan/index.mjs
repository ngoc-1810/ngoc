// Tài khoản trên mạng, chạy ở Cloudflare. Mỗi tên đăng nhập là một kho riêng (Durable Object), không ai đọc lẫn của ai.
// Mật khẩu không bao giờ tới đây: trình duyệt băm 600.000 vòng rồi mới gửi (giao-dien/tai-khoan.js), ở đây băm thêm với muối riêng.
const TOI_DA = 1_900_000, PHIEN = 10, SAI = 10, SAI_CHUNG = 100, TAO_MOI_NGAY = 20, NGAY = 864e5;
const TEN = /^[a-z0-9_]{3,20}$/, KHOA = /^[0-9a-f]{64}$/;
const tra = (ma, o) => new Response(JSON.stringify(o), { status: ma, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const loi = (ma, l) => tra(ma, { loi: l });
const hex = (b) => [...new Uint8Array(b)].map((n) => n.toString(16).padStart(2, "0")).join("");
const bam = async (chu) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chu)));
const ngau = () => hex(crypto.getRandomValues(new Uint8Array(32)));

export default {
  async fetch(yc, env) {
    const u = new URL(yc.url), [, api, tk, ten, viec, du] = u.pathname.split("/");
    if (api !== "api") return env.TEP.fetch(yc);
    if (tk !== "tk" || du !== undefined || !TEN.test(ten || "") || !VIEC.has(viec)) return loi(404, "Không có.");
    if (yc.method !== "POST") return loi(405, "Chỉ nhận POST.");
    const tu = yc.headers.get("Origin");
    if (tu && tu !== u.origin) return loi(403, "Sai trang.");
    if (!(Number(yc.headers.get("Content-Length")) <= TOI_DA + 1000)) return loi(413, "Bản lưu quá lớn.");
    const ip = yc.headers.get("CF-Connecting-IP") || "?", kho = (t) => env.TK.get(env.TK.idFromName(t));
    // Tên đăng nhập không có dấu hai chấm nên không trùng với kho đếm theo địa chỉ mạng.
    if (viec === "tao" && (await kho("ip:" + ip).fetch("https://kho/dem", { method: "POST" })).status !== 200) return loi(429, "Hôm nay mạng này đã tạo quá nhiều tài khoản. Mai thử lại.");
    return kho(ten).fetch(new Request("https://kho/" + viec, { method: "POST", body: yc.body, headers: { ip }, duplex: "half" }));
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
    return tra(200, { the, v: 0 });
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
  async vao(d, ip) {
    const the = ngau(), dau = await bam(the), ho = await this.dungMk(d.khoa, ip);
    if (ho instanceof Response) return ho;
    ho.phien = [dau, ...ho.phien].slice(0, PHIEN);
    await this.kho.put("ho", ho);
    return tra(200, { the, v: ho.v, luc: ho.luc, luu: await this.banLuu() });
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
    return tra(200, {});
  }
  async xem(d) {
    const p = await this.phien(d.the);
    if (!p) return loi(401, "Cần đăng nhập lại.");
    return tra(200, { v: p.ho.v, luc: p.ho.luc, luu: p.ho.v === d.v ? undefined : await this.banLuu() });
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
    return tra(200, { the });
  }
  async xoa(d, ip) {
    const ho = await this.dungMk(d.khoa, ip);
    if (ho instanceof Response) return ho;
    await this.kho.deleteAll();
    return tra(200, {});
  }
}
