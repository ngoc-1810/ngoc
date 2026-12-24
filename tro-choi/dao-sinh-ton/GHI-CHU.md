# Hòn Đảo Sinh Tồn

Người dùng đặt làm 24/12/2026, theo kiểu The Isle: sống đời một con thú trên đảo, máy quay **xoay tự do** quanh mình, đói khát, lớn lên, kỹ năng riêng từng loài, hình và cử động càng giống thật càng tốt. Chơi một mình hoặc cùng bạn, tối đa 8 người một đảo.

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
| Cây cỏ, trời, mưa, giông sét, ngày đêm | `man-hinh/dao.js` |
| Đánh nhau, trúng đòn, vẽ con vật | `man-hinh/con-vat.js` |
| Dấu chân, vết máu, vùng di cư | `man-hinh/dau-vet.js` |
| Thú máy: săn, trốn, ăn, uống, đi đàn | `man-hinh/thu-may.js` |
| Con của người chơi, máy quay, chết, làm tổ | `man-hinh/nguoi.js` |
| Thanh máu, mũi tên đánh hơi, bản đồ | `man-hinh/hud.js` |
| Chơi cùng bạn: phòng, tin gửi nhận, tên trên đầu | `man-hinh/mang.js` (đầu tệp có danh sách tin) |
| Nút, phím | `man-hinh/dieu-khien.js`, `style.css` |

## Dựng lại mô hình

Mô hình trong `thu/` do `cong-cu/` dựng bằng Blender (gói `bpy` của Python), không lấy của ai. `con.py` là điểm bắt đầu, `khunglong.py` và `bonchan.py` là hình từng loài, `goi.mjs` nén lại (cần gói `meshoptimizer`). Đổi hình thì đo lại `kt` và chụp lại `anh/<loài>.webp`.

## Bẫy

- Chơi cùng bạn: con do máy khác tính có `c.xa` (số hiệu người giữ, `0` là chủ phòng, nên phải so với `undefined`). Đừng trừ máu, đẩy lùi hay đổi việc của nó ở máy mình; đi qua `trungDon`, nó tự gửi sang máy giữ. Thú máy chỉ chủ phòng nuôi: khách không gọi `themCon` cho thú.
- Vật liệu thú phải là `MeshStandardMaterial`. `MeshLambertMaterial` không nhận ánh trời của cảnh, mặt khuất nắng sẽ đen kịt.
- Lông (`vatLong`) ngắn dần từ má tới mõm theo `uMat`, nếu không sẽ che mắt và miệng.
- Các tệp `man-hinh/` chung một vùng biến toàn cục với `du-lieu/`: đừng khai trùng tên.
- Điện thoại dùng nút tròn và cần đi; máy tính dùng thanh phím ở giữa cạnh dưới. Cùng một bộ nút trong `#touch`, khác nhau ở khối `@media not (pointer: coarse)` trong `style.css`.
- Đòn chỉ trúng con ở trước miệng (`timTrung`). Loài đánh bằng đuôi (`sau`) mà địch ở trước mặt thì tự đổi thành húc.
- Con cùng loài do máy điều khiển không đánh trúng nhau, trừ khi cố ý nhắm.
- Thử nhanh: đặt `window.requestAnimationFrame = () => 0` rồi gọi `nhip_(0.05)` nhiều lần, 10 phút trên đảo chạy hết khoảng 4 giây.

- Nút `#bay` là Bay với loài có cánh, là Nhảy với loài khác. Nút `#nap` là Rình, đang bơi mà loài đó có `lan` thì là Lặn.
- Lặn: máy quay xuống nước, `duoiNuoc` đổi sương và ẩn vòm trời. Ngoi lên thì đặt `troiCu = ""` để `troiLuc` trả lại như cũ.
- Dấu chân chỉ ghi cho con cách máy quay dưới 100 m. Script thử chạy nhiều nhịp liền thì phải dời `camera.position` theo.
- `vaoDoi` đổi chỗ nếu toạ độ nằm dưới nước. Muốn thử bơi thì đặt `tg.toi.x`, `tg.toi.z` sau khi vào.

## Việc đã làm

| Việc | Đã thử |
|---|---|
| Đổi đồ hoạ giữa ván (`MucHinh.khiDoi` trong `man-hinh/chung.js`): cảnh thay ngay, con vật dựng lại dáng | trình duyệt giả lập: Cao, Thấp, Trung trong lúc chơi, không tải lại trang |
| Làm mới cả trò | `dao-sinh-ton.test.cjs`; trình duyệt chạm thật theo Tập chơi, lên giai đoạn, chọn đột biến, lưu, tải lại, chết ở 390×844 và 640×360; bấm phím ở 1366×768; đảo tự chạy 10 phút; cả 22 loài đánh trúng bằng mọi đòn |
| 24/12/2026: dựng lại hình 22 loài (đầu, mõm, tai, răng, hoa văn, lông), sửa thú bị đen ở mặt khuất nắng | Xem ảnh cả 22 loài, chạy lại mọi đòn |
| 24/12/2026: chơi cùng bạn | Hai trình duyệt với máy chủ phòng chạy tại chỗ: thấy nhau, cắn nhau, ăn xác, săn thú của chủ phòng, làm tổ, rời phòng; test giả mạo tin |
| 24/12/2026: nhảy, ngã, gãy chân, lặn, chết đuối, dấu chân và vết máu, vùng di cư, giông sét | Test trong `dao-sinh-ton.test.cjs`; xem ảnh từng thứ; đảo tự chạy; hai trình duyệt cùng phòng |

Chưa thử: chơi chung từ 3 người trở lên, điện thoại thật, Safari, card đồ hoạ thật (tốc độ khung hình chưa biết).
