// pages/daily/daily.js
const { calcSalary, fmt } = require('../../utils/salary')

function storageKey(year, month) {
  return `dailyRecords_${year}_${String(month).padStart(2, '0')}`
}

Page({
  data: {
    statusBarHeight: 0,
    year: 0,
    month: 0,
    monthLabel: '',
    records: [],
    totalPerf: '0',
    totalPerfNum: 0,
    estimatedSalary: '0.00',
    tierLabel: '',
    rateText: '0%',
    fullAttendance: false,
    showAdd: false,
    inputDay: '',
    inputPerf: '',
    inputNote: '',
  },

  onLoad() {
    const { statusBarHeight } = wx.getSystemInfoSync()
    const now = new Date()
    this.setData({
      statusBarHeight,
      year: now.getFullYear(),
      month: now.getMonth() + 1,
    })
    this._loadRecords()
  },

  onShow() {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 1 })
    }
  },

  // ===== 月份切换 =====
  prevMonth() {
    let { year, month } = this.data
    month -= 1
    if (month < 1) { month = 12; year -= 1 }
    this.setData({ year, month })
    this._loadRecords()
  },

  nextMonth() {
    let { year, month } = this.data
    month += 1
    if (month > 12) { month = 1; year += 1 }
    this.setData({ year, month })
    this._loadRecords()
  },

  // ===== 数据读写 =====
  _loadRecords() {
    const { year, month } = this.data
    const key = storageKey(year, month)
    const records = wx.getStorageSync(key) || []
    const sorted = records.slice().sort((a, b) => a.day - b.day)
    this.setData({
      monthLabel: `${year}年${month}月`,
      records: sorted,
    })
    this._recalc(sorted)
  },

  _saveRecords(records) {
    const { year, month } = this.data
    wx.setStorageSync(storageKey(year, month), records)
  },

  _recalc(records) {
    const total = records.reduce((s, r) => s + r.performance, 0)
    const result = calcSalary(total, this.data.fullAttendance)
    this.setData({
      totalPerfNum: total,
      totalPerf: total.toLocaleString(),
      estimatedSalary: result.total,
      tierLabel: result.tierLabel,
      rateText: result.rateText,
    })
  },

  // ===== 全勤 =====
  onFullAttendanceChange(e) {
    this.setData({ fullAttendance: e.detail.value }, () => {
      this._recalc(this.data.records)
    })
  },

  // ===== 新增 =====
  onShowAdd() { this.setData({ showAdd: true, inputDay: '', inputPerf: '', inputNote: '' }) },
  onHideAdd() { this.setData({ showAdd: false }) },
  onDayInput(e) { this.setData({ inputDay: e.detail.value }) },
  onPerfInput(e) { this.setData({ inputPerf: e.detail.value }) },
  onNoteInput(e) { this.setData({ inputNote: e.detail.value }) },

  onConfirmAdd() {
    const day = parseInt(this.data.inputDay)
    const perf = parseFloat(this.data.inputPerf)

    if (!day || day < 1 || day > 31) {
      wx.showToast({ title: '请输入有效日期（1-31）', icon: 'none' })
      return
    }
    if (!perf || perf <= 0) {
      wx.showToast({ title: '请输入业绩金额', icon: 'none' })
      return
    }

    const record = {
      id: Date.now(),
      day,
      performance: perf,
      performanceLabel: perf.toLocaleString(),
      note: this.data.inputNote.trim(),
    }

    const records = [record, ...this.data.records].sort((a, b) => a.day - b.day)
    this._saveRecords(records)
    this.setData({ records, showAdd: false })
    this._recalc(records)
  },

  // ===== 删除 =====
  onDelete(e) {
    const { id } = e.currentTarget.dataset
    wx.showModal({
      title: '删除确认',
      content: '确定删除这条记录吗？',
      success: (res) => {
        if (!res.confirm) return
        const records = this.data.records.filter(r => r.id !== id)
        this._saveRecords(records)
        this.setData({ records })
        this._recalc(records)
      }
    })
  },
})
