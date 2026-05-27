const storage = require('../../utils/storage.js')

Page({
  data: {
    isEdit: false,
    bookId: '',
    bookName: '',
    hourlyRate: '20',
    overtimeRate: '1.5',
    ratePresets: [1, 1.5, 2, 2.5, 3]
  },

  onLoad(options) {
    if (options.id) {
      const books = storage.getBooks()
      const book = books.find(b => b.id === options.id)
      if (book) {
        this.setData({
          isEdit: true,
          bookId: book.id,
          bookName: book.name,
          hourlyRate: book.hourlyRate.toString(),
          overtimeRate: book.overtimeRate.toString()
        })
      }
    }
  },

  onNameInput(e) {
    this.setData({ bookName: e.detail.value })
  },

  onHourlyRateInput(e) {
    this.setData({ hourlyRate: e.detail.value })
  },

  onOvertimeRateInput(e) {
    this.setData({ overtimeRate: e.detail.value })
  },

  selectRatePreset(e) {
    const rate = e.currentTarget.dataset.rate
    this.setData({ overtimeRate: rate.toString() })
  },

  validate() {
    const { bookName, hourlyRate, overtimeRate } = this.data

    if (!bookName.trim()) {
      wx.showToast({ title: '请输入账本名称', icon: 'none' })
      return false
    }

    if (!hourlyRate || parseFloat(hourlyRate) <= 0) {
      wx.showToast({ title: '请输入有效的时薪', icon: 'none' })
      return false
    }

    if (!overtimeRate || parseFloat(overtimeRate) <= 0) {
      wx.showToast({ title: '请输入有效的加班倍率', icon: 'none' })
      return false
    }

    return true
  },

  saveBook() {
    if (!this.validate()) return

    const { isEdit, bookId, bookName, hourlyRate, overtimeRate } = this.data
    
    const bookData = {
      name: bookName.trim(),
      hourlyRate: parseFloat(hourlyRate),
      overtimeRate: parseFloat(overtimeRate)
    }

    if (isEdit) {
      storage.updateBook(bookId, bookData)
      wx.showToast({ title: '修改成功', icon: 'success' })
    } else {
      const newBook = storage.addBook(bookData)
      storage.setCurrentBookId(newBook.id)
      wx.showToast({ title: '创建成功', icon: 'success' })
    }

    setTimeout(() => {
      wx.navigateBack()
    }, 1000)
  }
})
