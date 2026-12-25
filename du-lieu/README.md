# Quản lý nội dung web

| Muốn sửa | Mở file | Ảnh để ở |
|---|---|---|
| Tên web, thông báo, nút Liên hệ, thứ tự các mục | `cau-hinh.js` | |
| Một game | `tro-choi/<tên trò>/gioi-thieu.js` | `tro-choi/<tên trò>/bia`, ảnh ngang, rộng từ 900 |
| Thứ tự các game | `game.js` | |
| App tải về máy | `app.js`. Tệp cài để trong thư mục `tai`, cắt thành mảnh 20 MB; cách cắt ghi ở đầu `app.js` | `anh/app`, ảnh vuông |
| Shadowrocket | `shadowrocket.js` | Không dùng ảnh |
| Chứng chỉ | `certificate.js` | File tải để trong thư mục `chung-chi` |
| Mẹo vặt | `meo-vat.js` | Không dùng ảnh |
| Box (kênh Telegram) | `box.js` | Không dùng ảnh |
| Giới thiệu | `gioi-thieu.js` | `anh/gioi-thieu` |

Muốn món nào hiện nhãn **MỚI** và lên hàng "Mới cập nhật": thêm dòng `moi: "2026-12-22",` (ngày thêm) vào món đó. Sau 21 ngày nhãn tự tắt.

Chưa có thư mục ảnh nào thì tự tạo đúng tên như trên.

`game.js` chỉ có danh sách tên thư mục: tên nào viết trước thì game đó đứng trước trên web. Muốn sửa bên trong một game thì mở `GHI-CHU.md` trong thư mục của nó, có bảng chỉ sửa gì mở tệp nào. Ảnh bìa nên là ảnh chụp trong game, khổ ngang 3:2. Đổi ảnh bìa xong chạy `python3 giao-dien/anh-nho.py` để làm lại ảnh thu nhỏ cho trang chủ, nếu không thẻ vẫn hiện ảnh cũ.

## Thêm một game, app, mod

Chép khối dưới đây vào file của mục đó, rồi sửa chữ trong ngoặc kép. Riêng game thì tạo thư mục `tro-choi/<tên trò>`, chép khối vào `gioi-thieu.js` trong đó theo mẫu của trò khác, rồi thêm tên thư mục vào `game.js`:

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

## Thêm một mục mới, ví dụ Nhạc

1. Chọn file có kiểu trình bày bạn muốn (`game.js` là thẻ ảnh, `meo-vat.js` là chữ; muốn kiểu danh sách có biểu tượng vuông như mục App, Mod cũ thì thêm `kieu: "danh-sach"` ở đầu file), chép thành `du-lieu/nhac.js` rồi sửa. Tên mục và câu mô tả nằm ở đầu file.
2. Tạo thư mục `anh/nhac` để chứa ảnh.
3. Thêm `"nhac"` vào dòng `muc` trong `cau-hinh.js`.

## Game đua xe

Nằm trong thư mục `tro-choi/dua-xe`. Muốn thêm chỗ chạy hay đường đua thì mở `noi.js`, đầu file có hướng dẫn. Muốn chỉnh xe thì mở `xe.js`: tỉ số từng số, nhông dĩa, công suất, cân nặng và các món độ đều ở đầu file. Sửa xong chạy `node xe.js` để xem tốc độ tối đa từng số.

Bản đồ lấy từ OpenStreetMap, giấy phép ODbL, tải trực tiếp qua OpenFreeMap và tìm chỗ bằng Photon, nên phải giữ dòng ghi nguồn trong gara.

## Game Cổ Chiến

Nằm trong `tro-choi/co-chien`. Sửa xong thì chạy `node tro-choi/co-chien/tao-ban-offline.mjs`. Chơi với bạn bè cần máy chủ, xem `may-chu-co-chien/README.md`.
