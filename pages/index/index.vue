<template>
  <view class="index-container">
    <!-- 顶部告警提示 -->
    <view class="alarm-banner" v-if="unhandledCount > 0" @click="goToAlarm">
      <view class="alarm-icon">🔴</view>
      <view class="alarm-text">
        <text>{{ unhandledCount }}条紧急告警待处理</text>
      </view>
      <view class="alarm-action">
        <text class="arrow">></text>
      </view>
    </view>

    <!-- 今日统计 -->
    <view class="stats-card">
      <view class="stats-header">
        <text class="title">今日统计</text>
        <text class="date">{{ todayDate }}</text>
      </view>
      <view class="stats-grid">
        <view class="stat-item">
          <text class="stat-value">{{ todayStats.taskCount }}</text>
          <text class="stat-label">护理任务</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ todayStats.nursingCount }}</text>
          <text class="stat-label">已完成</text>
        </view>
        <view class="stat-item">
          <text class="stat-value alarm">{{ todayStats.alarmCount }}</text>
          <text class="stat-label">告警处理</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ todayStats.responseTime }}</text>
          <text class="stat-label">平均响应</text>
        </view>
      </view>
    </view>

    <!-- 今日任务 -->
    <view class="task-card">
      <view class="card-header">
        <text class="title">今日任务</text>
        <text class="more" @click="goToTask">查看全部 ></text>
      </view>
      <view class="task-types">
        <view class="task-type" v-for="task in taskTypes" :key="task.type" @click="filterTask(task.type)">
          <view class="task-icon" :style="{ background: task.color }">
            <text>{{ task.icon }}</text>
          </view>
          <text class="task-count">{{ task.count }}</text>
          <text class="task-name">{{ task.name }}</text>
        </view>
      </view>
      <view class="task-progress">
        <text>待完成 {{ pendingTaskCount }} / {{ totalTaskCount }}</text>
        <u-line-progress :percentage="taskProgress" active-color="#007AFF"></u-line-progress>
      </view>
    </view>

    <!-- 负责老人 -->
    <view class="elder-card">
      <view class="card-header">
        <text class="title">负责老人（{{ elderList.length }}人）</text>
        <text class="more" @click="goToElder">查看全部 ></text>
      </view>
      <scroll-view scroll-x class="elder-scroll">
        <view class="elder-list">
          <view
            class="elder-item"
            v-for="elder in elderList"
            :key="elder.id"
            @click="goToElderDetail(elder.id)"
          >
            <view class="elder-avatar">
              <image :src="elder.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
              <view class="alarm-badge" v-if="elder.alarmCount > 0">
                <text>{{ elder.alarmCount }}</text>
              </view>
            </view>
            <text class="elder-name">{{ elder.name }}</text>
            <text class="elder-bed">{{ elder.bedNumber }}</text>
            <view class="elder-status" :class="elder.status === 'ACTIVE' ? 'active' : 'inactive'">
              <text>{{ elder.status === 'ACTIVE' ? '在院' : '出院' }}</text>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 快捷入口 -->
    <view class="quick-actions">
      <view class="action-item" @click="goToHealthInput">
        <view class="action-icon health">
          <text>🩺</text>
        </view>
        <text>录入数据</text>
      </view>
      <view class="action-item" @click="goToMedication">
        <view class="action-icon medication">
          <text>💊</text>
        </view>
        <text>用药提醒</text>
      </view>
      <view class="action-item" @click="goToPrediction">
        <view class="action-icon prediction">
          <text>📊</text>
        </view>
        <text>预测预警</text>
      </view>
      <view class="action-item" @click="goToHandover">
        <view class="action-icon handover">
          <text>📝</text>
        </view>
        <text>交接班</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getMyElders } from '@/api/elder'
import { getPendingAlarms, getUnhandledCount } from '@/api/alarm'
import { getNurseTasks } from '@/api/task'
import { useUserStore } from '@/stores/user'
import { useAlarmStore } from '@/stores/alarm'

const userStore = useUserStore()
const alarmStore = useAlarmStore()

// 状态
const unhandledCount = ref(0)
const elderList = ref([])
const taskList = ref([])
const todayStats = ref({
  taskCount: 0,
  nursingCount: 0,
  alarmCount: 0,
  responseTime: '2分钟'
})

// 计算属性
const todayDate = computed(() => {
  const date = new Date()
  return `${date.getMonth() + 1}月${date.getDate()}日`
})

const pendingTaskCount = computed(() => taskList.value.filter(t => t.status === 'PENDING').length)
const totalTaskCount = computed(() => taskList.value.length)
const taskProgress = computed(() => {
  if (totalTaskCount.value === 0) return 0
  return Math.round(((totalTaskCount.value - pendingTaskCount.value) / totalTaskCount.value) * 100)
})

