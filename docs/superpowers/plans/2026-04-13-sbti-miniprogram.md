# SBTi 微信小程序 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a SBTi (Silly Big Personality Test) WeChat Mini Program with cloud backend, doodle-style UI, complete quiz flow, social sharing, and user analytics.

**Architecture:** WeChat native mini program (WXML+WXSS+JS) with CloudBase for data persistence. Pure frontend computes the algorithm; cloud stores records and aggregates statistics.

**Tech Stack:** WeChat Mini Program SDK, CloudBase, Canvas 2D API, echarts-for-weixin

---

## File Structure Overview

| File | Responsibility |
|------|---------------|
| `miniprogram/app.js` | App entry, cloud init |
| `miniprogram/app.json` | Global config, pages, tabbar |
| `miniprogram/app.wxss` | Global doodle-style CSS variables |
| `miniprogram/utils/algorithm.js` | SBTi scoring algorithm (pure functions) |
| `miniprogram/utils/questions.js` | Quiz questions mock data |
| `miniprogram/utils/personalities.js` | Personality templates mock data |
| `miniprogram/utils/cloud.js` | Cloud database wrapper |
| `miniprogram/utils/share-card.js` | Canvas share card generation |
| `miniprogram/components/doodle-button/` | Doodle-style button component |
| `miniprogram/components/doodle-card/` | Doodle-style card component |
| `miniprogram/components/doodle-progress/` | Hand-drawn progress bar |
| `miniprogram/components/radar-chart/` | 15-dimension radar chart |
| `miniprogram/pages/index/` | Home page |
| `miniprogram/pages/quiz/` | Quiz page |
| `miniprogram/pages/result/` | Result page |
| `miniprogram/pages/discover/` | Discover page (gallery + ranking) |
| `miniprogram/pages/profile/` | Profile page |
| `miniprogram/pages/history/` | History list page |
| `miniprogram/pages/history-detail/` | History detail page |
| `miniprogram/pages/personality/` | Personality detail page |
| `cloudfunctions/submitTest/` | Cloud function: save test record |
| `cloudfunctions/getOpenId/` | Cloud function: get current user openid |
| `cloudfunctions/getStats/` | Cloud function: fetch stats |
| `cloudfunctions/updateStats/` | Cloud function: periodic stats aggregation |

---

### Task 1: Project Scaffold & Global Styles

**Files:**
- Create: `miniprogram/app.js`
- Create: `miniprogram/app.json`
- Create: `miniprogram/app.wxss`
- Create: `project.config.json`
- Create: `miniprogram/utils/algorithm.js`
- Create: `miniprogram/utils/questions.js`
- Create: `miniprogram/utils/personalities.js`

- [ ] **Step 1: Create project.config.json**

```json
{
  "miniprogramRoot": "miniprogram/",
  "cloudfunctionRoot": "cloudfunctions/",
  "setting": {
    "urlCheck": true,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "preloadBackgroundData": false,
    "minified": true,
    "autoAudits": false,
    "newFeature": false,
    "coverView": true,
    "nodeModules": false,
    "showShadowRootInWxmlPanel": true,
    "scopeDataCheck": false,
    "checkInvalidKey": true,
    "checkSiteMap": true,
    "uploadWithSourceMap": true,
    "compileHotReLoad": false,
    "lazyloadPlaceholderEnable": false,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "useApiHostProcess": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    },
    "condition": false
  },
  "compileType": "miniprogram",
  "appid": "",
  "projectname": "sbti-miniprogram",
  "description": "SBTi 傻逼大人格测试",
  "cloudfunctionTemplateRoot": "",
  "condition": {}
}
```

- [ ] **Step 2: Create app.js**

```js
App({
  globalData: {
    userInfo: null,
    openid: null
  },
  async onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        env: '', // TODO: fill in cloud env ID after setup
        traceUser: true
      })
    }
    // Get current user's openid for cloud db queries
    try {
      const res = await wx.cloud.callFunction({ name: 'getOpenId' })
      this.globalData.openid = res.result.OPENID
    } catch (e) {
      // Fallback: openid will be empty, cloud queries won't filter by user
    }
  }
})
```

- [ ] **Step 3: Create app.json**

```json
{
  "pages": [
    "pages/index/index",
    "pages/quiz/quiz",
    "pages/result/result",
    "pages/discover/discover",
    "pages/profile/profile",
    "pages/history/history",
    "pages/history-detail/history-detail",
    "pages/personality/personality"
  ],
  "window": {
    "navigationBarTextStyle": "black",
    "navigationBarTitleText": "SBTi",
    "navigationBarBackgroundColor": "#FFFDF5",
    "backgroundColor": "#FFFDF5"
  },
  "tabBar": {
    "color": "#888888",
    "selectedColor": "#1A1A2E",
    "backgroundColor": "#FFFDF5",
    "borderStyle": "white",
    "list": [
      {
        "pagePath": "pages/index/index",
        "text": "首页"
      },
      {
        "pagePath": "pages/discover/discover",
        "text": "发现"
      },
      {
        "pagePath": "pages/profile/profile",
        "text": "我的"
      }
    ]
  },
  "style": "v2",
  "sitemapLocation": "sitemap.json"
}
```

- [ ] **Step 4: Create app.wxss (doodle style system)**

```css
page {
  --bg: #FFFDF5;
  --ink: #1A1A2E;
  --accent1: #FF6B6B;
  --accent2: #4ECDC4;
  --accent3: #FFE66D;
  --accent4: #95E1D3;
  --accent5: #F38181;
  --text: #2D2D2D;
  --text-light: #888888;
  background-color: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Doodle border utility */
.doodle-border {
  border: 3px solid var(--ink);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
}

.doodle-border-thick {
  border: 4px solid var(--ink);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
}

/* Doodle shake animation */
@keyframes doodle-shake {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-0.5deg); }
  75% { transform: rotate(0.5deg); }
}

.doodle-shake {
  animation: doodle-shake 3s ease-in-out infinite;
}

/* Page container */
.page-container {
  padding: 30rpx;
  min-height: 100vh;
  box-sizing: border-box;
}

/* Center flex utility */
.center-flex {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Doodle text */
.doodle-title {
  font-size: 80rpx;
  font-weight: 900;
  color: var(--ink);
  letter-spacing: 4rpx;
}

.doodle-subtitle {
  font-size: 28rpx;
  color: var(--text-light);
  margin-top: 10rpx;
}
```

- [ ] **Step 5: Create sitemap.json**

```json
{
  "rules": [
    {
      "action": "allow",
      "page": "*"
    }
  ]
}
```

- [ ] **Step 6: Create algorithm.js (SBTi scoring engine)**

```js
/**
 * SBTi Scoring Algorithm
 * 
 * 31 questions → 15 dimensions → L/M/H compression → template matching
 */

// Question to dimension mapping (mock: evenly distribute)
// Each dimension has 2 questions, question 31 is special
const QUESTION_DIM_MAP = [
  0, 0,   // Q1,Q2 → dim0
  1, 1,   // Q3,Q4 → dim1
  2, 2,   // Q5,Q6 → dim2
  3, 3,   // Q7,Q8 → dim3
  4, 4,   // Q9,Q10 → dim4
  5, 5,   // Q11,Q12 → dim5
  6, 6,   // Q13,Q14 → dim6
  7, 7,   // Q15,Q16 → dim7
  8, 8,   // Q17,Q18 → dim8
  9, 9,   // Q19,Q20 → dim9
  10, 10, // Q21,Q22 → dim10
  11, 11, // Q23,Q24 → dim11
  12, 12, // Q25,Q26 → dim12
  13, 13, // Q27,Q28 → dim13
  14, 14, // Q29,Q30 → dim14
  -1      // Q31 → special
]

const DIMENSION_NAMES = [
  'S1', 'S2', 'S3',  // 自我
  'E1', 'E2', 'E3',  // 情感
  'A1', 'A2', 'A3',  // 态度
  'AC1','AC2','AC3', // 驱力
  'SO1','SO2','SO3'  // 社交
]

/**
 * Convert option index (0/1/2) to score (1/2/3)
 */
function optionToScore(optionIndex) {
  return optionIndex + 1
}

/**
 * Compress raw score (2-6) to L/M/H (1/2/3)
 */
function compressScore(raw) {
  if (raw <= 3) return 1  // L
  if (raw === 4) return 2 // M
  return 3                 // H
}

/**
 * Calculate 15-dimension vector from 31 answers
 * @param {number[]} answers - array of 31 option indices (0/1/2)
 * @returns {number[]} 15-dimension L/M/H vector
 */
function calculateDimensionVector(answers) {
  const dimScores = new Array(15).fill(0)
  const dimCounts = new Array(15).fill(0)

  for (let i = 0; i < 30; i++) {
    const dim = QUESTION_DIM_MAP[i]
    if (dim >= 0) {
      dimScores[dim] += optionToScore(answers[i])
      dimCounts[dim]++
    }
  }

  return dimScores.map((score, idx) => {
    const avg = dimCounts[idx] > 0 ? score / dimCounts[idx] : 2
    return compressScore(Math.round(avg * dimCounts[idx]))
  })
}

/**
 * Match user vector against personality templates
 * @param {number[]} userVector - 15-dim L/M/H vector
 * @param {Object} personalities - personality templates
 * @returns {Object} { personality, diff, exactMatch, similarity }
 */
function matchPersonality(userVector, personalities) {
  let bestMatch = null
  let bestDiff = Infinity
  let bestExactMatch = -1
  let bestSimilarity = 0

  for (const [key, template] of Object.entries(personalities)) {
    const vec = template.vector
    let diff = 0
    let exactMatch = 0

    for (let i = 0; i < 15; i++) {
      diff += Math.abs(userVector[i] - vec[i])
      if (userVector[i] === vec[i]) exactMatch++
    }

    const similarity = exactMatch / 15

    if (diff < bestDiff ||
        (diff === bestDiff && exactMatch > bestExactMatch) ||
        (diff === bestDiff && exactMatch === bestExactMatch && similarity > bestSimilarity)) {
      bestDiff = diff
      bestExactMatch = exactMatch
      bestSimilarity = similarity
      bestMatch = { key, diff, exactMatch, similarity }
    }
  }

  // Fallback if similarity < 60%
  if (bestMatch.similarity < 0.6 && personalities['DEFAULT']) {
    bestMatch = { ...bestMatch, key: 'DEFAULT', isFallback: true }
  }

  return bestMatch
}

/**
 * Full SBTi calculation pipeline
 * @param {number[]} answers - 31 option indices
 * @param {Object} personalities - personality templates
 * @returns {Object} result
 */
function calculateResult(answers, personalities) {
  // Step 4: Check special trigger first (hidden questions)
  // Q31 is the blind pick question - if user picks option 1 (A), trigger hidden personality
  if (answers[30] === 0 && personalities['SPECIAL']) {
    const personality = personalities['SPECIAL']
    return {
      personalityKey: 'SPECIAL',
      personalityName: personality.name,
      personalityDesc: personality.desc,
      dimensionVector: new Array(15).fill(0),
      diff: 0,
      similarity: 1,
      isSpecial: true
    }
  }

  const vector = calculateDimensionVector(answers)
  const match = matchPersonality(vector, personalities)
  const personality = personalities[match.key]

  return {
    personalityKey: match.key,
    personalityName: personality.name,
    personalityDesc: personality.desc,
    dimensionVector: vector,
    diff: match.diff,
    similarity: match.similarity,
    isFallback: match.isFallback || false
  }
}

module.exports = {
  QUESTION_DIM_MAP,
  DIMENSION_NAMES,
  optionToScore,
  compressScore,
  calculateDimensionVector,
  matchPersonality,
  calculateResult
}
```

