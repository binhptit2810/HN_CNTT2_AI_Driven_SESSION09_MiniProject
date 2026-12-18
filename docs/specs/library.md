# Spec: Ứng dụng quản lý thư viện sách (`library`)

Người duyệt: Binh · Trạng thái: đã duyệt

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ Đọc sách khoa Công nghệ thông tin, mình muốn một chương trình dòng lệnh quản lý danh sách sách, mượn sách, trả sách, theo dõi phiếu quá hạn theo đúng quy định của câu lạc bộ và tra cứu nhanh sách theo tên hoặc tác giả kèm tình trạng còn hay hết bản, để thay sổ tay và trả lời ngay các bạn nhắn hỏi.

## Các cách đã cân nhắc cho phần mở (tìm sách)

- Cách 1 (đã chọn): Lệnh `search <từ khóa>` ghép toàn bộ từ sau `search` thành một cụm từ, bỏ dấu tiếng Việt (kể cả `đ`/`Đ` → `d`) và viết thường rồi tìm chuỗi con trong cả tên sách (`name`) và tác giả (`author`), giữ đúng thứ tự `books.json`; hiển thị `còn <n>/<tổng>` khi còn bản hoặc `hết (0/<tổng>)` khi hết bản. Phù hợp nhất vì không phải sửa `data/books.json`, giải quyết trực tiếp cả câu hỏi về chủ đề lẫn tên tác giả của chị Ngọc chỉ bằng một lệnh ngắn.
- Cách 2 (không chọn): Thêm trường `tags` hoặc `topic` vào `data/books.json` để lọc theo chủ đề. Không phù hợp vì dữ liệu `data/` cố định theo đề, không được sửa cấu trúc tệp mẫu.
- Cách 3 (không chọn): Tách cờ `--author` và `--title` riêng biệt. Thừa thao tác vì chị Ngọc chỉ muốn gõ một chữ là ra ngay và thư viện chỉ có ít đầu sách.

## Tiêu chí chấp nhận

### Lệnh hợp đồng: `books`

1. Xem toàn bộ danh sách sách theo thứ tự dữ liệu kèm số bản còn: chạy `node scripts/try.js books` → in đủ 8 dòng gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.

### Lệnh hợp đồng: `borrow`

