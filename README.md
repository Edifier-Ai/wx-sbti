# SBTi 傻逼大人格测试

一个基于微信小程序的人格测试应用，采用手绘涂鸦风格 UI，提供趣味性格测试和社交分享功能。

## 项目简介

SBTi (Silly Big Personality Test) 是一款微信小程序，通过 15 个维度的性格评估，为用户提供有趣的性格分析报告。项目采用手绘涂鸦风格设计，支持测试结果分享、历史记录查看和社交发现功能。

## 功能特性

- **性格测试**：多维度性格评估算法，生成个性化性格报告
- **手绘风格 UI**：独特的涂鸦风格界面设计
- **雷达图展示**：15 维度性格雷达图可视化
- **社交分享**：生成测试卡片，支持微信分享
- **历史记录**：查看历史测试记录和详细结果
- **发现页面**：浏览其他用户的测试结果和排行榜
- **云开发支持**：基于微信云开发的数据存储和统计

## 技术栈

- **前端**：微信小程序 (WXML + WXSS + JavaScript)
- **后端**：微信云开发 (CloudBase)
- **图表**：Canvas 2D API
- **架构**：纯前端计算算法 + 云端数据持久化

## 项目结构

```
sbti/
├── miniprogram/                 # 小程序主程序
│   ├── app.js                   # 应用入口，云开发初始化
│   ├── app.json                 # 全局配置
│   ├── app.wxss                 # 全局涂鸦样式
│   ├── pages/                   # 页面
│   │   ├── index/               # 首页
│   │   ├── quiz/                # 测试页
│   │   ├── result/              # 结果页
│   │   ├── discover/            # 发现页（画廊+排行）
│   │   ├── profile/             # 个人中心
│   │   ├── history/             # 历史记录列表
│   │   ├── history-detail/      # 历史记录详情
│   │   └── personality/         # 性格详情
│   ├── components/              # 自定义组件
│   │   ├── doodle-button/       # 涂鸦按钮
│   │   ├── doodle-card/         # 涂鸦卡片
│   │   ├── doodle-progress/     # 手绘进度条
│   │   └── radar-chart/         # 15维雷达图
│   └── utils/                   # 工具函数
│       ├── algorithm.js         # SBTi 评分算法
│       ├── cloud.js             # 云数据库封装
│       ├── personalities.js     # 性格模板数据
│       ├── questions.js         # 测试题目数据
│       └── share-card.js        # Canvas 分享卡片生成
├── cloudfunctions/              # 云函数
│   ├── getOpenId/               # 获取用户 openid
│   ├── submitTest/              # 提交测试记录
│   ├── getStats/                # 获取统计数据
│   └── updateStats/             # 统计数据聚合
├── docs/                        # 项目文档
│   └── superpowers/             # 开发计划和规范
├── project.config.json          # 项目配置
└── sitemap.json                 # 小程序站点地图
```

## 快速开始

### 环境要求

- 微信开发者工具 (最新版)
- 微信小程序 AppID
- 微信云开发环境

### 安装步骤

1. **克隆项目**

```bash
git clone https://github.com/Edifier-Ai/wx-sbti.git
cd wx-sbti
```

2. **导入项目**

- 打开微信开发者工具
- 选择"导入项目"
- 选择项目目录
- 填写 AppID
- 点击"导入"

3. **配置云开发**

- 在微信开发者工具中点击"云开发"
- 创建云环境
- 在 `miniprogram/app.js` 中填写云环境 ID：

```javascript
wx.cloud.init({
  env: 'your-env-id', // 替换为你的云环境 ID
  traceUser: true
})
```

4. **上传云函数**

在微信开发者工具中，右键点击 `cloudfunctions` 目录下的每个云函数，选择"上传并部署：云端安装依赖"

- `getOpenId`
- `submitTest`
- `getStats`
- `updateStats`

5. **运行项目**

点击微信开发者工具的"编译"按钮即可预览

## 算法说明

SBTi 采用多维度评分算法，通过 15 个性格维度评估用户性格特征。算法实现位于 `miniprogram/utils/algorithm.js`，为纯函数实现，不依赖外部服务。

## 开发指南

### 添加新题目

编辑 `miniprogram/utils/questions.js`，按照现有格式添加新题目。

### 添加新性格类型

编辑 `miniprogram/utils/personalities.js`，添加新的性格模板数据。

### 自定义样式

全局涂鸦样式定义在 `miniprogram/app.wxss` 中，各组件和页面也有独立的样式文件。

## 部署

### 小程序发布

1. 在微信开发者工具中点击"上传"
2. 填写版本号和项目备注
3. 登录微信公众平台提交审核

### 云函数更新

右键点击需要更新的云函数，选择"上传并部署：云端安装依赖"

## 许可证

本项目仅供学习和参考使用。

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题或建议，请通过 GitHub Issues 联系。
