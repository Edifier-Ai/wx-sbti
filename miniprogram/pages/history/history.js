const { getUserHistory } = require('../../utils/cloud')
const { personalities } = require('../../utils/personalities')
Page({
  data: { historyList: [], loading: false },
  onLoad() { this.loadHistory() },
  async loadHistory() {
    this.setData({ loading: true })
    try {
      const history = await getUserHistory(1, 50)
      const list = history.map(h => ({ _id: h._id, date: this.formatDate(h.createdAt), personalityName: personalities[h.personality]?.name || h.personality }))
      this.setData({ historyList: list })
    } catch (e) { wx.showToast({ title: '加载失败', icon: 'none' }) }
    this.setData({ loading: false })
  },
  formatDate(date) { const d = new Date(date); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` },
  viewDetail(e) { wx.navigateTo({ url: `/pages/history-detail/history-detail?id=${e.currentTarget.dataset.id}` }) }
})
