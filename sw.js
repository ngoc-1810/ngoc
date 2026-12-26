// Chạy nền cho cả web, để mất mạng vẫn chơi được: có mạng thì luôn lấy bản mới rồi cất một bản, mất mạng thì đưa bản đã cất.
// shortcut: trò nào chưa mở lần nào thì chưa có trong máy; cần tải sẵn cả web thì thêm danh sách file.
const KHO = "ngoc-1", goc = new URL("./", self.location).href.replace(/tro-choi\/ban\/$/, ""), BAN = goc + "tro-choi/ban/";
const laAPI = dc => dc.startsWith(goc + "api/") || dc === goc + "api";
const tepTinh = dc => typeof dc === "string" && dc.startsWith(goc) && !laAPI(dc);
// Cất trang chủ ngay từ đầu: người vào thẳng một trò bằng link, lúc mất mạng vẫn về được trang chủ.
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(fetch(goc).then((res) => res.text()).then(async (html) => catNot([...(await fetch(goc + "du-lieu/game.js").then((res) => res.text()).catch(() => "")).matchAll(/^ {2}"([\w-]+)",/gm)].map((m) => `${goc}tro-choi/${m[1]}/gioi-thieu.js`).concat([goc, goc + "du-lieu/game.js", goc + "anh/logo/logo.svg", ...[...html.matchAll(/(?:src|href)="([^":]+\.(?:css|js)(?:\?[^"]*)?)"/g)].map((m) => new URL(m[1], goc).href)]))).catch(() => {}));
});
self.addEventListener("activate", (e) => e.waitUntil(Promise.all([self.clients.claim(), self.registration.navigationPreload?.enable(), (async () => {
  // Bản cũ từng có thể cất GET /api; xoá hết khi cập nhật, không đụng các trò đã tải.
  const kho = await caches.open(KHO);
  await Promise.all((await kho.keys()).filter(r => laAPI(r.url)).map(r => kho.delete(r)));
})()])));

// Trang có ?game=, ?phong= hay index.html đều là một trang.
const khoa = (dc) => { const u = new URL(dc); u.hash = ""; if (/\/(index\.html)?$/.test(u.pathname)) { u.search = ""; u.pathname = u.pathname.replace(/index\.html$/, ""); } return u.href; };
// Mã bản web đang chạy trên máy chủ, đổi sau mỗi lần đưa web lên, hỏi lại mỗi lần mở trang. File cất đúng mã này thì lấy luôn trong máy, không hỏi mạng nữa.
// Hỏi không được thì mã rỗng: mọi file hỏi mạng như thường.
let ban;
const hoiBan = () => (ban ??= fetch(goc + "api/ban", { cache: "no-store" }).then((r) => (r.ok ? r.text() : "")).catch(() => ""));
// Dữ liệu tài khoản thì luôn hỏi mạng. Ảnh bìa và phông được _headers cho dùng bản cũ một lúc, nên không chắc là bản mới để đóng mã.
const DOI = /^(api|anh)\/|^tro-choi\/([\w-]+\/bia|lib\/be-vietnam-pro-)/;
const giu = (dc) => (DOI.test(dc.slice(goc.length)) ? "" : hoiBan());
const cat = async (dc, res, b) => {
  if (!tepTinh(dc) || /(?:^|[,\s])(?:no-store|private)(?:$|[,\s])/i.test(res.headers.get("Cache-Control") || "")) return;
  const h = new Headers(res.headers);
  h.set("x-ban", b);
  try { await (await caches.open(KHO)).put(khoa(dc), new Response(res.body, { status: res.status, headers: h })); } catch { /* máy hết chỗ: thôi không cất */ }
};
const MAT_MANG = '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Mất mạng</title><body style="font:18px system-ui;text-align:center;padding:20vh 24px;background:#f4f9ff;color:#0b2540"><h1>Đang mất mạng</h1><p>Trang này chưa mở lần nào nên chưa có sẵn trong máy.</p><p><a href="' + goc + '" style="color:#0057b8">Về trang chủ</a>, trò nào từng mở thì vẫn chơi được.</p>';

async function lay(e) {
  const r = e.request, nha = r.method === "GET" && tepTinh(r.url) && !r.headers.has("range") && r.cache !== "no-store", mo = r.mode === "navigate";
  if (mo) { ban = null; e.waitUntil(hoiBan()); }
  const b = nha && !mo && r.cache === "default" && !r.headers.has("range") ? await giu(r.url) : "";
  if (b) {
    const cu = await (await caches.open(KHO)).match(khoa(r.url));
    if (cu?.headers.get("x-ban") === b) return cu;
  }
  try {
    // Mở trang: trình duyệt đã tải song song trong lúc đánh thức file này, đỡ chờ một nhịp.
    const res = (mo && await e.preloadResponse) || await fetch(r);
    if (nha && res.status === 200 && !res.redirected) e.waitUntil(cat(r.url, res.clone(), b));
    return res;
  } catch (loi) {
    const cu = nha && await (await caches.open(KHO)).match(khoa(r.url));
    if (cu) return cu;
    if (mo) return new Response(MAT_MANG, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    throw loi;
  }
}
// Bàn chơi cần hai header này thì AI VIP mới chạy đa luồng (SharedArrayBuffer). Cloudflare đã đặt bằng tệp _headers; chỗ này lo cho nơi khác và lúc mất mạng.
function themHeader(res) {
  if (res.status === 0) return res;
  const h = new Headers(res.headers);
  h.set("Cross-Origin-Embedder-Policy", "require-corp");
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set("Cross-Origin-Resource-Policy", "same-origin");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.cache === "only-if-cached" && r.mode !== "same-origin") return;
  const ban = r.url.startsWith(BAN) || r.referrer.startsWith(BAN);
  if (!ban && !r.url.startsWith(goc)) return;
  if (laAPI(r.url) || r.method !== "GET") return; // API, tải app và POST đi thẳng ra mạng; không thể lấy nhầm dữ liệu cũ.
  e.respondWith(ban ? lay(e).then(themHeader) : lay(e));
});
const catNot = async (ds) => {
  if (!Array.isArray(ds)) return;
  const danhSach = [...new Set(ds.filter(tepTinh))].slice(0, 2500), kho = await caches.open(KHO);
  // Hạn chế số kết nối đồng thời, tránh tải hàng trăm tài nguyên một lúc trên điện thoại.
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(10, danhSach.length) }, async () => {
    while (i < danhSach.length) {
      const dc = danhSach[i++];
      try {
        if (await kho.match(khoa(dc))) continue;
        const b = await giu(dc), res = await fetch(dc).catch(() => null);
        if (res?.status === 200 && !res.redirected) await cat(dc, res, b);
      } catch { /* bỏ địa chỉ hỏng, không làm hỏng cả danh sách */ }
    }
  }));
};
// Lần đầu mở trang, file tải xong trước khi có file này: trang gửi danh sách sang để cất nốt.
self.addEventListener("message", (e) => e.waitUntil(catNot(e.data?.cat || [])));
