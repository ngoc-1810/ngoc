# Máy chủ Phòng đua ngoclamweb
> Để chạy máy chủ chung cho cả tám trò, xem [TRIEN-KHAI.md](../TRIEN-KHAI.md). Phần dưới mô tả máy chủ riêng.

## Chạy thử trên máy bạn
Cần Node.js 22 trở lên. Trên mọi máy dùng chế độ online, giao diện và máy chủ phải chạy đúng cùng phiên bản.

1. Trong `may-chu-phong`: `npm ci`, rồi `npm test` (tùy chọn), rồi `npm start`. Máy chủ mặc định ở cổng 8080.
2. Mở cửa sổ dòng lệnh khác, trong thư mục gốc repo: `py -m http.server 8000` (Windows có Python) hoặc dùng một máy chủ HTTP tĩnh tương đương.
3. Mở `http://127.0.0.1:8000/tro-choi/dua-xe/` ở hai tab. Vào **Phòng đua**, mở **Địa chỉ máy chủ**, nhập `ws://127.0.0.1:8080/ws` vào cả hai. Tab đầu đặt biệt danh, tạo phòng; tab thứ hai đặt biệt danh khác, nhập mã 7 ký tự. Cả hai chọn **Sẵn sàng**; chủ phòng bấm **Bắt đầu đua**.
4. Nếu dùng cổng khác cho trang web, khai báo chính xác origin trong biến môi trường `ALLOWED_ORIGINS`. Ví dụ với PowerShell: `$env:ALLOWED_ORIGINS="http://127.0.0.1:5500"` trước khi chạy `npm start`. Cổng của **website** và của **máy chủ WebSocket** là hai thứ riêng.

## Để bạn bè chơi từ Internet khi máy bạn đã tắt
GitHub Pages chỉ chạy trang tĩnh. Phần hộp thư thời gian thực là Node.js, đặt trên một dịch vụ Web Service hỗ trợ WebSockets/TLS; ví dụ [Render WebSockets](https://render.com/docs/websocket). Đây là hướng dẫn triển khai, không phải một máy chủ đã được tạo.

- Với dịch vụ kết nối repo Git: thư mục gốc của dịch vụ `may-chu-phong`, build `npm ci`, start `npm start`. Chạy một tiến trình/instance; các phòng lưu trong RAM của instance đó. Bật health check `/healthz`. Dịch vụ thường tự cấp `PORT`; mã sẽ đọc biến đó.
- Thêm biến môi trường `ALLOWED_ORIGINS=https://ngoc-1810.github.io` (không có `/ngoc/`). Nếu dùng tên miền khác, điền origin mới; dùng dấu phẩy giữa các origin được phép.
- Lấy địa chỉ HTTPS của dịch vụ và thử `/healthz` để thấy `{"ok":true,"protocol":1}`. Đổi đầu URL thành `wss://`, thêm `/ws`, ví dụ `wss://ten-dich-vu.onrender.com/ws`.
- Cập nhật giá trị `window.WEBSHARE_ROOM_SERVER` trong `tro-choi/dua-xe/phong-config.js` rồi push lên GitHub Pages, hoặc nhập địa chỉ WSS thủ công trong hộp Phòng đua. Mỗi người dùng cùng địa chỉ này mới thấy mã phòng của nhau.
- Không đưa mật khẩu, token, tài khoản hay `node_modules` lên GitHub. Repo có thể công khai mã nguồn; quyền vào phòng dựa trên mã mời. Đừng đăng mã phòng ở nơi công khai nếu chỉ muốn bạn bè tham gia.
- Bản này không tự đăng ký hosting, mua gói hay đổi cài đặt GitHub. Chính sách thời gian ngủ, phí và giới hạn của hosting tùy nhà cung cấp.

## Luật và giới hạn
- 2–10 tay đua; biệt danh + mã phòng, không cần mật khẩu hay đăng ký tài khoản. Chủ phòng chọn Bến Thành, Cầu Rồng hoặc Hồ Gươm. Đường tự do và hầm không phải đường đua online.
- 3 lượt, mỗi lượt một vòng; qua 4 mốc theo thứ tự. Thứ nhất 10 điểm, thứ nhì 7, thứ ba 5, sau đó 3/2/1. Cộng điểm toàn giải, hòa ưu tiên số lượt thắng rồi tổng thời gian thấp hơn. Ai không về đích không nhận điểm. Chủ phòng bấm **Lượt tiếp theo** hoặc **Giải mới**. Máy chủ ghi thời gian về đích; kiểm tra tuyến và vật lý chạy ở trình duyệt nên đây là giải giao hữu, không chống gian lận thi đấu chính thức.
- Các xe người chơi hiển thị và đồng bộ nhưng không đẩy/ngáng nhau; không có xe giao thông ngẫu nhiên trong chế độ online để hai máy thấy một đường đua giống nhau. Chơi đơn vẫn giữ AI và va chạm.
- Phòng chờ/kết quả tự hết hạn sau khoảng 45 phút không hoạt động; mỗi lượt tối đa 15 phút. Mất kết nối giữa lượt tính là rời phòng. Máy chủ khởi động lại sẽ mất phòng đang mở; không có lưu hồ sơ hay tài khoản.
