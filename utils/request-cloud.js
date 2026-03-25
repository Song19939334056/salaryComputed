/**
 * 云函数调用封装
 */

import loadingManager from './loadingManager'

/**
 * 调用云函数
 * @param {string} name - 云函数名
 * @param {object} data - 传入参数
 * @param {object} options - 配置选项
 * @param {boolean} options.showLoading - 是否显示 loading，默认 true
 * @param {string} options.loadingText - loading 提示文本
 */
export function callCloudFunction(name, data = {}, options = {}) {
  const {
    showLoading = true,
    loadingText = '加载中...'
  } = options

  if (showLoading) {
    loadingManager.show(loadingText)
  }

  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name,
      data,
      success: res => {
        if (showLoading) {
          loadingManager.hide()
        }

        if (res.result && res.result.code === 0) {
          resolve(res.result.data)
        } else {
          const errMsg = res.result?.message || '云函数调用失败'
          wx.showToast({
            title: errMsg,
            icon: 'none',
            duration: 2000
          })
          reject(new Error(errMsg))
        }
      },
      fail: err => {
        if (showLoading) {
          loadingManager.hide()
        }

        console.error('云函数调用错误:', err)

        const errMsg = err.errMsg || '网络请求失败，请检查网络设置'
        wx.showToast({
          title: errMsg,
          icon: 'none',
          duration: 2000
        })

        reject(err)
      }
    })
  })
}
