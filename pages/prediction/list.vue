<template>
  <view class="prediction-list-container">
    <!-- 风险等级统计 -->
    <view class="risk-stats">
      <view class="stat-item critical" @click="filterByLevel('CRITICAL')">
        <text class="count">{{ riskStats.critical }}</text>
        <text class="label">极危</text>
      </view>
      <view class="stat-item urgent" @click="filterByLevel('URGENT')">
        <text class="count">{{ riskStats.urgent }}</text>
        <text class="label">紧急</text>
      </view>
      <view class="stat-item important" @click="filterByLevel('IMPORTANT')">
        <text class="count">{{ riskStats.important }}</text>
        <text class="label">重要</text>
      </view>
      <view class="stat-item reminder" @click="filterByLevel('REMINDER')">
        <text class="count">{{ riskStats.reminder }}</text>
        <text class="label">提醒</text>
      </view>
    </view>

    <!-- 预测类型筛选 -->
    <view class="type-filter">
      <u-tabs :list="predictionTypes" v-model="currentType" @change="handleTypeChange"></u-tabs>
    </view>

    <!-- 预测列表 -->
    <scroll-view scroll-y class="prediction-scroll">
      <view 
        class="prediction-card" 
        v-for="pred in filteredPredictions" 
        :key="pred.id"
        :class="getRiskClass(pred.riskLevel)"
        @click="goToDetail(pred.id)"
      >
        <view class="card-header">
          <view class="prediction-type">
            <text class="icon">{{ getPredictionIcon(pred.predictionType) }}</text>
            <text class="name">{{ getPredictionName(pred.predictionType) }}</text>
          </view>
          <view class="risk-badge" :class="getRiskBadgeClass(pred.riskLevel)">
            {{ getRiskLevelName(pred.riskLevel) }}
          </view>
        </view>

        <view class="card-content">
          <view class="elder-info">
            <image :src="pred.elder?.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
            <text class="name">{{ pred.elder?.name }}</text>
            <text class="bed">{{ pred.elder?.bedNumber }}</text>
          </view>
          
          <view class="risk-info">
            <view class="score-section">
              <text class="score-label">风险评分</text>
              <text class="score-value" :style="{ color: getScoreColor(pred.riskScore) }">
                {{ pred.riskScore }}
              </text>
            </view>
            <view class="time-section">
              <text class="time-label">预测时间</text>
              <text class="time-value">{{ formatTime(pred.predictionTime) }}</text>
            </view>
          </view>

          <view class="factors" v-if="pred.factors && pred.factors.length > 0">
            <text class="factors-label">主要因素:</text>
            <view class="factors-list">
              <text 
                class="factor-tag" 
                v-for="(factor, index) in pred.factors.slice(0, 3)" 
                :key="index"
              >
                {{ factor }}
              </text>
            </view>
          </view>
        </view>

        <view class="card-footer">
          <text class="prediction-time">
            预测提前时长: {{ formatAdvanceTime(pred.advanceTime) }}
          </text>
          <text class="arrow">></text>
        </view>
      </view>

      <view class="empty" v-if="filteredPredictions.length === 0">
        <text>暂无预测预警</text>
      </view>
    </scroll-view>

    <!-- 浮动按钮 -->
    <view class="fab-btn" @click="goToAssessment">
      <text>📊</text>
      <text>综合评估</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getPredictions, getPredictionTypes as apiGetPredictionTypes } from '@/api/prediction'
import { getMyElders } from '@/api/elder'

// 状态
const predictionList = ref([])
const elderList = ref([])
const currentType = ref(0)
const levelFilter = ref('')
const typeList = ref([])

// 预测类型Tab
const predictionTypes = computed(() => [
  { name: '全部' },
  ...typeList.value.map(t => ({ name: t.name, value: t.code }))
])

