import { get, post } from '@/utils/request'

// 获取负责的老人列表
export function getMyElders(params) {
  return get('/elders/my', params)
}

// 获取老人详情
export function getElderDetail(id) {
  return get(`/elders/${id}`)
}

// 获取老人健康摘要
export function getElderHealthSummary(id, days = 7) {
  return get(`/health-records/elder/${id}/summary`, { days })
}

// 获取老人健康趋势
export function getElderHealthTrend(id, indicator, days = 7) {
  return get('/health-records/trend', { elderId: id, indicator, days })
}

// 获取老人护理记录
export function getElderNursingRecords(id, params) {
  return get(`/nursing-records/elder/${id}`, params)
}

// 获取老人用药记录
export function getElderMedicationRecords(id, params) {
  return get(`/medications/elder/${id}`, params)
}

// 获取老人活动记录
export function getElderActivityRecords(id, params) {
  return get(`/activity-enrollments/elder/${id}`, params)
}

// 获取老人告警记录
export function getElderAlarmRecords(id, params) {
  return get('/alarm-records', { elderId: id, ...params })
}

// 获取老人健康概览
export function getElderHealthOverview(elderId) {
  return get(`/elders/${elderId}/health-overview`)
}

// 搜索老人
export function searchElders(keyword, nurseId) {
  return get('/elders/search', { keyword, nurseId })
}

// 获取护理记录统计
export function getNursingStatistics(elderId) {
  return get(`/elders/${elderId}/nursing-statistics`)
}
