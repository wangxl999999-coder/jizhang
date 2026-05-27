const storage = require('../../utils/storage.js')

Page({
  data: {
    books: [],
    currentBookId: '',
    recordCounts: {}
  },

  onShow() {
    this.loadBooks()
  },

  loadBooks() {
    const books = storage.getBooks()
    const currentBookId = storage.getCurrentBookId()
    
    const recordCounts = {}
    books.forEach(book => {
      const records = storage.getBookRecords(book.id)
      recordCounts[book.id] = records.length
    })

    this.setData({
      books,
      currentBookId,
      recordCounts
    })
  },

  getRecordCount(bookId) {
    return this.data.recordCounts[bookId] || 0
  },

  selectBook(e) {
    const book = e.currentTarget.dataset.book
    storage.setCurrentBookId(book.id)
    this.setData({ currentBookId: book.id })
    wx.showToast({ title: `已切换到「${book.name}」`, icon: 'success' })
  },

  editBook(e) {
    e.stopPropagation()
    const book = e.currentTarget.dataset.book
    wx.navigateTo({
      url: `/pages/bookDetail/bookDetail?id=${book.id}`
    })
  },

  deleteBook(e) {
    e.stopPropagation()
    const book = e.currentTarget.dataset.book
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除账本「${book.name}」吗？该账本下的所有记录也将被删除，此操作不可恢复。`,
      confirmText: '删除',
      confirmColor: '#ee0a24',
      success: (res) => {
        if (res.confirm) {
          storage.deleteBook(book.id)
          this.loadBooks()
          wx.showToast({ title: '删除成功', icon: 'success' })
        }
      }
    })
  },

  addBook() {
    wx.navigateTo({
      url: '/pages/bookDetail/bookDetail'
    })
  }
})
