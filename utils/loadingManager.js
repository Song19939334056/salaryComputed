/**
 * 全局 Loading 管理器
 * 处理并发请求时的 loading 显示/隐藏逻辑
 */

class LoadingManager {
  constructor() {
    this.count = 0
    this.timer = null
    this.showLoadingTimer = null
  }

  /**
   * 显示加载动画
   * @param {string} title - 加载提示文本
   */
  show(title = '加载中...') {
    this.count++

    // 防止频闪：延迟显示，避免快速请求不显示 loading
    if (this.showLoadingTimer) {
      clearTimeout(this.showLoadingTimer)
    }

    this.showLoadingTimer = setTimeout(() => {
      wx.showLoading({
        title,
        mask: true
      })
      this.showLoadingTimer = null
    }, 300) // 300ms 后才显示，快速请求不会显示
  }

  /**
   * 隐藏加载动画
   */
  hide() {
    this.count = Math.max(0, this.count - 1)

    if (this.count === 0) {
      // 所有请求都完成了
      if (this.showLoadingTimer) {
        clearTimeout(this.showLoadingTimer)
        this.showLoadingTimer = null
      }

      // 确保 loading 至少显示 300ms，避免闪烁
      if (this.timer) clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        wx.hideLoading()
        this.timer = null
      }, 300)
    }
  }

  /**
   * 重置 loading 状态
   */
  reset() {
    this.count = 0
    if (this.showLoadingTimer) {
      clearTimeout(this.showLoadingTimer)
      this.showLoadingTimer = null
    }
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
    wx.hideLoading()
  }

  /**
   * 获取当前加载计数
   */
  getCount() {
    return this.count
  }
}

const loadingManager = new LoadingManager()

export default loadingManager
