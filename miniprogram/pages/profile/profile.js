const { getUserHistory } = require('../../utils/cloud')
const { personalities } = require('../../utils/personalities')
Page({
  data: { userInfo: null, totalTests: 0, topPersonality: '-', recentHistory: [] },
  onShow() { this.loadProfile() },
  async loginWithWeChat() {
    try {
      const res = await wx.getUserProfile({ desc: '用于完善个人资料' })
      this.setData({ userInfo: res.userInfo })
      wx.setStorageSync('userInfo', res.userInfo)
    } catch (e) {
      this.setData({ userInfo: { nickName: '匿名玩家', avatarUrl: '' } })
    }
  },
  async loadProfile() {
    const cached = wx.getStorageSync('userInfo')
    if (cached) this.setData({ userInfo: cached })
    try {
      const history = await getUserHistory(1, 20)
      if (history.length > 0) {
        const counts = {}; history.forEach(h => { counts[h.personality] = (counts[h.personality] || 0) + 1 })
        const topKey = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
        const topName = personalities[topKey]?.name || topKey
        const recent = history.slice(0, 5).map(h => ({
          _id: h._id, date: this.formatDate(h.createdAt),
          personalityName: personalities[h.personality]?.name || h.personality
        }))
        this.setData({ totalTests: history.length, topPersonality: topName, recentHistory: recent })
      }
    } catch (e) {}
  },
  formatDate(date) { const d = new Date(date); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` },
  viewAllHistory() { wx.navigateTo({ url: '/pages/history/history' }) },
  viewHistoryDetail(e) { wx.navigateTo({ url: `/pages/history-detail/history-detail?id=${e.currentTarget.dataset.id}` }) },
  startQuiz() { wx.navigateTo({ url: '/pages/quiz/quiz' }) }
})