- [ ] **Step 7: Create questions.js (mock data)**

```js
// Mock questions - placeholder until real SBTi data is collected
const questions = [
  { id: 1, text: '我在不同人面前会表现出不一样的自己', options: ['完全同意', '看情况', '我就是我'] },
  { id: 2, text: '我做事通常有明确的目标', options: ['是的', '有时候', '走一步看一步'] },
  { id: 3, text: '遇到困难我会主动解决', options: ['冲冲冲', '先想想办法', '能躲就躲'] },
  { id: 4, text: '我觉得自己是个有趣的人', options: ['那必须的', '还行吧', '无聊得很'] },
  { id: 5, text: '我很容易和别人打成一片', options: ['社交牛逼症', '分人', '我社恐'] },
  { id: 6, text: '我对未来充满期待', options: ['前途光明', '不好说', '毁灭吧'] },
  { id: 7, text: '我经常反思自己的行为', options: ['经常', '偶尔', '从不'] },
  { id: 8, text: '我在感情中比较理性', options: ['非常理性', '半理性半感性', '纯感性'] },
  { id: 9, text: '我容易感到焦虑', options: ['经常', '偶尔', '心很大'] },
  { id: 10, text: '我喜欢尝试新鲜事物', options: ['超级喜欢', '看情况', '旧的就挺好'] },
  { id: 11, text: '我做事主要为了取得成果和进步', options: ['是的', '一半一半', '不惹麻烦就行'] },
  { id: 12, text: '对象超过5小时没回消息，说自己窜稀了', options: ['理解并关心', '半信半疑', "？？？你没事吧"] },
  { id: 13, text: '我经常熬夜', options: ['天天熬', '看心情', '早睡早起'] },
  { id: 14, text: '我觉得钱够花就行', options: ['完全同意', '还行吧', '越多越好'] },
  { id: 15, text: '我会因为别人的一句话想很久', options: ['经常', '偶尔', '不会'] },
  { id: 16, text: '我在团队中通常扮演什么角色', options: ['领导者', '配合者', '隐形人'] },
  { id: 17, text: '我对工作的态度是', options: ['事业型', '打工型', '躺平型'] },
  { id: 18, text: '男神/女神邀你打游戏但你却要晚自习', options: ['冲！', '纠结一下再冲', '晚自习要紧'] },
  { id: 19, text: '你觉得自己最大的优点是', options: ['善良', '聪明', '脸皮厚'] },
  { id: 20, text: '如果中了彩票你会', options: ['环游世界', '先买房', '继续上班'] },
  { id: 21, text: '我在感情里经常被对方抛弃', options: ['扎心了', '偶尔', '不可能'] },
  { id: 22, text: '你因便秘坐在马桶上长达30分钟', options: ['刷手机很淡定', '焦虑到冒汗', '根本坐不住'] },
  { id: 23, text: '朋友找你倾诉你会', options: ['认真安慰', '跟着一起骂', '开始讲自己的事'] },
  { id: 24, text: '你对加班的态度是', options: ['可以接受', '给钱就行', '拒绝'] },
  { id: 25, text: '你觉得自己像什么动物', options: ['狼', '猫', '吗喽'] },
  { id: 26, text: '周末你一般会', options: ['出门嗨', '宅家', '不知道'] },
  { id: 27, text: '你觉得自己心理年龄', options: ['比实际小', '差不多', '比实际大'] },
  { id: 28, text: '看到别人秀恩爱你会', options: ['祝福', '酸了', '关我屁事'] },
  { id: 29, text: '你觉得自己是社牛还是社恐', options: ['社牛', '中间态', '社恐'] },
  { id: 30, text: '你对目前的生活满意吗', options: ['很满意', '还行', '不满意'] },
  { id: 31, text: '此题没有题目，请盲选', options: ['A', 'B', 'C'], special: true }
]

module.exports = { questions }
```

- [ ] **Step 8: Create personalities.js (mock data with 10 core + fallback)**

```js
const personalities = {
  'MALO': {
    name: '吗喽',
    shortDesc: '拒绝内卷的躺平心态',
    desc: 'MALO吗喽，已经看透了生活的本质——努力没用，不如躺着。不内卷也不躺平，而是在精神上达到了"随便吧"的境界。你是一只好脾气的吗喽，对生活没有太多要求，但也不会太抱怨。你的超能力是在任何场合都能找到摸鱼的方法。',
    vector: [1, 1, 2, 2, 1, 2, 1, 1, 3, 2, 1, 2, 1, 2, 1],
    tags: ['躺平', '摸鱼', '佛系', '随便吧']
  },
  'DEAD': {
    name: '死者',
    shortDesc: '摆烂逃避型人格',
    desc: 'DEAD死者，活着但已经死了。你的精神状态就像周一早上七点的闹钟——响是响了，但没什么用。面对生活你选择装死，因为醒着太痛苦了。但有趣的是，你其实还挺享受这种"已死"状态的。',
    vector: [1, 1, 1, 3, 1, 1, 1, 1, 3, 1, 1, 3, 1, 1, 1],
    tags: ['装死', '摆烂', '已死', '不想活']
  },
  'SEXY': {
    name: '尤物',
    shortDesc: '自信爆棚魅力型',
    desc: 'SEXY尤物，你对自己的魅力有着谜之自信。不是自恋，是真的觉得自己是世界中心。走在路上觉得自己像拍MV，吃个泡面都觉得自己是电影主角。这种自信让人又羡慕又觉得好笑。',
    vector: [3, 3, 2, 2, 3, 2, 3, 3, 1, 3, 2, 1, 2, 3, 3],
    tags: ['自信', '魅力', '主角', '谜之']
  },
  'FUCK': {
    name: '草者',
    shortDesc: '暴躁直率型',
    desc: 'FUCK草者，你的口头禅可能包含各种语气词。面对不爽的事情你选择直接表达，不藏着掖着。在"内卷"和"躺平"之间你选择了"发疯"。你的情绪稳定程度取决于今天遇到了多少傻X。',
    vector: [2, 3, 2, 3, 1, 1, 2, 3, 3, 1, 3, 1, 3, 2, 1],
    tags: ['暴躁', '直率', '发疯', '不装了']
  },
  'OJBK': {
    name: '无所谓人',
    shortDesc: '极致佛系型',
    desc: 'OJBK无所谓人，你的口头禅是"都行""可以""随便"。你的人生哲学是：既然改变不了世界，那就让世界改变你。你像一块海绵，吸收一切但不做反应。在MBTI中你可能是ENTP，但在SBTI中你就是无所谓。',
    vector: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    tags: ['无所谓', '都行', '随便', '佛系']
  },
  'IMSB': {
    name: '自我攻击者',
    shortDesc: '内耗自责型',
    desc: 'IMSB自我攻击者，你是自己的最佳黑粉。别人还没说你，你已经把自己骂了一百遍。你的大脑就像一个24小时不间断的弹幕："你怎么这么蠢""这都做不好""活着干嘛"。但奇怪的是，你居然觉得这样还挺舒服的。',
    vector: [1, 1, 3, 3, 2, 1, 1, 1, 3, 2, 1, 3, 2, 1, 2],
    tags: ['内耗', '自责', '自我攻击', '黑粉']
  },
  'HAPPY': {
    name: '傻乐者',
    shortDesc: '乐观躺平型',
    desc: 'HAPPY傻乐者，你的人生信条是"傻乐就完事了"。别人觉得你心大，其实你只是不想想太多。世界那么大，烦恼那么多，何必呢？你像一颗向日葵，永远朝着阳光笑，背后是阴影但你从不回头。',
    vector: [2, 2, 1, 1, 2, 1, 2, 1, 1, 2, 2, 1, 1, 2, 2],
    tags: ['傻乐', '乐观', '心大', '不想了']
  },
  'LOVE': {
    name: '多情者',
    shortDesc: '感情丰富型',
    desc: 'LOVE-R多情者，你在感情里永远是最投入的那个。看个广告都能哭，听首歌都能想到前任。你的感情世界丰富多彩，就像一部永远在更新的狗血剧。别人谈恋爱是体验生活，你谈恋爱是在渡劫。',
    vector: [2, 1, 3, 3, 3, 3, 1, 2, 3, 1, 3, 3, 2, 2, 1],
    tags: ['多情', '感性', '恋爱脑', '渡劫']
  },
  'ATM': {
    name: '送钱者',
    shortDesc: '大方慷慨型',
    desc: 'ATM-er送钱者，你的钱包永远在为别人服务。朋友借钱你第一个转，聚餐永远你买单。不是你有钱，而是你不好意思拒绝。你是行走的ATM机，不同的是别人取钱你取的是"不好意思"。',
    vector: [1, 2, 1, 2, 2, 1, 3, 1, 2, 3, 2, 1, 2, 1, 2],
    tags: ['大方', '好面子', 'ATM', '不好意思']
  },
  'SOLO': {
    name: '孤儿',
    shortDesc: '独立孤狼型',
    desc: 'SOLO孤儿，你不是没有朋友，只是觉得一个人挺好的。社交对你来说是消耗品，独处才是充电。你像一座孤岛，表面上很安静，内心其实在说"别来烦我"。但你偶尔也会想，是不是该多认识认识人。',
    vector: [3, 3, 3, 2, 1, 3, 2, 3, 2, 1, 1, 3, 3, 1, 1],
    tags: ['独行', '孤狼', '别烦我', '孤岛']
  },
  'DEFAULT': {
    name: '神秘人',
    shortDesc: '无法归类の存在',
    desc: '系统对你的分析结果是——无法归类。你不是任何已知人格，你是一个全新的品种。这说明什么？说明你可能真的很特别，也可能这个测试真的很烂。不管怎样，恭喜你获得了"独一无二"的称号。',
    vector: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    tags: ['神秘', '无法归类', '独一无二', '测试很烂']
  },
  'SPECIAL': {
    name: '盲选大师',
    shortDesc: '此题没有题目，但你选了A',
    desc: '第31题明明说"请盲选"，你居然真的选了A。这种无条件的信任和随性让人佩服。你的人生哲学是：既然不知道规则，那就就随便来吧。有时候，最不经意的选择反而最接近真实的自己。',
    vector: [],
    tags: ['盲选', '随性', '信任', '意外']
  }
}

module.exports = { personalities }
```

