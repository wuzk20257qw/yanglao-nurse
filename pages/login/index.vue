<template>
  <view class="login-container">
    <view class="header">
      <image class="logo" src="/static/images/logo.png" mode="aspectFit"></image>
      <text class="title">养老护理APP</text>
      <text class="subtitle">护理人员端</text>
    </view>

    <view class="form-container">
      <u-tabs :list="loginTypeList" v-model="currentLoginType" line-width="60"></u-tabs>

      <!-- 账号密码登录 -->
      <view class="login-form" v-if="currentLoginType === 0">
        <u-form :model="loginForm" :rules="loginRules" ref="loginFormRef">
          <u-form-item prop="username" label="账号">
            <u-input
              v-model="loginForm.username"
              placeholder="请输入账号"
              prefix-icon="account"
              border="bottom"
            ></u-input>
          </u-form-item>
          <u-form-item prop="password" label="密码">
            <u-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="lock"
              border="bottom"
            ></u-input>
          </u-form-item>
        </u-form>
      </view>

      <!-- 手机验证码登录 -->
      <view class="login-form" v-else>
        <u-form :model="smsForm" :rules="smsRules" ref="smsFormRef">
          <u-form-item prop="phone" label="手机号">
            <u-input
              v-model="smsForm.phone"
              placeholder="请输入手机号"
              prefix-icon="phone"
              border="bottom"
            ></u-input>
          </u-form-item>
          <u-form-item prop="code" label="验证码">
            <u-input
              v-model="smsForm.code"
              placeholder="请输入验证码"
              border="bottom"
            >
              <template #suffix>
                <u-button
                  :text="codeText"
                  :disabled="codeDisabled"
                  @click="sendSmsCode"
                  size="small"
                ></u-button>
              </template>
            </u-input>
          </u-form-item>
        </u-form>
      </view>

      <u-button
        type="primary"
        :loading="loading"
        @click="handleLogin"
        class="login-btn"
        size="large"
      >
        {{ loading ? '登录中...' : '登录' }}
      </u-button>

      <view class="tips">
        <text>首次登录请联系管理员获取账号</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { login, loginWithSms, getSmsCode } from '@/api/user'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 登录方式
const loginTypeList = [{ name: '账号登录' }, { name: '验证码登录' }]
const currentLoginType = ref(0)

// 账号密码表单
const loginForm = reactive({
  username: '',
  password: ''
})

// 短信表单
const smsForm = reactive({
  phone: '',
  code: ''
})

// 表单验证规则
const loginRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const smsRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  code: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

// 状态
const loading = ref(false)
const codeDisabled = ref(false)
const codeText = ref('获取验证码')
const countdown = ref(60)

// 发送验证码
async function sendSmsCode() {
  if (!smsForm.phone) {
    uni.showToast({ title: '请输入手机号', icon: 'none' })
    return
  }
  
  try {
    await getSmsCode(smsForm.phone)
    codeDisabled.value = true
    countdown.value = 60
    codeText.value = `${countdown.value}s后重试`
    
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
        codeDisabled.value = false
        codeText.value = '获取验证码'
      } else {
        codeText.value = `${countdown.value}s后重试`
      }
    }, 1000)
  } catch (error) {
    uni.showToast({ title: '发送失败', icon: 'none' })
  }
}

// 登录
async function handleLogin() {
  if (currentLoginType.value === 0) {
    // 账号密码登录
    if (!loginForm.username || !loginForm.password) {
      uni.showToast({ title: '请输入账号和密码', icon: 'none' })
      return
    }
  } else {
    // 验证码登录
    if (!smsForm.phone || !smsForm.code) {
      uni.showToast({ title: '请输入手机号和验证码', icon: 'none' })
      return
    }
  }

  loading.value = true

  try {
    let res
    if (currentLoginType.value === 0) {
      res = await login(loginForm)
    } else {
      res = await loginWithSms(smsForm)
    }

    // 保存登录信息
    userStore.login({
      token: res.token,
      userInfo: res.userInfo
    })

    uni.showToast({ title: '登录成功', icon: 'success' })

    // 跳转到首页
    setTimeout(() => {
      uni.switchTab({
        url: '/pages/index/index'
      })
    }, 1500)
  } catch (error) {
    uni.showToast({ title: error.msg || '登录失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 0 40rpx;
  display: flex;
  flex-direction: column;
}

.header {
  padding-top: 120rpx;
  padding-bottom: 80rpx;
  text-align: center;
  color: #fff;

  .logo {
    width: 160rpx;
    height: 160rpx;
    margin-bottom: 30rpx;
  }

  .title {
    display: block;
    font-size: 48rpx;
    font-weight: bold;
    margin-bottom: 10rpx;
  }

  .subtitle {
    display: block;
    font-size: 28rpx;
    opacity: 0.8;
  }
}

.form-container {
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
  box-shadow: 0 10rpx 40rpx rgba(0, 0, 0, 0.1);
}

.login-form {
  margin-top: 40rpx;
}

.login-btn {
  margin-top: 40rpx;
}

.tips {
  margin-top: 30rpx;
  text-align: center;
  color: #999;
  font-size: 24rpx;
}
</style>
