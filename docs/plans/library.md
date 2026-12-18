# Plan: Triển khai ứng dụng quản lý thư viện sách (`library`)

**Spec:** `docs/specs/library.md`

## Tổng quan kiến trúc

- Giữ nguyên `src/store.js`, `src/dates.js`, `data/`, `docs/contract.md`, `scripts/try.js`, `test/contract.test.js`, `package.json`.
- Tách hàm tiện ích dùng chung vào `src/helpers.js` và mỗi lệnh CLI vào một tệp riêng trong `src/commands/`.
- `src/app.js` điều phối lệnh từ `run(params)`, giữ nguyên export `{ run, USAGE }` và định dạng trả về `{ code, lines }` hoặc `{ code, errors }`.

### Task 1: Hàm dùng chung và lệnh books

**Files:**
- Create: `src/helpers.js`
- Create: `src/commands/books.js`
- Modify: `src/app.js`

**Interfaces:**
- **Consumes:** `readData` từ `src/store.js`; `daysBetween` từ `src/dates.js`
- **Produces:** `normalizeCode`, `unaccent`, `remainingCopies`, `isOverdue`, `nextLoanCode` (từ `src/helpers.js`); `booksCommand` (từ `src/commands/books.js`)

**Các bước:**
1. Tạo `src/helpers.js` xuất 5 hàm thuần CommonJS:
   - `normalizeCode(value)`: trả chuỗi bỏ khoảng trắng hai đầu và viết hoa (`String(value || '').trim().toUpperCase()`).
   - `unaccent(text)`: chuẩn hóa NFD, bỏ dấu thanh `\u0300-\u036f`, đổi `đ`/`Đ` thành `d`, chuyển chữ thường, gom khoảng trắng và bỏ khoảng trắng hai đầu.
   - `remainingCopies(book, loans)`: trả `book.copies` trừ số phiếu trong `loans` có `return_date === null` và `loan.book === book.code`.
   - `isOverdue(loan, currentDate)`: trả `loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0` (đến hạn đúng hôm nay không tính quá hạn).
   - `nextLoanCode(loans)`: tìm số lớn nhất từ phần số sau `PM` (rỗng thì 0), cộng 1, định dạng `'PM' + String(next).padStart(3, '0')`.
2. Tạo `src/commands/books.js` xuất `booksCommand()`: đọc `books` và `loans` qua `readData`, định dạng mỗi sách một dòng `<code > | <name> | <author> | còn <remaining>/<copies>` theo đúng thứ tự trong dữ liệu, trả `{ code: 0, lines }`.
3. Cập nhật `src/app.js`: nhận nhánh `cmd === 'books'` gọi `booksCommand()`, các lệnh khác tiếp tục trả `{ code: 1, errors: USAGE }`.
4. Kiểm tra tiêu chí #1 của spec:
   - Run: `node scripts/try.js books`
   - Expected: mã thoát 0, in đủ 8 dòng gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`
   - Run: `npm test`
   - Expected: 3/18 ca pass (thêm ca `books` so với 2/18 ban đầu)
5. Dừng lại để người làm đọc diff và tự kiểm chứng, không tự commit và không sửa `data/`.

### Task 2: Lệnh borrow cơ bản và tạo phiếu mượn

**Files:**
- Create: `src/commands/borrow.js`
- Modify: `src/app.js`

**Interfaces:**
- **Consumes:** `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`; `normalizeCode`, `nextLoanCode` từ Task 1 (`src/helpers.js`)
- **Produces:** `borrowCommand` (từ `src/commands/borrow.js`)

**Các bước:**
1. Tạo `src/commands/borrow.js` xuất `borrowCommand(args)`:
   - Lấy `rawBook = (args[0] || '').trim()`, `rawReader = (args[1] || '').trim()`.
   - Kiểm tra ưu tiên 1 (thiếu tham số): nếu `!rawBook || !rawReader`, trả `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
   - Đọc `books`, `readers`, `loans` bằng `readData`.
   - Kiểm tra ưu tiên 2 (không có sách): tìm sách khớp `normalizeCode(b.code) === normalizeCode(rawBook)`. Không thấy thì trả `{ code: 1, errors: [`Không có sách ${rawBook}`] }`.
   - Kiểm tra ưu tiên 3 (không có bạn đọc): tìm bạn đọc khớp `normalizeCode(r.code) === normalizeCode(rawReader)`. Không thấy thì trả `{ code: 1, errors: [`Không có bạn đọc ${rawReader}`] }`.
   - Tạo phiếu mới với `code: nextLoanCode(loans)`, `book: book.code`, `reader: reader.code`, `borrow_date: today()`, `due_date: addDays(borrowDate, 14)`, `return_date: null`; thêm vào `loans` và ghi qua `writeData('loans', loans)`.
   - Trả `{ code: 0, lines: [`Đã tạo phiếu ${newLoan.code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(newLoan.due_date)}`] }`.