const taskTypes = computed(() => [
  { type: 'FEEDING', name: '喂饭', icon: '🍽️', count: taskList.value.filter(t => t.type === 'FEEDING' && t.status === 'PENDING').length, color: '#FF6B6B' },
  { type: 'BATHING', name: '洗澡', icon: '🛁', count: taskList.value.filter(t => t.type === 'BATHING' && t.status === 'PENDING').length, color: '#4ECDC4' },
  { type: 'TURNING', name: '翻身', icon: '🔄', count: taskList.value.filter(t => t.type === 'TURNING' && t.status === 'PENDING').length, color: '#45B7D1' },
  { type: 'MEDICATION', name: '用药', icon: '💊', count: taskList.value.filter(t => t.type === 'MEDICATION' && t.status === 'PENDING').length, color: '#96CEB4' }
])

// 加载数据
async function loadData() {
  try {
    // 获取未处理告警数量
    const count = await getUnhandledCount()
    unhandledCount.value = count
    alarmStore.setUnhandledCount(count)

    // 获取负责的老人列表
    const elders = await getMyElders({ nurseId: userStore.userInfo.id })
    elderList.value = elders

    // 获取今日任务
    const tasks = await getNurseTasks({
      nurseId: userStore.userInfo.id,
      date: formatDate(new Date())
    })
    taskList.value = tasks
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

// 格式化日期
function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 跳转方法
function goToAlarm() {
  uni.switchTab({
    url: '/pages/alarm/list'
  })
}

function goToTask() {
  uni.switchTab({
    url: '/pages/task/list'
  })
}

function goToElder() {
  uni.switchTab({
    url: '/pages/elder/list'
  })
}

function goToElderDetail(id) {
  uni.navigateTo({
    url: `/pages/elder/detail?id=${id}`
  })
}

function filterTask(type) {
  uni.navigateTo({
    url: `/pages/task/list?type=${type}`
  })
}

function goToHealthInput() {
  uni.navigateTo({
    url: '/pages/health/input'
  })
}

function goToMedication() {
  uni.navigateTo({
    url: '/pages/medication/list'
  })
}

function goToPrediction() {
  uni.navigateTo({
    url: '/pages/prediction/list'
  })
}

function goToHandover() {
  uni.navigateTo({
    url: '/pages/shift/handover'
  })
}

// 下拉刷新
onPullDownRefresh(() => {
  loadData().finally(() => {
    uni.stopPullDownRefresh()
  })
})

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.index-container {
  padding: 20rpx;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.alarm-banner {
  background: linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%);
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  
  .alarm-icon {
    font-size: 40rpx;
    margin-right: 20rpx;
  }
  
  .alarm-text {
    flex: 1;
    color: #fff;
    font-size: 30rpx;
    font-weight: bold;
  }
  
  .arrow {
    color: #fff;
    font-size: 40rpx;
  }
}

.stats-card,
.task-card,
.elder-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  
  .title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
  }
  
  .more {
    font-size: 26rpx;
    color: #007AFF;
  }
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
  
  .title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
  }
  
  .date {
    font-size: 26rpx;
    color: #999;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
  
  .stat-item {
    text-align: center;
    
    .stat-value {
      display: block;
      font-size: 40rpx;
      font-weight: bold;
      color: #007AFF;
      margin-bottom: 10rpx;
      
      &.alarm {
        color: #FF6B6B;
      }
    }
    
    .stat-label {
      font-size: 24rpx;
      color: #999;
    }
  }
}

.task-types {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
  margin-bottom: 30rpx;
  
  .task-type {
    text-align: center;
    
    .task-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 10rpx;
      font-size: 36rpx;
    }
    
    .task-count {
      display: block;
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 5rpx;
    }
    
    .task-name {
      font-size: 24rpx;
      color: #999;
    }
  }
}

.task-progress {
  text {
    display: block;
    font-size: 24rpx;
    color: #999;
    margin-bottom: 10rpx;
  }
}

.elder-scroll {
  white-space: nowrap;
}

.elder-list {
  display: inline-flex;
  gap: 20rpx;
}

.elder-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  width: 140rpx;
  
  .elder-avatar {
    position: relative;
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    overflow: hidden;
    margin-bottom: 10rpx;
    
    image {
      width: 100%;
      height: 100%;
    }
    
    .alarm-badge {
      position: absolute;
      top: 0;
      right: 0;
      background: #FF6B6B;
      color: #fff;
      font-size: 20rpx;
      padding: 2rpx 8rpx;
      border-radius: 20rpx;
      min-width: 28rpx;
      text-align: center;
    }
  }
  
  .elder-name {
    font-size: 26rpx;
    color: #333;
    margin-bottom: 5rpx;
  }
  
  .elder-bed {
    font-size: 22rpx;
    color: #999;
    margin-bottom: 5rpx;
  }
  
  .elder-status {
    font-size: 20rpx;
    padding: 2rpx 12rpx;
    border-radius: 20rpx;
    
    &.active {
      background: #E8F5E9;
      color: #4CAF50;
    }
    
    &.inactive {
      background: #F5F5F5;
      color: #999;
    }
  }
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
  margin-top: 20rpx;
  
  .action-item {
    background: #fff;
    border-radius: 16rpx;
    padding: 30rpx 20rpx;
    text-align: center;
    
    .action-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 15rpx;
      font-size: 36rpx;
      
      &.health {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
      
      &.medication {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }
      
      &.prediction {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }
      
      &.handover {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }
    }
    
    text {
      font-size: 24rpx;
      color: #666;
    }
  }
}
</style>