2. Mượn sách hợp lệ (kể cả khi bạn đọc có phiếu PM008 đến hạn đúng hôm nay 18/12/2026, chưa tính quá hạn) tạo mã phiếu tăng dần và hạn trả sau 14 ngày: chạy `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách không phân biệt chữ hoa chữ thường ở mã nhập vào, câu in ra dùng mã viết hoa trong dữ liệu: chạy `node scripts/try.js borrow s03 bd05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
4. Mượn sách xong thì dữ liệu được lưu lại và số bản còn giảm đi 1: chạy `node scripts/try.js borrow S03 BD05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
5. Lỗi mượn sách thiếu tham số (ưu tiên 1): chạy `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
6. Lỗi không có sách, giữ đúng chữ người dùng gõ trong thông báo lỗi (ưu tiên 2): chạy `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.
7. Lỗi không có bạn đọc, giữ đúng chữ người dùng gõ trong thông báo lỗi (ưu tiên 3): chạy `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1.
8. Thứ tự ưu tiên lỗi khi cả mã sách lẫn mã bạn đọc đều không tồn tại (kiểm sách trước bạn đọc): chạy `node scripts/try.js borrow S99 BD09` → `Không có sách S99` → mã thoát 1.
9. Lỗi bạn đọc đang có phiếu quá hạn chưa trả (ưu tiên 4): chạy `node scripts/try.js borrow S05 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
10. Thứ tự ưu tiên lỗi khi bạn đọc vừa quá hạn vừa chọn sách hết bản (kiểm quá hạn trước hết bản): chạy `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
11. Lỗi bạn đọc đang giữ đủ 3 cuốn chưa trả (ưu tiên 5, và kiểm trước lỗi sách hết bản): chạy `node scripts/try.js borrow S02 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
12. Lỗi sách đã hết bản (ưu tiên 6): chạy `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
13. Khi lệnh mượn báo lỗi thì dữ liệu giữ nguyên không bị ghi thêm phiếu: chạy `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.

### Lệnh hợp đồng: `return`

14. Trả sách đúng hạn (trước hạn trả): chạy `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
15. Trả sách đúng ngày hạn trả (hôm nay 18/12/2026) vẫn tính đúng hạn, không ghi trễ: chạy `node scripts/try.js return PM008` → `Đã trả phiếu PM008: S01 của BD05` → mã thoát 0.
16. Trả sách không phân biệt hoa thường ở mã phiếu: chạy `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
17. Trả sách trễ hạn in thêm số ngày trễ: chạy `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
18. Trả sách xong giúp sách đang hết bản có lại bản trống để người khác mượn được: chạy `node scripts/try.js return PM002 + borrow S02 BD05` → `Đã trả phiếu PM002: S02 của BD01` và `Đã tạo phiếu PM010: S02 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
19. Lỗi trả sách thiếu mã phiếu (ưu tiên 1): chạy `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
20. Lỗi không có mã phiếu, giữ đúng chữ người dùng gõ (ưu tiên 2): chạy `node scripts/try.js return pm999` → `Không có phiếu pm999` → mã thoát 1.
21. Lỗi phiếu đã trả trước đó (ưu tiên 3): chạy `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.

### Lệnh hợp đồng: `overdue` và cách dùng chung

22. Liệt kê phiếu quá hạn chưa trả theo hạn sớm trước (không tính PM008 hạn đúng hôm nay): chạy `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
23. Không còn phiếu quá hạn nào sau khi trả hết: chạy `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.
24. Gõ lệnh không tồn tại in khối hướng dẫn cách dùng kèm dòng lệnh mới: chạy `node scripts/try.js unknown` → `Cách dùng:` và `search <từ khóa>` → mã thoát 1.

### Lệnh mới (phần mở): `search <từ khóa>`

25. Tìm theo từ khóa chủ đề không dấu, chữ thường trong tên sách và hiện còn bản: chạy `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
26. Tìm theo tên tác giả có dấu tiếng Việt: chạy `node scripts/try.js search Hùng` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
27. Tìm theo tên tác giả không dấu với chữ đ được chuẩn hóa sang d: chạy `node scripts/try.js search duc` → `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2` → mã thoát 0.
28. Tìm cụm nhiều từ không dấu trả nhiều đầu sách theo thứ tự dữ liệu, phân biệt rõ sách hết bản và còn bản: chạy `node scripts/try.js search du lieu` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
29. Tìm sách đã hết bản hiển thị trạng thái hết bản: chạy `node scripts/try.js search web` → `S07 | Thiết kế giao diện web | Hoàng Mai Phương | hết (0/1)` → mã thoát 0.
30. Tìm không có sách nào khớp vẫn kết thúc bình thường và in thông báo kèm từ khóa đã nhập: chạy `node scripts/try.js search Python` → `Không tìm thấy sách phù hợp với từ khóa: Python` → mã thoát 0.
31. Lỗi thiếu từ khóa khi chạy lệnh tìm kiếm: chạy `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không xây dựng lệnh thêm, sửa, xóa sách hoặc bạn đọc (chị Ngọc tự cập nhật tệp JSON khi có thay đổi).
- Không phân trang, không sắp xếp nâng cao và không hỗ trợ lọc tách biệt theo cờ dòng lệnh trong `search` (thư viện quy mô nhỏ, luôn giữ thứ tự lưu trong `books.json`).
- Không tính tiền phạt quá hạn, không gia hạn phiếu mượn, không đặt giữ chỗ trước khi sách đã hết bản.
- Không tìm kiếm mờ theo lỗi chính tả (fuzzy match) hay từ đồng nghĩa ngoài chuỗi con trong tên sách và tác giả.
- Không có giao diện web, cơ sở dữ liệu ngoài hay thông báo tự động.
