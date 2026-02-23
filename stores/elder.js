import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useElderStore = defineStore('elder', () => {
  // 状态
  const elderList = ref([])
  const currentElder = ref(null)
  const selectedElderId = ref(null)

  // 设置老人列表
  function setElderList(list) {
    elderList.value = list
  }

  // 设置当前老人
  function setCurrentElder(elder) {
    currentElder.value = elder
    if (elder) {
      selectedElderId.value = elder.id
      uni.setStorageSync('currentElder', elder)
    }
  }

  // 从本地存储恢复
  function restoreElder() {
    const elder = uni.getStorageSync('currentElder')
    if (elder) {
      currentElder.value = elder
      selectedElderId.value = elder.id
    }
  }

  // 添加或更新老人
  function upsertElder(elder) {
    const index = elderList.value.findIndex(e => e.id === elder.id)
    if (index !== -1) {
      elderList.value[index] = elder
    } else {
      elderList.value.push(elder)
    }
  }

  return {
    elderList,
    currentElder,
    selectedElderId,
    setElderList,
    setCurrentElder,
    restoreElder,
    upsertElder
  }
})
