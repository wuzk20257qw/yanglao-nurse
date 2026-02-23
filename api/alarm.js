import { get, post } from '@/utils/request'

// 获取待处理告警
export function getPendingAlarms(params) {
  return get('/alarm-records', { status: 0, ...params })
}

// 获取告警列表
export function getAlarmList(params) {
  return get('/alarm-records', params)
}

// 获取告警详情
export function getAlarmDetail(id) {
  return get(`/alarm-records/${id}`)
}

// 处理告警
export function handleAlarm(id, data) {
  return post(`/alarm-records/${id}/handle`, data)
}

// 获取未处理告警数量
export function getUnhandledCount() {
  return get('/alarm-records/unhandled-count')
}

// 获取告警历史
export function getAlarmHistory(params) {
  return get('/alarm-records/history', params)
}

// 获取相关健康记录
export function getRelatedHealthRecords(elderId) {
  return get('/alarm-records/related/health', { elderId })
}
