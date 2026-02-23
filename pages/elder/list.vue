<template>
  <view class="elder-list-container">
    <!-- 筛选栏 -->
    <view class="filter-bar">
      <u-tabs :list="filterTabs" v-model="currentFilter" @change="handleFilterChange"></u-tabs>
    </view>

    <!-- 老人列表 -->
    <scroll-view scroll-y class="elder-scroll">
      <view class="elder-card" v-for="elder in filteredElders" :key="elder.id" @click="goToDetail(elder.id)">
        <view class="card-left">
          <view class="avatar-wrapper">
            <image :src="elder.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
            <view class="status-dot" :class="elder.status === 'ACTIVE' ? 'active' : 'inactive'"></view>
          </view>
        </view>
        <view class="card-center">
          <view class="elder-info">
            <text class="name">{{ elder.name }}</text>
            <text class="age">{{ elder.age }}岁</text>
            <text class="gender">{{ elder.gender === 'MALE' ? '男' : '女' }}</text>
          </view>
          <view class="bed-info">
            <text class="bed">{{ elder.bedNumber }}</text>
            <text class="care-level">{{ elder.careLevel }}</text>
          </view>
          <view class="latest-data" v-if="elder.latestHealth">
            <text class="data-item">心率: {{ elder.latestHealth.heartRate }}</text>
            <text class="data-item">血压: {{ elder.latestHealth.systolicBP }}/{{ elder.latestHealth.diastolicBP }}</text>
          </view>
        </view>
        <view class="card-right">
          <view class="alarm-badge" v-if="elder.alarmCount > 0">
            <text>{{ elder.alarmCount }}</text>
          </view>
          <text class="arrow">></text>
        </view>
      </view>
      
      <view class="empty" v-if="filteredElders.length === 0">
        <text>暂无数据</text>
      </view>
    </scroll-view>

    <!-- 搜索按钮 -->
    <view class="search-btn" @click="showSearch = true">
      <text>🔍</text>
    </view>

    <!-- 搜索弹窗 -->
    <u-popup v-model="showSearch" mode="bottom" :border-radius="20">
      <view class="search-popup">
        <view class="popup-header">
          <text class="title">搜索老人</text>
          <text class="close" @click="showSearch = false">✕</text>
        </view>
        <u-input v-model="searchKeyword" placeholder="输入姓名或床位号" border="surround"></u-input>
        <u-button type="primary" @click="handleSearch">搜索</u-button>
      </view>
    </u-popup>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getMyElders } from '@/api/elder'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 状态
const elderList = ref([])
const currentFilter = ref(0)
const searchKeyword = ref('')
const showSearch = ref(false)

const filterTabs = [
  { name: '全部' },
  { name: '在院' },
  { name: '有告警' },
  { name: '我的床位' }
]

// 筛选后的列表
const filteredElders = computed(() => {
  let list = [...elderList.value]
  
  // 按标签筛选
  switch (currentFilter.value) {
    case 1:
      list = list.filter(e => e.status === 'ACTIVE')
      break
    case 2:
      list = list.filter(e => e.alarmCount > 0)
      break
    case 3:
      // 筛选我的床位
      break
  }
  
  // 关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(e => 
      e.name.includes(keyword) || 
      e.bedNumber.toLowerCase().includes(keyword)
    )
  }
  
  return list
})

// 加载数据
async function loadData() {
  try {
    const elders = await getMyElders({ nurseId: userStore.userInfo.id })
    elderList.value = elders
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

// 筛选切换
function handleFilterChange(index) {
  currentFilter.value = index
}

// 搜索
function handleSearch() {
  showSearch.value = false
}

// 跳转详情
function goToDetail(id) {
  uni.navigateTo({
    url: `/pages/elder/detail?id=${id}`
  })
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.elder-list-container {
  height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.filter-bar {
  background: #fff;
  padding: 20rpx;
}

.elder-scroll {
  flex: 1;
  padding: 20rpx;
}

.elder-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  
  .card-left {
    margin-right: 20rpx;
    
    .avatar-wrapper {
      position: relative;
      width: 100rpx;
      height: 100rpx;
      border-radius: 50%;
      overflow: hidden;
      
      image {
        width: 100%;
        height: 100%;
      }
      
      .status-dot {
        position: absolute;
        bottom: 5rpx;
        right: 5rpx;
        width: 20rpx;
        height: 20rpx;
        border-radius: 50%;
        border: 2rpx solid #fff;
        
        &.active {
          background: #4CAF50;
        }
        
        &.inactive {
          background: #999;
        }
      }
    }
  }
  
  .card-center {
    flex: 1;
    
    .elder-info {
      margin-bottom: 10rpx;
      
      .name {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
        margin-right: 15rpx;
      }
      
      .age, .gender {
        font-size: 24rpx;
        color: #999;
        margin-right: 10rpx;
      }
    }
    
    .bed-info {
      margin-bottom: 10rpx;
      
      .bed {
        font-size: 26rpx;
        color: #007AFF;
        margin-right: 15rpx;
      }
      
      .care-level {
        font-size: 24rpx;
        color: #FF9800;
        padding: 2rpx 12rpx;
        background: #FFF3E0;
        border-radius: 20rpx;
      }
    }
    
    .latest-data {
      .data-item {
        font-size: 22rpx;
        color: #666;
        margin-right: 20rpx;
      }
    }
  }
  
  .card-right {
    text-align: center;
    
    .alarm-badge {
      background: #FF6B6B;
      color: #fff;
      font-size: 22rpx;
      padding: 4rpx 12rpx;
      border-radius: 20rpx;
      margin-bottom: 10rpx;
      min-width: 32rpx;
      display: inline-block;
    }
    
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

.search-btn {
  position: fixed;
  bottom: 100rpx;
  right: 30rpx;
  width: 100rpx;
  height: 100rpx;
  background: #007AFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 122, 255, 0.3);
}

.search-popup {
  padding: 40rpx;
  
  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;
    
    .title {
      font-size: 32rpx;
      font-weight: bold;
    }
    
    .close {
      font-size: 40rpx;
      color: #999;
    }
  }
}
</style>
