# Bản offline Cổ Chiến

Mở `tro-choi/co-chien/index.html` từ thư mục đã giải nén bằng trình duyệt. Khi địa chỉ bắt đầu bằng `file://`, game dùng `mot-file.js` và chỉ chơi với máy, không cần máy chủ. Vẫn giữ nguyên các tệp JS/CSS khác đi kèm thư mục. Khi được phục vụ qua HTTP/HTTPS, trang dùng các mô-đun gốc, không dùng bundle offline.

Sau khi sửa mô-đun, tạo lại bản offline từ thư mục gốc của repo. Không sửa tay `mot-file.js`:

```sh
node tro-choi/co-chien/tao-ban-offline.mjs
node tro-choi/co-chien/tao-ban-offline.mjs --check
node --test tro-choi/co-chien/offline.test.mjs
```

Công cụ chỉ hỗ trợ kiểu `import` và `export` hiện dùng trong các mô-đun của Cổ Chiến. Nó giữ biến kích thước bản đồ `N` dùng chung, khởi tạo lưu trận cục bộ khi vào chơi với máy, và không gắn địa chỉ máy chủ vào bản tải về. Nếu thêm mô-đun hay đổi kiểu import/export, cập nhật quy tắc trong công cụ và chạy lại kiểm thử.
