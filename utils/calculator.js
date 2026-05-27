const RECORD_TYPES = {
  WORK_HOURS: 'work_hours',
  OVERTIME: 'overtime',
  PIECEWORK: 'piecework',
  BONUS: 'bonus',
  MEAL_ALLOWANCE: 'meal_allowance',
  TRANSPORT_ALLOWANCE: 'transport_allowance',
  OTHER_INCOME: 'other_income',
  PREPAID_SALARY: 'prepaid_salary',
  LOAN: 'loan',
  OTHER_EXPENSE: 'other_expense'
}

const TYPE_CATEGORIES = {
  [RECORD_TYPES.WORK_HOURS]: 'income',
  [RECORD_TYPES.OVERTIME]: 'income',
  [RECORD_TYPES.PIECEWORK]: 'income',
  [RECORD_TYPES.BONUS]: 'income',
  [RECORD_TYPES.MEAL_ALLOWANCE]: 'income',
  [RECORD_TYPES.TRANSPORT_ALLOWANCE]: 'income',
  [RECORD_TYPES.OTHER_INCOME]: 'income',
  [RECORD_TYPES.PREPAID_SALARY]: 'expense',
  [RECORD_TYPES.LOAN]: 'expense',
  [RECORD_TYPES.OTHER_EXPENSE]: 'expense'
}

function calculateRecordAmount(record, book) {
  const hourlyRate = book.hourlyRate || 20
  const overtimeRate = book.overtimeRate || 1.5

  switch (record.type) {
    case RECORD_TYPES.WORK_HOURS:
      return (record.hours || 0) * hourlyRate
    case RECORD_TYPES.OVERTIME:
      return (record.hours || 0) * hourlyRate * overtimeRate
    case RECORD_TYPES.PIECEWORK:
      return (record.quantity || 0) * (record.unitPrice || 0)
    case RECORD_TYPES.BONUS:
    case RECORD_TYPES.MEAL_ALLOWANCE:
    case RECORD_TYPES.TRANSPORT_ALLOWANCE:
    case RECORD_TYPES.OTHER_INCOME:
      return record.amount || 0
    case RECORD_TYPES.PREPAID_SALARY:
    case RECORD_TYPES.LOAN:
    case RECORD_TYPES.OTHER_EXPENSE:
      return -(record.amount || 0)
    default:
      return 0
  }
}

function calculateTotalHours(records) {
  let totalHours = 0
  records.forEach(record => {
    if (record.type === RECORD_TYPES.WORK_HOURS || record.type === RECORD_TYPES.OVERTIME) {
      totalHours += record.hours || 0
    }
  })
  return totalHours
}

function calculateTotalIncome(records, book) {
  let total = 0
  records.forEach(record => {
    if (TYPE_CATEGORIES[record.type] === 'income') {
      total += calculateRecordAmount(record, book)
    }
  })
  return total
}

function calculateTotalExpense(records) {
  let total = 0
  records.forEach(record => {
    if (TYPE_CATEGORIES[record.type] === 'expense') {
      total += Math.abs(calculateRecordAmount(record, {}))
    }
  })
  return total
}

function calculateNetIncome(records, book) {
  let total = 0
  records.forEach(record => {
    total += calculateRecordAmount(record, book)
  })
  return total
}

function calculatePendingSettlement(records, book) {
  return calculateNetIncome(records, book)
}

function groupRecordsByDate(records, book) {
  const grouped = {}
  records.forEach(record => {
    if (!grouped[record.date]) {
      grouped[record.date] = {
        records: [],
        totalIncome: 0,
        totalExpense: 0,
        totalHours: 0,
        netIncome: 0
      }
    }
    grouped[record.date].records.push(record)
    const amount = calculateRecordAmount(record, book)
    if (TYPE_CATEGORIES[record.type] === 'income') {
      grouped[record.date].totalIncome += amount
    } else {
      grouped[record.date].totalExpense += Math.abs(amount)
    }
    if (record.type === RECORD_TYPES.WORK_HOURS || record.type === RECORD_TYPES.OVERTIME) {
      grouped[record.date].totalHours += record.hours || 0
    }
    grouped[record.date].netIncome += amount
  })
  return grouped
}

function groupRecordsByShift(records, book) {
  const shifts = {}
  records.forEach(record => {
    if (record.shift) {
      if (!shifts[record.shift]) {
        shifts[record.shift] = {
          name: record.shift,
          totalHours: 0,
          totalIncome: 0,
          recordCount: 0,
          records: []
        }
      }
      shifts[record.shift].records.push(record)
      shifts[record.shift].recordCount++
      if (record.hours) {
        shifts[record.shift].totalHours += record.hours
      }
      shifts[record.shift].totalIncome += calculateRecordAmount(record, book)
    }
  })
  return Object.values(shifts)
}

module.exports = {
  RECORD_TYPES,
  TYPE_CATEGORIES,
  calculateRecordAmount,
  calculateTotalHours,
  calculateTotalIncome,
  calculateTotalExpense,
  calculateNetIncome,
  calculatePendingSettlement,
  groupRecordsByDate,
  groupRecordsByShift
}
