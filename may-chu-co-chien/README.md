# Máy chủ Cổ Chiến

Chơi với máy không cần máy chủ này. Chỉ cần nó khi muốn chơi cùng bạn bè.

GitHub Pages chỉ chạy trang tĩnh, nên máy chủ phải đặt ở dịch vụ chạy được Node.js 22 trở lên và WebSocket, ví dụ Render.

1. Tạo Web Service từ repo của web. **Để trống Root Directory**, vì máy chủ dùng chung file với `tro-choi/co-chien`.
2. Build Command: `cd may-chu-co-chien && npm ci`
3. Start Command: `node may-chu-co-chien/server.js`
4. Mở `tro-choi/co-chien/may-chu.js`, điền địa chỉ vừa có, đổi `https://` thành `wss://`, rồi push. Nút **Tạo phòng mời bạn** sẽ hiện ra.

Máy chủ tắt hoặc khởi động lại thì mất trận đang chơi. Trận đã bấm **Lưu** nằm trong thư mục `saves`; dịch vụ không có ổ đĩa lâu dài sẽ xóa thư mục này khi khởi động lại.

Muốn sửa game thì sửa trong `D:\gameAOE`, rồi chạy `node dua-len-webshare.mjs` ở đó. Sửa trực tiếp trong `tro-choi/co-chien` sẽ bị chép đè, trừ file `may-chu.js`.
