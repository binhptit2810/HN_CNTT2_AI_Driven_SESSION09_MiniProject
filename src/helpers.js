const { daysBetween } = require('./dates');

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase();
}

function unaccent(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function remainingCopies(book, loans) {
  const borrowed = loans.filter(loan => loan.return_date === null && loan.book === book.code).length;
  return book.copies - borrowed;
}

function isOverdue(loan, currentDate) {
  return loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0;
}

function nextLoanCode(loans) {
  let max = 0;
  for (const loan of loans) {
    const match = String(loan.code || '').match(/(\d+)$/);
    if (match) {
      const num = Number(match[1]);
      if (num > max) max = num;
    }
  }
  return 'PM' + String(max + 1).padStart(3, '0');
}

module.exports = { normalizeCode, unaccent, remainingCopies, isOverdue, nextLoanCode };
