const { readData, writeData } = require('../store');
const { today, daysBetween, formatDate } = require('../dates');
const { normalizeCode } = require('../helpers');

function returnCommand(args) {
  const rawCode = String((args && args[0]) || '').trim();
  if (!rawCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = loans.find(item => normalizeCode(item.code) === normalizeCode(rawCode));
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawCode}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const returnDate = today();
  loan.return_date = returnDate;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, returnDate);
  const baseLine = `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`;
  const line = lateDays > 0 ? `${baseLine} (trễ ${lateDays} ngày)` : baseLine;
  return { code: 0, lines: [line] };
}

module.exports = { returnCommand };
