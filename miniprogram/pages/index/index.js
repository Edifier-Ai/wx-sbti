const { getGlobalStats } = require('../../utils/cloud')
Page({
  data: { totalCount: 0 },
  onShow() { this.loadStats() },
  async loadStats() {
    try {
      const stats = await getGlobalStats()
      this.setData({ totalCount: stats.totalCount || 0 })
    } catch (e) {}
  },
  startQuiz() {
    wx.navigateTo({ url: '/pages/quiz/quiz' })
  },
  onShareAppMessage() {
    return { title: 'SBTi 傻逼大人格测试，测测你是什么人格', path: '/pages/index/index' }
  },
  onShareTimeline() {
    return { title: 'SBTi 人格测试，已有 ' + this.data.totalCount + ' 人参与', query: '' }
  }
})
