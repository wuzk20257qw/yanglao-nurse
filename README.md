# 养老护理APP - 护理人员端

基于 UniApp 开发的跨平台移动应用，为护理人员提供高效、便捷的工作管理工具。

## 技术栈

- **框架**: UniApp (Vue 3)
- **状态管理**: Pinia
- **UI组件库**: uView Plus
- **图表**: uCharts
- **推送**: UniPush

## 项目结构

```
eldercare-nurse/
├── api/                   # API接口封装
│   ├── user.js           # 用户相关
│   ├── elder.js          # 老人相关
│   ├── health.js         # 健康数据相关
│   ├── task.js           # 护理任务相关
│   ├── medication.js     # 用药管理相关
│   ├── alarm.js          # 告警处理相关
│   └── prediction.js     # 预测预警相关
├── pages/                # 页面
│   ├── login/            # 登录页
│   ├── index/            # 首页
│   ├── elder/            # 老人列表/详情
│   ├── health/           # 健康数据录入/趋势
│   ├── task/             # 护理任务
│   ├── medication/       # 用药管理
│   ├── alarm/            # 告警处理
│   ├── prediction/       # 预测预警
│   ├── meal/             # 餐饮记录
│   ├── activity/         # 活动管理
│   ├── schedule/         # 排班管理
│   ├── shift/            # 交接班
│   ├── statistics/       # 工作统计
│   ├── message/          # 消息中心
│   └── mine/             # 个人中心
├── stores/               # 状态管理
│   ├── user.js           # 用户状态
│   ├── elder.js          # 老人状态
│   └── alarm.js          # 告警状态
├── utils/                # 工具函数
│   └── request.js        # 请求封装
├── static/               # 静态资源
│   ├── images/           # 图片资源
│   ├── styles/           # 全局样式
│   └── tabbar/           # 底部导航图标
├── App.vue               # 应用入口
├── main.js               # 主入口文件
├── pages.json            # 页面配置
├── manifest.json         # 应用配置
└── package.json          # 依赖配置
```

## 核心功能

### 1. 登录认证
- 账号密码登录
- 手机验证码登录
- Token自动刷新
- 登录状态持久化

### 2. 首页仪表盘
- 今日统计概览（任务、护理、告警、响应时间）
- 待处理告警提醒
- 今日任务概览
- 负责老人列表
- 快捷功能入口

### 3. 老人管理
- 老人列表展示（支持筛选、搜索）
- 老人详情查看
- 老人健康数据
- 老人护理记录
- 老人告警记录

### 4. 健康数据录入
- 生命体征录入（血压、心率、血氧、血糖、体温）
- 手环数据自动同步
- 异常值提示
- 健康趋势图表
- 历史记录查询

### 5. 护理任务
- 任务列表（今日/本周/本月）
- 任务状态管理（待完成/进行中/已完成/已超时）
- 任务执行记录
- 护理照片上传
- 任务提醒

### 6. 用药管理
- 用药计划查看
- 用药提醒
- 用药确认
- 用药记录
- 拒服/漏服处理

### 7. 告警处理
- 实时告警推送
- 告警列表展示
- 告警详情查看
- 告警处理记录
- 告警历史查询

### 8. 预测预警
- 风险等级展示（极危/紧急/重要/提醒）
- 预测预警列表
- 预测详情查看
- 综合健康评估
- 预测结果确认

### 9. 其他功能
- 餐饮记录
- 活动管理
- 排班管理
- 交接班
- 工作统计
- 消息中心
- 个人中心

## 安装运行

### 环境要求
- Node.js >= 14
- HBuilderX 或 VS Code (推荐使用 HBuilderX)

### 安装依赖
```bash
npm install
```

### 运行项目

#### 微信小程序
```bash
npm run dev:mp-weixin
```

#### H5
```bash
npm run dev:h5
```

#### APP
```bash
npm run dev:app
```

### 构建发布

#### 微信小程序
```bash
npm run build:mp-weixin
```

#### H5
```bash
npm run build:h5
```

#### APP
```bash
npm run build:app
```

## 后端接口对接

项目已对接后端API，接口地址在 `utils/request.js` 中配置：

```javascript
const BASE_URL = 'http://localhost:8080/api'
```

### 主要接口

#### 用户相关
- `POST /api/auth/login` - 登录
- `GET /api/users/current` - 获取当前用户

#### 老人相关
- `GET /api/elders/my` - 获取负责的老人列表
- `GET /api/elders/{id}` - 获取老人详情
- `GET /api/health-records/elder/{id}/summary` - 获取健康摘要

#### 健康数据
- `POST /api/health-records` - 创建健康记录
- `POST /api/nurse/health-record` - 护理员录入生命体征
- `GET /api/health-records/trend` - 获取健康趋势

#### 护理任务
- `GET /api/nurse/tasks` - 获取护理任务
- `POST /api/nurse/tasks/{id}/start` - 开始任务
- `POST /api/nurse/tasks/{id}/complete` - 完成任务

#### 用药管理
- `GET /api/medications` - 获取用药计划
- `POST /api/medications/confirm` - 用药确认

#### 告警处理
- `GET /api/alarm-records` - 获取告警列表
- `POST /api/alarm-records/{id}/handle` - 处理告警
- `GET /api/alarm-records/unhandled-count` - 获取未处理数量

#### 预测预警
- `GET /api/predictions/records/{elderId}` - 获取预测记录
- `POST /api/predictions/confirm/{predictionId}` - 确认预测
- `GET /api/predictions/assessment/{elderId}` - 综合健康评估

## 开发说明

### 状态管理
使用 Pinia 进行状态管理，主要的 store 包括：
- `useUserStore` - 用户状态（登录信息、个人信息）
- `useElderStore` - 老人状态（老人列表、当前选中老人）
- `useAlarmStore` - 告警状态（告警列表、未处理数量）

### 页面导航
- Tab页面: 使用 `uni.switchTab` 跳转
- 普通页面: 使用 `uni.navigateTo` 跳转
- 返回: 使用 `uni.navigateBack` 返回

### 请求封装
所有API请求通过 `utils/request.js` 统一封装，自动处理：
- Token添加
- 错误处理
- 加载状态
- Token过期跳转

### UI组件
主要使用 uView Plus 组件库：
- `u-button` - 按钮
- `u-input` - 输入框
- `u-form` - 表单
- `u-tabs` - 标签页
- `u-popup` - 弹窗
- `u-line-progress` - 进度条
- `u-textarea` - 文本域

## 注意事项

1. **网络配置**: 修改 `utils/request.js` 中的 `BASE_URL` 为实际后端地址

2. **图片资源**: 需要在 `static/images/` 目录下准备相应的图片资源，或使用占位图

3. **图标资源**: 需要在 `static/tabbar/` 目录下准备底部导航栏图标

4. **推送配置**: 需要配置 UniPush 或其他推送服务

5. **地图功能**: 需要申请腾讯地图或高德地图的key

## 版本历史

### v1.0.0 (2024)
- 初始版本
- 完成核心功能开发
- 实现与后端API对接

## 许可证

MIT
