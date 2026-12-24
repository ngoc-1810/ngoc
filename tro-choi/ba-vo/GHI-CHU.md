# Bá Vô Chiến Xa

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `du-lieu/chien-xa.js` | Chiến xa và kỹ năng |
| `du-lieu/trang-bi.js` | Phụ kiện, màu sơn, ngọc giữa sân |
| `du-lieu/tran.js` | Bản đồ, chế độ, mức máy |
| `luat.js` | Luật chơi: cách tính, máy đánh. Không vẽ gì |
| `ve.js` | Vẽ hình lên màn |
| `man-hinh/chung.js` | Biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên |
| `man-hinh/van-dau.js` | Bắt đầu và kết thúc |
| `man-hinh/menu.js` | Menu và các bảng |
| `man-hinh/dieu-khien.js` | Điều khiển |
| `man-hinh/vong-chay.js` | Vòng chạy |
| `man-hinh/choi-chung.js` | Phòng chơi cùng bạn |
| `style.css`, `index.html` | Kiểu dáng, khung trang |
| `*.test.cjs` | Bài kiểm tra, chạy `node --test tro-choi/ba-vo/*.test.cjs` |

Các tệp trong `man-hinh` dùng chung biến với nhau: tên khai ở ngoài cùng của tệp này thì tệp kia gọi được, nên đừng đặt trùng tên. Thêm tệp mới vào `du-lieu` hoặc `man-hinh` thì ghi thêm một dòng `<script>` trong `index.html`; tệp dữ liệu thì ghi cả vào `du-lieu/tat-ca.js`.

## Đã làm

Tên tệp ghi ở cột Commit là tên lúc làm việc đó.

| Việc | Commit | Bằng chứng |
|---|---|---|
| Trò mới Bá Vô Chiến Xa (bắn xe tăng nhìn từ trên xuống): 12 chiến xa, mỗi chiếc 3 kỹ năng, 9 phụ kiện, 9 màu sơn, 5 bản đồ, 4 chế độ, 4 mức máy, phòng online | commit có `tro-choi/ba-vo/luat.js` | `ba-vo.test.cjs`. Khó thắng Dễ 9/12, Ác mộng thắng Vừa 9/12; phụ kiện thắng 45–53%; xe thắng 36–77% (Kỳ Nhông còn hơi mạnh, Voi Pháo và Ong Lửa hơi yếu). Hai trình duyệt chung phòng chơi trọn trận; 844×390, 390×844, 740×360, 1366×768 |

## Bẫy đã gặp

- Bá Vô: chủ phòng tính cả trận trong `luat.js`, khách chỉ gửi lệnh và nhận ảnh chụp trận 12 lần mỗi giây (`nhip` của `NhapVai.phong`). Hình xe vẽ bằng mã trong `ve.js`, không có tệp ảnh.
