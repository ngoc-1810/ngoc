# Linh Thú Phiêu Lưu

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `du-lieu/chieu.js` | Hệ, khắc hệ, trạng thái và mọi chiêu |
| `du-lieu/vat-giu.js` | Vật cho linh thú giữ |
| `du-lieu/loai.js` | Mọi loài linh thú |
| `luat.js` | Luật chơi: cách tính, máy đánh. Không vẽ gì |
| `vung.js` | Các vùng đất, người, chuỗi nhiệm vụ |
| `tran-ve.js` | Diễn trận đấu, đồ mặc trên người, hiệu ứng |
| `man-hinh/chung.js` | Biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên |
| `man-hinh/the-gioi.js` | Thế giới |
| `man-hinh/cau-ca.js` | Câu cá |
| `man-hinh/muc-tieu.js` | Mục tiêu và chỉ đường |
| `man-hinh/dau.js` | Đấu |
| `man-hinh/nem-ngoc.js` | Ném ngọc ngay ngoài đồng |
| `man-hinh/khong-lo.js` | Linh thú khổng lồ |
| `man-hinh/noi-chuyen.js` | Nói chuyện, vào nhà |
| `man-hinh/bang.js` | Bảng: đội, túi, sách, bản đồ, bạn bè, cài đặt |
| `man-hinh/choi-chung.js` | Chơi chung |
| `man-hinh/nut-phim.js` | Nút, phím |
| `man-hinh/vong-lap.js` | Vòng lặp |
| `man-hinh/mo-dau.js` | Mở đầu |
| `style.css`, `index.html` | Kiểu dáng, khung trang |
| `*.test.cjs` | Bài kiểm tra, chạy `node --test tro-choi/linh-thu/*.test.cjs` |

Các tệp trong `man-hinh` dùng chung biến với nhau: tên khai ở ngoài cùng của tệp này thì tệp kia gọi được, nên đừng đặt trùng tên. Thêm tệp mới vào `du-lieu` hoặc `man-hinh` thì ghi thêm một dòng `<script>` trong `index.html`; tệp dữ liệu thì ghi cả vào `du-lieu/tat-ca.js`.

## Đã làm

Tên tệp ghi ở cột Commit là tên lúc làm việc đó.

| Việc | Commit | Bằng chứng |
|---|---|---|
| Linh Thú: Linh thú khổng lồ, mỗi ngày một con (nút Khổng lồ). Đánh một mình hoặc rủ cả phòng cùng rút chung một thanh máu; hạ lần đầu trong ngày được một con màu hiếm. Sửa lỗi nặng: trên điện thoại mọi nút trong bảng bị cần điều khiển nuốt cú chạm (Bắc Nam, Linh Thú, Loạn chiến, Chiến sĩ). Đua xe: Street Triple có hai đèn tròn | commit có `khongLo` trong `tro-choi/linh-thu/loai.js` | `linh-thu.test.cjs`. Đội đúng hệ khắc thắng khoảng 78%, đội bừa 45%. Hai trình duyệt chung phòng ra cùng số máu; một bạn rời giữa trận vẫn hạ được |
| Linh Thú: thêm 4 vùng sau Đỉnh Liên Minh, 4 thủ lĩnh, 20 loài (3 huyền thoại) | commit có `LIEN_MINH` trong `tro-choi/linh-thu/game.js` | `linh-thu.test.cjs` |
| Linh Thú: 12 vật giữ, câu cá ở mép nước. Sửa máy chọn mãi chiêu trạng thái mà đối thủ miễn, làm kẹt trận | commit có `VAT` trong `tro-choi/linh-thu/loai.js` | `linh-thu.test.cjs`. Các vật giữ thắng nhau 47–55% |
| Trò mới Linh Thú Phiêu Lưu; mọi đồ miễn phí, không cần cấp; thách bạn bằng link ở Loạn chiến, Chiến sĩ | `85cf2ab` | `tro-choi/linh-thu/`, `tro-choi/thach.js`, `tro-choi/nhap-vai.js` |

## Bẫy đã gặp

- Linh thú khổng lồ: mỗi máy tính trận của mình, chỉ gửi số sát thương (`kld`). Máu trùm chỉ được giảm, nên đừng cho nó chiêu hồi hay hút máu, nếu không các máy ra số khác nhau.
- Linh Thú: giờ trong game tính từ giờ thật (`gio` trong `vung.js`). Muốn thử ban đêm thì thay `Date.now` trong script.
- Người dùng từng xin đưa Pokémon thật vào Linh Thú (nói là có giấy phép). Đã từ chối: chỉ dùng linh thú tự đặt.
- Máy quay cố định: nhìn từ trên xuống theo hướng bắc, như bản gốc. Người chơi không xoay được, đây là yêu cầu của người dùng. Góc nằm ở `khoa` trong `man-hinh/the-gioi.js`.