// 风险统计
const riskStats = computed(() => {
  return {
    critical: predictionList.value.filter(p => p.riskLevel === 'CRITICAL').length,
    urgent: predictionList.value.filter(p => p.riskLevel === 'URGENT').length,
    important: predictionList.value.filter(p => p.riskLevel === 'IMPORTANT').length,
    reminder: predictionList.value.filter(p => p.riskLevel === 'REMINDER').length
  }
})

// 筛选后的预测
const filteredPredictions = computed(() => {
  let list = [...predictionList.value]
  
  // 按类型筛选
  if (currentType.value > 0) {
    const typeCode = predictionTypes.value[currentType.value].value
    list = list.filter(p => p.predictionType === typeCode)
  }
  
  // 按风险等级筛选
  if (levelFilter.value) {
    list = list.filter(p => p.riskLevel === levelFilter.value)
  }
  
  // 排序：高风险优先
  list.sort((a, b) => {
    const levelOrder = { 'CRITICAL': 4, 'URGENT': 3, 'IMPORTANT': 2, 'REMINDER': 1 }
    return levelOrder[b.riskLevel] - levelOrder[a.riskLevel]
  })
  
  return list
})

// 加载数据
async function loadData() {
  try {
    // 获取预测类型
    const types = await apiGetPredictionTypes()
    typeList.value = types

    // 获取负责的老人
    const elders = await getMyElders()
    elderList.value = elders

    // 获取预测列表
    await loadPredictions()
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

// 加载预测列表
async function loadPredictions() {
  try {
    const predictions = await getPredictions()
    // 添加老人信息
    predictions.forEach(pred => {
      pred.elder = elderList.value.find(e => e.id === pred.elderId)
    })
    predictionList.value = predictions
  } catch (error) {
    console.error('加载预测失败:', error)
  }
}

// 类型切换
function handleTypeChange(index) {
  currentType.value = index
}

// 风险等级筛选
function filterByLevel(level) {
  levelFilter.value = levelFilter.value === level ? '' : level
}

// 获取预测名称
function getPredictionName(type) {
  const item = typeList.value.find(t => t.code === type)
  return item?.name || type
}

// 获取预测图标
function getPredictionIcon(type) {
  const map = {
    'blood_pressure': '💓',
    'blood_sugar': '🩸',
    'heart_attack': '🫀',
    'fall_risk': '🚶',
    'stroke_risk': '🧠',
    'medication_adverse_risk': '💊',
    'sleep_quality': '😴'
  }
  return map[type] || '📊'
}

// 获取风险等级名称
function getRiskLevelName(level) {
  const map = {
    'CRITICAL': '极危',
    'URGENT': '紧急',
    'IMPORTANT': '重要',
    'REMINDER': '提醒'
  }
  return map[level] || level
}

// 获取风险等级样式
function getRiskClass(level) {
  const map = {
    'CRITICAL': 'critical',
    'URGENT': 'urgent',
    'IMPORTANT': 'important',
    'REMINDER': 'reminder'
  }
  return map[level] || 'reminder'
}

// 获取风险徽章样式
function getRiskBadgeClass(level) {
  return getRiskClass(level)
}

// 获取分数颜色
function getScoreColor(score) {
  if (score >= 70) return '#F44336'
  if (score >= 50) return '#FF9800'
  if (score >= 30) return '#FFC107'
  return '#4CAF50'
}

// 格式化时间
function formatTime(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  return `${date.getMonth() + 1}/${date.getDate()}`
}

// 格式化提前时长
function formatAdvanceTime(minutes) {
  if (minutes < 60) return `${minutes}分钟`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}小时`
  return `${Math.floor(minutes / 1440)}天`
}

// 跳转详情
function goToDetail(id) {
  uni.navigateTo({
    url: `/pages/prediction/detail?id=${id}`
  })
}

// 跳转综合评估
function goToAssessment() {
  uni.navigateTo({
    url: '/pages/prediction/assessment'
  })
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.prediction-list-container {
  height: 100vh;
  background: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.risk-stats {
  background: #fff;
  padding: 30rpx;
  display: flex;
  justify-content: space-around;
  
  .stat-item {
    text-align: center;
    padding: 20rpx;
    border-radius: 12rpx;
    min-width: 120rpx;
    
    .count {
      display: block;
      font-size: 40rpx;
      font-weight: bold;
      margin-bottom: 10rpx;
    }
    
    .label {
      font-size: 24rpx;
      color: #666;
    }
    
    &.critical {
      background: #FFEBEE;
      
      .count {
        color: #F44336;
      }
    }
    
    &.urgent {
      background: #FFF3E0;
      
      .count {
        color: #FF9800;
      }
    }
    
    &.important {
      background: #FFF8E1;
      
      .count {
        color: #FFC107;
      }
    }
    
    &.reminder {
      background: #E8F5E9;
      
      .count {
        color: #4CAF50;
      }
    }
  }
}

.type-filter {
  background: #fff;
  padding: 0 20rpx;
}

.prediction-scroll {
  flex: 1;
  padding: 20rpx;
}

.prediction-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  border-left: 6rpx solid #4CAF50;
  
  &.critical {
    border-left-color: #F44336;
  }
  
  &.urgent {
    border-left-color: #FF9800;
  }
  
  &.important {
    border-left-color: #FFC107;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;
    
    .prediction-type {
      display: flex;
      align-items: center;
      gap: 10rpx;
      
      .icon {
        font-size: 32rpx;
      }
      
      .name {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
      }
    }
    
    .risk-badge {
      padding: 6rpx 16rpx;
      border-radius: 20rpx;
      font-size: 22rpx;
      
      &.critical {
        background: #FFEBEE;
        color: #F44336;
      }
      
      &.urgent {
        background: #FFF3E0;
        color: #FF9800;
      }
      
      &.important {
        background: #FFF8E1;
        color: #FFC107;
      }
      
      &.reminder {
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
      margin-bottom: 20rpx;
      
      image {
        width: 60rpx;
        height: 60rpx;
        border-radius: 50%;
        margin-right: 15rpx;
      }
      
      .name {
        font-size: 28rpx;
        color: #333;
        margin-right: 15rpx;
      }
      
      .bed {
        font-size: 24rpx;
        color: #999;
      }
    }
    
    .risk-info {
      display: flex;
      justify-content: space-around;
      padding: 20rpx;
      background: #F5F5F5;
      border-radius: 12rpx;
      margin-bottom: 15rpx;
      
      .score-section, .time-section {
        text-align: center;
        
        .score-label, .time-label {
          display: block;
          font-size: 22rpx;
          color: #999;
          margin-bottom: 5rpx;
        }
        
        .score-value, .time-value {
          font-size: 32rpx;
          font-weight: bold;
          color: #333;
        }
      }
    }
    
    .factors {
      .factors-label {
        display: block;
        font-size: 22rpx;
        color: #999;
        margin-bottom: 10rpx;
      }
      
      .factors-list {
        display: flex;
        flex-wrap: wrap;
        gap: 10rpx;
        
        .factor-tag {
          font-size: 22rpx;
          color: #666;
          padding: 4rpx 12rpx;
          background: #F5F5F5;
          border-radius: 12rpx;
        }
      }
    }
  }
  
  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .prediction-time {
      font-size: 24rpx;
      color: #999;
    }
    
    .arrow {
      color: #ccc;
      font-size: 32rpx;
    }
  }
}

.fab-btn {
  position: fixed;
  bottom: 120rpx;
  right: 30rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 50rpx;
  padding: 20rpx 30rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  box-shadow: 0 4rpx 20rpx rgba(102, 126, 234, 0.4);
  
  text:first-child {
    font-size: 32rpx;
  }
  
  text:last-child {
    font-size: 26rpx;
  }
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}
</style>
