const storage = require('../../utils/storage.js')
const calculator = require('../../utils/calculator.js')
const dateUtil = require('../../utils/date.js')

Page({
  data: {
    isEdit: false,
    recordId: '',
    books: [],
    selectedBookIndex: 0,
    currentBook: null,
    category: 'income',
    recordType: 'work_hours',
    date: '',
    hours: '',
    quantity: '',
    unitPrice: '',
    amount: '',
    shift: '',
    remark: '',
    hoursPresets: [2, 4, 6, 8, 10, 12],
    shiftPresets: ['早班', '中班', '晚班', '夜班'],
    typeList: [],
    isHoursType: false,
    isAmountType: false,
    calculatedAmount: null
  },

  onLoad(options) {
    const books = storage.getBooks()
    const currentBook = storage.getCurrentBook()
    const selectedBookIndex = books.findIndex(b => b.id === currentBook.id)
    
    let date = dateUtil.formatDate(new Date())
    if (options.date) {
      date = options.date
    }
    if (options.bookId) {
      const book = books.find(b => b.id === options.bookId)
      if (book) {
        this.setData({
          currentBook: book,
          selectedBookIndex: books.findIndex(b => b.id === options.bookId)
        })
      }
    }

    this.setData({
      books,
      currentBook: this.data.currentBook || currentBook,
      selectedBookIndex: selectedBookIndex !== -1 ? selectedBookIndex : 0,
      date,
      isEdit: !!options.id,
      recordId: options.id || ''
    })

    if (options.id) {
      this.loadRecord(options.id)
    }

    this.updateTypeList()
    this.checkType()
    this.calculateAmount()
  },

  loadRecord(id) {
    const records = storage.getRecords()
    const record = records.find(r => r.id === id)
    if (record) {
      const category = calculator.TYPE_CATEGORIES[record.type]
      this.setData({
        recordType: record.type,
        category,
        date: record.date,
        hours: record.hours || '',
        quantity: record.quantity || '',
        unitPrice: record.unitPrice || '',
        amount: record.amount || '',
        shift: record.shift || '',
        remark: record.remark || ''
      })

      const books = this.data.books
      const bookIndex = books.findIndex(b => b.id === record.bookId)
      if (bookIndex !== -1) {
        this.setData({
          selectedBookIndex: bookIndex,
          currentBook: books[bookIndex]
        })
      }
    }
  },

  updateTypeList() {
    const incomeTypes = [
      { name: '正常工时', value: 'work_hours', icon: '⏰' },
      { name: '加班', value: 'overtime', icon: '🌙' },
      { name: '计件', value: 'piecework', icon: '📦' },
      { name: '奖金', value: 'bonus', icon: '🎁' },
      { name: '餐补', value: 'meal_allowance', icon: '🍜' },
      { name: '车补', value: 'transport_allowance', icon: '🚌' },
      { name: '其他收入', value: 'other_income', icon: '💰' }
    ]

    const expenseTypes = [
      { name: '预支工资', value: 'prepaid_salary', icon: '💸' },
      { name: '借支', value: 'loan', icon: '📝' },
      { name: '其他支出', value: 'other_expense', icon: '💳' }
    ]

    const typeList = this.data.category === 'income' ? incomeTypes : expenseTypes
    
    const currentTypeExists = typeList.some(t => t.value === this.data.recordType)
    if (!currentTypeExists) {
      this.setData({
        recordType: typeList[0].value
      })
    }

    this.setData({ typeList })
  },

  checkType() {
    const { recordType } = this.data
    const isHoursType = recordType === 'work_hours' || recordType === 'overtime'
    const isAmountType = recordType !== 'work_hours' && recordType !== 'overtime' && recordType !== 'piecework'
    this.setData({ isHoursType, isAmountType })
  },

  switchCategory(e) {
    const category = e.currentTarget.dataset.category
    this.setData({ category })
    this.updateTypeList()
    this.checkType()
    this.clearFields()
    this.calculateAmount()
  },

  selectType(e) {
    const recordType = e.currentTarget.dataset.value
    this.setData({ recordType })
    this.checkType()
    this.clearFields()
    this.calculateAmount()
  },

  clearFields() {
    this.setData({
      hours: '',
      quantity: '',
      unitPrice: '',
      amount: '',
      shift: ''
    })
  },

  onBookChange(e) {
    const index = e.detail.value
    this.setData({
      selectedBookIndex: index,
      currentBook: this.data.books[index]
    })
    this.calculateAmount()
  },

  onDateChange(e) {
    this.setData({ date: e.detail.value })
  },

  selectHoursPreset(e) {
    const hours = e.currentTarget.dataset.hours
    this.setData({ hours: hours.toString() })
    this.calculateAmount()
  },

  onHoursInput(e) {
    this.setData({ hours: e.detail.value })
    this.calculateAmount()
  },

  onQuantityInput(e) {
    this.setData({ quantity: e.detail.value })
    this.calculateAmount()
  },

  onUnitPriceInput(e) {
    this.setData({ unitPrice: e.detail.value })
    this.calculateAmount()
  },

  onAmountInput(e) {
    this.setData({ amount: e.detail.value })
    this.calculateAmount()
  },

  selectShift(e) {
    const shift = e.currentTarget.dataset.shift
    this.setData({ shift })
  },

  onShiftInput(e) {
    this.setData({ shift: e.detail.value })
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value })
  },

  calculateAmount() {
    const { recordType, hours, quantity, unitPrice, amount, currentBook } = this.data
    if (!currentBook) return

    let calculatedAmount = null
    let calculatedAmountText = null
    const record = {
      type: recordType,
      hours: parseFloat(hours) || 0,
      quantity: parseFloat(quantity) || 0,
      unitPrice: parseFloat(unitPrice) || 0,
      amount: parseFloat(amount) || 0
    }

    if (recordType === 'work_hours' || recordType === 'overtime') {
      if (hours) {
        calculatedAmount = calculator.calculateRecordAmount(record, currentBook)
      }
    } else if (recordType === 'piecework') {
      if (quantity && unitPrice) {
        calculatedAmount = calculator.calculateRecordAmount(record, currentBook)
      }
    } else {
      if (amount) {
        calculatedAmount = calculator.calculateRecordAmount(record, currentBook)
      }
    }

    if (calculatedAmount !== null) {
      calculatedAmountText = Math.abs(calculatedAmount).toFixed(2)
    }

    this.setData({ calculatedAmount, calculatedAmountText })
  },

  validate() {
    const { recordType, hours, quantity, unitPrice, amount } = this.data

    if (recordType === 'work_hours' || recordType === 'overtime') {
      if (!hours || parseFloat(hours) <= 0) {
        wx.showToast({ title: '请输入时长', icon: 'none' })
        return false
      }
    } else if (recordType === 'piecework') {
      if (!quantity || parseFloat(quantity) <= 0) {
        wx.showToast({ title: '请输入数量', icon: 'none' })
        return false
      }
      if (!unitPrice || parseFloat(unitPrice) <= 0) {
        wx.showToast({ title: '请输入单价', icon: 'none' })
        return false
      }
    } else {
      if (!amount || parseFloat(amount) <= 0) {
        wx.showToast({ title: '请输入金额', icon: 'none' })
        return false
      }
    }

    return true
  },

  saveRecord() {
    if (!this.validate()) return

    const {
      isEdit,
      recordId,
      currentBook,
      recordType,
      date,
      hours,
      quantity,
      unitPrice,
      amount,
      shift,
      remark
    } = this.data

    const recordData = {
      bookId: currentBook.id,
      type: recordType,
      date,
      hours: hours ? parseFloat(hours) : null,
      quantity: quantity ? parseFloat(quantity) : null,
      unitPrice: unitPrice ? parseFloat(unitPrice) : null,
      amount: amount ? parseFloat(amount) : null,
      shift: shift || null,
      remark: remark || null
    }

    if (isEdit) {
      storage.updateRecord(recordId, recordData)
      wx.showToast({ title: '修改成功', icon: 'success' })
    } else {
      storage.addRecord(recordData)
      wx.showToast({ title: '保存成功', icon: 'success' })
    }

    setTimeout(() => {
      wx.navigateBack()
    }, 1000)
  },

  deleteRecord() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          storage.deleteRecord(this.data.recordId)
          wx.showToast({ title: '删除成功', icon: 'success' })
          setTimeout(() => {
            wx.navigateBack()
          }, 1000)
        }
      }
    })
  }
})
