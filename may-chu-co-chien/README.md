# Máy chủ Cổ Chiến
> Để chạy máy chủ chung cho cả tám trò, xem [TRIEN-KHAI.md](../TRIEN-KHAI.md). Phần dưới mô tả máy chủ riêng.

Chơi với máy không cần máy chủ này. Chỉ cần nó khi muốn chơi cùng bạn bè.

GitHub Pages chỉ chạy trang tĩnh, nên máy chủ phải đặt ở dịch vụ chạy được Node.js 22 trở lên và WebSocket, ví dụ Render.

1. Tạo Web Service từ repo của web. **Để trống Root Directory**, vì máy chủ dùng chung file với `tro-choi/co-chien`.
2. Build Command: `cd may-chu-co-chien && npm ci`
3. Start Command: `node may-chu-co-chien/server.js`
4. Mở `tro-choi/may-chu-phong.js`, điền địa chỉ HTTPS vào renderURL, rồi push. Nút **Tạo phòng mời bạn** sẽ hiện ra.

Máy chủ tắt hoặc khởi động lại thì mất trận đang chơi. Trận đã bấm **Lưu** nằm trong thư mục `saves`; dịch vụ không có ổ đĩa lâu dài sẽ xóa thư mục này khi khởi động lại.

Muốn sửa game thì sửa trong `D:\gameAOE`, rồi chạy `node dua-len-webshare.mjs` ở đó. Sửa trực tiếp trong `tro-choi/co-chien` sẽ bị chép đè, trừ file `may-chu.js`.

## Chơi bằng mã phòng

Với Node.js 22 trở lên, chạy `npm ci` rồi `npm start` trong thư mục `may-chu-co-chien`. Mở trang gốc của máy chủ (mặc định cổng 3000). Nếu dùng chung Wi-Fi, bạn bè mở http://IP-LAN-của-máy-chủ:3000 khi mạng cho phép. Nếu triển khai lên Render, cả nhóm có thể mở cùng địa chỉ HTTPS của Web Service ngay sau bước 3. Bước 4 chỉ cần khi vào từ trang tĩnh.

1. Chủ phòng nhập tên, chọn **Tạo phòng mời bạn** và gửi mã 8 chữ số hoặc link mời.
2. Bạn bè nhập tên và mã trên cùng máy chủ rồi chọn **Vào phòng**.
3. Chọn cùng đội để hợp tác và thêm máy vào đội khác, hoặc chọn khác đội để đấu nhau. Chủ phòng bắt đầu khi mọi người đã vào đủ.

Mã phòng dùng để tìm phòng. Ai biết mã cũng có thể vào khi còn chỗ trước lúc bắt đầu.

## Sáu trò chơi theo lượt

Máy chủ này cũng phục vụ Cờ vua, Cờ tướng, Cờ úp, Tiến lên miền Nam, Cờ cá ngựa, Cờ tỉ phú và Cờ thú tại `/ban/`. Chọn trò trên thanh đầu trang. Một người tạo phòng, người kia mở cùng trò trên cùng máy chủ rồi nhập mã 8 số. Mỗi phòng có hai chỗ. Rời trang hoặc mất kết nối sẽ đóng phòng. Không có lưu ván cho sáu trò này.

- Khi chạy cục bộ, mở http://localhost:3000/ban/ hoặc dùng đường dẫn trong danh mục trên http://localhost:8000/. Chơi với máy chỉ cần phục vụ tệp tĩnh qua HTTP.
- Khi triển khai, giữ cả thư mục `tro-choi/ban` trong kho. Web Service phải cho phép WebSocket tại `/ban/ws` và dùng một tiến trình vì phòng lưu trong RAM. Trang tĩnh dùng chung địa chỉ renderURL trong `tro-choi/may-chu-phong.js`. Đua xe vẫn dùng máy chủ riêng.
- Chạy `npm test` từ `may-chu-co-chien` để kiểm tra luật và giao thức phòng.
- Luật cờ vua dùng chess.js 1.4.0, giấy phép ở `tro-choi/ban/chess.LICENSE.txt`. Tệp chess.mjs được tạo từ dist/esm/chess.js bằng esbuild với --minify --format=esm.
