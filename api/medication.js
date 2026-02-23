import { get, post } from '@/utils/request'

// 获取用药计划
export function getMedicationPlan(params) {
  return get('/medications', params)
}

// 获取今日用药清单
export function getTodayMedication(elderId) {
  return get('/medications/today', { elderId })
}

// 用药确认
export function confirmMedication(data) {
  return post('/medications/confirm', data)
}

// 记录用药
export function recordMedication(data) {
  return post('/medications/record', data)
}

// 获取用药记录
export function getMedicationRecords(params) {
  return get('/medication-records', params)
}

// 获取老人用药记录
export function getElderMedicationRecords(id, params) {
  return get(`/medications/elder/${id}`, params)
}

// 获取用药统计
export function getMedicationStatistics(elderId, date) {
  return get('/medications/statistics', { elderId, date })
}
