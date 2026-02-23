import { get, post, put } from '@/utils/request'

// 登录
export function login(data) {
  return post('/auth/login', data)
}

// 手机号验证码登录
export function loginWithSms(data) {
  return post('/auth/login-sms', data)
}

// 获取验证码
export function getSmsCode(phone) {
  return post('/auth/sms-code', { phone })
}

// 获取当前护理员信息
export function getCurrentUser(userId) {
  return get('/nurse/info', { userId })
}

// 更新护理员信息
export function updateNurse(data) {
  return put('/nurse/update', data)
}

// 修改密码
export function changePassword(data) {
  return post('/nurse/change-password', data)
}

// 退出登录
export function logout() {
  return post('/auth/logout')
}