- [ ] **Step 9: Verify in WeChat DevTools**
  - Open WeChat DevTools → Import project from `/Users/summer2077/Desktop/sbti`
  - Expected: No compilation errors, shows home page tab (empty since pages don't exist yet)
  - The project skeleton is ready for page building

- [ ] **Step 10: Commit**

```bash
git add .
git commit -m "init: SBTi mini program scaffold with doodle styles, algorithm, and mock data"
```

---

### Task 2: Doodle UI Components

**Files:**
- Create: `miniprogram/components/doodle-button/doodle-button.wxml`
- Create: `miniprogram/components/doodle-button/doodle-button.wxss`
- Create: `miniprogram/components/doodle-button/doodle-button.js`
- Create: `miniprogram/components/doodle-button/doodle-button.json`
- Create: `miniprogram/components/doodle-card/doodle-card.wxml`
- Create: `miniprogram/components/doodle-card/doodle-card.wxss`
- Create: `miniprogram/components/doodle-card/doodle-card.js`
- Create: `miniprogram/components/doodle-card/doodle-card.json`
- Create: `miniprogram/components/doodle-progress/doodle-progress.wxml`
- Create: `miniprogram/components/doodle-progress/doodle-progress.wxss`
- Create: `miniprogram/components/doodle-progress/doodle-progress.js`
- Create: `miniprogram/components/doodle-progress/doodle-progress.json`

- [ ] **Step 1: Create doodle-button component**

```html
<!-- doodle-button.wxml -->
<view class="doodle-button {{variant}}" style="{{customStyle}}" bindtap="onTap">
  <slot></slot>
</view>
```

```css
/* doodle-button.wxss */
.doodle-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 48rpx;
  font-size: 32rpx;
  font-weight: 700;
  border: 3px solid var(--ink);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  transition: all 0.15s ease;
  animation: doodle-shake 3s ease-in-out infinite;
}

.doodle-button:active {
  transform: scale(0.95);
  border-width: 5px;
}

.primary {
  background-color: var(--accent1);
  color: #fff;
}

.secondary {
  background-color: var(--accent3);
  color: var(--ink);
}

.outline {
  background-color: transparent;
  color: var(--ink);
}

.large {
  padding: 32rpx 64rpx;
  font-size: 40rpx;
}
```

```js
// doodle-button.js
Component({
  properties: {
    variant: { type: String, value: 'primary' },
    customStyle: { type: String, value: '' }
  },
  methods: {
    onTap() {
      this.triggerEvent('tap')
    }
  }
})
```

```json
// doodle-button.json
{
  "component": true,
  "usingComponents": {}
}
```

- [ ] **Step 2: Create doodle-card component**

```html
<!-- doodle-card.wxml -->
<view class="doodle-card" style="{{customStyle}}">
  <view class="doodle-card__header" wx:if="{{title}}">
    <text class="doodle-card__title">{{title}}</text>
  </view>
  <view class="doodle-card__body">
    <slot></slot>
  </view>
</view>
```

```css
/* doodle-card.wxss */
.doodle-card {
  background: #fff;
  border: 3px solid var(--ink);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  padding: 24rpx;
  margin: 16rpx 0;
  position: relative;
}

.doodle-card::before {
  content: '';
  position: absolute;
  top: -3px;
  left: 20%;
  right: 20%;
  height: 3px;
  background: var(--ink);
  border-radius: 50%;
  transform: rotate(-0.5deg);
}

.doodle-card__header {
  padding-bottom: 16rpx;
  border-bottom: 2px dashed var(--accent2);
  margin-bottom: 16rpx;
}

.doodle-card__title {
  font-size: 36rpx;
  font-weight: 700;
  color: var(--ink);
}

.doodle-card__body {
  padding: 8rpx 0;
}
```

```js
// doodle-card.js
Component({
  properties: {
    title: { type: String, value: '' },
    customStyle: { type: String, value: '' }
  }
})
```

```json
// doodle-card.json
{
  "component": true,
  "usingComponents": {}
}
```

- [ ] **Step 3: Create doodle-progress component**

```html
<!-- doodle-progress.wxml -->
<view class="doodle-progress">
  <view class="doodle-progress__bar">
    <view class="doodle-progress__fill" style="width: {{percent}}%"></view>
  </view>
  <text class="doodle-progress__text">{{current}}/{{total}}</text>
</view>
```

```css
/* doodle-progress.wxss */
.doodle-progress {
  display: flex;
  align-items: center;
  gap: 16rpx;
  width: 100%;
}

.doodle-progress__bar {
  flex: 1;
  height: 20rpx;
  border: 3px solid var(--ink);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  overflow: hidden;
  background: #f0f0e0;
}

.doodle-progress__fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent2), var(--accent1));
  border-radius: inherit;
  transition: width 0.3s ease;
}

.doodle-progress__text {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--ink);
  min-width: 80rpx;
  text-align: right;
}
```

```js
// doodle-progress.js
Component({
  data: {
    percent: 0
  },
  properties: {
    current: { type: Number, value: 0 },
    total: { type: Number, value: 1 }
  },
  observers: {
    'current, total': function(current, total) {
      this.setData({ percent: total > 0 ? (current / total * 100).toFixed(1) : 0 })
    }
  }
})
```

```json
// doodle-progress.json
{
  "component": true,
  "usingComponents": {}
}
```

- [ ] **Step 4: Verify in DevTools**
  - Components should render correctly when used in pages (verified in next tasks)

- [ ] **Step 5: Commit**

```bash
git add miniprogram/components/
git commit -m "feat: add doodle-button, doodle-card, doodle-progress components"
```

---

### Task 2.5: Radar Chart Component

**Files:**
- Create: `miniprogram/components/radar-chart/radar-chart.wxml`
- Create: `miniprogram/components/radar-chart/radar-chart.wxss`
- Create: `miniprogram/components/radar-chart/radar-chart.js`
- Create: `miniprogram/components/radar-chart/radar-chart.json`

- [ ] **Step 1: Create radar-chart component (simple Canvas-based, no echarts dependency)**

```html
<!-- radar-chart.wxml -->
<canvas type="2d" id="radarCanvas" class="radar-canvas" style="width: {{canvasWidth}}px; height: {{canvasHeight}}px;"></canvas>
```

```css
/* radar-chart.wxss */
.radar-canvas {
  display: block;
  margin: 0 auto;
}
```

```js
// radar-chart.js
const { DIMENSION_NAMES } = require('../../utils/algorithm')

Component({
  data: {
    canvasWidth: 300,
    canvasHeight: 300
  },

  properties: {
    values: { type: Array, value: [] }  // 15 values (1/2/3)
  },

  observers: {
    'values': function(values) {
      if (values.length > 0) {
        this.drawRadar(values)
      }
    }
  },

  methods: {
    drawRadar(values) {
      const query = wx.createSelectorQuery().in(this)
      query.select('#radarCanvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res[0]) return

          const canvas = res[0].node
          const ctx = canvas.getContext('2d')
          const dpr = wx.getWindowInfo().pixelRatio
          const width = this.data.canvasWidth
          const height = this.data.canvasHeight

          canvas.width = width * dpr
          canvas.height = height * dpr
          ctx.scale(dpr, dpr)

          const cx = width / 2
          const cy = height / 2
          const radius = Math.min(cx, cy) - 40
          const dims = DIMENSION_NAMES.slice(0, values.length)

          // Draw grid (3 concentric rings for L/M/H)
          for (let level = 1; level <= 3; level++) {
            const r = (radius / 3) * level
            ctx.beginPath()
            ctx.strokeStyle = '#e0e0e0'
            ctx.lineWidth = 1
            for (let i = 0; i <= dims.length; i++) {
              const angle = (Math.PI * 2 / dims.length) * i - Math.PI / 2
              const x = cx + r * Math.cos(angle)
              const y = cy + r * Math.sin(angle)
              if (i === 0) ctx.moveTo(x, y)
              else ctx.lineTo(x, y)
            }
            ctx.stroke()
          }

          // Draw axis lines
          for (let i = 0; i < dims.length; i++) {
            const angle = (Math.PI * 2 / dims.length) * i - Math.PI / 2
            ctx.beginPath()
            ctx.strokeStyle = '#e0e0e0'
            ctx.moveTo(cx, cy)
            ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle))
            ctx.stroke()
          }

          // Draw data polygon
          ctx.beginPath()
          ctx.fillStyle = 'rgba(255, 107, 107, 0.3)'
          ctx.strokeStyle = '#FF6B6B'
          ctx.lineWidth = 2
          for (let i = 0; i <= dims.length; i++) {
            const idx = i % dims.length
            const val = values[idx] / 3  // normalize to 0-1
            const angle = (Math.PI * 2 / dims.length) * i - Math.PI / 2
            const x = cx + radius * val * Math.cos(angle)
            const y = cy + radius * val * Math.sin(angle)
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.fill()
          ctx.stroke()

          // Draw labels
          ctx.fillStyle = '#888'
          ctx.font = '10px sans-serif'
          ctx.textAlign = 'center'
          for (let i = 0; i < dims.length; i++) {
            const angle = (Math.PI * 2 / dims.length) * i - Math.PI / 2
            const labelRadius = radius + 15
            const x = cx + labelRadius * Math.cos(angle)
            const y = cy + labelRadius * Math.sin(angle)
            ctx.fillText(dims[i], x, y + 4)
          }
        })
    }
  }
})
```

```json
// radar-chart.json
{
  "component": true,
  "usingComponents": {}
}
```

- [ ] **Step 2: Update result.wxml to use radar chart**

Replace the TODO placeholder in result.wxml:
```html
<!-- Replace this: -->
<view class="radar-section">
  <!-- TODO: Add echarts radar chart here -->
</view>

<!-- With this: -->
<view class="radar-section center-flex">
  <radar-chart values="{{result.dimensionVector}}" />
</view>
```

And update result.json:
```json
{
  "usingComponents": {
    "doodle-button": "/components/doodle-button/doodle-button",
    "doodle-card": "/components/doodle-card/doodle-card",
    "radar-chart": "/components/radar-chart/radar-chart"
  },
  "navigationBarTitleText": "测试结果"
}
```

- [ ] **Step 3: Verify in DevTools**
  - Radar chart renders with 15-dimension data
  - Grid lines, data polygon, and labels are visible

- [ ] **Step 4: Commit**

```bash
git add miniprogram/components/radar-chart/
git commit -m "feat: add radar-chart component for 15-dimension visualization"
```

---

### Task 3: Home Page (Index)

**Files:**
- Create: `miniprogram/pages/index/index.wxml`
- Create: `miniprogram/pages/index/index.wxss`
- Create: `miniprogram/pages/index/index.js`
- Create: `miniprogram/pages/index/index.json`
- Modify: `miniprogram/app.json` (register page)

- [ ] **Step 1: Create index.wxml**

```html
<!-- pages/index/index.wxml -->
<view class="page-container center-flex">
  <view class="home-container">
    <!-- Logo area -->
    <view class="logo-area center-flex">
      <text class="logo-main doodle-shake">SBTi</text>
    </view>
    <text class="logo-subtitle">Silly Big Personality Test</text>
    <text class="logo-subtitle-cn">傻逼大人格测试</text>

    <!-- Start button -->
    <view class="start-btn-wrapper">
      <doodle-button variant="primary" bind:tap="startQuiz">
        开始测试
      </doodle-button>
    </view>

    <!-- Stats -->
    <view class="stats-area" wx:if="{{totalCount > 0}}">
      <text class="stats-text">已有 {{totalCount}} 人参与了测试</text>
    </view>

    <!-- Decorative elements -->
    <view class="deco deco-1">✦</view>
    <view class="deco deco-2">~</view>
    <view class="deco deco-3">✿</view>
  </view>
</view>
```

```css
/* pages/index/index.wxss */
.home-container {
  text-align: center;
  padding: 60rpx 40rpx;
  position: relative;
}

.logo-area {
  margin-bottom: 20rpx;
}

.logo-main {
  font-size: 140rpx;
  font-weight: 900;
  color: var(--ink);
  letter-spacing: 8rpx;
  text-shadow: 4rpx 4rpx 0 var(--accent3);
}

.logo-subtitle {
  display: block;
  font-size: 24rpx;
  color: var(--text-light);
  margin-top: 8rpx;
  letter-spacing: 2rpx;
}

.logo-subtitle-cn {
  display: block;
  font-size: 28rpx;
  color: var(--accent1);
  margin-top: 8rpx;
  font-weight: 700;
}

.start-btn-wrapper {
  margin: 80rpx auto;
}

.stats-area {
  margin-top: 60rpx;
}

.stats-text {
  font-size: 24rpx;
  color: var(--text-light);
}

/* Decorative elements */
.deco {
  position: absolute;
  font-size: 40rpx;
  opacity: 0.3;
  animation: doodle-shake 4s ease-in-out infinite;
}

.deco-1 { top: 10%; left: 10%; color: var(--accent2); }
.deco-2 { top: 20%; right: 15%; color: var(--accent1); }
.deco-3 { bottom: 20%; left: 20%; color: var(--accent5); }
```

```js
// pages/index/index.js
const { getGlobalStats } = require('../../utils/cloud')

Page({
  data: {
    totalCount: 0
  },

  onShow() {
    this.loadStats()
  },

  async loadStats() {
    try {
      const stats = await getGlobalStats()
      this.setData({ totalCount: stats.totalCount || 0 })
    } catch (e) {
      // Stats not available yet, show 0
    }
  },

  startQuiz() {
    wx.navigateTo({ url: '/pages/quiz/quiz' })
  }
})
```

```json
// pages/index/index.json
{
  "usingComponents": {
    "doodle-button": "/components/doodle-button/doodle-button"
  },
  "navigationBarTitleText": "SBTi"
}
```

- [ ] **Step 2: Verify in DevTools**
  - Home page should show SBTi logo, "开始测试" button, decorative elements
  - Clicking button should navigate to quiz page (404 since quiz doesn't exist yet — that's fine for now)

- [ ] **Step 3: Commit**

```bash
git add miniprogram/pages/index/
git commit -m "feat: add home page with doodle logo and start button"
```

---

### Task 4: Quiz Page

**Files:**
- Create: `miniprogram/pages/quiz/quiz.wxml`
- Create: `miniprogram/pages/quiz/quiz.wxss`
- Create: `miniprogram/pages/quiz/quiz.js`
- Create: `miniprogram/pages/quiz/quiz.json`

- [ ] **Step 1: Create quiz.wxml**

```html
<!-- pages/quiz/quiz.wxml -->
<view class="page-container">
  <!-- Progress bar -->
  <doodle-progress current="{{currentQuestion + 1}}" total="{{questions.length}}" />

  <!-- Question card -->
  <view class="question-card" wx:if="{{question}}">
    <text class="question-text">{{question.text}}</text>
  </view>

  <!-- Options -->
  <view class="options-area" wx:if="{{question}}">
    <view
      class="option-card {{selectedOption === index ? 'selected' : ''}}"
      wx:for="{{question.options}}"
      wx:key="index"
      data-index="{{index}}"
      bindtap="selectOption"
    >
      <text class="option-label">{{['A', 'B', 'C'][index]}}</text>
      <text class="option-text">{{item}}</text>
      <view class="option-check" wx:if="{{selectedOption === index}}">✓</view>
    </view>
  </view>

  <!-- Navigation -->
  <view class="nav-area">
    <doodle-button
      variant="outline"
      wx:if="{{currentQuestion > 0}}"
      bind:tap="prevQuestion"
      customStyle="margin-right: 20rpx;"
    >
      上一题
    </doodle-button>
  </view>
</view>
```

```css
/* pages/quiz/quiz.wxss */
.question-card {
  background: #fff;
  border: 3px solid var(--ink);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  padding: 40rpx 30rpx;
  margin: 40rpx 0;
  transform: rotate(-0.5deg);
}

.question-text {
  font-size: 36rpx;
  font-weight: 600;
  color: var(--ink);
  line-height: 1.6;
}

.options-area {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  margin-top: 30rpx;
}

.option-card {
  background: #fff;
  border: 3px solid var(--ink);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  padding: 28rpx 30rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  transition: all 0.2s ease;
}

.option-card:active {
  transform: scale(0.97);
  border-width: 5px;
}

.option-card.selected {
  background: var(--accent3);
  border-width: 5px;
  border-color: var(--accent1);
}

.option-label {
  font-size: 32rpx;
  font-weight: 900;
  color: var(--accent1);
  min-width: 40rpx;
}

.option-text {
  flex: 1;
  font-size: 30rpx;
  color: var(--text);
}

.option-check {
  font-size: 36rpx;
  color: var(--accent1);
  font-weight: 900;
}

.nav-area {
  display: flex;
  justify-content: center;
  margin-top: 40rpx;
}
```

```js
// pages/quiz/quiz.js
const { questions } = require('../../utils/questions')
const { calculateResult } = require('../../utils/algorithm')
const { personalities } = require('../../utils/personalities')

Page({
  data: {
    questions: questions,
    currentQuestion: 0,
    answers: [],
    question: null,
    selectedOption: -1
  },

  onLoad() {
    this.setData({
      question: questions[0],
      answers: new Array(questions.length).fill(-1)
    })
  },

  selectOption(e) {
    const index = e.currentTarget.dataset.index
    const { currentQuestion, answers, questions } = this.data

    // Update answer
    answers[currentQuestion] = index
    this.setData({ answers, selectedOption: index })

    // Auto next after short delay
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        this.goToQuestion(currentQuestion + 1)
      } else {
        this.submitQuiz()
      }
    }, 300)
  },

  prevQuestion() {
    if (this.data.currentQuestion > 0) {
      this.goToQuestion(this.data.currentQuestion - 1)
    }
  },

  goToQuestion(index) {
    this.setData({
      currentQuestion: index,
      question: this.data.questions[index],
      selectedOption: this.data.answers[index]
    })
  },

  submitQuiz() {
    wx.showLoading({ title: '计算中...' })

    // Calculate result locally
    const result = calculateResult(this.data.answers, personalities)

    // Submit to cloud (fire and forget)
    wx.cloud.callFunction({
      name: 'submitTest',
      data: {
        answers: this.data.answers,
        personality: result.personalityKey,
        dimensionVector: result.dimensionVector
      }
    }).catch(() => {})

    wx.hideLoading()

    // Navigate to result
    wx.navigateTo({
      url: `/pages/result/result?result=${encodeURIComponent(JSON.stringify(result))}`
    })
  }
})
```

```json
// pages/quiz/quiz.json
{
  "usingComponents": {
    "doodle-button": "/components/doodle-button/doodle-button",
    "doodle-progress": "/components/doodle-progress/doodle-progress"
  },
  "navigationBarTitleText": "SBTi 测试"
}
```

- [ ] **Step 2: Verify in DevTools**
  - Navigate from home page to quiz
  - Should see progress bar, question card, 3 options
  - Clicking option auto-advances to next question
  - "上一题" button appears after first question
  - After last question, navigates to result page

- [ ] **Step 3: Commit**

```bash
git add miniprogram/pages/quiz/
git commit -m "feat: add quiz page with auto-advance and local scoring"
```

---

### Task 5: Result Page

**Files:**
- Create: `miniprogram/pages/result/result.wxml`
- Create: `miniprogram/pages/result/result.wxss`
- Create: `miniprogram/pages/result/result.js`
- Create: `miniprogram/pages/result/result.json`
- Create: `miniprogram/utils/share-card.js`

- [ ] **Step 1: Create result.js first (share-card utility)**

```js
// utils/share-card.js
/**
 * Generate share card image using Canvas 2D
 */
function generateShareCard(personality, personalityDesc) {
  return new Promise((resolve, reject) => {
    const query = wx.createSelectorQuery()
    query.select('#shareCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) {
          reject(new Error('Canvas not found'))
          return
        }

        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getWindowInfo().pixelRatio

        canvas.width = 750 * dpr
        canvas.height = 1200 * dpr
        ctx.scale(dpr, dpr)

        // Background
        ctx.fillStyle = '#FFFDF5'
        ctx.fillRect(0, 0, 750, 1200)

        // Border
        ctx.strokeStyle = '#1A1A2E'
        ctx.lineWidth = 6
        ctx.strokeRect(20, 20, 710, 1160)

        // SBTi Logo
        ctx.fillStyle = '#1A1A2E'
        ctx.font = 'bold 80px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('SBTi', 375, 120)

        // Decorative line
        ctx.strokeStyle = '#FF6B6B'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(200, 150)
        ctx.lineTo(550, 150)
        ctx.stroke()

        // Personality name
        ctx.fillStyle = '#FF6B6B'
        ctx.font = 'bold 100px sans-serif'
        ctx.fillText(personality.name, 375, 300)

        // English abbreviation
        ctx.fillStyle = '#888'
        ctx.font = '36px sans-serif'
        ctx.fillText(personality.key, 375, 360)

        // Description (truncated)
        ctx.fillStyle = '#2D2D2D'
        ctx.font = '32px sans-serif'
        const desc = personality.shortDesc || personality.desc.substring(0, 50)
        wrapText(ctx, desc, 375, 440, 600, 44)

        // Bottom text
        ctx.fillStyle = '#4ECDC4'
        ctx.font = 'bold 36px sans-serif'
        ctx.fillText('扫码测测你是什么人格', 375, 1050)

        ctx.fillStyle = '#888'
        ctx.font = '24px sans-serif'
        ctx.fillText('SBTi 傻逼大人格测试', 375, 1100)

        // TODO: Draw QR code here when available
        ctx.fillStyle = '#f0f0f0'
        ctx.fillRect(300, 900, 150, 150)
        ctx.fillStyle = '#888'
        ctx.font = '20px sans-serif'
        ctx.fillText('小程序码', 375, 980)

        wx.canvasToTempFilePath({
          canvas,
          success: (res) => resolve(res.tempFilePath),
          fail: reject
        })
      })
  })
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const chars = text.split('')
  let line = ''
  let currentY = y

  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i]
    const metrics = ctx.measureText(testLine)
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, currentY)
      line = chars[i]
      currentY += lineHeight
    } else {
      line = testLine
    }
  }
  ctx.fillText(line, x, currentY)
}

module.exports = { generateShareCard }
```

- [ ] **Step 2: Create result.wxml**

```html
<!-- pages/result/result.wxml -->
<view class="page-container center-flex">
  <view class="result-container">
    <!-- Personality reveal -->
    <view class="personality-reveal center-flex">
      <view>
        <text class="personality-name doodle-shake">{{result.personalityName}}</text>
        <text class="personality-key">{{result.personalityKey}}</text>
      </view>
    </view>

    <!-- Description -->
    <doodle-card title="{{result.personalityName}} 是这样的">
      <text class="personality-desc">{{result.personalityDesc}}</text>
    </doodle-card>

    <!-- Dimension scores -->
    <doodle-card title="你的15维人格向量">
      <view class="dimension-grid">
        <view class="dimension-item" wx:for="{{dimensionLabels}}" wx:key="index">
          <text class="dimension-label">{{item}}</text>
          <text class="dimension-value {{getLevelClass(result.dimensionVector[index])}}">
            {{getLevelLabel(result.dimensionVector[index])}}
          </text>
        </view>
      </view>
    </doodle-card>

    <!-- Radar chart placeholder -->
    <view class="radar-section">
      <!-- TODO: Add echarts radar chart here -->
    </view>

    <!-- Action buttons -->
    <view class="action-area">
      <doodle-button variant="primary" bind:tap="retakeQuiz">重新测一次</doodle-button>
      <doodle-button variant="secondary" bind:tap="generateShare">生成分享卡片</doodle-button>
      <doodle-button variant="outline" bind:tap="goDiscover">看看别人</doodle-button>
    </view>

    <!-- Test count -->
    <text class="test-count" wx:if="{{testCount > 1}}">这是你的第 {{testCount}} 次测试</text>
  </view>
</view>

<!-- Hidden canvas for share card -->
<canvas type="2d" id="shareCanvas" style="position:fixed;left:-9999px;top:-9999px;width:750px;height:1200px;"></canvas>
```

```css
/* pages/result/result.wxss */
.result-container {
  width: 100%;
  padding: 20rpx;
}

.personality-reveal {
  margin: 40rpx 0;
  text-align: center;
}

.personality-name {
  font-size: 100rpx;
  font-weight: 900;
  color: var(--accent1);
  display: block;
}

.personality-key {
  font-size: 28rpx;
  color: var(--text-light);
  letter-spacing: 4rpx;
  display: block;
  margin-top: 8rpx;
}

.personality-desc {
  font-size: 28rpx;
  line-height: 1.8;
  color: var(--text);
}

.dimension-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16rpx;
}

.dimension-item {
  text-align: center;
}

.dimension-label {
  display: block;
  font-size: 22rpx;
  color: var(--text-light);
}

.dimension-value {
  display: block;
  font-size: 32rpx;
  font-weight: 900;
  margin-top: 4rpx;
}

.dimension-value.level-L { color: var(--accent4); }
.dimension-value.level-M { color: var(--accent3); }
.dimension-value.level-H { color: var(--accent1); }

.action-area {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  align-items: center;
  margin: 40rpx 0;
}

.test-count {
  display: block;
  text-align: center;
  font-size: 24rpx;
  color: var(--text-light);
  margin-top: 20rpx;
}
```

```js
// pages/result/result.js
const { generateShareCard } = require('../../utils/share-card')
const { DIMENSION_NAMES } = require('../../utils/algorithm')

Page({
  data: {
    result: null,
    testCount: 0,
    dimensionLabels: DIMENSION_NAMES
  },

  onLoad(options) {
    if (options.result) {
      const result = JSON.parse(decodeURIComponent(options.result))
      this.setData({ result })
    }
    this.loadTestCount()
  },

  loadTestCount() {
    const db = wx.cloud.database()
    const records = db.collection('records')
    records.where({}).count().then(res => {
      this.setData({ testCount: res.total })
    }).catch(() => {})
  },

  getLevelLabel(level) {
    return ['L', 'M', 'H'][level - 1] || 'M'
  },

  getLevelClass(level) {
    return 'level-' + this.getLevelLabel(level)
  },

  retakeQuiz() {
    wx.navigateBack()
  },

  goDiscover() {
    wx.switchTab({ url: '/pages/discover/discover' })
  },

  async generateShare() {
    wx.showLoading({ title: '生成中...' })
    try {
      const { personality } = this.data.result
      const path = await generateShareCard({
        name: this.data.result.personalityName,
        key: this.data.result.personalityKey,
        shortDesc: this.data.result.personalityDesc
      })

      wx.hideLoading()

      // Save to album
      wx.saveImageToPhotosAlbum({
        filePath: path,
        success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
        fail: () => {
          // Show preview instead
          wx.previewImage({ urls: [path] })
        }
      })
    } catch (e) {
      wx.hideLoading()
      wx.showToast({ title: '生成失败', icon: 'none' })
    }
  }
})
```

```json
// pages/result/result.json
{
  "usingComponents": {
    "doodle-button": "/components/doodle-button/doodle-button",
    "doodle-card": "/components/doodle-card/doodle-card"
  },
  "navigationBarTitleText": "测试结果"
}
```

- [ ] **Step 3: Verify in DevTools**
  - Complete a quiz from home page → quiz → result
  - Result page should show personality name, description, 15-dimension grid
  - "重新测一次" goes back to quiz
  - "看看别人" goes to discover tab
  - "生成分享卡片" saves image to album (may need permission prompt)

- [ ] **Step 4: Commit**

```bash
git add miniprogram/pages/result/ miniprogram/utils/share-card.js
git commit -m "feat: add result page with personality display and share card"
```

---

### Task 6: Cloud Functions

**Files:**
- Create: `cloudfunctions/submitTest/index.js`
- Create: `cloudfunctions/submitTest/package.json`
- Create: `cloudfunctions/getStats/index.js`
- Create: `cloudfunctions/getStats/package.json`
- Create: `cloudfunctions/updateStats/index.js`
- Create: `cloudfunctions/updateStats/package.json`
- Create: `miniprogram/utils/cloud.js`

- [ ] **Step 1: Create cloud.js wrapper**

```js
// miniprogram/utils/cloud.js
const db = wx.cloud.database()

/**
 * Get global statistics
 */
async function getGlobalStats() {
  try {
    const result = await db.collection('stats').doc('global').get()
    return result.data
  } catch (e) {
    return { totalCount: 0, personalityCounts: {} }
  }
}

/**
 * Get user's test history (filtered by current user's openid)
 */
async function getUserHistory(page = 1, pageSize = 10) {
  const openid = getApp().globalData.openid
  if (!openid) return []

  const result = await db.collection('records')
    .where({ _openid: openid })
    .orderBy('createdAt', 'desc')
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .get()
  return result.data
}

/**
 * Get personality ranking by time period
 */
async function getPersonalityRank(period = 'all') {
  const stats = await getGlobalStats()
  const { personalityCounts, weeklyCounts, monthlyCounts } = stats

  let counts = personalityCounts || {}
  if (period === 'week') counts = weeklyCounts || {}
  if (period === 'month') counts = monthlyCounts || {}

  const total = Object.values(counts).reduce((a, b) => a + b, 0)

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({
      key,
      count,
      percentage: total > 0 ? (count / total * 100).toFixed(1) : 0
    }))
}

module.exports = {
  getGlobalStats,
  getUserHistory,
  getPersonalityRank
}
```

- [ ] **Step 2: Create getOpenId cloud function (simple utility)**

```js
// cloudfunctions/getOpenId/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  return { OPENID }
}
```

```json
// cloudfunctions/getOpenId/package.json
{
  "name": "getOpenId",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 3: Create submitTest cloud function**

```js
// cloudfunctions/submitTest/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { answers, personality, dimensionVector } = event

  try {
    // Save test record
    await db.collection('records').add({
      data: {
        _openid: OPENID,
        answers,
        personality,
        dimensionVector,
        createdAt: db.serverDate()
      }
    })

    // Update user stats
    const userQuery = await db.collection('users').where({ _openid: OPENID }).get()

    if (userQuery.data.length > 0) {
      await db.collection('users').doc(userQuery.data[0]._id).update({
        data: { totalTests: _.inc(1) }
      })
    } else {
      await db.collection('users').add({
        data: {
          _openid: OPENID,
          nickname: event.nickname || '',
          avatarUrl: event.avatarUrl || '',
          totalTests: 1,
          createdAt: db.serverDate()
        }
      })
    }

    // Update global stats (upsert: try update, fall back to create)
    try {
      await db.collection('stats').doc('global').update({
        data: {
          totalCount: _.inc(1),
          [`personalityCounts.${personality}`]: _.inc(1),
          updatedAt: db.serverDate()
        }
      })
    } catch (statsErr) {
      // Stats doc doesn't exist yet, create it
      await db.collection('stats').add({
        data: {
          _id: 'global',
          totalCount: 1,
          personalityCounts: { [personality]: 1 },
          updatedAt: db.serverDate()
        }
      })
    }

    return { success: true }
  } catch (err) {
    console.error('submitTest error:', err)
    return { success: false, error: err.message }
  }
}
```

```json
// cloudfunctions/submitTest/package.json
{
  "name": "submitTest",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 4: Create getStats cloud function**

```js
// cloudfunctions/getStats/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const result = await db.collection('stats').doc('global').get()
    return { success: true, data: result.data }
  } catch (err) {
    return { success: true, data: { totalCount: 0, personalityCounts: {} } }
  }
}
```

```json
// cloudfunctions/getStats/package.json
{
  "name": "getStats",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 5: Create updateStats cloud function (scheduled)**

```js
// cloudfunctions/updateStats/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  try {
    // Aggregate all records
    const records = await db.collection('records').get()

    const personalityCounts = {}
    records.data.forEach(record => {
      const p = record.personality
      personalityCounts[p] = (personalityCounts[p] || 0) + 1
    })

    // Update or create stats
    const statsQuery = await db.collection('stats').doc('global').get()

    if (statsQuery.data) {
      await db.collection('stats').doc('global').update({
        data: {
          totalCount: records.data.length,
          personalityCounts,
          updatedAt: db.serverDate()
        }
      })
    } else {
      await db.collection('stats').add({
        data: {
          _id: 'global',
          totalCount: records.data.length,
          personalityCounts,
          updatedAt: db.serverDate()
        }
      })
    }

    return { success: true, count: records.data.length }
  } catch (err) {
    console.error('updateStats error:', err)
    return { success: false, error: err.message }
  }
}
```

```json
// cloudfunctions/updateStats/package.json
{
  "name": "updateStats",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 6: Update quiz.js to use cloud function**

Modify the `submitQuiz` method in `pages/quiz/quiz.js`:

```js
  async submitQuiz() {
    wx.showLoading({ title: '计算中...' })

    const result = calculateResult(this.data.answers, personalities)

    // Submit to cloud (fire and forget)
    const userInfo = wx.getStorageSync('userInfo') || {}
    wx.cloud.callFunction({
      name: 'submitTest',
      data: {
        answers: this.data.answers,
        personality: result.personalityKey,
        dimensionVector: result.dimensionVector,
        nickname: userInfo.nickName || '',
        avatarUrl: userInfo.avatarUrl || ''
      }
    }).catch(() => {})

    wx.hideLoading()

    wx.navigateTo({
      url: `/pages/result/result?result=${encodeURIComponent(JSON.stringify(result))}`
    })
  }
```

- [ ] **Step 6: Verify in DevTools**
  - Complete a test → check cloud console for records
  - Cloud functions need to be deployed via DevTools first
  - Verify `submitTest` creates records in `records` collection
  - Verify `getStats` returns aggregated data

- [ ] **Step 8: Commit**

```bash
git add cloudfunctions/ miniprogram/utils/cloud.js
git commit -m "feat: add cloud functions for test submission and stats"
```

---

### Task 7: Discover Page

**Files:**
- Create: `miniprogram/pages/discover/discover.wxml`
- Create: `miniprogram/pages/discover/discover.wxss`
- Create: `miniprogram/pages/discover/discover.js`
- Create: `miniprogram/pages/discover/discover.json`

- [ ] **Step 1: Create discover page**

```html
<!-- pages/discover/discover.wxml -->
<view class="page-container">
  <!-- Tab switcher -->
  <view class="tab-bar">
    <view class="tab-item {{activeTab === 0 ? 'active' : ''}}" bindtap="switchTab" data-tab="0">
      人格图鉴
    </view>
    <view class="tab-item {{activeTab === 1 ? 'active' : ''}}" bindtap="switchTab" data-tab="1">
      排行榜
    </view>
  </view>

  <!-- Personality Gallery -->
  <view wx:if="{{activeTab === 0}}" class="gallery-grid">
    <view class="gallery-card doodle-border"
          wx:for="{{personalityList}}"
          wx:key="key"
          bindtap="goPersonalityDetail"
          data-key="{{item.key}}">
      <text class="gallery-name">{{item.name}}</text>
      <text class="gallery-key">{{item.key}}</text>
      <text class="gallery-count" wx:if="{{item.count !== undefined}}">
        {{item.count}}人已测出 ({{item.percentage}}%)
      </text>
      <text class="gallery-count" wx:else>
        等你来测
      </text>
    </view>
  </view>

  <!-- Ranking -->
  <view wx:if="{{activeTab === 1}}" class="ranking-list">
    <!-- Time filter -->
    <view class="ranking-filter">
      <view class="filter-item {{rankPeriod === 'week' ? 'active' : ''}}" bindtap="changePeriod" data-period="week">本周</view>
      <view class="filter-item {{rankPeriod === 'month' ? 'active' : ''}}" bindtap="changePeriod" data-period="month">本月</view>
      <view class="filter-item {{rankPeriod === 'all' ? 'active' : ''}}" bindtap="changePeriod" data-period="all">全部</view>
    </view>
    <view class="ranking-item doodle-border" wx:for="{{rankingList}}" wx:key="key">
      <view class="ranking-rank {{index < 3 ? 'top-' + (index + 1) : ''}}">
        <text wx:if="{{index < 3}}">{{['🥇','🥈','🥉'][index]}}</text>
        <text wx:else>#{{index + 1}}</text>
      </view>
      <view class="ranking-info">
        <text class="ranking-name">{{item.name}}</text>
        <text class="ranking-detail">{{item.count}} 次 ({{item.percentage}}%)</text>
      </view>
    </view>
    <view class="empty-state" wx:if="{{rankingList.length === 0}}">
      <text>还没有人参与，来做第一个吧～</text>
    </view>
  </view>
</view>
```

```css
/* pages/discover/discover.wxss */
.tab-bar {
  display: flex;
  border-bottom: 3px solid var(--ink);
  margin-bottom: 30rpx;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 20rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: var(--text-light);
}

.tab-item.active {
  color: var(--accent1);
  border-bottom: 4px solid var(--accent1);
  margin-bottom: -3px;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
}

.gallery-card {
  background: #fff;
  padding: 30rpx 20rpx;
  text-align: center;
  min-height: 200rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8rpx;
}

.gallery-name {
  font-size: 40rpx;
  font-weight: 900;
  color: var(--ink);
}

.gallery-key {
  font-size: 22rpx;
  color: var(--text-light);
  letter-spacing: 2rpx;
}

.gallery-count {
  font-size: 22rpx;
  color: var(--accent2);
  margin-top: 8rpx;
}

.ranking-item {
  background: #fff;
  padding: 24rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 16rpx;
}

.ranking-rank {
  font-size: 28rpx;
  font-weight: 900;
  color: var(--text-light);
  min-width: 60rpx;
  text-align: center;
}

.ranking-rank.top-1 { color: #FFD700; }
.ranking-rank.top-2 { color: #C0C0C0; }
.ranking-rank.top-3 { color: #CD7F32; }

.ranking-info {
  flex: 1;
}

.ranking-name {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: var(--ink);
}

.ranking-detail {
  display: block;
  font-size: 24rpx;
  color: var(--text-light);
  margin-top: 4rpx;
}

.ranking-filter {
  display: flex;
  justify-content: center;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.filter-item {
  padding: 8rpx 24rpx;
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  font-size: 24rpx;
  font-weight: 600;
  color: var(--text-light);
  border: 2px solid var(--text-light);
}

.filter-item.active {
  color: var(--accent1);
  border-color: var(--accent1);
  background: rgba(255, 107, 107, 0.1);
}

.empty-state {
  text-align: center;
  padding: 80rpx;
  color: var(--text-light);
}
```

```js
// pages/discover/discover.js
const { getGlobalStats, getPersonalityRank } = require('../../utils/cloud')
const { personalities } = require('../../utils/personalities')

Page({
  data: {
    activeTab: 0,
    rankPeriod: 'all',
    personalityList: [],
    rankingList: [],
    stats: null
  },

  onShow() {
    this.loadData()
  },

  async loadData() {
    try {
      const stats = await getGlobalStats()
      this.setData({ stats })

      // Build personality list
      const list = Object.entries(personalities).map(([key, p]) => {
        const count = stats.personalityCounts[key] || 0
        const percentage = stats.totalCount > 0 ? (count / stats.totalCount * 100).toFixed(1) : 0
        return { key, name: p.name, count, percentage }
      })
      this.setData({ personalityList: list })

      // Build ranking
      const ranking = await getPersonalityRank(this.data.rankPeriod)
      this.setData({ rankingList: ranking })
    } catch (e) {
      // Use local personality data without stats
      const list = Object.entries(personalities).map(([key, p]) => ({
        key, name: p.name
      }))
      this.setData({ personalityList: list })
    }
  },

  switchTab(e) {
    this.setData({ activeTab: parseInt(e.currentTarget.dataset.tab) })
    if (this.data.activeTab === 1) this.loadData()
  },

  changePeriod(e) {
    this.setData({ rankPeriod: e.currentTarget.dataset.period })
    this.loadData()
  },

  goPersonalityDetail(e) {
    const key = e.currentTarget.dataset.key
    wx.navigateTo({ url: `/pages/personality/personality?key=${key}` })
  }
})
```

```json
// pages/discover/discover.json
{
  "usingComponents": {},
  "navigationBarTitleText": "发现"
}
```

- [ ] **Step 2: Verify in DevTools**
  - Switch to "发现" tab
  - Should see personality gallery grid
  - Switch to "排行榜" tab
  - Should see ranking list (empty initially)

- [ ] **Step 3: Commit**

```bash
git add miniprogram/pages/discover/
git commit -m "feat: add discover page with personality gallery and ranking"
```

---

### Task 8: Profile & History Pages

**Files:**
- Create: `miniprogram/pages/profile/profile.wxml`
- Create: `miniprogram/pages/profile/profile.wxss`
- Create: `miniprogram/pages/profile/profile.js`
- Create: `miniprogram/pages/profile/profile.json`
- Create: `miniprogram/pages/history/history.wxml`
- Create: `miniprogram/pages/history/history.wxss`
- Create: `miniprogram/pages/history/history.js`
- Create: `miniprogram/pages/history/history.json`
- Create: `miniprogram/pages/history-detail/history-detail.wxml`
- Create: `miniprogram/pages/history-detail/history-detail.wxss`
- Create: `miniprogram/pages/history-detail/history-detail.js`
- Create: `miniprogram/pages/history-detail/history-detail.json`

- [ ] **Step 1: Create profile page**

```html
<!-- pages/profile/profile.wxml -->
<view class="page-container">
  <!-- User info -->
  <view class="user-header center-flex" wx:if="{{userInfo}}">
    <image class="avatar" src="{{userInfo.avatarUrl}}" mode="aspectFill" />
    <view class="user-info">
      <text class="nickname">{{userInfo.nickName}}</text>
      <text class="user-desc">测了 {{totalTests}} 次</text>
    </view>
  </view>

  <view class="user-header center-flex" wx:else>
    <button class="login-btn doodle-border" bindtap="loginWithWeChat">
      微信授权登录
    </button>
  </view>

  <!-- Stats cards -->
  <view class="stats-cards">
    <view class="stats-card doodle-border center-flex">
      <view>
        <text class="stats-number">{{totalTests}}</text>
        <text class="stats-label">测试次数</text>
      </view>
    </view>
    <view class="stats-card doodle-border center-flex">
      <view>
        <text class="stats-number">{{topPersonality}}</text>
        <text class="stats-label">最高频人格</text>
      </view>
    </view>
  </view>

  <!-- History -->
  <view class="section-header">
    <text class="section-title">历史记录</text>
    <text class="section-more" bindtap="viewAllHistory">查看全部 ›</text>
  </view>

  <view class="history-list">
    <view class="history-item doodle-border"
          wx:for="{{recentHistory}}"
          wx:key="_id"
          bindtap="viewHistoryDetail"
          data-id="{{item._id}}">
      <text class="history-date">{{item.date}}</text>
      <text class="history-result">{{item.personalityName}}</text>
    </view>
    <view class="empty-state" wx:if="{{recentHistory.length === 0}}">
      <text>还没有测试记录</text>
      <doodle-button variant="primary" bind:tap="startQuiz" customStyle="margin-top: 20rpx;">
        开始第一次测试
      </doodle-button>
    </view>
  </view>
</view>
```

```css
/* pages/profile/profile.wxss */
.user-header {
  padding: 40rpx 0;
  flex-direction: column;
  gap: 20rpx;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4px solid var(--accent3);
}

.login-btn {
  background: var(--accent3);
  border: 3px solid var(--ink);
  padding: 20rpx 40rpx;
  font-size: 30rpx;
  font-weight: 600;
}

.user-info {
  text-align: center;
}

.nickname {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: var(--ink);
}

.user-desc {
  display: block;
  font-size: 24rpx;
  color: var(--text-light);
  margin-top: 8rpx;
}

.stats-cards {
  display: flex;
  gap: 20rpx;
  margin: 20rpx 0;
}

.stats-card {
  flex: 1;
  background: #fff;
  padding: 24rpx;
  text-align: center;
}

.stats-number {
  display: block;
  font-size: 40rpx;
  font-weight: 900;
  color: var(--accent1);
}

.stats-label {
  display: block;
  font-size: 22rpx;
  color: var(--text-light);
  margin-top: 4rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 30rpx 0 16rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--ink);
}

.section-more {
  font-size: 24rpx;
  color: var(--text-light);
}

.history-item {
  background: #fff;
  padding: 24rpx;
  display: flex;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.history-date {
  font-size: 26rpx;
  color: var(--text-light);
}

.history-result {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--accent1);
}

.empty-state {
  text-align: center;
  padding: 60rpx;
  color: var(--text-light);
}
```

```js
// pages/profile/profile.js
const { getUserHistory } = require('../../utils/cloud')
const { personalities } = require('../../utils/personalities')

Page({
  data: {
    userInfo: null,
    totalTests: 0,
    topPersonality: '-',
    recentHistory: []
  },

  onShow() {
    this.loadProfile()
  },

  async loginWithWeChat() {
    try {
      const res = await wx.getUserProfile({
        desc: '用于完善个人资料'
      })
      this.setData({ userInfo: res.userInfo })
      wx.setStorageSync('userInfo', res.userInfo)
    } catch (e) {
      // User denied authorization, use default
      this.setData({
        userInfo: { nickName: '匿名玩家', avatarUrl: '' }
      })
    }
  },

  async loadProfile() {
    // Load cached user info
    const cached = wx.getStorageSync('userInfo')
    if (cached) {
      this.setData({ userInfo: cached })
    }

    try {
      const history = await getUserHistory(1, 20)

      if (history.length > 0) {
        // Count frequency
        const counts = {}
        history.forEach(h => {
          counts[h.personality] = (counts[h.personality] || 0) + 1
        })

        const topKey = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
        const topName = personalities[topKey]?.name || topKey

        const recent = history.slice(0, 5).map(h => ({
          _id: h._id,
          date: this.formatDate(h.createdAt),
          personalityName: personalities[h.personality]?.name || h.personality
        }))

        this.setData({
          totalTests: history.length,
          topPersonality: topName,
          recentHistory: recent
        })
      }
    } catch (e) {
      // Cloud not available
    }
  },

  formatDate(date) {
    const d = new Date(date)
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  },

  viewAllHistory() {
    wx.navigateTo({ url: '/pages/history/history' })
  },

  viewHistoryDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/history-detail/history-detail?id=${id}` })
  },

  startQuiz() {
    wx.navigateTo({ url: '/pages/quiz/quiz' })
  }
})
```

```json
// pages/profile/profile.json
{
  "usingComponents": {
    "doodle-button": "/components/doodle-button/doodle-button"
  },
  "navigationBarTitleText": "我的"
}
```

- [ ] **Step 2: Create history page**

```html
<!-- pages/history/history.wxml -->
<view class="page-container">
  <view class="history-list">
    <view class="history-item doodle-border"
          wx:for="{{historyList}}"
          wx:key="_id"
          bindtap="viewDetail"
          data-id="{{item._id}}">
      <view class="history-main">
        <text class="history-date">{{item.date}}</text>
        <text class="history-personality">{{item.personalityName}}</text>
      </view>
      <text class="history-arrow">›</text>
    </view>
  </view>
  <view class="empty-state" wx:if="{{historyList.length === 0 && !loading}}">
    <text>暂无记录</text>
  </view>
