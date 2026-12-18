const { readData } = require('../store');
const { unaccent, remainingCopies } = require('../helpers');

function searchCommand(args) {
  const rawQuery = (Array.isArray(args) ? args : []).join(' ').trim();
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const query = unaccent(rawQuery);
  const books = readData('books');
  const loans = readData('loans');

  const matches = books.filter(book => (
    unaccent(book.name).includes(query) || unaccent(book.author).includes(query)
  ));

  if (matches.length === 0) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với từ khóa: ${rawQuery}`] };
  }

  const lines = matches.map(book => {
    const remaining = remainingCopies(book, loans);
    const status = remaining > 0 ? `còn ${remaining}/${book.copies}` : `hết (0/${book.copies})`;
    return `${book.code} | ${book.name} | ${book.author} | ${status}`;
  });
  return { code: 0, lines };
}

module.exports = { searchCommand };
