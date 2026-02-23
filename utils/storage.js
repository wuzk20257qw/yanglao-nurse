/**
 * 本地存储工具
 */

const PREFIX = 'eldercare_nurse_'

/**
 * 设置本地存储
 */
export function setStorage(key, value) {
  try {
    const data = JSON.stringify(value)
    uni.setStorageSync(PREFIX + key, data)
    return true
  } catch (e) {
    console.error('设置本地存储失败:', e)
    return false
  }
}

/**
 * 获取本地存储
 */
export function getStorage(key, defaultValue = null) {
  try {
    const data = uni.getStorageSync(PREFIX + key)
    if (data) {
      return JSON.parse(data)
    }
    return defaultValue
  } catch (e) {
    console.error('获取本地存储失败:', e)
    return defaultValue
  }
}

/**
 * 移除本地存储
 */
export function removeStorage(key) {
  try {
    uni.removeStorageSync(PREFIX + key)
    return true
  } catch (e) {
    console.error('移除本地存储失败:', e)
    return false
  }
}

/**
 * 清空所有本地存储
 */
export function clearStorage() {
  try {
    uni.clearStorageSync()
    return true
  } catch (e) {
    console.error('清空本地存储失败:', e)
    return false
  }
}

/**
 * Token操作
 */
export const Token = {
  set(token) {
    return setStorage('token', token)
  },
  get() {
    return getStorage('token')
  },
  remove() {
    return removeStorage('token')
  }
}

/**
 * 用户信息操作
 */
export const UserInfo = {
  set(userInfo) {
    return setStorage('userInfo', userInfo)
  },
  get() {
    return getStorage('userInfo')
  },
  remove() {
    return removeStorage('userInfo')
  }
}

/**
 * 护理员ID操作
 */
export const NurseId = {
  set(id) {
    return setStorage('nurseId', id)
  },
  get() {
    return getStorage('nurseId')
  },
  remove() {
    return removeStorage('nurseId')
  }
}

/**
 * 系统设置操作
 */
export const Settings = {
  set(settings) {
    return setStorage('settings', settings)
  },
  get() {
    return getStorage('settings', {
      theme: 'light',
      language: 'zh-CN',
      notification: true
    })
  },
  update(key, value) {
    const settings = this.get()
    settings[key] = value
    return this.set(settings)
  }
}
