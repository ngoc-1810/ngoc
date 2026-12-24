# Solo

Đấu võ tay đôi nhìn ngang. Võ sĩ, chiêu, hình, sàn đấu đều tự nghĩ, tự vẽ bằng mã, không có tệp ảnh nào ngoài ảnh bìa.
Người dùng muốn có nhân vật trong truyện tranh Nhật và đã gửi kho mã, tệp APK của một game có sẵn. Phiên này không đưa vào: hình và nhân vật là của người khác.

## Sửa gì mở tệp nào

| Tệp | Để làm gì |
|---|---|
| `du-lieu/vo-si.js` | Tám võ sĩ: máu, tốc độ, chiêu, tuyệt kỹ. Đầu tệp giải thích từng số |
| `luat.js` | Luật đấu 60 khung một giây, máy đánh (`taoMay`). Chạy được trong Node |
| `ve/nguoi.js` | Tư thế (`TU_THE`), hình từng võ sĩ (`HINH`), chân dung |
| `ve/san.js` | Bốn sàn đấu |
| `ve/vat.js` | Vật bay, vụ nổ, mảnh văng |
| `man-hinh/chung.js` | Bản lưu `solo-luu`, bảng, cài đặt, cách chơi |
| `man-hinh/dieu-khien.js` | Phím và nút cảm ứng |
| `man-hinh/tran.js` | Vòng chơi, máy quay, thanh máu, kết quả |
| `man-hinh/menu.js` | Menu, chọn võ sĩ |

## Đã làm

| Việc | Commit | Bằng chứng |
|---|---|---|
| Trò mới: 8 võ sĩ, 4 sàn, 4 chế độ | commit có `solo/luat.js` | `solo.test.cjs`; trình duyệt ở 360×640, 740×360, 1366×768 |

## Bẫy đã gặp

- Đổi sát thương hay chiêu thì chạy lại `solo.test.cjs`: tỷ lệ thắng của mỗi võ sĩ phải nằm trong 33–67%.
- Chiêu có `day[1]` lớn hơn 0 là hất bay, địch ngã thì không trúng đòn nữa. Chiêu nhiều nhịp thì chỉ nhịp cuối được hất.
- Ba chiêu trúng được từ sau lưng, đỡ không chặn: Rìu Lượn lúc quay về, Đàn Trâu Về, Lặn Ao.
- Chưa có chơi online.
