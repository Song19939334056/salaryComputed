// pages/profile/profile.js

Page({
  // 关于
  handleAbout() {
    wx.showModal({
      title: '关于',
      content: '珩逸教育薪资计算系统\n版本: 1.0.0\n\n简单易用的薪资计算工具',
      showCancel: false
    })
  },

  // 计算公式
  handleFormula() {
    wx.showModal({
      title: '计算规则',
      content: '总工资 = 3300（底薪）+（业绩 × 提点）+ 奖金 + 全勤\n\n业绩区间提点：\n• 0-1万：提点5%，奖金0\n• 1万-2万：提点8%，奖金200\n• 2万-3万：提点10%，奖金500\n• 3万-5万：提点12%，奖金800\n• 5万以上：提点15%，奖金1200\n\n• 全勤：勾选后加300元',
      showCancel: false,
      confirmText: '知道了'
    })
  }
})
