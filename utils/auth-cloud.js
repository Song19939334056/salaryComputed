/**
 * 微信登录 + 用户管理
 */

import { callCloudFunction } from './request-cloud';

/**
 * 执行微信登录
 */
export async function login() {
  try {
    // 1. 获取微信登录 code
    const loginRes = await wx.login();
    const code = loginRes.code;

    // 2. 调用云函数登录
    const result = await callCloudFunction('login', { code });

    // 3. 保存用户信息到本地存储
    wx.setStorageSync('user', {
      openid: result.openid,
      userId: result.userId,
      nickname: result.nickname,
      avatarUrl: result.avatarUrl
    });

    return result;
  } catch (err) {
    console.error('登录失败:', err);
    wx.showToast({
      title: '登录失败，请重试',
      icon: 'none'
    });
    throw err;
  }
}

/**
 * 获取本地存储的用户信息
 */
export function getUser() {
  return wx.getStorageSync('user');
}

/**
 * 检查是否已登录
 */
export function isLoggedIn() {
  return !!wx.getStorageSync('user');
}

/**
 * 退出登录
 */
export function logout() {
  wx.removeStorageSync('user');
}

/**
 * 自动登录（如未登录）
 */
export async function autoLogin() {
  if (!isLoggedIn()) {
    return await login();
  }
  return getUser();
}
