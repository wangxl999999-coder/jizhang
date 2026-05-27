const STORAGE_KEYS = {
  BOOKS: 'books',
  RECORDS: 'records',
  CURRENT_BOOK_ID: 'currentBookId'
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

function getBooks() {
  return wx.getStorageSync(STORAGE_KEYS.BOOKS) || []
}

function saveBooks(books) {
  wx.setStorageSync(STORAGE_KEYS.BOOKS, books)
}

function getCurrentBookId() {
  return wx.getStorageSync(STORAGE_KEYS.CURRENT_BOOK_ID)
}

function setCurrentBookId(bookId) {
  wx.setStorageSync(STORAGE_KEYS.CURRENT_BOOK_ID, bookId)
}

function getCurrentBook() {
  const books = getBooks()
  const currentBookId = getCurrentBookId()
  return books.find(book => book.id === currentBookId) || books[0]
}

function addBook(book) {
  const books = getBooks()
  const newBook = {
    id: generateId(),
    name: book.name,
    hourlyRate: book.hourlyRate || 20,
    overtimeRate: book.overtimeRate || 1.5,
    createTime: new Date().getTime()
  }
  books.push(newBook)
  saveBooks(books)
  return newBook
}

function updateBook(bookId, updates) {
  const books = getBooks()
  const index = books.findIndex(book => book.id === bookId)
  if (index !== -1) {
    books[index] = { ...books[index], ...updates }
    saveBooks(books)
    return books[index]
  }
  return null
}

function deleteBook(bookId) {
  let books = getBooks()
  books = books.filter(book => book.id !== bookId)
  saveBooks(books)
  
  const records = getRecords()
  const newRecords = records.filter(r => r.bookId !== bookId)
  saveRecords(newRecords)
  
  if (getCurrentBookId() === bookId) {
    if (books.length > 0) {
      setCurrentBookId(books[0].id)
    } else {
      wx.removeStorageSync(STORAGE_KEYS.CURRENT_BOOK_ID)
    }
  }
}

function getRecords() {
  return wx.getStorageSync(STORAGE_KEYS.RECORDS) || []
}

function saveRecords(records) {
  wx.setStorageSync(STORAGE_KEYS.RECORDS, records)
}

function getBookRecords(bookId) {
  const records = getRecords()
  return records.filter(record => record.bookId === bookId)
}

function addRecord(record) {
  const records = getRecords()
  const newRecord = {
    id: generateId(),
    ...record,
    createTime: new Date().getTime()
  }
  records.push(newRecord)
  saveRecords(records)
  return newRecord
}

function updateRecord(recordId, updates) {
  const records = getRecords()
  const index = records.findIndex(record => record.id === recordId)
  if (index !== -1) {
    records[index] = { ...records[index], ...updates, updateTime: new Date().getTime() }
    saveRecords(records)
    return records[index]
  }
  return null
}

function deleteRecord(recordId) {
  let records = getRecords()
  records = records.filter(record => record.id !== recordId)
  saveRecords(records)
}

function getRecordsByDate(bookId, date) {
  const records = getBookRecords(bookId)
  return records.filter(record => record.date === date)
}

function getRecordsByMonth(bookId, year, month) {
  const records = getBookRecords(bookId)
  const monthStr = `${year}-${String(month).padStart(2, '0')}`
  return records.filter(record => record.date.startsWith(monthStr))
}

function getRecordsByDateRange(bookId, startDate, endDate) {
  const records = getBookRecords(bookId)
  return records.filter(record => record.date >= startDate && record.date <= endDate)
}

module.exports = {
  generateId,
  getBooks,
  saveBooks,
  getCurrentBookId,
  setCurrentBookId,
  getCurrentBook,
  addBook,
  updateBook,
  deleteBook,
  getRecords,
  saveRecords,
  getBookRecords,
  addRecord,
  updateRecord,
  deleteRecord,
  getRecordsByDate,
  getRecordsByMonth,
  getRecordsByDateRange
}
