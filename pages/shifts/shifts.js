const storage = require('../../utils/storage.js')
const calculator = require('../../utils/calculator.js')
const dateUtil = require('../../utils/date.js')

Page({
  data: {
    currentYear: 0,
    currentMonth: 0,
    monthPickerValue: '',
    currentBook: null,
    shiftSummary: {
      totalShifts: 0,
      totalHours: 0,
      totalIncome: 0
    },
    shiftList: []
  },

  onLoad() {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1

    this.setData({
      currentYear: year,
      currentMonth: month,
      monthPickerValue: `${year}-${String(month).padStart(2, '0')}`
    })
  },

  onShow() {
    const currentBook = storage.getCurrentBook()
    this.setData({ currentBook })
    this.loadShiftData()
  },

  prevMonth() {
    const { currentYear, currentMonth } = this.data
    const prev = dateUtil.getPreviousMonth(currentYear, currentMonth)
    this.setData({
      currentYear: prev.year,
      currentMonth: prev.month,
      monthPickerValue: `${prev.year}-${String(prev.month).padStart(2, '0')}`
    })
    this.loadShiftData()
  },

  nextMonth() {
    const { currentYear, currentMonth } = this.data
    const next = dateUtil.getNextMonth(currentYear, currentMonth)
    this.setData({
      currentYear: next.year,
      currentMonth: next.month,
      monthPickerValue: `${next.year}-${String(next.month).padStart(2, '0')}`
    })
    this.loadShiftData()
  },

  onMonthChange(e) {
    const [year, month] = e.detail.value.split('-').map(Number)
    this.setData({
      currentYear: year,
      currentMonth: month,
      monthPickerValue: e.detail.value
    })
    this.loadShiftData()
  },

  loadShiftData() {
    const { currentYear, currentMonth, currentBook } = this.data
    if (!currentBook) return

    const records = storage.getRecordsByMonth(currentBook.id, currentYear, currentMonth)
    const hoursRecords = records.filter(r => r.type === 'work_hours' || r.type === 'overtime')

    const shifts = {}
    const workDaysMap = {}

    hoursRecords.forEach(record => {
      const shiftName = record.shift || '未命名班次'
      if (!shifts[shiftName]) {
        shifts[shiftName] = {
          name: shiftName,
          totalHours: 0,
          totalIncome: 0,
          recordCount: 0,
          records: [],
          workDays: []
        }
        workDaysMap[shiftName] = new Set()
      }
      
      shifts[shiftName].records.push(record)
      shifts[shiftName].recordCount++
      shifts[shiftName].totalHours += record.hours || 0
      shifts[shiftName].totalIncome += calculator.calculateRecordAmount(record, currentBook)
      
      const day = parseInt(record.date.split('-')[2])
      workDaysMap[shiftName].add(day)
    })

    const shiftList = Object.values(shifts).map(shift => {
      const workDays = Array.from(workDaysMap[shift.name]).sort((a, b) => a - b).map(day => ({
        day,
        date: `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      }))
      const formattedRecords = shift.records.sort((a, b) => a.date.localeCompare(b.date)).map(r => ({
        ...r,
        amountText: calculator.calculateRecordAmount(r, currentBook).toFixed(2)
      }))
      return {
        ...shift,
        workDays,
        records: formattedRecords,
        totalHoursText: shift.totalHours.toFixed(1),
        totalIncomeText: shift.totalIncome.toFixed(2)
      }
    }).sort((a, b) => b.totalIncome - a.totalIncome)

    const totalHours = shiftList.reduce((sum, s) => sum + s.totalHours, 0)
    const totalIncome = shiftList.reduce((sum, s) => sum + s.totalIncome, 0)
    const shiftSummary = {
      totalShifts: shiftList.reduce((sum, s) => sum + s.recordCount, 0),
      totalHours: totalHours,
      totalIncome: totalIncome,
      totalHoursText: totalHours.toFixed(1),
      totalIncomeText: totalIncome.toFixed(2)
    }

    this.setData({
      shiftList,
      shiftSummary
    })
  },

  getTypeName(type) {
    const typeNames = {
      work_hours: '正常工时',
      overtime: '加班'
    }
    return typeNames[type] || type
  },

  getRecordAmount(record) {
    return calculator.calculateRecordAmount(record, this.data.currentBook)
  },

  goToDate(e) {
    const date = e.currentTarget.dataset.date
    if (date) {
      wx.switchTab({
        url: '/pages/index/index',
        success: () => {
          const pages = getCurrentPages()
          const indexPage = pages[pages.length - 1]
          if (indexPage && indexPage.setData) {
            indexPage.setData({ selectedDate: date })
            indexPage.loadSelectedDayRecords()
          }
        }
      })
    }
  }
})
