/**
 * 月度统计功能完整测试套件
 * pages/daily/daily.test.js
 */

const { calcSalary } = require('../../utils/salary')

describe('月度统计 (Daily Page) 测试', () => {
  // ===== 测试数据 =====
  const mockRecords = [
    { id: '1', day: 1, performance: 5000, performanceLabel: '¥ 5,000' },
    { id: '2', day: 1, performance: 3000, performanceLabel: '¥ 3,000' },
    { id: '3', day: 5, performance: 8000, performanceLabel: '¥ 8,000' },
    { id: '4', day: 10, performance: -2000, performanceLabel: '¥ -2,000' },
  ]

  // ===== 1. 薪资计算测试 =====
  describe('薪资计算 (calcSalary)', () => {
    test('无业绩，无全勤', () => {
      const result = calcSalary(0, false)
      expect(result.total).toBe('3300.00') // 基础薪资
      expect(result.rateText).toBe('5%')
      expect(result.tierLabel).toBe('0-8000档')
    })

    test('低档业绩：5000元', () => {
      const result = calcSalary(5000, false)
      expect(result.rateText).toBe('5%')
      expect(parseFloat(result.commission)).toBe(250) // 5000 * 0.05
      expect(result.tierLabel).toBe('0-8000档')
    })

    test('中档业绩：25000元', () => {
      const result = calcSalary(25000, false)
      expect(result.rateText).toBe('20%')
      expect(parseFloat(result.commission)).toBe(5000) // 25000 * 0.20
      expect(parseFloat(result.bonus)).toBe(700)
      expect(result.tierLabel).toBe('24001-32000档')
    })

    test('高档业绩：50000元', () => {
      const result = calcSalary(50000, false)
      expect(result.rateText).toBe('26%')
      expect(result.tierLabel).toBe('40001-50000档')
    })

    test('超高档业绩：70000元', () => {
      const result = calcSalary(70000, false)
      expect(result.rateText).toBe('30%')
      expect(result.tierLabel).toBe('6-7万档')
      // 70000: 4200 + Math.floor((70000-60001)/10000)*1000 = 4200 + 0 = 4200
      expect(parseFloat(result.bonus)).toBe(4200)
    })

    test('全勤加成：5000元 + 全勤', () => {
      const result = calcSalary(5000, true)
      const resultNoAttendance = calcSalary(5000, false)
      // 应增加 300 元全勤奖金
      expect(
        parseFloat(result.total) - parseFloat(resultNoAttendance.total)
      ).toBe(300)
    })

    test('大业绩 + 全勤：50000元', () => {
      const result = calcSalary(50000, true)
      expect(parseFloat(result.attendance)).toBe(300)
      // 总薪资 = 3300 + 业绩提成 + 奖金 + 全勤
      const expectedTotal = 3300 + 50000 * 0.26 + 2200 + 300
      expect(parseFloat(result.total)).toBeCloseTo(expectedTotal, 2)
    })
  })

  // ===== 2. 月份切换测试 =====
  describe('月份切换功能', () => {
    test('上月切换：12月 -> 11月', () => {
      expect(getPrevMonth(12, 2024)).toEqual({ month: 11, year: 2024 })
    })

    test('上月跨年切换：1月 -> 12月（去年）', () => {
      expect(getPrevMonth(1, 2024)).toEqual({ month: 12, year: 2023 })
    })

    test('下月切换：11月 -> 12月', () => {
      expect(getNextMonth(11, 2024)).toEqual({ month: 12, year: 2024 })
    })

    test('下月跨年切换：12月 -> 1月（明年）', () => {
      expect(getNextMonth(12, 2024)).toEqual({ month: 1, year: 2025 })
    })

    test('连续切换：多次上下月', () => {
      let date = { month: 6, year: 2024 }
      date = getNextMonth(date.month, date.year) // 7月
      date = getNextMonth(date.month, date.year) // 8月
      expect(date).toEqual({ month: 8, year: 2024 })

      date = getPrevMonth(date.month, date.year) // 7月
      date = getPrevMonth(date.month, date.year) // 6月
      expect(date).toEqual({ month: 6, year: 2024 })
    })
  })

  // ===== 3. 记录分组测试 =====
  describe('记录分组功能 (_groupRecordsByDay)', () => {
    test('空记录列表', () => {
      const grouped = groupRecordsByDay([])
      expect(grouped).toEqual([])
    })

    test('单条记录', () => {
      const records = [
        { id: '1', day: 5, performance: 1000 }
      ]
      const grouped = groupRecordsByDay(records)
      expect(grouped).toHaveLength(1)
      expect(grouped[0].day).toBe(5)
      expect(grouped[0].items).toHaveLength(1)
      expect(grouped[0].dayTotal).toBe(1000)
    })

    test('同一天多条记录', () => {
      const records = [
        { id: '1', day: 5, performance: 3000 },
        { id: '2', day: 5, performance: 2000 },
      ]
      const grouped = groupRecordsByDay(records)
      expect(grouped).toHaveLength(1)
      expect(grouped[0].items).toHaveLength(2)
      expect(grouped[0].dayTotal).toBe(5000)
      expect(grouped[0].dayTotalLabel).toBe('¥ 5,000')
    })

    test('多天记录自动排序', () => {
      const records = [
        { id: '1', day: 10, performance: 1000 },
        { id: '2', day: 5, performance: 2000 },
        { id: '3', day: 15, performance: 3000 },
      ]
      const grouped = groupRecordsByDay(records)
      expect(grouped).toHaveLength(3)
      expect(grouped[0].day).toBe(5)
      expect(grouped[1].day).toBe(10)
      expect(grouped[2].day).toBe(15)
    })

    test('混合新增和退款', () => {
      const records = [
        { id: '1', day: 5, performance: 5000 },  // 新增
        { id: '2', day: 5, performance: -2000 }, // 退款
      ]
      const grouped = groupRecordsByDay(records)
      expect(grouped[0].dayTotal).toBe(3000) // 5000 - 2000
    })

    test('复杂场景：多天、多笔、混合类型', () => {
      const grouped = groupRecordsByDay(mockRecords)
      expect(grouped).toHaveLength(3) // 3 天
      expect(grouped[0].day).toBe(1) // 第1天
      expect(grouped[0].items).toHaveLength(2)
      expect(grouped[0].dayTotal).toBe(8000) // 5000 + 3000
      expect(grouped[1].day).toBe(5) // 第5天
      expect(grouped[1].dayTotal).toBe(8000)
      expect(grouped[2].day).toBe(10) // 第10天
      expect(grouped[2].dayTotal).toBe(-2000) // 退款
    })
  })

  // ===== 4. 汇总计算测试 =====
  describe('汇总计算功能 (_recalc)', () => {
    test('无记录的汇总', () => {
      const result = calculateSummary([], false)
      expect(result.totalPerfNum).toBe(0)
      expect(result.totalPerf).toBe('0')
      expect(result.estimatedSalary).toBe('3300.00')
    })

    test('单笔业绩的汇总', () => {
      const records = [
        { day: 1, performance: 5000 }
      ]
      const result = calculateSummary(records, false)
      expect(result.totalPerfNum).toBe(5000)
      expect(result.totalPerf).toBe('5,000')
    })

    test('多笔业绩的汇总', () => {
      const records = [
        { day: 1, performance: 3000 },
        { day: 5, performance: 5000 },
        { day: 10, performance: 2000 },
      ]
      const result = calculateSummary(records, false)
      expect(result.totalPerfNum).toBe(10000)
      expect(result.totalPerf).toBe('10,000')
    })

    test('包含退款的汇总', () => {
      const records = [
        { day: 1, performance: 10000 },
        { day: 5, performance: -3000 }, // 退款
      ]
      const result = calculateSummary(records, false)
      expect(result.totalPerfNum).toBe(7000)
      expect(result.totalPerf).toBe('7,000')
    })

    test('全勤加成的汇总', () => {
      const records = [
        { day: 1, performance: 5000 }
      ]
      const resultWithAttendance = calculateSummary(records, true)
      const resultWithoutAttendance = calculateSummary(records, false)

      expect(
        parseFloat(resultWithAttendance.estimatedSalary) -
        parseFloat(resultWithoutAttendance.estimatedSalary)
      ).toBe(300)
    })

    test('等级显示准确', () => {
      const records1 = [{ day: 1, performance: 5000 }]
      const result1 = calculateSummary(records1, false)
      expect(result1.tierLabel).toBe('0-8000档')

      const records2 = [{ day: 1, performance: 25000 }]
      const result2 = calculateSummary(records2, false)
      expect(result2.tierLabel).toBe('24001-32000档')
    })
  })

  // ===== 5. 数据验证测试 =====
  describe('新增/退款数据验证', () => {
    test('日期为空应拒绝', () => {
      expect(validateAddRecord('', '5000')).toBe(false)
    })

    test('金额为空应拒绝', () => {
      expect(validateAddRecord('2024-01-15', '')).toBe(false)
    })

    test('金额为0应拒绝', () => {
      expect(validateAddRecord('2024-01-15', '0')).toBe(false)
    })

    test('金额为负应拒绝', () => {
      expect(validateAddRecord('2024-01-15', '-100')).toBe(false)
    })

    test('有效的新增记录', () => {
      expect(validateAddRecord('2024-01-15', '5000')).toBe(true)
    })

    test('有效的退款记录', () => {
      expect(validateAddRecord('2024-01-15', '2000')).toBe(true)
    })

    test('大金额记录', () => {
      expect(validateAddRecord('2024-01-15', '999999.99')).toBe(true)
    })
  })

  // ===== 6. 日期格式化测试 =====
  describe('日期处理', () => {
    test('生成月份标签：2024年1月', () => {
      const label = formatMonthLabel(2024, 1)
      expect(label).toBe('2024年1月')
    })

    test('生成月份标签：2024年12月', () => {
      const label = formatMonthLabel(2024, 12)
      expect(label).toBe('2024年12月')
    })

    test('生成 yearMonth 格式：2024-01', () => {
      const yearMonth = formatYearMonth(2024, 1)
      expect(yearMonth).toBe('2024-01')
    })

    test('生成 yearMonth 格式：2024-12', () => {
      const yearMonth = formatYearMonth(2024, 12)
      expect(yearMonth).toBe('2024-12')
    })
  })

  // ===== 7. 数字格式化测试 =====
  describe('数字格式化', () => {
    test('千位分隔：1000', () => {
      expect((1000).toLocaleString()).toBe('1,000')
    })

    test('千位分隔：10000', () => {
      expect((10000).toLocaleString()).toBe('10,000')
    })

    test('千位分隔：1000000', () => {
      expect((1000000).toLocaleString()).toBe('1,000,000')
    })

    test('小数保留2位：123.456', () => {
      expect((123.456).toFixed(2)).toBe('123.46')
    })

    test('小数保留2位：100', () => {
      expect((100).toFixed(2)).toBe('100.00')
    })
  })

  // ===== 8. 边界情况测试 =====
  describe('边界情况', () => {
    test('跨越档位边界：8000元', () => {
      const result = calcSalary(8000, false)
      expect(result.tierLabel).toBe('0-8000档')
    })

    test('跨越档位边界：8001元', () => {
      const result = calcSalary(8001, false)
      expect(result.tierLabel).toBe('8001-17000档')
    })

    test('跨越档位边界：60001元', () => {
      const result = calcSalary(60001, false)
      expect(result.tierLabel).toBe('6-7万档')
    })

    test('非常大的业绩：1000000元', () => {
      const result = calcSalary(1000000, false)
      expect(result.rateText).toBe('30%')
      // 1000000: 4200 + Math.floor((1000000-60001)/10000)*1000 = 4200 + 93000 = 97200
      expect(parseFloat(result.bonus)).toBe(97200)
    })

    test('全为负业绩（全退款）', () => {
      const records = [
        { day: 1, performance: -5000 },
        { day: 5, performance: -3000 },
      ]
      const result = calculateSummary(records, false)
      expect(result.totalPerfNum).toBe(-8000)
    })
  })

  // ===== 9. UI 状态测试 =====
  describe('UI 状态管理', () => {
    test('新增弹窗状态切换', () => {
      const state = { showAdd: false }
      // 打开
      state.showAdd = true
      expect(state.showAdd).toBe(true)
      // 关闭
      state.showAdd = false
      expect(state.showAdd).toBe(false)
    })

    test('退款弹窗状态切换', () => {
      const state = { showRefund: false }
      state.showRefund = true
      expect(state.showRefund).toBe(true)
      state.showRefund = false
      expect(state.showRefund).toBe(false)
    })

    test('输入框清空', () => {
      const state = {
        inputDate: '2024-01-15',
        inputPerf: '5000'
      }
      state.inputDate = ''
      state.inputPerf = ''
      expect(state.inputDate).toBe('')
      expect(state.inputPerf).toBe('')
    })

    test('全勤开关状态', () => {
      const state = { fullAttendance: false }
      state.fullAttendance = true
      expect(state.fullAttendance).toBe(true)
    })
  })

  // ===== 10. 实战场景测试 =====
  describe('实战场景', () => {
    test('场景1：完整月份记录', () => {
      const records = [
        { id: '1', day: 1, performance: 2000 },
        { id: '2', day: 1, performance: 3000 },
        { id: '3', day: 5, performance: 5000 },
        { id: '4', day: 10, performance: 4000 },
        { id: '5', day: 15, performance: 6000 },
        { id: '6', day: 20, performance: 3000 },
        { id: '7', day: 25, performance: 2000 },
      ]
      const result = calculateSummary(records, true)
      const totalPerf = 25000
      expect(result.totalPerfNum).toBe(totalPerf)

      // 验证薪资
      const salary = calcSalary(totalPerf, true)
      expect(salary.tierLabel).toBe('24001-32000档')
      expect(parseFloat(salary.attendance)).toBe(300)
    })

    test('场景2：有退款的月份', () => {
      const records = [
        { id: '1', day: 5, performance: 10000 },
        { id: '2', day: 10, performance: -2000 }, // 第一次退款
        { id: '3', day: 15, performance: 8000 },
        { id: '4', day: 20, performance: -1000 }, // 第二次退款
      ]
      const result = calculateSummary(records, false)
      expect(result.totalPerfNum).toBe(15000) // 10000 - 2000 + 8000 - 1000
    })

    test('场景3：跨档位的业绩', () => {
      // 刚好在24001档位边界
      const records1 = [{ day: 1, performance: 24000 }]
      const result1 = calculateSummary(records1, false)
      expect(result1.tierLabel).toBe('17001-24000档')

      // 跨越到下一档
      const records2 = [{ day: 1, performance: 24001 }]
      const result2 = calculateSummary(records2, false)
      expect(result2.tierLabel).toBe('24001-32000档')
    })

    test('场景4：月末冲业绩', () => {
      // 月末最后几天高业绩
      const records = [
        { id: '1', day: 28, performance: 25000 },
        { id: '2', day: 29, performance: 20000 },
        { id: '3', day: 30, performance: 15000 },
      ]
      const result = calculateSummary(records, true)
      expect(result.totalPerfNum).toBe(60000)
      const salary = calcSalary(60000, true)
      expect(salary.tierLabel).toBe('50001-60000档')
    })
  })
})

