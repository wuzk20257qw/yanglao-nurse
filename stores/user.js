import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref(uni.getStorageSync('token') || '')
  const userInfo = ref(uni.getStorageSync('userInfo') || null)
  const isLogin = ref(!!token.value)

  // 登录
  function login(data) {
    token.value = data.token
    userInfo.value = data.userInfo
    isLogin.value = true
    uni.setStorageSync('token', data.token)
    uni.setStorageSync('userInfo', data.userInfo)
  }

  // 登出
  function logout() {
    token.value = ''
    userInfo.value = null
    isLogin.value = false
    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
  }

  // 更新用户信息
  function updateUserInfo(info) {
    userInfo.value = { ...userInfo.value, ...info }
    uni.setStorageSync('userInfo', userInfo.value)
  }

  return {
    token,
    userInfo,
    isLogin,
    login,
    logout,
    updateUserInfo
  }
})
