import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAlarmStore = defineStore('alarm', () => {
  // 状态
  const pendingAlarms = ref([])
  const unhandledCount = ref(0)
  const alarmHistory = ref([])

  // 设置待处理告警
  function setPendingAlarms(list) {
    pendingAlarms.value = list
  }

  // 设置未处理数量
  function setUnhandledCount(count) {
    unhandledCount.value = count
    // 设置应用角标
    uni.setTabBarBadge({
      index: 3,
      text: count > 99 ? '99+' : count.toString()
    })
  }

  // 清除角标
  function clearBadge() {
    uni.removeTabBarBadge({
      index: 3
    })
  }

  // 添加新告警
  function addAlarm(alarm) {
    pendingAlarms.value.unshift(alarm)
    unhandledCount.value++
    setUnhandledCount(unhandledCount.value)
  }

  // 标记告警已处理
  function markHandled(alarmId) {
    const index = pendingAlarms.value.findIndex(a => a.id === alarmId)
    if (index !== -1) {
      const alarm = pendingAlarms.value.splice(index, 1)[0]
      alarmHistory.value.unshift(alarm)
      unhandledCount.value--
      if (unhandledCount.value === 0) {
        clearBadge()
      } else {
        setUnhandledCount(unhandledCount.value)
      }
    }
  }

  return {
    pendingAlarms,
    unhandledCount,
    alarmHistory,
    setPendingAlarms,
    setUnhandledCount,
    clearBadge,
    addAlarm,
    markHandled
  }
})
