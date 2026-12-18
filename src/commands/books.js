const { readData } = require('../store');
const { remainingCopies } = require('../helpers');

function booksCommand() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map(book => {
    const remaining = remainingCopies(book, loans);
    return `${book.code} | ${book.name} | ${book.author} | còn ${remaining}/${book.copies}`;
  });
  return { code: 0, lines };
}

module.exports = { booksCommand };
