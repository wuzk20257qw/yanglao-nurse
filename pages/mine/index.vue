<template>
  <view class="mine-container">
    <!-- 个人信息卡片 -->
    <view class="user-card">
      <view class="user-avatar">
        <image :src="userInfo?.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
      </view>
      <view class="user-info">
        <text class="name">{{ userInfo?.name }}</text>
        <text class="role">护理员 - {{ userInfo?.nurseLevel || '初级' }}</text>
      </view>
      <view class="edit-btn" @click="goToProfile">
        <text>编辑</text>
      </view>
    </view>

    <!-- 工作统计 -->
    <view class="stats-card">
      <view class="stat-item">
        <text class="value">{{ workStats.todayTasks }}</text>
        <text class="label">今日任务</text>
      </view>
      <view class="stat-item">
        <text class="value">{{ workStats.handledAlarms }}</text>
        <text class="label">处理告警</text>
      </view>
      <view class="stat-item">
        <text class="value">{{ workStats.eldersCount }}</text>
        <text class="label">负责老人</text>
      </view>
      <view class="stat-item">
        <text class="value">{{ workStats.responseTime }}</text>
        <text class="label">平均响应</text>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="menu-list">
      <view class="menu-item" @click="goToSchedule">
        <view class="menu-left">
          <text class="icon">📅</text>
          <text class="name">排班管理</text>
        </view>
        <text class="arrow">></text>
      </view>

      <view class="menu-item" @click="goToStatistics">
        <view class="menu-left">
          <text class="icon">📊</text>
          <text class="name">工作统计</text>
        </view>
        <text class="arrow">></text>
      </view>

      <view class="menu-item" @click="goToMessage">
        <view class="menu-left">
          <text class="icon">💬</text>
          <text class="name">消息中心</text>
        </view>
        <view class="badge" v-if="unreadCount > 0">
          <text>{{ unreadCount }}</text>
        </view>
      </view>

      <view class="menu-item" @click="goToHandover">
        <view class="menu-left">
          <text class="icon">📝</text>
          <text class="name">交接班记录</text>
        </view>
        <text class="arrow">></text>
      </view>
    </view>

    <view class="menu-list">
      <view class="menu-item" @click="goToSettings">
        <view class="menu-left">
          <text class="icon">⚙️</text>
          <text class="name">设置</text>
        </view>
        <text class="arrow">></text>
      </view>

      <view class="menu-item" @click="goToFeedback">
        <view class="menu-left">
          <text class="icon">💬</text>
          <text class="name">意见反馈</text>
        </view>
        <text class="arrow">></text>
      </view>

      <view class="menu-item" @click="goToAbout">
        <view class="menu-left">
          <text class="icon">ℹ️</text>
          <text class="name">关于我们</text>
        </view>
        <text class="arrow">></text>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-btn" @click="handleLogout">
      <text>退出登录</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 状态
const workStats = ref({
  todayTasks: 0,
  handledAlarms: 0,
  eldersCount: 0,
  responseTime: '2分钟'
})
const unreadCount = ref(0)

// 用户信息
const userInfo = computed(() => userStore.userInfo)

// 加载工作统计
async function loadWorkStats() {
  // 实际应该调用API获取
  workStats.value = {
    todayTasks: 23,
    handledAlarms: 3,
    eldersCount: 12,
    responseTime: '2分钟'
  }
}

// 加载未读消息
async function loadUnreadCount() {
  // 实际应该调用API获取
  unreadCount.value = 5
}

// 退出登录
function handleLogout() {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        uni.reLaunch({
          url: '/pages/login/index'
        })
      }
    }
  })
}

// 跳转方法
function goToProfile() {
  uni.showToast({ title: '开发中', icon: 'none' })
}

function goToSchedule() {
  uni.navigateTo({
    url: '/pages/schedule/list'
  })
}

function goToStatistics() {
  uni.navigateTo({
    url: '/pages/statistics/work'
  })
}

function goToMessage() {
  uni.navigateTo({
    url: '/pages/message/list'
  })
}

function goToHandover() {
  uni.navigateTo({
    url: '/pages/shift/handover'
  })
}

function goToSettings() {
  uni.showToast({ title: '开发中', icon: 'none' })
}

function goToFeedback() {
  uni.showToast({ title: '开发中', icon: 'none' })
}

function goToAbout() {
  uni.showModal({
    title: '关于我们',
    content: '养老护理管理系统 v1.0.0\n护理人员端',
    showCancel: false
  })
}

onMounted(() => {
  loadWorkStats()
  loadUnreadCount()
})
</script>

<style lang="scss" scoped>
.mine-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
}

.user-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  
  .user-avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    overflow: hidden;
    margin-right: 20rpx;
    border: 4rpx solid rgba(255, 255, 255, 0.3);
    
    image {
      width: 100%;
      height: 100%;
    }
  }
  
  .user-info {
    flex: 1;
    
    .name {
      display: block;
      font-size: 36rpx;
      font-weight: bold;
      color: #fff;
      margin-bottom: 10rpx;
    }
    
    .role {
      font-size: 26rpx;
      color: rgba(255, 255, 255, 0.8);
    }
  }
  
  .edit-btn {
    padding: 12rpx 24rpx;
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
    border-radius: 24rpx;
    font-size: 24rpx;
  }
}

.stats-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-around;
  margin-bottom: 20rpx;
  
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

.menu-list {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
  
  .menu-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx;
    border-bottom: 1rpx solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
    
    .menu-left {
      display: flex;
      align-items: center;
      
      .icon {
        font-size: 36rpx;
        margin-right: 20rpx;
      }
      
      .name {
        font-size: 28rpx;
        color: #333;
      }
    }
    
    .arrow {
      color: #ccc;
      font-size: 32rpx;
    }
    
    .badge {
      position: relative;
      margin-right: 20rpx;
      
      text {
        display: inline-block;
        min-width: 32rpx;
        height: 32rpx;
        line-height: 32rpx;
        padding: 0 8rpx;
        background: #FF6B6B;
        color: #fff;
        font-size: 20rpx;
        text-align: center;
        border-radius: 16rpx;
      }
    }
  }
}

.logout-btn {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  text-align: center;
  color: #FF6B6B;
  font-size: 28rpx;
  margin-top: 40rpx;
}
</style>
