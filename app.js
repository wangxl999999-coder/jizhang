App({
  onLaunch() {
    this.initData()
  },

  initData() {
    const books = wx.getStorageSync('books')
    if (!books || books.length === 0) {
      const defaultBook = {
        id: this.generateId(),
        name: '默认账本',
        hourlyRate: 20,
        overtimeRate: 1.5,
        createTime: new Date().getTime()
      }
      wx.setStorageSync('books', [defaultBook])
      wx.setStorageSync('currentBookId', defaultBook.id)
    }
  },

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  },

  globalData: {
    currentBookId: null
  }
})
