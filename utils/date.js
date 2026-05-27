function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDateTime(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

function parseDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function getMonthDays(year, month) {
  return new Date(year, month, 0).getDate()
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month - 1, 1).getDay()
}

function getCalendarData(year, month) {
  const days = getMonthDays(year, month)
  const firstDay = getFirstDayOfMonth(year, month)
  const calendar = []
  
  for (let i = 0; i < firstDay; i++) {
    calendar.push(null)
  }
  
  for (let i = 1; i <= days; i++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    calendar.push({
      day: i,
      date: dateStr,
      isToday: dateStr === formatDate(new Date())
    })
  }
  
  return calendar
}

function getPreviousMonth(year, month) {
  if (month === 1) {
    return { year: year - 1, month: 12 }
  }
  return { year, month: month - 1 }
}

function getNextMonth(year, month) {
  if (month === 12) {
    return { year: year + 1, month: 1 }
  }
  return { year, month: month + 1 }
}

function getMonthRange(year, month) {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(getMonthDays(year, month)).padStart(2, '0')}`
  return { startDate, endDate }
}

function isSameDay(date1, date2) {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate()
}

function getWeekDayName(dayIndex) {
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']
  return weekDays[dayIndex]
}

module.exports = {
  formatDate,
  formatDateTime,
  parseDate,
  getMonthDays,
  getFirstDayOfMonth,
  getCalendarData,
  getPreviousMonth,
  getNextMonth,
  getMonthRange,
  isSameDay,
  getWeekDayName
}
