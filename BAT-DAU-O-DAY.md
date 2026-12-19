# ngoclamweb · Đua xe phố Việt · Bản 04: Buồng lái, phụ tùng và âm thanh

## Cập nhật một lần
Bản này gộp các bản 01–03, dựa trên commit `99d8686` của `ngoc-1810/ngoc`. **Chỉ cần dùng ZIP Bản 04.** Nếu đã cấu hình máy chủ phòng đua, giữ lại URL trong `tro-choi/dua-xe/phong-config.js` của bạn.

1. Giải nén ZIP. Chép **nội dung** thư mục `tro-choi` vào thư mục `tro-choi` của repo, chấp nhận thay tệp trùng. Không xóa thư mục cũ: ảnh, bản đồ và thư viện cũ mà bản này không thay vẫn cần giữ. Nếu đã tự chỉnh tệp trên GitHub sau bản gốc, đối chiếu trước khi chép đè.
2. Chép thêm `may-chu-phong` vào gốc repo nếu muốn dùng chế độ đua online. Phần chơi đơn không cần thư mục đó.
3. Commit/push nhánh triển khai GitHub Pages. Chờ GitHub báo deploy xong rồi tải lại trang game bằng **Ctrl+F5** trên Windows.
4. Muốn thử trước khi push: chạy Live Server trên thư mục gốc repo, hoặc chạy `py -m http.server 8000` rồi vào `http://127.0.0.1:8000/tro-choi/dua-xe/`. Không mở bằng `file://` vì các khu phố có tệp dữ liệu phải được phục vụ qua HTTP.

## Thử nhanh các thay đổi của Bản 04

1. Ở **Gara → Cách lái**, chọn **Tự động**, **Tự sang số** hoặc **Côn tay**. Xe ga luôn là CVT. Côn tay: giữ **Shift** để bóp côn, đạp **Q/E**, rồi nhả Shift để côn bắt dần. Nếu nhả quá sớm mà thiếu ga lúc dừng, xe có thể tắt máy. Bóp côn rồi nhấn ga để khởi động lại trong game. Xe số phổ thông dùng côn tự động.
2. **G** (điện thoại: **Nẹt**) để rồ ga ở N hoặc khi đã bóp côn. Với xe ga và chế độ tự động, có thể thử lúc đứng yên, không giữ nút ga; thao tác này tách lực khỏi bánh trong game. Có thể giữ W ở N, rồi vào số 1 để thử đề-pa có đà. **R15M** hỗ trợ lên số nhanh khi đang có tải; **S1000RR** có hỗ trợ lên/xuống trong điều kiện mô phỏng. **CB650R E-Clutch** và **CBR650R E-Clutch** vẫn tự đạp số, chỉ tự điều khiển ly hợp khi không bóp tay.
3. **J** thắng trước, **B** thắng sau, **S** phanh kết hợp. Trên điện thoại dùng hai nút thắng riêng biệt. Hãy thử Wave Alpha rồi R15M trên cùng bề mặt. Giữ phanh gắt khi đang nghiêng có thể làm bánh khóa và xe ngã; xe có ABS chỉ chống khóa ở bánh được trang bị. ABS không bảo đảm không ngã.
4. Ở **Đồ chơi → Lốp**, thử **Bám đường · Sport**, **Lốp đua · Slick**, và **Tour ướt**. Slick cần thời gian làm nóng khi chạy và yếu hơn khi lạnh/ướt; lốp tour cho độ bám sớm hơn trên ướt. Bật **Gara → Đồ họa và hiệu ứng → Mặt đường ướt** để thử cùng điều kiện. Các **bố thắng** thay đổi lực khi nguội và độ hụt lực khi nóng. Lắp bố khác không biến xe thành xe có ABS.
5. Ở **Đồ chơi → Đèn trước**, thử Kenzo S400 (tỏa rộng), S500 (cân bằng), S600 (gom xa) khi chơi đêm rồi bấm **L** để so cốt/pha. Profile sáng là **mô phỏng**, không phải số đo sản phẩm thật. Zinpad cũng là thiết lập mô phỏng. Ở **Độ máy → Pô**, so ORBR, 4 Road, Megaphone, lon dài hai vách và lon ngắn tiêu âm trên cùng xe; **Canh bầu 2T** chỉ hiện với xe 2 thì.
6. **C** để chuyển **Bám xe → Mắt lái → Bao quát**. Đồng hồ mới hiện tốc độ, số N/D/số đang chạy, thanh và số RPM, quãng đường, nhiệt, xăng, cốt/pha và xi nhan. Nhiệt và xăng là chỉ số mô phỏng của phiên chơi, không phải dữ liệu thông số một xe cụ thể. Có thay đổi ở buồng lái, gai lốp, chi tiết đĩa và ống dầu, nhông xích/hộp CVT, két tản nhiệt và chất liệu người lái. Xe và người vẫn dựng 3D nhẹ, không phải mẫu quét ngoài đời.
7. **Âm thanh**: 8 đoạn âm có giấy phép từ 5 nguồn thu thật, dùng làm lớp âm đại diện cho xe số, xe ga, 2 thì, 2 xi-lanh và 4 xi-lanh. Nhịp đánh lửa, độ vang, âm pô và phản ứng theo ga được tổng hợp riêng. Không phải bản thu riêng của mọi xe hoặc của ORBR/4 Road; không trích YouTube. Xem nguồn và giấy phép ở `tro-choi/dua-xe/am-thanh/NGUON.md`.

