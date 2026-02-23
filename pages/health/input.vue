<template>
  <view class="health-input-container">
    <!-- 老人选择 -->
    <view class="elder-selector" v-if="!elderId">
      <text class="label">选择老人</text>
      <view class="elder-list">
        <view 
          class="elder-item" 
          v-for="elder in elderList" 
          :key="elder.id"
          :class="{ active: selectedElderId === elder.id }"
          @click="selectElder(elder)"
        >
          <image :src="elder.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
          <view class="elder-info">
            <text class="name">{{ elder.name }}</text>
            <text class="bed">{{ elder.bedNumber }}</text>
          </view>
          <view class="check" v-if="selectedElderId === elder.id">✓</view>
        </view>
      </view>
    </view>

    <!-- 健康数据表单 -->
    <view class="form-container" v-if="selectedElderId">
      <view class="elder-header">
        <image :src="currentElder?.avatar || '/static/images/default-avatar.png'" mode="aspectFill"></image>
        <view class="elder-info">
          <text class="name">{{ currentElder?.name }}</text>
          <text class="bed">{{ currentElder?.bedNumber }}</text>
        </view>
        <view class="change-btn" @click="selectedElderId = null" v-if="!elderId">更换</view>
      </view>

      <view class="form-section">
        <text class="section-title">生命体征</text>

        <u-form :model="healthForm" ref="healthFormRef">
          <view class="form-item">
            <text class="label">收缩压</text>
            <u-input
              v-model="healthForm.systolicBP"
              type="number"
              placeholder="正常范围: 90-140"
              suffix="mmHg"
            ></u-input>
          </view>

          <view class="form-item">
            <text class="label">舒张压</text>
            <u-input
              v-model="healthForm.diastolicBP"
              type="number"
              placeholder="正常范围: 60-90"
              suffix="mmHg"
            ></u-input>
          </view>

          <view class="form-item">
            <text class="label">心率</text>
            <u-input
              v-model="healthForm.heartRate"
              type="number"
              placeholder="正常范围: 60-100"
              suffix="次/分"
            ></u-input>
          </view>

          <view class="form-item">
            <text class="label">血氧</text>
            <u-input
              v-model="healthForm.bloodOxygen"
              type="number"
              placeholder="正常范围: 95-100"
              suffix="%"
            ></u-input>
          </view>

          <view class="form-item">
            <text class="label">血糖</text>
            <u-input
              v-model="healthForm.bloodSugar"
              type="digit"
              placeholder="正常范围: 3.9-7.8"
              suffix="mmol/L"
            ></u-input>
          </view>

          <view class="form-item">
            <text class="label">体温</text>
            <u-input
              v-model="healthForm.temperature"
              type="digit"
              placeholder="正常范围: 36.0-37.3"
              suffix="℃"
            ></u-input>
          </view>
        </u-form>
      </view>

      <view class="form-section">
        <text class="section-title">备注</text>
        <u-textarea
          v-model="healthForm.remark"
          placeholder="请输入备注信息"
          :maxlength="200"
        ></u-textarea>
      </view>

      <!-- 参考数据 -->
      <view class="reference-section" v-if="lastRecord">
        <text class="section-title">上次数据</text>
        <view class="reference-data">
          <text>血压: {{ lastRecord.systolicBP }}/{{ lastRecord.diastolicBP }}mmHg</text>
          <text>心率: {{ lastRecord.heartRate }}次/分</text>
          <text>血氧: {{ lastRecord.bloodOxygen }}%</text>
          <text>体温: {{ lastRecord.temperature }}℃</text>
          <text class="time">{{ formatTime(lastRecord.recordTime) }}</text>
        </view>
      </view>

      <u-button type="primary" @click="submitForm" :loading="submitting" size="large" class="submit-btn">
        {{ submitting ? '提交中...' : '提交' }}
      </u-button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getMyElders, getElderHealthSummary } from '@/api/elder'
import { inputVitalSigns } from '@/api/health'

const props = defineProps({
  elderId: {
    type: String,
    default: ''
  }
})

// 状态
const elderList = ref([])
const selectedElderId = ref('')
const lastRecord = ref(null)
const submitting = ref(false)

// 表单数据
const healthForm = ref({
  systolicBP: '',
  diastolicBP: '',
  heartRate: '',
  bloodOxygen: '',
  bloodSugar: '',
  temperature: '',
  remark: ''
})

