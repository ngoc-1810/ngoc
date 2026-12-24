# Giữ website hiện tại, chỉ dùng Render cho phòng chơi

Website vẫn phục vụ index.html, anh, giao-dien, du-lieu và tro-choi từ hosting hiện tại. Không đổi DNS. Chơi với máy không cần Render.

1. Trên Render chọn Web Service từ ngoc-1810/ngoc, nhánh main, Node, Root Directory để trống. Build Command là `npm run build`, Start Command là `npm start`. Dùng Node 24 và Health Check Path `/healthz`. Có thể dùng Blueprint từ render.yaml thay cho nhập tay.
2. Khi dịch vụ Live, kiểm tra /healthz trả về ok. Dán địa chỉ công khai https://…onrender.com vào renderURL trong tro-choi/may-chu-phong.js và phát hành lại website. Không nhập khóa API.
3. Dùng hai thiết bị mở cùng trò trên website, tạo và nhập mã. Máy chủ hỗ trợ /ws cho đua xe, /co-chien/ws cho Cổ Chiến và /ban/ws cho sáu trò mới. Nếu đổi miền, cập nhật ALLOWED_ORIGINS bằng danh sách các nguồn được phép, gồm giao thức và tên miền, cách nhau bằng dấu phẩy.

Phòng nằm trong RAM, dùng một tiến trình. Máy chủ khởi động lại sẽ mất phòng. Khi dịch vụ ngủ, kết nối phòng có thể phải thử lại.

Chạy thử từ gốc kho bằng npm run build, npm test và npm start (cổng 3000). Ở terminal khác chạy python3 -m http.server 8000 --bind 127.0.0.1 rồi mở http://127.0.0.1:8000/.

# Tài khoản người chơi

Chạy ở Cloudflare cùng website, không ở Render. `wrangler.jsonc` khai máy chủ `/api/tk` và kho dữ liệu; đẩy `main` là Cloudflare tự tạo, không phải bấm gì.