2. Cập nhật `src/app.js`: nối nhánh `cmd === 'borrow'` gọi `borrowCommand(params.slice(1))`.
3. Kiểm tra các tiêu chí #2, #3, #4, #5, #6, #7, #8 của spec:
   - Run: `node scripts/try.js borrow S03 BD05`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0
   - Run: `node scripts/try.js borrow s03 bd05`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0
   - Run: `node scripts/try.js borrow S03 BD05 + books`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát 0
   - Run: `node scripts/try.js borrow S01`
   - Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát 1
   - Run: `node scripts/try.js borrow s99 BD01`
   - Expected: `Không có sách s99`, mã thoát 1
   - Run: `node scripts/try.js borrow S01 bd09`
   - Expected: `Không có bạn đọc bd09`, mã thoát 1
   - Run: `node scripts/try.js borrow S99 BD09`
   - Expected: `Không có sách S99`, mã thoát 1
4. Dừng lại để người làm đọc diff và tự kiểm chứng, không tự commit và không sửa `data/`.

### Task 3: Ba quy định kiểm tra khi mượn sách

**Files:**
- Modify: `src/commands/borrow.js`

**Interfaces:**
- **Consumes:** `today` từ `src/dates.js`; `isOverdue`, `remainingCopies` từ Task 1 (`src/helpers.js`); `borrowCommand` từ Task 2 (`src/commands/borrow.js`)
- **Produces:** bổ sung 3 kiểm tra quy định thư viện (ưu tiên 4, 5, 6) trước khi ghi phiếu trong `borrowCommand`

**Các bước:**
1. Trong `src/commands/borrow.js`, sau bước tìm thấy `book` và `reader` và trước khi tạo phiếu mới, thêm lần lượt đúng thứ tự:
   - Ưu tiên 4 (quá hạn): lọc các phiếu của `reader.code`, nếu có phiếu thỏa `isOverdue(loan, currentDate)` thì trả `{ code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] }`.
   - Ưu tiên 5 (đủ 3 cuốn): đếm số phiếu chưa trả (`return_date === null`) của `reader.code`, nếu `>= 3` thì trả `{ code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] }`.
   - Ưu tiên 6 (hết bản): nếu `remainingCopies(book, loans) <= 0` thì trả `{ code: 1, errors: [`Sách ${book.code} đã hết bản`] }`.
2. Đảm bảo mọi nhánh lỗi đều trả về trước khi gọi `writeData('loans', loans)` để dữ liệu không đổi.
3. Kiểm tra các tiêu chí #9, #10, #11, #12, #13 của spec:
   - Run: `node scripts/try.js borrow S05 BD04`
   - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1
   - Run: `node scripts/try.js borrow S02 BD04`
   - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1
   - Run: `node scripts/try.js borrow S02 BD03`
   - Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1
   - Run: `node scripts/try.js borrow S02 BD05`
   - Expected: `Sách S02 đã hết bản`, mã thoát 1
   - Run: `node scripts/try.js borrow S02 BD05 + books`
   - Expected: `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, mã thoát 0
   - Run: `npm test`
   - Expected: 12/18 ca pass
4. Dừng lại để người làm đọc diff và tự kiểm chứng, không tự commit và không sửa `data/`.

### Task 4: Lệnh return trả sách đúng hạn và trễ hạn

**Files:**
- Create: `src/commands/return.js`
- Modify: `src/app.js`

**Interfaces:**
- **Consumes:** `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; `normalizeCode` từ Task 1 (`src/helpers.js`)
- **Produces:** `returnCommand` (từ `src/commands/return.js`)

**Các bước:**
1. Tạo `src/commands/return.js` xuất `returnCommand(args)`:
   - Lấy `rawCode = (args[0] || '').trim()`.
   - Ưu tiên 1 (thiếu mã phiếu): nếu `!rawCode`, trả `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
   - Đọc `loans` bằng `readData`, tìm phiếu khớp `normalizeCode(l.code) === normalizeCode(rawCode)`.
   - Ưu tiên 2 (không có phiếu): không thấy thì trả `{ code: 1, errors: [`Không có phiếu ${rawCode}`] }`.
   - Ưu tiên 3 (đã trả): nếu `loan.return_date !== null`, trả `{ code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] }`.
   - Cập nhật `loan.return_date = today()`, lưu lại qua `writeData('loans', loans)`.
   - Tính `lateDays = daysBetween(loan.due_date, loan.return_date)`. Nếu `lateDays > 0`, in `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader} (trễ ${lateDays} ngày)`, ngược lại in `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`, mã thoát 0.
2. Cập nhật `src/app.js`: nối nhánh `cmd === 'return'` gọi `returnCommand(params.slice(1))`.
3. Kiểm tra các tiêu chí #14, #15, #16, #17, #18, #19, #20, #21 của spec:
   - Run: `node scripts/try.js return PM004`
   - Expected: `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0
   - Run: `node scripts/try.js return PM008`
   - Expected: `Đã trả phiếu PM008: S01 của BD05`, mã thoát 0
   - Run: `node scripts/try.js return pm004`
   - Expected: `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0
   - Run: `node scripts/try.js return PM003`
   - Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát 0
   - Run: `node scripts/try.js return PM002 + borrow S02 BD05`
   - Expected: `Đã trả phiếu PM002: S02 của BD01` và `Đã tạo phiếu PM010: S02 cho BD05, hạn trả 01/01/2027`, mã thoát 0
   - Run: `node scripts/try.js return`
   - Expected: `Cách dùng: node src/app.js return <mã phiếu>`, mã thoát 1
   - Run: `node scripts/try.js return pm999`
   - Expected: `Không có phiếu pm999`, mã thoát 1
   - Run: `node scripts/try.js return PM001`
   - Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát 1
   - Run: `npm test`
   - Expected: 16/18 ca pass
4. Dừng lại để người làm đọc diff và tự kiểm chứng, không tự commit và không sửa `data/`.

### Task 5: Lệnh overdue liệt kê phiếu quá hạn

**Files:**
- Create: `src/commands/overdue.js`
- Modify: `src/app.js`

**Interfaces:**
- **Consumes:** `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; `isOverdue` từ Task 1 (`src/helpers.js`)
- **Produces:** `overdueCommand` (từ `src/commands/overdue.js`)

