<template>
  <view class="task-list-container">
    <!-- 日期选择 -->
    <view class="date-selector">
      <view class="date-item" :class="{ active: currentPeriod === 'today' }" @click="changePeriod('today')">
        <text class="label">今日</text>
        <text class="date">{{ todayDate }}</text>
      </view>
      <view class="date-item" :class="{ active: currentPeriod === 'week' }" @click="changePeriod('week')">
        <text class="label">本周</text>
        <text class="date">{{ weekRange }}</text>
      </view>
      <view class="date-item" :class="{ active: currentPeriod === 'month' }" @click="changePeriod('month')">
        <text class="label">本月</text>
        <text class="date">{{ currentMonth }}</text>
      </view>
    </view>

    <!-- 任务统计 -->
    <view class="task-stats">
      <view class="stat-item">
        <text class="value">{{ taskStats.pending }}</text>
        <text class="label">待完成</text>
      </view>
      <view class="stat-item">
        <text class="value">{{ taskStats.inProgress }}</text>
        <text class="label">进行中</text>
      </view>
      <view class="stat-item">
        <text class="value">{{ taskStats.completed }}</text>
        <text class="label">已完成</text>
      </view>
      <view class="stat-item">
        <text class="value">{{ taskStats.overdue }}</text>
        <text class="label">已超时</text>
      </view>
    </view>

    <!-- 任务筛选 -->
    <view class="filter-tabs">
      <u-tabs :list="filterTabs" v-model="currentFilter" @change="handleFilterChange"></u-tabs>
    </view>

    <!-- 任务列表 -->
    <scroll-view scroll-y class="task-scroll">
      <view 
        class="task-card" 
        v-for="task in filteredTasks" 
        :key="task.id"
        :class="getTaskClass(task.status)"
        @click="goToDetail(task.id)"
      >
        <view class="card-header">
          <view class="task-type">
            <text>{{ getTaskIcon(task.type) }}</text>
            <text class="type-name">{{ getTaskTypeName(task.type) }}</text>
          </view>
          <view class="task-status" :class="getStatusClass(task.status)">
            {{ getStatusName(task.status) }}
          </view>
        </view>

        <view class="card-content">
          <view class="elder-info">
            <image :src="task.elder?.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
            <text class="name">{{ task.elder?.name }}</text>
            <text class="bed">{{ task.elder?.bedNumber }}</text>
          </view>
          <view class="task-info">
            <text class="time">⏰ {{ formatTime(task.scheduledTime) }}</text>
            <text class="priority" v-if="task.priority === 'HIGH'">🔴 紧急</text>
          </view>
          <view class="task-desc" v-if="task.remark">{{ task.remark }}</view>
        </view>

        <view class="card-footer">
          <u-button 
            v-if="task.status === 'PENDING'" 
            type="primary" 
            size="small" 
            @click.stop="startTask(task.id)"
          >
            开始执行
          </u-button>
          <u-button 
            v-else-if="task.status === 'IN_PROGRESS'" 
            type="success" 
            size="small" 
            @click.stop="completeTask(task.id)"
          >
            完成任务
          </u-button>
          <text class="arrow">></text>
        </view>
      </view>

      <view class="empty" v-if="filteredTasks.length === 0">
        <text>暂无任务</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onLoad } from 'vue'
import { getNurseTasks, startTask as apiStartTask, completeTask as apiCompleteTask } from '@/api/task'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 参数
const typeFilter = ref('')

// 状态
const taskList = ref([])
const currentPeriod = ref('today')
const currentFilter = ref(0)
const todayDate = ref('')
const weekRange = ref('')
const currentMonth = ref('')

const filterTabs = [
  { name: '全部' },
  { name: '待完成' },
  { name: '进行中' },
  { name: '已完成' }
]

// 任务统计
const taskStats = computed(() => {
  return {
    pending: taskList.value.filter(t => t.status === 'PENDING').length,
    inProgress: taskList.value.filter(t => t.status === 'IN_PROGRESS').length,
    completed: taskList.value.filter(t => t.status === 'COMPLETED').length,
    overdue: taskList.value.filter(t => t.status === 'OVERDUE').length
  }
})

// 筛选后的任务
const filteredTasks = computed(() => {
  let list = [...taskList.value]
  
  // 按状态筛选
  switch (currentFilter.value) {
    case 1:
      list = list.filter(t => t.status === 'PENDING')
      break
    case 2:
      list = list.filter(t => t.status === 'IN_PROGRESS')
      break
    case 3:
      list = list.filter(t => t.status === 'COMPLETED')
      break
  }
  
  // 按类型筛选
  if (typeFilter.value) {
    list = list.filter(t => t.type === typeFilter.value)
  }
  
  // 排序
  list.sort((a, b) => {
    // 未完成的优先
    if (a.status !== 'COMPLETED' && b.status === 'COMPLETED') return -1
    if (a.status === 'COMPLETED' && b.status !== 'COMPLETED') return 1
    // 按时间排序
    return new Date(a.scheduledTime) - new Date(b.scheduledTime)
  })
  
  return list
})

