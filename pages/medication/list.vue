<template>
  <view class="medication-list-container">
    <!-- 日期选择 -->
    <view class="date-header">
      <view class="date-btn" @click="changeDate(-1)">
        <text>&lt;</text>
      </view>
      <view class="date-display">
        <text>{{ currentDate }}</text>
      </view>
      <view class="date-btn" @click="changeDate(1)">
        <text>&gt;</text>
      </view>
    </view>

    <!-- 用药统计 -->
    <view class="medication-stats">
      <view class="stat-item">
        <text class="value">{{ medStats.total }}</text>
        <text class="label">总计</text>
      </view>
      <view class="stat-item">
        <text class="value success">{{ medStats.taken }}</text>
        <text class="label">已服用</text>
      </view>
      <view class="stat-item">
        <text class="value warning">{{ medStats.pending }}</text>
        <text class="label">待服用</text>
      </view>
      <view class="stat-item">
        <text class="value error">{{ medStats.missed }}</text>
        <text class="label">漏服</text>
      </view>
    </view>

    <!-- 老人列表 -->
    <scroll-view scroll-y class="medication-scroll">
      <view class="elder-group" v-for="group in groupedMedications" :key="group.elderId">
        <!-- 老人信息 -->
        <view class="elder-header" @click="goToElderDetail(group.elderId)">
          <image :src="group.elder.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
          <view class="elder-info">
            <text class="name">{{ group.elder.name }}</text>
            <text class="bed">{{ group.elder.bedNumber }}</text>
          </view>
          <view class="progress">
            <text>{{ group.takenCount }}/{{ group.totalCount }}</text>
          </view>
        </view>

        <!-- 用药列表 -->
        <view class="medication-items">
          <view 
            class="medication-item" 
            v-for="med in group.medications" 
            :key="med.id"
            :class="getStatusClass(med.status)"
          >
            <view class="item-left">
              <view class="time">
                <text>{{ formatTime(med.scheduledTime) }}</text>
                <text class="time-type">{{ getTimeType(med.scheduledTime) }}</text>
              </view>
              <view class="med-name">{{ med.drugName }}</view>
              <view class="med-dose">
                <text>{{ med.dose }}</text>
                <text class="route">{{ med.route || '口服' }}</text>
              </view>
            </view>
            <view class="item-right">
              <view class="status-badge" :class="getStatusBadgeClass(med.status)">
                {{ getStatusName(med.status) }}
              </view>
              <u-button 
                v-if="med.status === 'PENDING'" 
                type="primary" 
                size="small" 
                @click.stop="confirmMedication(m)"
              >
                确认
              </u-button>
            </view>
          </view>
        </view>
      </view>

      <view class="empty" v-if="groupedMedications.length === 0">
        <text>今日无用药计划</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getMedicationPlan, confirmMedication as apiConfirmMedication } from '@/api/medication'
import { getMyElders } from '@/api/elder'

// 状态
const medicationList = ref([])
const elderList = ref([])
const currentDate = ref(new Date())

// 按老人分组
const groupedMedications = computed(() => {
  const groups = {}
  
  medicationList.value.forEach(med => {
    const elderId = med.elderId
    if (!groups[elderId]) {
      const elder = elderList.value.find(e => e.id === elderId)
      groups[elderId] = {
        elderId,
        elder: elder || {},
        medications: [],
        takenCount: 0,
        totalCount: 0
      }
    }
    groups[elderId].medications.push(med)
    groups[elderId].totalCount++
    if (med.status === 'TAKEN') {
      groups[elderId].takenCount++
    }
  })
  
  return Object.values(groups).sort((a, b) => {
    return a.elder.bedNumber?.localeCompare(b.elder.bedNumber) || 0
  })
})

// 用药统计
const medStats = computed(() => {
  return {
    total: medicationList.value.length,
    taken: medicationList.value.filter(m => m.status === 'TAKEN').length,
    pending: medicationList.value.filter(m => m.status === 'PENDING').length,
    missed: medicationList.value.filter(m => m.status === 'MISSED').length
  }
})

