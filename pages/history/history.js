// pages/history/history.js
const app = getApp()

Page({
  data: {
    historyList: []
  },

  onShow() {
    this.loadHistory()
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadHistory()
    wx.stopPullDownRefresh()
  },

  // 加载历史记录
  loadHistory() {
    const history = app.globalData.salaryHistory || []
    const historyList = history.map(item => {
      const date = new Date(item.date)
      return {
        ...item,
        dateStr: this.formatDate(date),
        timeStr: this.formatTime(date),
        performance: item.performance.toFixed(2),
        bonus: item.bonus.toFixed(2),
        totalSalary: item.totalSalary.toFixed(2)
      }
    })
    
    this.setData({
      historyList
    })
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  },

  // 格式化时间
  formatTime(date) {
    const hour = String(date.getHours()).padStart(2, '0')
    const minute = String(date.getMinutes()).padStart(2, '0')
    return `${hour}:${minute}`
  },

  // 点击记录项
  onItemTap(e) {
    const index = e.currentTarget.dataset.index
    const item = this.data.historyList[index]
    
    let content = `业绩: ${item.performance}\n基本工资: 3300.00\n提点: ${item.commissionRate}%\n提成: +${item.commission}\n奖金: +${item.bonus}`
    
    if (item.isFullAttendance) {
      content += `\n全勤: +300.00`
    }
    
    content += `\n\n合计: ${item.totalSalary}`
    
    wx.showModal({
      title: '记录详情',
      content: content,
      showCancel: true,
      confirmText: '确定',
      cancelText: '关闭'
    })
  },

  // 跳转到计算页面
  goToCalculate() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  },

  // 清空历史记录
  onClearHistory() {
    wx.showModal({
      title: '提示',
      content: '确定要清空所有记录？',
      confirmText: '确定',
      cancelText: '取消',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          app.globalData.salaryHistory = []
          wx.removeStorageSync('salaryHistory')
          this.setData({
            historyList: []
          })
          wx.showToast({
            title: '已清空',
            icon: 'success'
          })
        }
      }
    })
  },

  // 导出记录
  onExport() {
    const { historyList } = this.data
    
    if (historyList.length === 0) {
      wx.showToast({
        title: '没有记录',
        icon: 'none'
      })
      return
    }

    // 生成CSV格式文本
    let csvContent = '日期,时间,业绩,提点,提成,奖金,全勤,合计\n'
    
    historyList.forEach(item => {
      const fullAttendance = item.isFullAttendance ? '300.00' : '0.00'
      csvContent += `${item.dateStr},${item.timeStr},${item.performance},${item.commissionRate}%,${item.commission},${item.bonus},${fullAttendance},${item.totalSalary}\n`
    })

    // 复制到剪贴板
    wx.setClipboardData({
      data: csvContent,
      success: () => {
        wx.showModal({
          title: '导出成功',
          content: '已复制到剪贴板',
          showCancel: false
        })
      }
    })
  }
})
