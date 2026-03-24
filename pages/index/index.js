// pages/salary/salary.js

const BASE_SALARY = 3300
const FULL_ATTENDANCE_BONUS = 300

// 来源：珩逸教育薪资表
// 60001+ 档奖金以 4200 为基准，每增加 10000 业绩奖金 +1000（以此类推，上不设置）
// 注：原表 40001 档预计薪资 16100 与 3300+10400+2200=15900 相差 200，疑为表格笔误，
//     此处以奖金列 2200 为准，实际合计为 15900。
const TIERS = [
  { min: 0,     max: 8001,     rate: 0.05,  bonus: 0,    label: '0-8000档' },
  { min: 8001,  max: 17001,    rate: 0.10,  bonus: 0,    label: '8001-17000档' },
  { min: 17001, max: 24001,    rate: 0.15,  bonus: 0,    label: '17001-24000档' },
  { min: 24001, max: 32001,    rate: 0.20,  bonus: 700,  label: '24001-32000档' },
  { min: 32001, max: 40001,    rate: 0.24,  bonus: 1500, label: '32001-40000档' },
  { min: 40001, max: 50001,    rate: 0.26,  bonus: 2200, label: '40001-50000档' },
  { min: 50001, max: 60001,    rate: 0.28,  bonus: 3200, label: '50001-60000档' },
  { min: 60001, max: Infinity, rate: 0.30,  bonus: null, label: '60001+档' },
]

function getTier(perf) {
  return TIERS.find(t => perf >= t.min && perf < t.max) || TIERS[0]
}

// 60001+ 档奖金：4200 基准 + 每满 10000 增加 1000
function getTierBonus(tier, perf) {
  if (tier.bonus !== null) return tier.bonus
  return 4200 + Math.floor((perf - 60001) / 10000) * 1000
}

// 60001+ 档动态 label
function getTierLabel(tier, perf) {
  if (tier.bonus !== null) return tier.label
  const base = Math.floor((perf - 60001) / 10000) * 10000 + 60001
  return `${(base / 10000).toFixed(0)}-${((base + 10000) / 10000).toFixed(0)}万档`
}

function fmt(num) {
  return num.toFixed(2)
}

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

    const tier = getTier(perf)
    const commission = perf * tier.rate
    const bonus = getTierBonus(tier, perf)
    const tierLabel = getTierLabel(tier, perf)
    const attendance = this.data.fullAttendance ? FULL_ATTENDANCE_BONUS : 0
    const total = BASE_SALARY + commission + bonus + attendance

    // Update all fields except animated ones immediately
    this.setData({
      showResult: true,
      currentRate: (tier.rate * 100).toFixed(1) + '%',
      result: {
        performance: perf.toLocaleString(),
        rateText: (tier.rate * 100).toFixed(0) + '%',
        commission: fmt(commission),
        bonus: fmt(bonus),
        attendance: fmt(attendance),
        bonusNum: bonus,
        tierLabel: tierLabel,
        total: fmt(total)
      }
    })

    // Animate displayTotal and result.total from previous value to new value
    this._animateTo(total)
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