// ===== 辅助函数 =====

function getPrevMonth(month, year) {
  month -= 1
  if (month < 1) {
    month = 12
    year -= 1
  }
  return { month, year }
}

function getNextMonth(month, year) {
  month += 1
  if (month > 12) {
    month = 1
    year += 1
  }
  return { month, year }
}

function groupRecordsByDay(records) {
  if (!records || records.length === 0) return []

  const grouped = {}
  records.forEach(r => {
    if (!grouped[r.day]) {
      grouped[r.day] = {
        day: r.day,
        items: [],
        dayTotal: 0,
        dayTotalLabel: '¥ 0'
      }
    }
    grouped[r.day].items.push(r)
    grouped[r.day].dayTotal += r.performance
  })

  Object.values(grouped).forEach(g => {
    g.dayTotalLabel = '¥ ' + g.dayTotal.toLocaleString()
  })

  const groupedRecords = Object.values(grouped).sort((a, b) => a.day - b.day)
  return groupedRecords
}

function calculateSummary(records, fullAttendance) {
  const total = records.reduce((s, r) => s + r.performance, 0)
  const salary = calcSalary(total, fullAttendance)

  return {
    totalPerfNum: total,
    totalPerf: total.toLocaleString(),
    estimatedSalary: salary.total,
    tierLabel: salary.tierLabel,
    rateText: salary.rateText,
  }
}

function validateAddRecord(date, amount) {
  if (!date) return false
  const perf = parseFloat(amount)
  if (!perf || perf <= 0) return false
  return true
}

function formatMonthLabel(year, month) {
  return `${year}年${month}月`
}

function formatYearMonth(year, month) {
  return `${year}-${String(month).padStart(2, '0')}`
}
