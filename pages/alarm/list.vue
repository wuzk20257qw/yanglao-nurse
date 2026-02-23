<template>
  <view class="alarm-list-container">
    <!-- 顶部统计 -->
    <view class="header-stats">
      <view class="stat-item critical">
        <text class="count">{{ alarmStats.critical }}</text>
        <text class="label">紧急</text>
      </view>
      <view class="stat-item important">
        <text class="count">{{ alarmStats.important }}</text>
        <text class="label">重要</text>
      </view>
      <view class="stat-item normal">
        <text class="count">{{ alarmStats.normal }}</text>
        <text class="label">一般</text>
      </view>
      <view class="stat-item total">
        <text class="count">{{ alarmStats.total }}</text>
        <text class="label">总计</text>
      </view>
    </view>

    <!-- 告警列表 -->
    <scroll-view scroll-y class="alarm-scroll" @scrolltolower="loadMore">
      <view 
        class="alarm-card" 
        v-for="alarm in alarmList" 
        :key="alarm.id"
        :class="getAlarmClass(alarm.level)"
        @click="goToDetail(alarm.id)"
      >
        <view class="card-header">
          <view class="alarm-info">
            <text class="alarm-type">{{ getAlarmTypeName(alarm.alarmType) }}</text>
            <text class="alarm-time">{{ formatTime(alarm.alarmTime) }}</text>
          </view>
          <view class="alarm-level" :class="getLevelClass(alarm.level)">
            {{ getLevelName(alarm.level) }}
          </view>
        </view>
        
        <view class="card-content">
          <view class="elder-info">
            <image :src="alarm.elder?.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
            <text class="elder-name">{{ alarm.elder?.name }}</text>
            <text class="elder-bed">{{ alarm.elder?.bedNumber }}</text>
          </view>
          <view class="alarm-desc">{{ alarm.content }}</view>
          <view class="location" v-if="alarm.location">
            <text>📍 {{ alarm.location }}</text>
          </view>
        </view>
        
        <view class="card-footer">
          <text class="status" :class="alarm.status === 0 ? 'pending' : 'handled'">
            {{ alarm.status === 0 ? '待处理' : '已处理' }}
          </text>
          <text class="arrow">></text>
        </view>
      </view>
      
      <view class="loading" v-if="loading">
        <text>加载中...</text>
      </view>
      
      <view class="empty" v-if="alarmList.length === 0 && !loading">
        <text>暂无告警</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onPullDownRefresh } from 'vue'
import { getAlarmList, getPendingAlarms } from '@/api/alarm'

// 状态
const alarmList = ref([])
const loading = ref(false)
const page = ref(1)
const pageSize = 20
const hasMore = ref(true)

// 告警统计
const alarmStats = computed(() => {
  const critical = alarmList.value.filter(a => a.level >= 3).length
  const important = alarmList.value.filter(a => a.level === 2).length
  const normal = alarmList.value.filter(a => a.level === 1).length
  return {
    critical,
    important,
    normal,
    total: alarmList.value.length
  }
})

// 加载告警列表
async function loadAlarms(isRefresh = false) {
  if (loading.value) return
  if (!hasMore.value && !isRefresh) return

  loading.value = true
  
  try {
    const currentPage = isRefresh ? 1 : page.value
    const result = await getAlarmList({
      page: currentPage - 1,
      size: pageSize
    })
    
    if (isRefresh) {
      alarmList.value = result.content
      page.value = 1
    } else {
      alarmList.value.push(...result.content)
    }
    
    hasMore.value = result.content.length === pageSize
    if (!isRefresh) page.value++
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

// 加载更多
function loadMore() {
  loadAlarms()
}

// 下拉刷新
onPullDownRefresh(() => {
  loadAlarms(true).finally(() => {
    uni.stopPullDownRefresh()
  })
})

// 获取告警类型名称
function getAlarmTypeName(type) {
  const map = {
    'SOS': 'SOS求助',
    'FALL': '跌倒告警',
    'VITAL_ABNORMAL': '生命体征异常',
    'MEDICATION': '用药异常',
    'DEVICE_OFFLINE': '设备离线',
    'PREDICTION': '预测预警'
  }
  return map[type] || type
}

// 获取级别名称
function getLevelName(level) {
  if (level >= 3) return '紧急'
  if (level === 2) return '重要'
  return '一般'
}

// 获取级别样式
function getLevelClass(level) {
  if (level >= 3) return 'critical'
  if (level === 2) return 'important'
  return 'normal'
}

// 获取告警卡片样式
function getAlarmClass(level) {
  if (level >= 3) return 'critical'
  if (level === 2) return 'important'
  return 'normal'
}

// 格式化时间
function formatTime(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 跳转详情
function goToDetail(id) {
  uni.navigateTo({
    url: `/pages/alarm/detail?id=${id}`
  })
}

onMounted(() => {
  loadAlarms()
})
</script>

<style lang="scss" scoped>
.alarm-list-container {
  height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.header-stats {
  background: #fff;
  padding: 30rpx;
  display: flex;
  justify-content: space-around;
  
  .stat-item {
    text-align: center;
    
    .count {
      display: block;
      font-size: 48rpx;
      font-weight: bold;
      margin-bottom: 10rpx;
    }
    
    .label {
      font-size: 24rpx;
      color: #999;
    }
    
    &.critical .count {
      color: #FF6B6B;
    }
    
    &.important .count {
      color: #FF9800;
    }
    
    &.normal .count {
      color: #4CAF50;
    }
    
    &.total .count {
      color: #007AFF;
    }
  }
}

.alarm-scroll {
  flex: 1;
  padding: 20rpx;
}

.alarm-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  border-left: 8rpx solid #4CAF50;
  
  &.critical {
    border-left-color: #FF6B6B;
  }
  
  &.important {
    border-left-color: #FF9800;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;
    
    .alarm-info {
      flex: 1;
      
      .alarm-type {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
        margin-right: 15rpx;
      }
      
      .alarm-time {
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .alarm-level {
      padding: 6rpx 20rpx;
      border-radius: 20rpx;
      font-size: 24rpx;
      
      &.critical {
        background: #FFEBEE;
        color: #F44336;
      }
      
      &.important {
        background: #FFF3E0;
        color: #FF9800;
      }
      
      &.normal {
        background: #E8F5E9;
        color: #4CAF50;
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
        width: 60rpx;
        height: 60rpx;
        border-radius: 50%;
        margin-right: 15rpx;
      }
      
      .elder-name {
        font-size: 28rpx;
        color: #333;
        margin-right: 15rpx;
      }
      
      .elder-bed {
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .alarm-desc {
      font-size: 28rpx;
      color: #666;
      margin-bottom: 10rpx;
    }
    
    .location {
      font-size: 24rpx;
      color: #999;
    }
  }
  
  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .status {
      font-size: 24rpx;
      padding: 4rpx 16rpx;
      border-radius: 20rpx;
      
      &.pending {
        background: #FFEBEE;
        color: #F44336;
      }
      
      &.handled {
        background: #E8F5E9;
        color: #4CAF50;
      }
    }
    
    .arrow {
      color: #ccc;
      font-size: 32rpx;
    }
  }
}

.loading,
.empty {
  text-align: center;
  padding: 40rpx 0;
  color: #999;
}
</style>
