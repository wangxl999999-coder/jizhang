const storage = require('../../utils/storage.js')

Page({
  data: {
    isEdit: false,
    bookId: '',
    bookName: '',
    hourlyRate: '20',
    overtimeRate: '1.5',
    ratePresets: [1, 1.5, 2, 2.5, 3],
    previewNormal: '160.00',
    previewOvertime: '60.00',
    previewTotal: '220.00'
  },

  updatePreview() {
    const hourlyRate = parseFloat(this.data.hourlyRate) || 0
    const overtimeRate = parseFloat(this.data.overtimeRate) || 1
    const normal = hourlyRate * 8
    const overtime = hourlyRate * overtimeRate * 2
    const total = normal + overtime
    this.setData({
      previewNormal: normal.toFixed(2),
      previewOvertime: overtime.toFixed(2),
      previewTotal: total.toFixed(2)
    })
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
    this.updatePreview()
  },

  onNameInput(e) {
    this.setData({ bookName: e.detail.value })
  },

  onHourlyRateInput(e) {
    this.setData({ hourlyRate: e.detail.value })
    this.updatePreview()
  },

  onOvertimeRateInput(e) {
    this.setData({ overtimeRate: e.detail.value })
    this.updatePreview()
  },

  selectRatePreset(e) {
    const rate = e.currentTarget.dataset.rate
    this.setData({ overtimeRate: rate.toString() })
    this.updatePreview()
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
