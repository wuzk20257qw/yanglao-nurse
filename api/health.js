import { get, post, put, del } from '@/utils/request'

// 获取健康记录列表
export function getHealthRecords(params) {
  return get('/health-records', params)
}

// 获取健康记录详情
export function getHealthRecordDetail(id) {
  return get(`/health-records/${id}`)
}

// 创建健康记录
export function createHealthRecord(data) {
  return post('/health-records', data)
}

// 更新健康记录
export function updateHealthRecord(id, data) {
  return put(`/health-records/${id}`, data)
}

// 删除健康记录
export function deleteHealthRecord(id) {
  return del(`/health-records/${id}`)
}

// 护理员录入生命体征
export function inputVitalSigns(data) {
  return post('/nurse/health-record', data)
}

// 批量录入健康记录
export function batchCreateHealthRecords(data) {
  return post('/nurse/health-record/batch', data)
}

// 获取今日健康记录
export function getTodayHealthRecords(elderId) {
  return get('/nurse/health-record/today', { elderId })
}

// 获取相关护理记录
export function getRelatedNursingRecords(elderId, startDate, endDate) {
  return get('/health-records/related/nursing', { elderId, startDate, endDate })
}