</view>
```

```css
/* pages/history/history.wxss */
.history-item {
  background: #fff;
  padding: 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.history-main {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.history-date {
  font-size: 24rpx;
  color: var(--text-light);
}

.history-personality {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--ink);
}

.history-arrow {
  font-size: 40rpx;
  color: var(--text-light);
}

.empty-state {
  text-align: center;
  padding: 80rpx;
  color: var(--text-light);
}
```

```js
// pages/history/history.js
const { getUserHistory } = require('../../utils/cloud')
const { personalities } = require('../../utils/personalities')

Page({
  data: {
    historyList: [],
    loading: false
  },

  onLoad() {
    this.loadHistory()
  },

  async loadHistory() {
    this.setData({ loading: true })
    try {
      const history = await getUserHistory(1, 50)
      const list = history.map(h => ({
        _id: h._id,
        date: this.formatDate(h.createdAt),
        personalityName: personalities[h.personality]?.name || h.personality
      }))
      this.setData({ historyList: list })
    } catch (e) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
    this.setData({ loading: false })
  },

  formatDate(date) {
    const d = new Date(date)
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/history-detail/history-detail?id=${id}` })
  }
})
```

```json
// pages/history/history.json
{
  "usingComponents": {},
  "navigationBarTitleText": "历史记录"
}
```

- [ ] **Step 3: Create history-detail page**

```html
<!-- pages/history-detail/history-detail.wxml -->
<view class="page-container" wx:if="{{record}}">
  <view class="result-header center-flex">
    <text class="result-name">{{personalityName}}</text>
    <text class="result-key">{{record.personality}}</text>
  </view>

  <doodle-card title="人格描述">
    <text class="desc-text">{{personalityDesc}}</text>
  </doodle-card>

  <doodle-card title="15维向量">
    <view class="dimension-grid">
      <view class="dimension-item" wx:for="{{dimensionLabels}}" wx:key="index">
        <text class="dimension-label">{{item}}</text>
        <text class="dimension-value">{{getLevelLabel(record.dimensionVector[index])}}</text>
      </view>
    </view>
  </doodle-card>

  <doodle-button variant="outline" bind:tap="retake">重新测一次</doodle-button>
</view>
```

```css
/* pages/history-detail/history-detail.wxss */
.result-header {
  flex-direction: column;
  margin: 30rpx 0;
}

.result-name {
  font-size: 80rpx;
  font-weight: 900;
  color: var(--accent1);
}

.result-key {
  font-size: 24rpx;
  color: var(--text-light);
  letter-spacing: 4rpx;
}

.desc-text {
  font-size: 28rpx;
  line-height: 1.8;
  color: var(--text);
}

.dimension-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12rpx;
}

.dimension-item {
  text-align: center;
}

.dimension-label {
  display: block;
  font-size: 20rpx;
  color: var(--text-light);
}

.dimension-value {
  display: block;
  font-size: 28rpx;
  font-weight: 900;
  color: var(--ink);
}
```

```js
// pages/history-detail/history-detail.js
const { personalities } = require('../../utils/personalities')
const { DIMENSION_NAMES } = require('../../utils/algorithm')

Page({
  data: {
    record: null,
    personalityName: '',
    personalityDesc: '',
    dimensionLabels: DIMENSION_NAMES
  },

  onLoad(options) {
    this.loadRecord(options.id)
  },

  async loadRecord(id) {
    try {
      const db = wx.cloud.database()
      const result = await db.collection('records').doc(id).get()
      const record = result.data
      const personality = personalities[record.personality]

      this.setData({
        record,
        personalityName: personality?.name || record.personality,
        personalityDesc: personality?.desc || '暂无描述'
      })
    } catch (e) {
      wx.showToast({ title: '记录不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  getLevelLabel(level) {
    return ['L', 'M', 'H'][level - 1] || 'M'
  },

  retake() {
    wx.navigateTo({ url: '/pages/quiz/quiz' })
  }
})
```

```json
// pages/history-detail/history-detail.json
{
  "usingComponents": {
    "doodle-card": "/components/doodle-card/doodle-card",
    "doodle-button": "/components/doodle-button/doodle-button"
  },
  "navigationBarTitleText": "测试详情"
}
```

- [ ] **Step 4: Create personality detail page**

```html
<!-- pages/personality/personality.wxml -->
<view class="page-container" wx:if="{{personality}}">
  <view class="personality-header center-flex">
    <view>
      <text class="p-name">{{personality.name}}</text>
      <text class="p-key">{{key}}</text>
    </view>
  </view>

  <doodle-card title="性格描述">
    <text class="p-desc">{{personality.desc}}</text>
  </doodle-card>

  <doodle-card title="典型特征" wx:if="{{personality.tags}}">
    <view class="tags-row">
      <text class="tag" wx:for="{{personality.tags}}" wx:key="*this">{{item}}</text>
    </view>
  </doodle-card>

  <doodle-button variant="primary" bind:tap="startQuiz" customStyle="margin-top: 40rpx;">
    测测你是不是这个人格
  </doodle-button>
</view>
```

```css
/* pages/personality/personality.wxss */
.personality-header {
  flex-direction: column;
  margin: 30rpx 0;
}

.p-name {
  font-size: 90rpx;
  font-weight: 900;
  color: var(--accent1);
  display: block;
}

.p-key {
  font-size: 28rpx;
  color: var(--text-light);
  letter-spacing: 4rpx;
  display: block;
}

.p-desc {
  font-size: 28rpx;
  line-height: 1.8;
  color: var(--text);
}

.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.tag {
  background: var(--accent3);
  border: 2px solid var(--ink);
  border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
  padding: 8rpx 20rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: var(--ink);
}
```

```js
// pages/personality/personality.js
const { personalities } = require('../../utils/personalities')

Page({
  data: {
    key: '',
    personality: null
  },

  onLoad(options) {
    const key = options.key
    const p = personalities[key]
    if (p) {
      this.setData({ key, personality: p })
      wx.setNavigationBarTitle({ title: p.name })
    } else {
      wx.showToast({ title: '人格不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  startQuiz() {
    wx.navigateTo({ url: '/pages/quiz/quiz' })
  }
})
```

```json
// pages/personality/personality.json
{
  "usingComponents": {
    "doodle-card": "/components/doodle-card/doodle-card",
    "doodle-button": "/components/doodle-button/doodle-button"
  },
  "navigationBarTitleText": "人格详情"
}
```

- [ ] **Step 4: Verify in DevTools**
  - Profile page: shows user info (or login button), stats cards, recent history
  - History page: lists all test records
  - History detail: shows full result with 15-dimension grid
  - Personality detail: shows description, tags, "测测" button
  - All navigation flows work correctly

- [ ] **Step 6: Commit**

```bash
git add miniprogram/pages/profile/ miniprogram/pages/history/ miniprogram/pages/history-detail/ miniprogram/pages/personality/
git commit -m "feat: add profile, history, history-detail, and personality pages"
```

---

### Task 9: Polish & Share Integration

**Files:**
- Modify: `miniprogram/app.wxss` (add polish styles)
- Modify: `miniprogram/app.json` (tabBar icons)

- [ ] **Step 1: Add share to index page**

```js
// Add to pages/index/index.js
onShareAppMessage() {
  return {
    title: 'SBTi 傻逼大人格测试，测测你是什么人格',
    path: '/pages/index/index'
  }
},

onShareTimeline() {
  return {
    title: 'SBTi 人格测试，已有 ' + this.data.totalCount + ' 人参与',
    query: ''
  }
}
```

- [ ] **Step 2: Add share to result page**

// Add to pages/result/result.js
onShareAppMessage() {
  return {
    title: `我测出了 ${this.data.result.personalityName}！SBTi 傻逼大人格测试`,
    path: '/pages/index/index'
  }
}
```

- [ ] **Step 3: Add tabbar icons**
  - Create simple emoji/text icons for tabBar:
  - `miniprogram/images/tab-home.png` (home emoji)
  - `miniprogram/images/tab-home-active.png`
  - `miniprogram/images/tab-discover.png`
  - `miniprogram/images/tab-discover-active.png`
  - `miniprogram/images/tab-profile.png`
  - `miniprogram/images/tab-profile-active.png`

  Update `app.json` tabBar:
```json
"tabBar": {
  ...
  "list": [
    {
      "pagePath": "pages/index/index",
      "text": "首页",
      "iconPath": "images/tab-home.png",
      "selectedIconPath": "images/tab-home-active.png"
    },
    {
      "pagePath": "pages/discover/discover",
      "text": "发现",
      "iconPath": "images/tab-discover.png",
      "selectedIconPath": "images/tab-discover-active.png"
    },
    {
      "pagePath": "pages/profile/profile",
      "text": "我的",
      "iconPath": "images/tab-profile.png",
      "selectedIconPath": "images/tab-profile-active.png"
    }
  ]
}
```

- [ ] **Step 4: Verify in DevTools**
  - Share button on home page works
  - Share from result page shows personality name in title
  - TabBar icons display correctly
  - All page transitions are smooth
  - No console errors

- [ ] **Step 5: Final commit**

```bash
git add .
git commit -m "polish: add share integration, tabbar icons, final UI polish"
```

---

## Post-Implementation Checklist

- [ ] **Cloud environment**: Create cloud environment in DevTools, update env ID in `app.js`
- [ ] **Deploy cloud functions**: Right-click each cloud function → "Deploy"
- [ ] **Init database**: Run `updateStats` once to create initial stats document
- [ ] **Real data collection**: Replace mock questions/personalities with real SBTi data
- [ ] **Mini program registration**: Register at mp.weixin.qq.com, get appID
- [ ] **AppID config**: Fill in `appid` in `project.config.json` and `env` in `app.js`
- [ ] **Privacy policy**: Add user privacy agreement
- [ ] **Submit for review**: Submit to WeChat for review and publishing