**Các bước:**
1. Tạo `src/commands/overdue.js` xuất `overdueCommand()`:
   - Đọc `loans` bằng `readData` và lấy `currentDate = today()`.
   - Lọc các phiếu thỏa `isOverdue(loan, currentDate)`.
   - Nếu không có phiếu nào, trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Sắp xếp tăng dần theo `due_date` (`a.due_date.localeCompare(b.due_date)`), cùng hạn thì tăng dần theo `code` (`a.code.localeCompare(b.code)`).
   - Định dạng mỗi dòng `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, currentDate)} ngày`, trả `{ code: 0, lines }`.
2. Cập nhật `src/app.js`: nối nhánh `cmd === 'overdue'` gọi `overdueCommand()`.
3. Kiểm tra các tiêu chí #22, #23 của spec và toàn bộ test hợp đồng:
   - Run: `node scripts/try.js overdue`
   - Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát 0
   - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
   - Expected: `Không có phiếu quá hạn`, mã thoát 0
   - Run: `npm test`
   - Expected: 18/18 ca pass
4. Dừng lại để người làm đọc diff và tự kiểm chứng, không tự commit và không sửa `data/`.

### Task 6: Lệnh search tìm sách theo tên hoặc tác giả

**Files:**
- Create: `src/commands/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- **Consumes:** `readData` từ `src/store.js`; `unaccent`, `remainingCopies` từ Task 1 (`src/helpers.js`)
- **Produces:** `searchCommand` (từ `src/commands/search.js`); cập nhật `USAGE` trong `src/app.js` và mục Lệnh trong `AGENTS.md`

**Các bước:**
1. Tạo `src/commands/search.js` xuất `searchCommand(args)`:
   - Ghép `rawQuery = args.join(' ').trim()`. Nếu rỗng, trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
   - Chuẩn hóa từ khóa `query = unaccent(rawQuery)`.
   - Đọc `books` và `loans` bằng `readData`; lọc các sách theo đúng thứ tự trong dữ liệu có `unaccent(book.name).includes(query) || unaccent(book.author).includes(query)`.
   - Nếu không có sách nào khớp, trả `{ code: 0, lines: [`Không tìm thấy sách phù hợp với từ khóa: ${rawQuery}`] }`.
   - Với mỗi sách khớp, tính `rem = remainingCopies(book, loans)`: nếu `rem > 0` định dạng `${book.code} | ${book.name} | ${book.author} | còn ${rem}/${book.copies}`, nếu `rem === 0` định dạng `${book.code} | ${book.name} | ${book.author} | hết (0/${book.copies})`. Trả `{ code: 0, lines }`.
2. Cập nhật `src/app.js`: thêm dòng `  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả` vào `USAGE` và nối nhánh `cmd === 'search'` gọi `searchCommand(params.slice(1))`.
3. Cập nhật `AGENTS.md`: thêm lệnh chạy thử `node scripts/try.js search mang` vào mục `## Lệnh`.
4. Kiểm tra các tiêu chí #24, #25, #26, #27, #28, #29, #30, #31 của spec và test hợp đồng:
   - Run: `node scripts/try.js search mang`
   - Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát 0
   - Run: `node scripts/try.js search Hùng`
   - Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát 0
   - Run: `node scripts/try.js search duc`
   - Expected: `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, mã thoát 0
   - Run: `node scripts/try.js search du lieu`
   - Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, mã thoát 0
   - Run: `node scripts/try.js search web`
   - Expected: `S07 | Thiết kế giao diện web | Hoàng Mai Phương | hết (0/1)`, mã thoát 0
   - Run: `node scripts/try.js search Python`
   - Expected: `Không tìm thấy sách phù hợp với từ khóa: Python`, mã thoát 0
   - Run: `node scripts/try.js search`
   - Expected: `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1
   - Run: `node scripts/try.js unknown`
   - Expected: `Cách dùng:` và `search <từ khóa>`, mã thoát 1
   - Run: `npm test`
   - Expected: 18/18 ca pass
5. Dừng lại để người làm đọc diff và tự kiểm chứng, không tự commit và không sửa `data/`.