Nguồn tính năng: [Honda E-Clutch](https://global.honda/en/tech/Honda_E-Clutch/), [Yamaha R15M Việt Nam](https://yamaha-motor.com.vn/xe/yzf-r15m-hoan-toan-moi-bnd2/), [BMW ABS Pro](https://support.bmw-motorrad.com/s/article/S-1000-RR-2023-advantages-of-ABS-Pro-9xu38?language=en_GB), [danh mục Kenzo](https://kenzolight.com/san-pham-kenzo-2/). Các tính năng gán theo biến thể mô phỏng, không áp cho mọi đời và thị trường. Thắng/côn/lốp mô phỏng không phải hướng dẫn lái hoặc lắp đồ ngoài đời.

## Mới trong Bản 03
- Mở **Đường đua → Chạy tự do trong nước → Ngã ba Vũng Tàu**. Chạy một vòng Xa lộ Hà Nội, QL51 và nhánh Lê Văn Duyệt: bề rộng đổi theo đoạn, có vạch biên và vạch chia làn. AI chọn tâm làn trên các đoạn này.
- Từ nút giao hướng QL51, đi về phía cầu Long Bình để thấy chợ Long Bình Tân, có mái che và sạp. Ngoài chợ còn có biển Toyota Biên Hòa và FPT Shop trên các đoạn lân cận. Chi tiết cửa dựng để chơi, không phải ảnh thực địa.
- [Nguồn và giới hạn của bản đồ Biên Hòa](tro-choi/dua-xe/ban-do/NGUON-BAN-DO.md).

## Checklist thử game
1. **Ngã ba Vũng Tàu:** vào **Đường đua → Chạy tự do trong nước**. GO! Đồng Nai là Big C cũ; mặt dựng có bảng tên một số đơn vị có mặt tại GO!, không gán từng vị trí cửa hàng khi chưa biết. Xe AI đi theo làn, phanh khi gần xe trước và chờ đèn ở các giao lộ mô phỏng. Có cây, chim, cầu vượt QL1 và các kiểu mặt tiền nhà/chung cư.
2. **Các tuyến hầm:** chọn **Hầm chui Ngã tư Vũng Tàu** (QL51 → cầu Đồng Nai) hoặc **Hầm Thủ Thiêm** (Võ Văn Kiệt → Mai Chí Thọ) trong Chạy tự do. Chạy dọc làn để cảm nhận dốc xuống, đoạn hầm và dốc lên. Đường trên mặt và đường hầm tách cao độ. Vạch vàng đứt trên bản đồ nhỏ là tuyến hầm.
3. **Tiệm nón:** ở khu ngã ba, nhìn nút chỉ hướng tới quầy **Nón Sơn (mô phỏng)**. Đến gần rồi dừng hẳn mới thấy nút đổi nón; cũng có thể bấm **F** khi ở cạnh quầy. Đổi nón giữ nguyên xe/vị trí, không thu tiền. Đây không phải địa chỉ thật của Nón Sơn.
4. **Kho xe và đồ chơi:** tìm tên trong Kho xe; có 51 xe, gồm YaZ, Xì-po, RX135 và NSR150, pô ORBR/4 Road, các món độ, bi cầu/đèn trợ sáng, đèn vàng đi sương và kiểu tỏa rộng. Tiếng máy pha lớp bản thu đại diện; tiếng pô được dựng khác nhau theo cấu hình, không phải bản thu pô thật.
5. **Chạy thử máy:** giữ W để lên tua ở N rồi vào số 1: xe côn tay bấm Q từ N, xe số thường bấm E. Xe ga không cần gài số. Ga đầu và độ ôm cua tùy xe. Khi thả ga, về số thấp thấy máy ghì; cấu hình mạnh có thể bốc đầu. Lòng nhỏ có 62 TD/62+10 và tối đa +20, lòng lớn tối đa +12. Bài đua có đề-pa mạnh và có cơ chế hụt lực khi quá nhiệt; bài tour giữ lực bền hơn khi chạy dài. Thông số chỉ dùng trong game.
6. **Va chạm:** va mạnh làm nhân vật văng, có mảnh mũ/hạt đỏ, sau đó chạy lại dựng xe. Có thể tắt hạt đỏ trong **Đồ họa và hiệu ứng** mà vẫn giữ những phần khác của va chạm.
7. **Camera và đèn:** **C** đổi **Bám xe → Mắt lái → Bao quát**, kéo nhẹ trên khung hình để nhìn hai bên. Trong hầm, camera chủ động thu gần nếu góc quá xa. **Z/X** xi-nhan, **H** cảnh báo, **L** đổi cốt/pha, **K** còi. Trên điện thoại chọn nút trên HUD. Máy yếu có thể chọn **Ưu tiên mượt** trong gara.
8. **Phòng đua:** xem `may-chu-phong/README.md`. Sau khi có máy chủ: tạo phòng, gửi mã 7 ký tự, tất cả bấm Sẵn sàng, đua 3 lượt và tính điểm chung. Chế độ này đã chạy thử trên cloud trong hai tab; chưa triển khai lên Internet cho repo của bạn.

## Nguồn và mức độ mô phỏng
- Đường, mặt bằng và tên mốc có nguồn © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, các ô đóng gói qua [OpenFreeMap](https://openfreemap.org/). Bản đồ dùng dữ liệu mở, không trích ảnh/đường từ Google Maps. Khu mô phỏng không phải bản khảo sát; cửa hàng, đèn, độ dốc và hình khối không cam kết chính xác từng chi tiết. Nhà chưa xác định thì không gắn tên.
- [Central Retail: GO! Đồng Nai, 833 Xa lộ Hà Nội](https://centralretail.com.vn/news-and-update/central-retail-khai-truong-trung-tam-thuong-mai-go-dong-nai/) xác nhận các thương hiệu được đưa lên bảng gian hàng.
- [Viện Khoa học và Công nghệ GTVT: hầm chui nút giao Vũng Tàu](https://www.itst.gov.vn/vi/news/tin-tuc/3995-3995.html), [Sở Xây dựng TP.HCM: Đường hầm sông Sài Gòn](https://dieuhanhgiaothong-sxd.hochiminhcity.gov.vn/gioi-thieu-tong-quan-duong-ham-thu-thiem-vuot-song-sai-gon-123.html). Dữ liệu ô đóng gói ngày 14/12/2026 ưu tiên hai khu thử hầm; những tuyến tự do khác có thể cần mạng để tải ô bản đồ.
- Xe và người là mô hình 3D nhẹ cho web. Chơi an toàn ngoài đời, không đua hay bốc đầu trên đường công cộng.
