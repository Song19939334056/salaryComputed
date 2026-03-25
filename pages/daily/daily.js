// pages/daily/daily.js
import { callCloudFunction } from '../../utils/request-cloud'
const { calcSalary } = require('../../utils/salary')

Page({
  data: {
    statusBarHeight: 0,
    year: 0,
    month: 0,
    monthLabel: '',
    records: [],
    groupedRecords: [],
    totalPerf: '0',
    totalPerfNum: 0,
    estimatedSalary: '0.00',
    tierLabel: '',
    rateText: '0%',
    fullAttendance: true,
    showAdd: false,
    today: '',
    inputDate: '',
    inputPerf: '',
    showRefund: false,
    refundDate: '',
    refundAmount: '',
    showDeleteConfirm: false,
    deleteId: '',
    addLeaving: false,
    refundLeaving: false,
    deleteLeaving: false,
  },

  onLoad() {
    const { statusBarHeight } = wx.getSystemInfoSync()
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    this.setData({
      statusBarHeight,
      today,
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
    const now = new Date()
    const currentYear = now.getFullYear()
    const currentMonth = now.getMonth() + 1
    if (year === currentYear && month >= currentMonth) return
    month += 1
    if (month > 12) { month = 1; year += 1 }
    this.setData({ year, month })
    this._loadRecords()
  },

  // ===== 数据读写 =====
  async _loadRecords() {
    try {
      const { year, month } = this.data
      const yearMonth = `${year}-${String(month).padStart(2, '0')}`

      // 调用云函数获取记录
      const result = await callCloudFunction('getRecords', { yearMonth }, {
        showLoading: true,
        loadingText: '加载数据中...'
      })

      const records = result.records || []
      const sorted = records.slice().sort((a, b) => a.day - b.day)

      this.setData({
        monthLabel: `${year}年${month}月`,
        records: sorted,
        fullAttendance: result.fullAttendance || false
      })

      this._recalc(sorted)
    } catch (err) {
      console.error('加载记录失败:', err)
    }
  },

  _saveRecords(records) {
    // 改为调用云函数保存（通过 addRecord 实现）
    // 此方法已由 onConfirmAdd 中的云函数调用替代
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
    this._groupRecordsByDay(records)
  },

  _groupRecordsByDay(records) {
    const grouped = {}
    records.forEach(r => {
      if (!grouped[r.day]) {
        grouped[r.day] = { day: r.day, items: [], dayTotal: 0, dayTotalLabel: '¥ 0' }
      }
      grouped[r.day].items.push(r)
      grouped[r.day].dayTotal += r.performance
    })
    Object.values(grouped).forEach(g => {
      g.dayTotalLabel = '¥ ' + g.dayTotal.toLocaleString()
    })
    const groupedRecords = Object.values(grouped).sort((a, b) => a.day - b.day)
    this.setData({ groupedRecords })
  },

  // ===== 全勤 =====
  async onFullAttendanceChange(e) {
    const fullAttendance = e.detail.value
    const { year, month } = this.data
    const yearMonth = `${year}-${String(month).padStart(2, '0')}`

    try {
      // 调用云函数设置全勤
      await callCloudFunction('setFullAttendance', {
        yearMonth: yearMonth,
        fullAttendance: fullAttendance
      }, {
        showLoading: true,
        loadingText: '更新中...'
      })

      this.setData({ fullAttendance }, () => {
        this._recalc(this.data.records)
      })

      wx.showToast({
        title: '更新成功',
        icon: 'success',
        duration: 1500
      })
    } catch (err) {
      console.error('设置全勤失败:', err)
      // 恢复之前的状态
      this.setData({ fullAttendance: !fullAttendance })
    }
  },

  // ===== 新增 =====
  onShowAdd() { this.setData({ showAdd: true, addLeaving: false, inputDate: this.data.today, inputPerf: '' }) },
  onHideAdd() {
    this.setData({ addLeaving: true })
    setTimeout(() => { this.setData({ showAdd: false, addLeaving: false }) }, 260)
  },
  onShowRefund() { this.setData({ showRefund: true, refundLeaving: false, refundDate: this.data.today, refundAmount: '' }) },
  onHideRefund() {
    this.setData({ refundLeaving: true })
    setTimeout(() => { this.setData({ showRefund: false, refundLeaving: false }) }, 260)
  },
  noop() {},
  onDayChange(e) { this.setData({ inputDate: e.detail.value }) },
  onPerfInput(e) { this.setData({ inputPerf: e.detail.value }) },
  onRefundDateChange(e) { this.setData({ refundDate: e.detail.value }) },
  onRefundAmountInput(e) { this.setData({ refundAmount: e.detail.value }) },

  async onConfirmAdd() {
    const { inputDate } = this.data
    const perf = parseFloat(this.data.inputPerf)

    if (!inputDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' })
      return
    }
    if (!perf || perf <= 0) {
      wx.showToast({ title: '请输入业绩金额', icon: 'none' })
      return
    }

    try {
      // 调用云函数添加记录
      await callCloudFunction('addRecord', {
        recordDate: inputDate,
        amount: perf,
        type: 1  // 1=新增
      }, {
        showLoading: true,
        loadingText: '保存中...'
      })

      wx.showToast({ title: '添加成功', icon: 'success', duration: 1500 })
      this.setData({ showAdd: false })
      this._loadRecords()
    } catch (err) {
      console.error('添加记录失败:', err)
    }
  },

  async onConfirmRefund() {
    const { refundDate, refundAmount } = this.data
    const amount = parseFloat(refundAmount)

    if (!refundDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' })
      return
    }
    if (!amount || amount <= 0) {
      wx.showToast({ title: '请输入退款金额', icon: 'none' })
      return
    }

    try {
      // 调用云函数添加退款记录（amount 为负数）
      await callCloudFunction('addRecord', {
        recordDate: refundDate,
        amount: -amount,  // 负数表示退款
        type: 2  // 2=退款
      }, {
        showLoading: true,
        loadingText: '处理中...'
      })

      wx.showToast({ title: '退款成功', icon: 'success', duration: 1500 })
      this.setData({ showRefund: false })
      this._loadRecords()
    } catch (err) {
      console.error('退款失败:', err)
    }
  },

  // ===== 删除 =====
  onDelete(e) {
    const { id } = e.currentTarget.dataset
    this.setData({ showDeleteConfirm: true, deleteId: id })
  },

  onHideDelete() {
    this.setData({ deleteLeaving: true })
    setTimeout(() => { this.setData({ showDeleteConfirm: false, deleteLeaving: false, deleteId: '' }) }, 220)
  },

  async onConfirmDelete() {
    try {
      await callCloudFunction('deleteRecord', { recordId: this.data.deleteId }, {
        showLoading: true,
        loadingText: '删除中...'
      })
      this.setData({ showDeleteConfirm: false, deleteId: '' })
      wx.showToast({ title: '删除成功', icon: 'success', duration: 1500 })
      this._loadRecords()
    } catch (err) {
      console.error('删除失败:', err)
    }
  },
})
