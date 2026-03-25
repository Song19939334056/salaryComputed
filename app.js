// app.js
import { autoLogin } from './utils/auth-cloud';

App({
  onLaunch() {
    // 初始化微信云开发
    wx.cloud.init({
      env: 'cloud1-6g49v3hg9fe5912d' // TODO: 替换为你的云环境 ID
    });

    // 自动登录
    this.initLogin();
  },

  // 初始化登录
  async initLogin() {
    try {
      const user = await autoLogin();
      this.globalData.user = user;
    } catch (err) {
      console.error('自动登录失败:', err);
      // 导航到登录页面（如需要）
      // wx.navigateTo({ url: '/pages/login/login' });
    }
  },

  // 全局数据
  globalData: {
    user: null
  }
})

