# Quản lý nội dung web

| Muốn sửa | Mở file | Ảnh để ở |
|---|---|---|
| Tên web, thông báo, nút Liên hệ, thứ tự các mục | `cau-hinh.js` | |
| Game | `game.js` | `anh/game`, ảnh ngang, rộng từ 900 |
| App | `app.js` | `anh/app`, biểu tượng vuông, từ 192 x 192 |
| Mod | `mod.js` | `anh/mod`, biểu tượng vuông, từ 192 x 192 |
| Video | `video.js` | `anh/video`, YouTube thì không cần ảnh |
| Shadowrocket | `shadowrocket.js` | Không dùng ảnh |
| Mẹo vặt | `meo-vat.js` | Không dùng ảnh |
| Giới thiệu | `gioi-thieu.js` | `anh/gioi-thieu` |

Chưa có thư mục ảnh nào thì tự tạo đúng tên như trên.

Game nào viết trước trong `game.js` thì đứng trước trên web. Muốn đổi thứ tự thì chuyển cả khối của game đó lên hoặc xuống. Ảnh bìa nên là ảnh chụp trong game, khổ ngang 3:2.

## Thêm một game, app, mod

Chép khối dưới đây vào file của mục đó, rồi sửa chữ trong ngoặc kép:

```js
  {
    ten: "Tên game",
    nhan: "Đua xe",
    anh: "ten-anh.jpg",
    moTa: "Mô tả ngắn. Bản 1.0, nặng 200 MB.",
    anhThem: ["chup-1.jpg", "chup-2.jpg"],
    cachLam: [
      "Bước một.",
      "Bước hai.",
    ],
    link: {
      "iPhone": "https://...",
      "Android": "https://...",
    },
  },
```

- Chỉ `ten` là bắt buộc. Dòng nào không dùng thì xóa cả dòng.
- `anhThem` là ảnh chụp màn hình, hiện thành dãy vuốt ngang trong khung chi tiết.
- `link` ghi theo từng máy: `"iPhone"`, `"Android"`, `"Máy tính"`, `"Trình duyệt"`. Có máy nào thì ghi máy đó. Web tự tạo nút tải, nhãn và bộ lọc từ dòng này.
- Không có `link` thì không hiện nút.
- Tên ảnh viết đúng từng chữ hoa, chữ thường như tên file.
- Hai khối cạnh nhau phải có dấu phẩy ở giữa. Nếu gõ sai, web chỉ báo lỗi ở đúng mục đó.

Dùng ảnh chụp thật trong game. Ảnh thật làm web đẹp hơn mọi hiệu ứng.

## Thêm một video

```js
  {
    ten: "Tên video",
    nhan: "Hướng dẫn",
    link: "https://www.youtube.com/watch?v=...",
  },
```

Link YouTube tự lấy ảnh bìa. Link TikTok thì thêm dòng `anh: "ten-anh.jpg",`.

## Thêm một mục mới, ví dụ Nhạc

1. Chọn file có kiểu trình bày bạn muốn (`game.js` là thẻ ảnh, `app.js` là danh sách, `video.js` là video, `meo-vat.js` là chữ), chép thành `du-lieu/nhac.js` rồi sửa. Tên mục và câu mô tả nằm ở đầu file.
2. Tạo thư mục `anh/nhac` để chứa ảnh.
3. Thêm `"nhac"` vào dòng `muc` trong `cau-hinh.js`.

## Game đua xe

Nằm trong thư mục `tro-choi/dua-xe`. Muốn thêm chỗ chạy hay đường đua thì mở `noi.js`, đầu file có hướng dẫn. Muốn chỉnh xe thì mở `xe.js`: tỉ số từng số, nhông dĩa, công suất, cân nặng và các món độ đều ở đầu file. Sửa xong chạy `node xe.js` để xem tốc độ tối đa từng số.

Bản đồ lấy từ OpenStreetMap, giấy phép ODbL, tải trực tiếp qua OpenFreeMap và tìm chỗ bằng Photon, nên phải giữ dòng ghi nguồn trong gara.

## Game Cổ Chiến

Nằm trong `tro-choi/co-chien`. Sửa game ở `D:\gameAOE` rồi chạy `node dua-len-webshare.mjs` tại đó. Chơi với bạn bè cần máy chủ, xem `may-chu-co-chien/README.md`.

## Nguồn ảnh mẫu

Ảnh HexGL (BKcore), Tower Game (iamkun) và 2048 (Gabriele Cirulli) chụp từ bản chơi trên web. Ảnh Mindustry, LocalSend, VLC, Sodium và Iris chụp từ trang chính thức của từng dự án. Thay nội dung của bạn vào thì xóa các ảnh này.
