# Hòn Đảo Sinh Tồn

Người dùng đặt làm 24/12/2026, theo kiểu The Isle: sống đời một con thú trên đảo, máy quay **xoay tự do** quanh mình, đói khát, lớn lên, kỹ năng riêng từng loài, hình và cử động càng giống thật càng tốt. Chơi một mình; chưa có chơi mạng.

## Sửa gì mở tệp nào

| Việc | Tệp |
|---|---|
| Số liệu 22 loài, kỹ năng, 13 đột biến | `du-lieu/loai.js` (`kt`: cao hông, tới mũi, tới đuôi, nửa ngang, cao đỉnh, tính bằng mét, đo từ mô hình) |
| Giá mở loài (hổ phách) | `gia.js` |
| Lớn lên, đói khát, sát thương, đột biến, đời sau, bản lưu | `luat.js` |
| Hình đảo: núi, sông, hồ, đầm lầy, tên vùng | `dia-hinh.js` |
| Nạp mô hình, ba mức chi tiết | `thu.js` |
| Dáng đi, bơi, bay, cắn, húc, quất đuôi, nằm, chết | `dong-tac.js` (tính từng khung, không có tệp động tác) |
| Tiếng kêu | `tieng-thu.js` (tự tổng hợp, không có tệp âm thanh) |
| Cây cỏ, trời, mưa, ngày đêm | `man-hinh/dao.js` |
| Đánh nhau, trúng đòn, vẽ con vật | `man-hinh/con-vat.js` |
| Thú máy: săn, trốn, ăn, uống, đi đàn | `man-hinh/thu-may.js` |
| Con của người chơi, máy quay, chết, làm tổ | `man-hinh/nguoi.js` |
| Thanh máu, mũi tên đánh hơi, bản đồ | `man-hinh/hud.js` |
| Nút, phím | `man-hinh/dieu-khien.js`, `style.css` |

## Dựng lại mô hình

Mô hình trong `thu/` do `cong-cu/` dựng bằng Blender (gói `bpy` của Python), không lấy của ai. `con.py` là điểm bắt đầu, `khunglong.py` và `bonchan.py` là hình từng loài, `goi.mjs` nén lại (cần gói `meshoptimizer`). Đổi hình thì đo lại `kt` và chụp lại `anh/<loài>.webp`.

## Bẫy

- Các tệp `man-hinh/` chung một vùng biến toàn cục với `du-lieu/`: đừng khai trùng tên.
- Điện thoại dùng nút tròn và cần đi; máy tính dùng thanh phím ở giữa cạnh dưới. Cùng một bộ nút trong `#touch`, khác nhau ở khối `@media not (pointer: coarse)` trong `style.css`.
- Đòn chỉ trúng con ở trước miệng (`timTrung`). Loài đánh bằng đuôi (`sau`) mà địch ở trước mặt thì tự đổi thành húc.
- Con cùng loài do máy điều khiển không đánh trúng nhau, trừ khi cố ý nhắm.
- Thử nhanh: đặt `window.requestAnimationFrame = () => 0` rồi gọi `nhip_(0.05)` nhiều lần, 10 phút trên đảo chạy hết khoảng 4 giây.

## Việc đã làm

| Việc | Đã thử |
|---|---|
| Đổi đồ hoạ giữa ván (`MucHinh.khiDoi` trong `man-hinh/chung.js`): cảnh thay ngay, con vật dựng lại dáng | trình duyệt giả lập: Cao, Thấp, Trung trong lúc chơi, không tải lại trang |
| Làm mới cả trò | `dao-sinh-ton.test.cjs`; trình duyệt chạm thật theo Tập chơi, lên giai đoạn, chọn đột biến, lưu, tải lại, chết ở 390×844 và 640×360; bấm phím ở 1366×768; đảo tự chạy 10 phút; cả 22 loài đánh trúng bằng mọi đòn |

Chưa thử: điện thoại thật, Safari, card đồ hoạ thật (tốc độ khung hình chưa biết).