// 格式化日期
const currentDateStr = computed(() => {
  const d = currentDate.value
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

const displayDate = computed(() => {
  const d = currentDate.value
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  
  if (d.toDateString() === today.toDateString()) {
    return '今日'
  } else if (d.toDateString() === tomorrow.toDateString()) {
    return '明日'
  }
  return `${d.getMonth() + 1}月${d.getDate()}日`
})

// 加载数据
async function loadData() {
  try {
    // 获取老人列表
    const elders = await getMyElders()
    elderList.value = elders

    // 获取用药计划
    const medications = await getMedicationPlan({
      date: currentDateStr.value
    })
    medicationList.value = medications
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

// 切换日期
function changeDate(delta) {
  const newDate = new Date(currentDate.value)
  newDate.setDate(newDate.getDate() + delta)
  currentDate.value = newDate
  loadData()
}

// 获取状态名称
function getStatusName(status) {
  const map = {
    'PENDING': '待服用',
    'TAKEN': '已服用',
    'REFUSED': '拒服',
    'MISSED': '漏服'
  }
  return map[status] || status
}

// 获取状态样式
function getStatusClass(status) {
  return status.toLowerCase()
}

// 获取状态徽章样式
function getStatusBadgeClass(status) {
  const map = {
    'PENDING': 'pending',
    'TAKEN': 'taken',
    'REFUSED': 'refused',
    'MISSED': 'missed'
  }
  return map[status] || 'pending'
}

// 格式化时间
function formatTime(time) {
  const date = new Date(time)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 获取时间类型
function getTimeType(time) {
  const hour = new Date(time).getHours()
  if (hour < 11) return '早'
  if (hour < 14) return '中'
  if (hour < 18) return '晚'
  return '睡前'
}

// 确认用药
async function confirmMedication(med) {
  uni.showModal({
    title: '确认用药',
    content: `确认${med.elder?.name}已服用${med.drugName}？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await apiConfirmMedication({
            medicationRecordId: med.id,
            confirmStatus: 'TAKEN',
            notes: '护理员确认'
          })
          uni.showToast({ title: '已确认', icon: 'success' })
          loadData()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

// 跳转老人详情
function goToElderDetail(elderId) {
  uni.navigateTo({
    url: `/pages/elder/detail?id=${elderId}`
  })
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.medication-list-container {
  height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.date-header {
  background: #fff;
  padding: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .date-btn {
    width: 60rpx;
    height: 60rpx;
    background: #f5f5f5;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    color: #666;
  }
  
  .date-display {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
  }
}

.medication-stats {
  background: #fff;
  padding: 30rpx;
  display: flex;
  justify-content: space-around;
  
  .stat-item {
    text-align: center;
    
    .value {
      display: block;
      font-size: 40rpx;
      font-weight: bold;
      color: #007AFF;
      margin-bottom: 10rpx;
      
      &.success {
        color: #4CAF50;
      }
      
      &.warning {
        color: #FF9800;
      }
      
      &.error {
        color: #FF6B6B;
      }
    }
    
    .label {
      font-size: 24rpx;
      color: #999;
    }
  }
}

.medication-scroll {
  flex: 1;
  padding: 20rpx;
}

.elder-group {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  
  .elder-header {
    display: flex;
    align-items: center;
    padding: 20rpx 30rpx;
    background: #f8f9fa;
    border-bottom: 1rpx solid #f0f0f0;
    
    image {
      width: 60rpx;
      height: 60rpx;
      border-radius: 50%;
      margin-right: 15rpx;
    }
    
    .elder-info {
      flex: 1;
      
      .name {
        display: block;
        font-size: 28rpx;
        color: #333;
        margin-bottom: 5rpx;
      }
      
      .bed {
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .progress {
      font-size: 26rpx;
      font-weight: bold;
      color: #007AFF;
    }
  }
  
  .medication-items {
    padding: 0 20rpx;
  }
  
  .medication-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 25rpx 10rpx;
    border-bottom: 1rpx solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
    
    &.taken {
      opacity: 0.6;
    }
    
    .item-left {
      flex: 1;
      
      .time {
        margin-bottom: 8rpx;
        
        text:first-child {
          font-size: 32rpx;
          font-weight: bold;
          color: #007AFF;
          margin-right: 10rpx;
        }
        
        .time-type {
          font-size: 22rpx;
          color: #999;
        }
      }
      
      .med-name {
        font-size: 28rpx;
        color: #333;
        margin-bottom: 5rpx;
      }
      
      .med-dose {
        font-size: 24rpx;
        color: #666;
        
        .route {
          color: #999;
          margin-left: 15rpx;
        }
      }
    }
    
    .item-right {
      text-align: right;
      
      .status-badge {
        display: inline-block;
        padding: 4rpx 12rpx;
        border-radius: 12rpx;
        font-size: 22rpx;
        margin-bottom: 10rpx;
        
        &.pending {
          background: #FFF3E0;
          color: #FF9800;
        }
        
        &.taken {
          background: #E8F5E9;
          color: #4CAF50;
        }
        
        &.refused {
          background: #FFEBEE;
          color: #F44336;
        }
        
        &.missed {
          background: #F5F5F5;
          color: #999;
        }
      }
    }
  }
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}
</style>
