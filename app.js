// app.js
App({
  onLaunch() {
    // 加载历史记录
    this.loadHistory()
  },

  // 加载历史记录
  loadHistory() {
    const history = wx.getStorageSync('salaryHistory') || []
    this.globalData.salaryHistory = history
  },

  // 全局数据
  globalData: {
    salaryHistory: [] // 薪资计算历史记录
  }
})
