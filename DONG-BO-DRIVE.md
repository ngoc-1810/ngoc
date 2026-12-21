# Đồng bộ thư mục Drive "Ngọc Web" lên web

Phiên chạy tự động mỗi 6 tiếng làm đúng các bước dưới. Chỉ đụng tới mục có `driveId`; mục không có `driveId` là mục làm tay, không sửa, không xoá.

## Thư mục Drive

| Thư mục con | ID | Lên mục | File dữ liệu |
|---|---|---|---|
| Game | `1ZjKLzKXB8zE3K_Rgo1IK5ffLLQqR9xGJ` | Game | `du-lieu/game.js` |
| App | `1Xt9Gy0w5Vo6186l3rqthC94Yn0-Htiek` | App | `du-lieu/app.js` (chưa có thì tạo, `kieu: "tai"`, thêm `"app"` vào `muc` trong `cau-hinh.js` sau `"game"`) |
| Chứng chỉ | `14jHy2Exb8VIaMCVa1AmSHncC8JRIag71` | Chứng chỉ | `du-lieu/certificate.js` |

Thư mục gốc: `1X9ykwCi32xzwmx4L5CAtc-0TsYKO0Zbv`.

## Một mục trên web là gì

- Trong Game, App: mỗi **file** (.ipa, .apk, .zip…) là một mục. Có file `.txt` cùng tên thì đọc: dòng 1 là tên hiện, các dòng sau là mô tả. Có ảnh (.jpg/.png) cùng tên thì làm ảnh bìa.
- Trong Chứng chỉ: mỗi **thư mục con** hoặc **file .zip** là một cert. Trong đó lấy file `.p12`, `.mobileprovision`, mật khẩu từ file `.txt` (dòng chứa "password" hoặc "mật khẩu"). Đọc `ExpirationDate`, `TeamName` trong `.mobileprovision` để ghi `nhan: "Enterprise · hết hạn dd/mm/yyyy"`. Dùng `anh: "esign.svg"`. Khối mẫu: xem mục Yonsei trong `certificate.js`, thêm `driveId`.
- Bỏ qua file `.txt`/ảnh đi kèm khi đếm mục.

## File để ở đâu

- File nhỏ hơn 50 MB: tải về, lưu vào `tai-ve/<game|app|chung-chi>/<ten-khong-dau>.<đuôi>`, link trỏ tới đường dẫn đó.
- File từ 50 MB trở lên: không đưa vào repo. Link trỏ tới `https://drive.google.com/uc?export=download&id=<fileId>`. File đó phải chia sẻ "Bất kỳ ai có đường liên kết". Chưa chia sẻ thì vẫn thêm mục, nhưng ghi vào báo cáo cuối để chủ web bật chia sẻ.

## Các bước

1. Liệt kê đệ quy mọi file chưa vào thùng rác trong 3 thư mục con (`'<ID>' in ancestors and trashed = false`), lấy `id`, `title`, `modifiedTime`, `parentId`.
2. Đọc `du-lieu/drive.json`: `{ "<driveId>": { "muc": "game|app|certificate", "ten": "...", "modifiedTime": "...", "files": ["đường dẫn trong repo"] } }`.
3. Mới (có trên Drive, chưa có trong `drive.json`): thêm mục vào cuối danh sách của file dữ liệu, ghi `driveId`, ghi vào `drive.json`.
4. Đổi (cùng id, `modifiedTime` khác): thay file và nội dung mục, cập nhật `drive.json`.
5. Mất (có trong `drive.json`, không còn trên Drive): xoá khối có `driveId` đó trong file dữ liệu, xoá các file trong `files`, xoá khỏi `drive.json`.
6. Không có gì thay đổi: dừng, không commit.
7. Có thay đổi: chạy `npm test`. Qua thì commit trên nhánh `claude/eloquent-maxwell-hmjzoy` rồi gộp vào `main` (fetch + merge, không force-push), đẩy lên. Không qua thì không đẩy, ghi lỗi vào báo cáo.

Mục Game từ Drive không có `nhomGame` và link "Trình duyệt", nên dùng `link: { "iPhone": "..." }` (với .ipa) hoặc `{ "Android": "..." }` (với .apk), không cần ảnh nếu không có.
