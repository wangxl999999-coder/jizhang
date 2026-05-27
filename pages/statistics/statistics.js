const storage = require('../../utils/storage.js')
const calculator = require('../../utils/calculator.js')
const dateUtil = require('../../utils/date.js')

Page({
  data: {
    mode: 'month',
    currentYear: 0,
    currentMonth: 0,
    monthPickerValue: '',
    startDate: '',
    endDate: '',
    currentBook: null,
    stats: {
      totalHours: 0,
      totalIncome: 0,
      totalExpense: 0,
      netIncome: 0
    },
    typeBreakdown: [],
    dailyList: []
  },

  onLoad() {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1
    const monthRange = dateUtil.getMonthRange(year, month)

    this.setData({
      currentYear: year,
      currentMonth: month,
      monthPickerValue: `${year}-${String(month).padStart(2, '0')}`,
      startDate: monthRange.startDate,
      endDate: monthRange.endDate
    })
  },

  onShow() {
    const currentBook = storage.getCurrentBook()
    this.setData({ currentBook })
    this.loadStatistics()
  },

  switchMode(e) {
    const mode = e.currentTarget.dataset.mode
    this.setData({ mode })
    this.loadStatistics()
  },

  onMonthChange(e) {
    const [year, month] = e.detail.value.split('-').map(Number)
    const monthRange = dateUtil.getMonthRange(year, month)
    
    this.setData({
      currentYear: year,
      currentMonth: month,
      monthPickerValue: e.detail.value,
      startDate: monthRange.startDate,
      endDate: monthRange.endDate
    })
    this.loadStatistics()
  },

  onStartDateChange(e) {
    this.setData({ startDate: e.detail.value })
    this.loadStatistics()
  },

  onEndDateChange(e) {
    this.setData({ endDate: e.detail.value })
    this.loadStatistics()
  },

  loadStatistics() {
    const { mode, currentYear, currentMonth, startDate, endDate, currentBook } = this.data
    if (!currentBook) return

    let records = []
    if (mode === 'month') {
      records = storage.getRecordsByMonth(currentBook.id, currentYear, currentMonth)
    } else {
      if (startDate && endDate) {
        records = storage.getRecordsByDateRange(currentBook.id, startDate, endDate)
      }
    }

    const totalHours = calculator.calculateTotalHours(records)
    const totalIncome = calculator.calculateTotalIncome(records, currentBook)
    const totalExpense = calculator.calculateTotalExpense(records)
    const netIncome = calculator.calculateNetIncome(records, currentBook)
    
    const stats = {
      totalHours,
      totalIncome,
      totalExpense,
      netIncome,
      totalIncomeText: totalIncome.toFixed(2),
      totalExpenseText: totalExpense.toFixed(2),
      netIncomeText: netIncome.toFixed(2)
    }

    const typeBreakdown = this.calculateTypeBreakdown(records, currentBook)
    const dailyList = this.calculateDailyList(records, currentBook)

    this.setData({
      stats,
      typeBreakdown,
      dailyList
    })
  },

  calculateTypeBreakdown(records, currentBook) {
    const breakdown = {}
    const typeInfo = {
      work_hours: { name: '正常工时', icon: '⏰' },
      overtime: { name: '加班', icon: '🌙' },
      piecework: { name: '计件', icon: '📦' },
      bonus: { name: '奖金', icon: '🎁' },
      meal_allowance: { name: '餐补', icon: '🍜' },
      transport_allowance: { name: '车补', icon: '🚌' },
      other_income: { name: '其他收入', icon: '💰' },
      prepaid_salary: { name: '预支工资', icon: '💸' },
      loan: { name: '借支', icon: '📝' },
      other_expense: { name: '其他支出', icon: '💳' }
    }

    records.forEach(record => {
      if (!breakdown[record.type]) {
        breakdown[record.type] = {
          type: record.type,
          name: typeInfo[record.type]?.name || record.type,
          icon: typeInfo[record.type]?.icon || '📝',
          category: calculator.TYPE_CATEGORIES[record.type],
          amount: 0,
          count: 0
        }
      }
      breakdown[record.type].amount += calculator.calculateRecordAmount(record, currentBook)
      breakdown[record.type].count++
    })

    return Object.values(breakdown).sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount)).map(item => ({
      ...item,
      amountText: Math.abs(item.amount).toFixed(2)
    }))
  },

  calculateDailyList(records, currentBook) {
    const grouped = calculator.groupRecordsByDate(records, currentBook)
    return Object.keys(grouped)
      .sort((a, b) => b.localeCompare(a))
      .map(date => ({
        date,
        ...grouped[date],
        totalIncomeText: grouped[date].totalIncome.toFixed(2),
        totalExpenseText: grouped[date].totalExpense.toFixed(2)
      }))
  },

  exportData() {
    const { stats, dailyList, typeBreakdown, currentBook, startDate, endDate, currentYear, currentMonth, mode } = this.data

    let csvContent = '\ufeff'
    
    csvContent += `${currentBook.name} 统计报表\n`
    if (mode === 'month') {
      csvContent += `统计周期: ${currentYear}年${currentMonth}月\n\n`
    } else {
      csvContent += `统计周期: ${startDate} 至 ${endDate}\n\n`
    }

    csvContent += '汇总统计\n'
    csvContent += `总工时,${stats.totalHours}h\n`
    csvContent += `总收入,¥${stats.totalIncome.toFixed(2)}\n`
    csvContent += `总支出,¥${stats.totalExpense.toFixed(2)}\n`
    csvContent += `净收入,¥${stats.netIncome.toFixed(2)}\n\n`

    csvContent += '分类明细\n'
    csvContent += '类型,笔数,金额\n'
    typeBreakdown.forEach(item => {
      csvContent += `${item.name},${item.count},¥${item.amount.toFixed(2)}\n`
    })
    csvContent += '\n'

    csvContent += '每日明细\n'
    csvContent += '日期,工时,收入,支出,净收入\n'
    dailyList.forEach(item => {
      csvContent += `${item.date},${item.totalHours}h,¥${item.totalIncome.toFixed(2)},¥${item.totalExpense.toFixed(2)},¥${item.netIncome.toFixed(2)}\n`
    })

    const fileName = `记账报表_${Date.now()}.csv`
    const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`

    const fs = wx.getFileSystemManager()
    fs.writeFile({
      filePath,
      data: csvContent,
      encoding: 'utf8',
      success: () => {
        wx.openDocument({
          filePath,
          fileType: 'csv',
          showMenu: true,
          success: () => {
            wx.showToast({ title: '导出成功', icon: 'success' })
          },
          fail: () => {
            wx.showToast({ title: '打开失败，请在文件管理器中查看', icon: 'none', duration: 3000 })
          }
        })
      },
      fail: () => {
        wx.showToast({ title: '导出失败', icon: 'none' })
      }
    })
  }
})
