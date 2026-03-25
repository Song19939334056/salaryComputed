// pages/index/index.js
const { calcSalary, fmt } = require('../../utils/salary')

// Ease-out cubic
function easeOut(t) {
  return 1 - Math.pow(1 - t, 3)
}

Page({
  data: {
    performance: '',
    fullAttendance: false,
    showResult: false,
    btnPressed: false,
    displayTotal: '0.00',
    currentRate: '0%',
    result: {},
    resultLeaving: false,
  },

  _animTimer: null,
  _fromTotal: 0,

  onLoad() {
    const { statusBarHeight } = wx.getSystemInfoSync()
    this.setData({ statusBarHeight })
  },

  onShow() {
    if (typeof this.getTabBar === 'function') {
      this.getTabBar().setData({ selected: 0 })
    }
  },

  onPerformanceInput(e) {
    const val = e.detail.value
    this.setData({ performance: val }, () => {
      if (val) {
        this.onCalculate()
      } else {
        if (this._animTimer) clearInterval(this._animTimer)
        this._fromTotal = 0
        this.setData({ resultLeaving: true, displayTotal: '0.00', currentRate: '0%' })
        setTimeout(() => {
          this.setData({ showResult: false, resultLeaving: false, result: {} })
        }, 350)
      }
    })
  },

  onFullAttendanceChange(e) {
    this.setData({ fullAttendance: e.detail.value }, () => {
      if (this.data.showResult) this.onCalculate()
    })
  },

  onShowRules() { this.setData({ showRules: true }) },
  onHideRules() { this.setData({ showRules: false }) },

  onBtnTouchStart() {
    this.setData({ btnPressed: true })
  },

  onBtnTouchEnd() {
    this.setData({ btnPressed: false })
  },

  onCalculate() {
    const perf = parseFloat(this.data.performance)
    if (!perf || perf <= 0) {
      wx.showToast({ title: '请输入业绩金额', icon: 'none' })
      return
    }

    const r = calcSalary(perf, this.data.fullAttendance)

    this.setData({
      showResult: true,
      currentRate: r.tier.rate * 100 + '%',
      result: {
        performance: perf.toLocaleString(),
        rateText: r.rateText,
        commission: r.commission,
        bonus: r.bonus,
        attendance: r.attendance,
        bonusNum: r.bonusNum,
        tierLabel: r.tierLabel,
        total: r.total,
      }
    })

    this._animateTo(r.totalNum)
  },

  _animateTo(target) {
    if (this._animTimer) {
      clearInterval(this._animTimer)
      this._animTimer = null
    }

    const from = this._fromTotal
    const diff = target - from
    const duration = 600 // ms
    const startTime = Date.now()

    if (diff === 0) return

    this._animTimer = setInterval(() => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const current = from + diff * easeOut(progress)

      this.setData({
        displayTotal: fmt(current),
        'result.total': fmt(current)
      })

      if (progress >= 1) {
        clearInterval(this._animTimer)
        this._animTimer = null
        this._fromTotal = target
      }
    }, 16)
  },

  onUnload() {
    if (this._animTimer) clearInterval(this._animTimer)
  }
})
