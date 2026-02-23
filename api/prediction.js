import { get, post } from '@/utils/request'

// 获取预测预警列表
export function getPredictions(params) {
  return get('/predictions', params)
}

// 获取特定老人的预测记录
export function getPredictionRecords(elderId, params) {
  return get(`/predictions/records/${elderId}`, params)
}

// 获取最新预测结果
export function getLatestPrediction(elderId, type) {
  return get(`/predictions/latest/${elderId}/${type}`)
}

// 确认预测结果
export function confirmPrediction(predictionId, data) {
  return post(`/predictions/confirm/${predictionId}`, data)
}

// 获取综合健康评估
export function getHealthAssessment(elderId) {
  return get(`/predictions/assessment/${elderId}`)
}

// 更新健康基线
export function updateHealthBaseline(elderId) {
  return post(`/predictions/baseline/update/${elderId}`)
}

// 获取支持的预测类型
export function getPredictionTypes() {
  return get('/predictions/types')
}
