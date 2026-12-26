# Loạn chiến

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `game.js` | Loạn chiến: trận đánh 3D trên hòn đảo |
| `hinh.js` | Loạn chiến: mô hình xe tăng, máy bay, trực thăng, tháp pháo, sở chỉ huy |
| `trung-dan.js` | Ô soi đạn: xe địch trong suốt, đường đạn, bộ phận trúng đỏ lên. Tắt được trong Cài đặt |
| `sim.js` | Loạn chiến: phần tính toán không cần đồ hoạ (bản đồ, địa hình, đường đạn, chỉ số, điểm trúng) |

## Đã làm

| Việc | Commit | Bằng chứng |
|---|---|---|
| Menu MIS: mục Tự đánh dùng chung não xe máy (`aiGround`, `aiHeli`, `aiPlane`), hỏng xe thì tự ra xe mới | commit có `tuDanh` trong `tro-choi/loan-chien` | hai trình duyệt một phòng (xe tăng); chưa thử máy bay |
| Thêm 4 xe (8 bánh, tên lửa chống tăng, tăng hai nòng, lựu pháo) và 3 máy bay (hai tầng cánh, phản lực, trực thăng trinh sát) | commit có `xe_lop` trong `sim.js` | `sim.test.cjs`; trình duyệt giả lập: lái và bắn từng chiếc |
| Ô soi đạn: bắn trúng xe thì hiện chỗ đạn vào và bộ phận hỏng | commit có `trung-dan.js` | `sim.test.cjs`; trình duyệt 1366×768, 640×360, 390×844. Chơi chung hai máy: chưa thử |
| Đổi đồ hoạ giữa trận (`MucHinh.khiDoi` trong `game.js`). Xe luôn có cả bản gần và bản xa, `chonBan` chọn theo mức | commit có `doiMuc` trong `tro-choi/do-hoa.js` | trình duyệt giả lập, đổi qua lại các mức giữa trận: không tải lại trang, không lỗi |
| Chiến dịch 18 màn. Xe mở bằng xu (`gia.js`); màn chỉ định xe thì cho mượn | commit có `tro-choi/kho-do.js` | `kho-do.test.cjs` |
| Loạn chiến: chế độ Hỗn chiến, sảnh phòng hiện hai phe và nút Đổi phe | `d83e296` | `tro-choi/loan-chien/game.js`, `tro-choi/loan-chien/sim.test.cjs`, `tro-choi/mic.test.cjs` |

## Thêm phương tiện thì ghi ở đâu

`sim.js` (`UNITS`, `TANKS` hoặc `PLANES`, `HULL`, `dotGiu`), `gia.js`, `hinh.js` (`XE` và nhánh dựng hình), `game.js` (`NONG0`, `BODY`, `HINH_BAY`, `TANK_W`, `PLANE_W`). Lối đánh khai bằng cờ, đừng so tên: `pk` phòng không, `san` săn máy bay, `cau` bắn cầu vồng (trong `weapon`), `lop` chạy bằng lốp.

## Bẫy đã gặp


- Tin trong phòng Loạn chiến, Chiến sĩ gửi lúc một bên mất mạng là mất luôn, máy chủ không giữ hộ. Tin nào chỉ gửi một lần (kết quả, trúng đạn) thì phải gửi lại khi nhận tin `ve`.
- `#phong-nguoi` có ở cả Đua xe lẫn Loạn chiến. Kiểu của Loạn chiến phải viết `#phong-tin #phong-nguoi`.
