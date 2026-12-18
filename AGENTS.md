# Quy ước repo `library`

## Lệnh

- Chạy bộ test hợp đồng: `npm test`
- Chạy thử lệnh trên bản sao dữ liệu (hôm nay 18/12/2026, không đổi `data/`):
  - `node scripts/try.js books`
  - `node scripts/try.js borrow S03 BD05`
  - `node scripts/try.js borrow S03 BD05 + books`
  - `node scripts/try.js return PM004`
  - `node scripts/try.js overdue`
  - `node scripts/try.js search mang`
- Cú pháp chạy trực tiếp app: `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục

- `src/app.js`: điểm vào CLI, hàm `run(params)` và mảng `USAGE`
- `src/store.js`: `readData`, `writeData` đọc ghi JSON theo `APP_DATA` hoặc `data/`
- `src/dates.js`: `today()`, `addDays`, `daysBetween`, `formatDate`, `isDate`, `weekday`
- `data/`: dữ liệu thật (`data/books.json`, `data/readers.json`, `data/loans.json`)
- `docs/contract.md`: hợp đồng 4 lệnh cố định (`books`, `borrow`, `return`, `overdue`)
- `scripts/try.js`: chạy thử trên bản sao dữ liệu tạm
- `test/contract.test.js`: 18 ca test hợp đồng gốc

## Quy ước code

- Dùng Node thuần (CommonJS `require`/`module.exports`), không cài thư viện ngoài.
- Đọc, ghi dữ liệu chỉ qua `readData` và `writeData` của `src/store.js`; không đọc ghi trực tiếp vào `data/`.
- Lấy ngày hiện tại chỉ qua `today()` của `src/dates.js`; dùng `addDays`, `daysBetween`, `formatDate` cho phép tính và định dạng ngày.
- Kết quả thành công trả `{ code: 0, lines }` (in qua `console.log`); lỗi người dùng trả `{ code: 1, errors }` (chỉ in một dòng qua `console.error`, không đổi dữ liệu).
- Câu in ra, câu lỗi, thứ tự kiểm lỗi và mã thoát phải khớp từng chữ với `docs/contract.md`.
- Mã sách, bạn đọc, phiếu mượn bỏ khoảng trắng hai đầu và không phân biệt hoa thường; câu in ra dùng mã trong dữ liệu, riêng lỗi `Không có ...` giữ đúng chữ người dùng gõ (đã bỏ khoảng trắng hai đầu).

## Không được làm

- Không sửa tay các tệp trong `data/` hoặc chạy trực tiếp lệnh ghi dữ liệu lên `data/`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`.
- Không cài gói npm (`npm install`) hay thêm phụ thuộc ngoài Node chuẩn.
- Không tự chạy `git add` hoặc `git commit`; luôn dừng lại sau khi xong task để người làm tự đọc diff và kiểm chứng.
- Không sửa spec đã duyệt; chỉ làm đúng phạm vi task được giao.
