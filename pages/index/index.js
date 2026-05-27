const storage = require('../../utils/storage.js')
const calculator = require('../../utils/calculator.js')
const dateUtil = require('../../utils/date.js')

Page({
  data: {
    currentBook: null,
    books: [],
    showBookModal: false,
    currentYear: 0,
    currentMonth: 0,
    calendarData: [],
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    dailyData: {},
    selectedDate: '',
    selectedDayRecords: [],
    selectedDayStats: {
      totalHours: 0,
      totalIncome: 0,
      totalExpense: 0,
      netIncome: 0
    },
    currentMonthStats: {
      totalHours: 0,
      totalIncome: 0,
      totalExpense: 0,
      pendingSettlement: 0
    },
    lastMonthStats: {
      totalHours: 0,
      totalIncome: 0
    },
    monthCompare: {
      incomeCompare: 0,
      incomeTrend: 0,
      incomeRate: 0,
      hoursCompare: 0,
      hoursTrend: 0,
      hoursRate: 0
    }
  },

  onLoad() {
    const now = new Date()
    this.setData({
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth() + 1,
      selectedDate: dateUtil.formatDate(now)
    })
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const books = storage.getBooks()
    const currentBook = storage.getCurrentBook()
    
    this.setData({
      books,
      currentBook
    })

    this.generateCalendar()
    this.calculateMonthStats()
    this.calculateDailyData()
    this.loadSelectedDayRecords()
  },

  generateCalendar() {
    const { currentYear, currentMonth } = this.data
    const calendarData = dateUtil.getCalendarData(currentYear, currentMonth)
    this.setData({ calendarData })
  },

  calculateMonthStats() {
    const { currentYear, currentMonth, currentBook } = this.data
    if (!currentBook) return

    const currentMonthRecords = storage.getRecordsByMonth(currentBook.id, currentYear, currentMonth)
    const lastMonth = dateUtil.getPreviousMonth(currentYear, currentMonth)
    const lastMonthRecords = storage.getRecordsByMonth(currentBook.id, lastMonth.year, lastMonth.month)

    const currentMonthStats = {
      totalHours: calculator.calculateTotalHours(currentMonthRecords),
      totalIncome: calculator.calculateTotalIncome(currentMonthRecords, currentBook),
      totalExpense: calculator.calculateTotalExpense(currentMonthRecords),
      pendingSettlement: calculator.calculatePendingSettlement(currentMonthRecords, currentBook)
    }

    const lastMonthStats = {
      totalHours: calculator.calculateTotalHours(lastMonthRecords),
      totalIncome: calculator.calculateTotalIncome(lastMonthRecords, currentBook)
    }

    const incomeCompare = currentMonthStats.totalIncome - lastMonthStats.totalIncome
    const hoursCompare = currentMonthStats.totalHours - lastMonthStats.totalHours

    const monthCompare = {
      incomeCompare,
      incomeTrend: incomeCompare >= 0 ? 1 : -1,
      incomeRate: lastMonthStats.totalIncome > 0 ? (incomeCompare / lastMonthStats.totalIncome) * 100 : 100,
      hoursCompare,
      hoursTrend: hoursCompare >= 0 ? 1 : -1,
      hoursRate: lastMonthStats.totalHours > 0 ? (hoursCompare / lastMonthStats.totalHours) * 100 : 100
    }

    this.setData({
      currentMonthStats,
      lastMonthStats,
      monthCompare
    })
  },

  calculateDailyData() {
    const { currentYear, currentMonth, currentBook } = this.data
    if (!currentBook) return

    const records = storage.getRecordsByMonth(currentBook.id, currentYear, currentMonth)
    const dailyData = calculator.groupRecordsByDate(records, currentBook)
    
    this.setData({ dailyData })
  },

  loadSelectedDayRecords() {
    const { selectedDate, currentBook } = this.data
    if (!selectedDate || !currentBook) return

    const records = storage.getRecordsByDate(currentBook.id, selectedDate)
    
    const selectedDayStats = {
      totalHours: calculator.calculateTotalHours(records),
      totalIncome: calculator.calculateTotalIncome(records, currentBook),
      totalExpense: calculator.calculateTotalExpense(records),
      netIncome: calculator.calculateNetIncome(records, currentBook)
    }

    this.setData({
      selectedDayRecords: records,
      selectedDayStats
    })
  },

  selectDate(e) {
    const date = e.currentTarget.dataset.date
    if (date) {
      this.setData({ selectedDate: date })
      this.loadSelectedDayRecords()
    }
  },

  prevMonth() {
    const { currentYear, currentMonth } = this.data
    const prev = dateUtil.getPreviousMonth(currentYear, currentMonth)
    this.setData({
      currentYear: prev.year,
      currentMonth: prev.month,
      selectedDate: ''
    })
    this.generateCalendar()
    this.calculateMonthStats()
    this.calculateDailyData()
  },

  nextMonth() {
    const { currentYear, currentMonth } = this.data
    const next = dateUtil.getNextMonth(currentYear, currentMonth)
    this.setData({
      currentYear: next.year,
      currentMonth: next.month,
      selectedDate: ''
    })
    this.generateCalendar()
    this.calculateMonthStats()
    this.calculateDailyData()
  },

  showBookSelector() {
    this.setData({ showBookModal: true })
  },

  hideBookSelector() {
    this.setData({ showBookModal: false })
  },

  stopPropagation() {},

  selectBook(e) {
    const book = e.currentTarget.dataset.book
    storage.setCurrentBookId(book.id)
    this.setData({
      currentBook: book,
      showBookModal: false
    })
    this.calculateMonthStats()
    this.calculateDailyData()
    this.loadSelectedDayRecords()
  },

  goToBooks() {
    this.hideBookSelector()
    wx.switchTab({
      url: '/pages/books/books'
    })
  },

  goToAddRecord() {
    const { selectedDate, currentBook } = this.data
    const date = selectedDate || dateUtil.formatDate(new Date())
    wx.navigateTo({
      url: `/pages/addRecord/addRecord?date=${date}&bookId=${currentBook.id}`
    })
  },

  addRecordForDate() {
    this.goToAddRecord()
  },

  editRecord(e) {
    const record = e.currentTarget.dataset.record
    wx.navigateTo({
      url: `/pages/addRecord/addRecord?id=${record.id}`
    })
  },

  getTypeClass(type) {
    return calculator.TYPE_CATEGORIES[type] || 'income'
  },

  getTypeName(type) {
    const typeNames = {
      work_hours: '正常工时',
      overtime: '加班',
      piecework: '计件',
      bonus: '奖金',
      meal_allowance: '餐补',
      transport_allowance: '车补',
      other_income: '其他收入',
      prepaid_salary: '预支工资',
      loan: '借支',
      other_expense: '其他支出'
    }
    return typeNames[type] || type
  },

  getTypeIcon(type) {
    const icons = {
      work_hours: '⏰',
      overtime: '🌙',
      piecework: '📦',
      bonus: '🎁',
      meal_allowance: '🍜',
      transport_allowance: '🚌',
      other_income: '💰',
      prepaid_salary: '💸',
      loan: '📝',
      other_expense: '💳'
    }
    return icons[type] || '📝'
  },

  getRecordDesc(record) {
    if (record.hours) {
      return `${record.hours}小时 ${record.shift ? '| ' + record.shift : ''}`
    }
    if (record.quantity) {
      return `${record.quantity}件 × ¥${record.unitPrice}`
    }
    return record.remark || ''
  },

  getRecordAmount(record) {
    return calculator.calculateRecordAmount(record, this.data.currentBook)
  }
})