// 加载任务列表
async function loadTasks() {
  try {
    const tasks = await getNurseTasks({
      nurseId: userStore.userInfo.id,
      date: formatDate()
    })
    taskList.value = tasks
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

// 格式化日期
function formatDate() {
  const now = new Date()
  
  todayDate.value = `${now.getMonth() + 1}/${now.getDate()}`
  currentMonth.value = `${now.getMonth() + 1}月`
  
  // 计算本周范围
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() - now.getDay())
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  weekRange.value = `${startOfWeek.getMonth() + 1}/${startOfWeek.getDate()} - ${endOfWeek.getMonth() + 1}/${endOfWeek.getDate()}`
  
  if (currentPeriod.value === 'today') {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  }
  
  // 简化处理，实际应根据period返回日期范围
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// 切换时间周期
function changePeriod(period) {
  currentPeriod.value = period
  loadTasks()
}

// 筛选切换
function handleFilterChange(index) {
  currentFilter.value = index
}

// 获取任务类型名称
function getTaskTypeName(type) {
  const map = {
    'FEEDING': '喂饭',
    'BATHING': '洗澡',
    'TURNING': '翻身',
    'CLEANING': '清洁',
    'CHANGING': '换衣',
    'MEDICATION': '喂药',
    'OTHER': '其他'
  }
  return map[type] || type
}

// 获取任务图标
function getTaskIcon(type) {
  const map = {
    'FEEDING': '🍽️',
    'BATHING': '🛁',
    'TURNING': '🔄',
    'CLEANING': '🧹',
    'CHANGING': '👕',
    'MEDICATION': '💊',
    'OTHER': '📋'
  }
  return map[type] || '📋'
}

// 获取状态名称
function getStatusName(status) {
  const map = {
    'PENDING': '待完成',
    'IN_PROGRESS': '进行中',
    'COMPLETED': '已完成',
    'OVERDUE': '已超时'
  }
  return map[status] || status
}

// 获取状态样式
function getStatusClass(status) {
  const map = {
    'PENDING': 'pending',
    'IN_PROGRESS': 'progress',
    'COMPLETED': 'completed',
    'OVERDUE': 'overdue'
  }
  return map[status] || 'pending'
}

// 获取任务卡片样式
function getTaskClass(status) {
  const map = {
    'PENDING': '',
    'IN_PROGRESS': 'progress',
    'COMPLETED': 'completed',
    'OVERDUE': 'overdue'
  }
  return map[status] || ''
}

// 格式化时间
function formatTime(time) {
  const date = new Date(time)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 开始任务
async function startTask(taskId) {
  try {
    await apiStartTask(taskId)
    uni.showToast({ title: '已开始执行', icon: 'success' })
    loadTasks()
  } catch (error) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

// 完成任务
async function completeTask(taskId) {
  uni.showModal({
    title: '确认完成',
    content: '请填写护理记录',
    editable: true,
    placeholderText: '护理内容描述',
    success: async (res) => {
      if (res.confirm) {
        try {
          await apiCompleteTask(taskId, {
            content: res.content || '已完成护理',
            photos: [],
            remark: ''
          })
          uni.showToast({ title: '已完成', icon: 'success' })
          loadTasks()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

// 跳转详情
function goToDetail(id) {
  uni.navigateTo({
    url: `/pages/task/detail?id=${id}`
  })
}

onLoad((options) => {
  if (options.type) {
    typeFilter.value = options.type
  }
})

onMounted(() => {
  loadTasks()
})
</script>

<style lang="scss" scoped>
.task-list-container {
  height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.date-selector {
  background: #fff;
  padding: 20rpx;
  display: flex;
  gap: 15rpx;
  
  .date-item {
    flex: 1;
    background: #f5f5f5;
    border-radius: 12rpx;
    padding: 20rpx;
    text-align: center;
    
    &.active {
      background: #007AFF;
      color: #fff;
    }
    
    .label {
      display: block;
      font-size: 24rpx;
      margin-bottom: 5rpx;
    }
    
    .date {
      display: block;
      font-size: 26rpx;
      font-weight: bold;
    }
  }
}

.task-stats {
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
    }
    
    .label {
      font-size: 24rpx;
      color: #999;
    }
  }
}

.filter-tabs {
  background: #fff;
  padding: 0 20rpx;
}

.task-scroll {
  flex: 1;
  padding: 20rpx;
}

.task-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  &.completed {
    opacity: 0.6;
  }
  
  &.overdue {
    border-left: 4rpx solid #FF6B6B;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;
    
    .task-type {
      display: flex;
      align-items: center;
      gap: 10rpx;
      
      text:first-child {
        font-size: 32rpx;
      }
      
      .type-name {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
      }
    }
    
    .task-status {
      padding: 6rpx 16rpx;
      border-radius: 20rpx;
      font-size: 22rpx;
      
      &.pending {
        background: #FFF3E0;
        color: #FF9800;
      }
      
      &.progress {
        background: #E3F2FD;
        color: #2196F3;
      }
      
      &.completed {
        background: #E8F5E9;
        color: #4CAF50;
      }
      
      &.overdue {
        background: #FFEBEE;
        color: #F44336;
      }
    }
  }
  
  .card-content {
    margin-bottom: 20rpx;
    
    .elder-info {
      display: flex;
      align-items: center;
      margin-bottom: 15rpx;
      
      image {
        width: 50rpx;
        height: 50rpx;
        border-radius: 50%;
        margin-right: 10rpx;
      }
      
      .name {
        font-size: 28rpx;
        color: #333;
        margin-right: 10rpx;
      }
      
      .bed {
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .task-info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10rpx;
      
      .time {
        font-size: 26rpx;
        color: #666;
      }
      
      .priority {
        font-size: 22rpx;
        color: #FF6B6B;
      }
    }
    
    .task-desc {
      font-size: 24rpx;
      color: #999;
    }
  }
  
  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .arrow {
      color: #ccc;
      font-size: 32rpx;
    }
  }
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}
</style>
