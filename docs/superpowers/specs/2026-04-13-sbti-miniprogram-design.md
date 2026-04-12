---
name: SBTi Mini Program Design
description: SBTi (Silly Big Personality Test) WeChat Mini Program with cloud backend, doodle-style UI, and full operations features
type: project
---

# SBTi 微信小程序 - 设计文档

## 1. 产品概述

SBTi（Silly Big Personality Test，傻逼大人格测试）是一款搞笑性格测试微信小程序。用户回答 31 道生活化选择题，系统通过 15 维度评分算法匹配 27+ 种自嘲式人格标签（如"吗喽"、"死者"、"狗屎人"等）。

**核心体验**：打开即答 → 搞笑结果 → 分享传播 → 发现更多人格

**UI 风格**：搞怪涂鸦风 — 手绘感线条、不规则形状、高饱和撞色、幽默插画

## 2. 技术架构

### 2.1 技术栈

| 项目 | 方案 |
|------|------|
| 框架 | 微信原生小程序 (WXML + WXSS + JS) |
| 云开发 | 微信云开发 CloudBase |
| 数据库 | 云开发内置 MongoDB |
| 图表 | echarts-for-weixin（雷达图） |
| 分享图 | Canvas 2D API |
| 样式 | 手写 CSS，涂鸦风格组件库 |

### 2.2 目录结构

```
sbti/
├── miniprogram/
│   ├── app.js                    # 应用入口，云开发初始化
│   ├── app.json                  # 全局配置（3个Tab页）
│   ├── app.wxss                  # 全局样式（涂鸦风变量）
│   ├── components/
│   │   ├── doodle-button/        # 涂鸦风格按钮组件
│   │   ├── doodle-card/          # 涂鸦风格卡片组件
│   │   ├── doodle-progress/      # 手绘进度条组件
│   │   └── radar-chart/          # 15维雷达图组件
│   ├── pages/
│   │   ├── index/                # 首页
│   │   ├── quiz/                 # 答题页
│   │   ├── result/               # 结果页
│   │   ├── discover/             # 发现页（人格图鉴+排行）
│   │   ├── profile/              # 我的页面
│   │   ├── history/              # 历史记录页
│   │   ├── history-detail/       # 历史详情
│   │   └── personality/          # 人格详情页
│   ├── utils/
│   │   ├── algorithm.js          # SBTi 评分算法
│   │   ├── questions.js          # 题目数据（mock → real）
│   │   ├── personalities.js      # 人格模板数据
│   │   ├── cloud.js              # 云开发封装
│   │   └── share-card.js         # 分享卡片 Canvas 生成
│   └── images/
│       ├── doodle-border.png     # 涂鸦边框
│       └── ...
├── cloudfunctions/
│   ├── submitTest/               # 提交测试记录
│   ├── getStats/                 # 获取统计数据
│   └── updateStats/              # 定时更新统计聚合
└── project.config.json
```

## 3. 页面设计

### 3.1 首页（index）

- 背景：浅色涂鸦涂鸦纹理（不规则圆点、波浪线）
- 顶部：SBTi 大字 Logo（手写感字体）
- 副标题：Silly Big Personality Test
- 中央：超大"开始测试"涂鸦按钮（不规则圆形/爆炸形）
- 底部小字："已有 XX 人参与了测试"
- TabBar：首页 / 发现 / 我的

### 3.2 答题页（quiz）

- 顶部：手绘进度条（"3/31"），像涂鸦中的波浪线
- 题目卡片：白底 + 手绘黑色不规则边框，轻微随机旋转
- 题干：大号手写体
- 选项：A/B/C 三个卡片，点击时变粗描边 + 涂鸦 ✓
- 交互：点击即答自动下一题，支持左右滑动
- 底部：上一题/下一题涂鸦按钮

### 3.3 结果页（result）

- 人格大字居中（"吗" "喽"），像手写涂鸦
- 英文缩写小字（MALO）
- 人格描述文案：段落式，带 emoji/涂鸦图标
- 15 维度雷达图（不规则手绘风格边框）
- 按钮组：
  - "重新测一次"
  - "生成分享卡片" → Canvas 生成精美图片
  - "看看别人" → 发现页
- 底部：这是你的第 N 次测试

### 3.4 分享卡片（Canvas 生成）

- 竖版海报图（适合朋友圈）
- 顶部：SBTi logo
- 中部：人格名称（超大字）+ 描述摘要
- 底部：小程序码 + "扫码测测你是什么人格"
- 整体风格：涂鸦风、彩色、有梗

### 3.5 发现页（discover）

- Tab 切换：人格图鉴 | 排行榜
- **人格图鉴**：瀑布流卡片，每张卡片显示：
  - 人格名称 + 英文缩写
  - "XX人已测出（XX%）"
  - 点击跳转人格详情页（完整描述）
- **排行榜**：
  - 本周/本月/全部 切换
  - 人格热度排名（第1名火焰图标，第2名银色等）
  - 排名 + 人格名 + 测试次数

### 3.6 我的页面（profile）

- 头像 + 昵称（微信授权后展示）
- 统计数字：测试次数 | 最高频人格 | 参与天数
- 历史记录列表：日期 + 人格结果 → 点击进入详情
- 按钮：分享给朋友

### 3.7 人格详情页（personality）

- 人格名称 + 缩写（大字涂鸦）
- 完整描述文案
- 该人格的典型特征标签（涂鸦气泡）
- "测测你是不是这个人格" → 开始测试

## 4. 数据结构

### 4.1 云数据库集合

**users** — 用户信息
```
{
  _openid: string,
  nickname: string,
  avatarUrl: string,
  createdAt: Date,
  totalTests: number
}
```