// 当前选中的老人
const currentElder = computed(() => {
  return elderList.value.find(e => e.id === Number(selectedElderId.value))
})

// 加载老人列表
async function loadElderList() {
  try {
    const elders = await getMyElders()
    elderList.value = elders
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

// 选择老人
function selectElder(elder) {
  selectedElderId.value = elder.id.toString()
  loadLastRecord(elder.id)
}

// 加载上次记录
async function loadLastRecord(elderId) {
  try {
    const summary = await getElderHealthSummary(elderId, 1)
    if (summary.lastRecord) {
      lastRecord.value = summary.lastRecord
    }
  } catch (error) {
    console.error('加载上次记录失败:', error)
  }
}

// 提交表单
async function submitForm() {
  if (!selectedElderId.value) {
    uni.showToast({ title: '请选择老人', icon: 'none' })
    return
  }

  // 验证
  if (!healthForm.value.systolicBP && !healthForm.value.diastolicBP && 
      !healthForm.value.heartRate && !healthForm.value.bloodOxygen) {
    uni.showToast({ title: '请至少填写一项数据', icon: 'none' })
    return
  }

  submitting.value = true

  try {
    await inputVitalSigns({
      elderId: Number(selectedElderId.value),
      recordType: 'VITAL_SIGN',
      recordData: {
        systolicBP: Number(healthForm.value.systolicBP) || null,
        diastolicBP: Number(healthForm.value.diastolicBP) || null,
        heartRate: Number(healthForm.value.heartRate) || null,
        bloodOxygen: Number(healthForm.value.bloodOxygen) || null,
        bloodSugar: Number(healthForm.value.bloodSugar) || null,
        temperature: Number(healthForm.value.temperature) || null
      },
      remark: healthForm.value.remark
    })

    uni.showToast({ title: '提交成功', icon: 'success' })

    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    uni.showToast({ title: error.msg || '提交失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

// 格式化时间
function formatTime(timestamp) {
  const date = new Date(timestamp)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

onMounted(async () => {
  await loadElderList()
  
  if (props.elderId) {
    selectedElderId.value = props.elderId
    loadLastRecord(Number(props.elderId))
  }
})
</script>

<style lang="scss" scoped>
.health-input-container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
}

.elder-selector {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  
  .label {
    display: block;
    font-size: 30rpx;
    font-weight: bold;
    margin-bottom: 20rpx;
  }
  
  .elder-list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;
  }
  
  .elder-item {
    background: #f5f5f5;
    border-radius: 12rpx;
    padding: 20rpx;
    display: flex;
    align-items: center;
    position: relative;
    
    &.active {
      background: #E3F2FD;
      border: 2rpx solid #007AFF;
    }
    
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
    
    .check {
      position: absolute;
      top: 10rpx;
      right: 10rpx;
      width: 40rpx;
      height: 40rpx;
      background: #007AFF;
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24rpx;
    }
  }
}

.form-container {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
}

.elder-header {
  display: flex;
  align-items: center;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
  margin-bottom: 30rpx;
  
  image {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    margin-right: 20rpx;
  }
  
  .elder-info {
    flex: 1;
    
    .name {
      display: block;
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 5rpx;
    }
    
    .bed {
      font-size: 24rpx;
      color: #999;
    }
  }
  
  .change-btn {
    padding: 8rpx 20rpx;
    border: 1rpx solid #007AFF;
    color: #007AFF;
    border-radius: 20rpx;
    font-size: 24rpx;
  }
}

.form-section {
  margin-bottom: 30rpx;
  
  .section-title {
    display: block;
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }
  
  .form-item {
    margin-bottom: 25rpx;
    
    .label {
      display: block;
      font-size: 26rpx;
      color: #666;
      margin-bottom: 10rpx;
    }
  }
}

.reference-section {
  background: #F5F5F5;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 30rpx;
  
  .section-title {
    display: block;
    font-size: 26rpx;
    color: #999;
    margin-bottom: 15rpx;
  }
  
  .reference-data {
    text {
      display: block;
      font-size: 24rpx;
      color: #666;
      margin-bottom: 8rpx;
      
      &.time {
        color: #999;
        margin-top: 10rpx;
      }
    }
  }
}

.submit-btn {
  margin-top: 40rpx;
}
</style>
