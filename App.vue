<script setup>
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('App Launch')
  // 检查登录状态
  checkLoginStatus()
})

onShow(() => {
  console.log('App Show')
})

onHide(() => {
  console.log('App Hide')
})

function checkLoginStatus() {
  const token = uni.getStorageSync('token')
  const userInfo = uni.getStorageSync('userInfo')
  
  if (!token || !userInfo) {
    // 跳转到登录页
    uni.reLaunch({
      url: '/pages/login/index'
    })
  }
}
</script>

<style lang="scss">
@import '@/static/styles/common.scss';

page {
  background-color: #f5f5f5;
  font-size: 28rpx;
  line-height: 1.6;
}
</style>
