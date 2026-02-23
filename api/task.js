import { get, post } from '@/utils/request'

// 获取护理任务列表
export function getNurseTasks(params) {
  return get('/nurse/tasks', params)
}

// 开始任务
export function startTask(taskId) {
  return post(`/nurse/tasks/${taskId}/start`)
}

// 完成任务
export function completeTask(taskId, data) {
  return post(`/nurse/tasks/${taskId}/complete`, data)
}

// 获取任务详情
export function getTaskDetail(taskId) {
  return get(`/nurse/tasks/${taskId}`)
}

// 获取护理计划
export function getNursingPlan(elderId) {
  return get(`/nursing-records/plan/${elderId}`)
}

// 获取今日任务
export function getTodayTasks(nurseId) {
  return get('/nurse/tasks/today', { nurseId })
}

// 获取任务统计
export function getTaskStatistics(nurseId, date) {
  return get('/nurse/tasks/statistics', { nurseId, date })
}