**records** — 测试记录
```
{
  _id: string,
  _openid: string,
  answers: number[31],          // 每题选项索引 0/1/2
  personality: string,          // 人格代号
  dimensionVector: number[15],  // 15维向量
  createdAt: Date
}
```

**stats** — 统计聚合
```
{
  _id: "global",
  totalCount: number,
  personalityCounts: { string: number },
  updatedAt: Date
}
```

### 4.2 本地数据（questions.js — Mock）

```javascript
export const questions = [
  { id: 1, text: "我在不同人面前会表现出不一样的自己", dimensions: ["S1"] },
  { id: 2, text: "我做事通常有目标", dimensions: ["S2"] },
  // ... 31 题，先写 mock 数据占位
  { id: 31, text: "此题没有题目，请盲选", dimensions: ["SPECIAL"] }
]

export const personalities = {
  "MALO": {
    name: "吗喽",
    desc: "...",  // mock 文案
    vector: [1,2,3,1,2,3,1,2,3,1,2,3,1,2,3]  // 15维 L/M/H 模板
  },
  // ... 27 种人格
}

export const dimensionNames = [
  "S1", "S2", "S3",  // 自我
  "E1", "E2", "E3",  // 情感
  "A1", "A2", "A3",  // 态度
  "AC1","AC2","AC3", // 驱力
  "SO1","SO2","SO3"  // 社交
]
```

## 5. 算法逻辑

```
输入: 31 个选项 (索引 0/1/2 → 分值 1/2/3)
↓
Step 1: 拆维度
  每题映射到特定维度（questionDimensionMap）
  每维度 = 该维度下 2 题的分值之和
↓
Step 2: 分数归档
  原始分 2-3 → L (low) = 1
  原始分 4   → M (mid) = 2
  原始分 5-6 → H (high) = 3
  → 15 维向量
↓
Step 3: 模板匹配
  for each personality:
    totalDiff = sum(abs(userVector[i] - personalityVector[i]))
    exactMatch = count(userVector[i] === personalityVector[i])
    similarity = exactMatch / 15
  排序: totalDiff ASC → exactMatch DESC → similarity DESC
  if best similarity < 0.6 → 兜底人格
↓
Step 4: 特殊判定
  检查隐藏题触发条件 → 直接返回隐藏人格
↓
输出: { personality: "MALO", dimensionVector: [...], scores: {...} }
```

**问题-维度映射表**：需要整理。原题中每道题属于哪两个维度，这是算法的核心映射。暂时用随机映射占位。

## 6. 涂鸦风格设计系统

### 6.1 色彩

```css
/* 全局变量 */
--bg: #FFFDF5;           /* 米白底色 */
--ink: #1A1A2E;          /* 墨黑（描边） */
--accent1: #FF6B6B;      /* 珊瑚红 */
--accent2: #4ECDC4;      /* 薄荷绿 */
--accent3: #FFE66D;      /* 蛋黄 */
--accent4: #95E1D3;      /* 浅青 */
--accent5: #F38181;      /* 粉橘 */
--text: #2D2D2D;         /* 正文色 */
--text-light: #888;      /* 辅助文字 */
```

### 6.2 涂鸦效果实现

- **不规则边框**：`border-radius` 使用 8 个值 `border-radius: 255px 15px 225px 15px/15px 225px 15px 255px`
- **手写感字体**：使用微信内嵌字体 或 系统手写体 fallback
- **抖动动画**：关键帧轻微位移 `transform: rotate(-1deg) translateX(2px)`
- **涂鸦装饰**：CSS 伪元素 `::before` `::after` 添加波浪线、星号、感叹号
- **按钮交互**：hover/active 时变粗描边 + 位移

### 6.3 动效

- 页面切换：涂鸦撕纸效果（CSS clip-path）
- 选项点击：打勾动画（SVG stroke animation）
- 结果揭晓：从模糊到清晰的缩放淡入
- 分享卡片：Canvas 渐变绘制 + 粒子装饰

## 7. 开发计划

| 阶段 | 内容 | 交付 |
|------|------|------|
| P1: 基础设施 | 项目搭建、云开发初始化、涂鸦组件库、Mock 数据 | 可运行的空壳 |
| P2: 核心体验 | 答题页 + 算法 + 结果页（本地计算） | 能完成完整测试流程 |
| P3: 云端接入 | 云函数、数据存取、统计聚合、用户记录 | 数据持久化 |
| P4: 社交传播 | Canvas 分享卡片、微信分享、发现页（人格图鉴+排行） | 可传播 |
| P5: 我的页面 | 个人中心、历史记录、统计数字 | 完整功能闭环 |
| P6: 打磨上线 | UI 细节、动效、性能、提审准备 | 可提交审核 |

## 8. 风险与待办

- [ ] **题目数据收集**：从网友截图/缓存中整理 31 道完整题目 + 选项
- [ ] **人格数据收集**：27+ 种人格的完整描述文案
- [ ] **问题-维度映射**：确定每道题属于哪两个维度
- [ ] **人格模板向量**：每种人格的 15 维 L/M/H 标准向量
- [ ] **特殊判定规则**：隐藏题触发条件
- [ ] 微信云开发环境申请与配置
- [ ] 小程序账号注册与主体认证

## 9. 数据来源策略

当前数据全部用 Mock 占位，优先搭出完整产品框架。数据收集分两步走：

1. **P2 阶段**：使用合理的 Mock 数据让产品可运行
2. **P4 阶段前**：从网上收集的截图、缓存页面、网友整理的数据中填入真实内容
