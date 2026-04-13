const { getGlobalStats, getPersonalityRank } = require('../../utils/cloud')
const { personalities } = require('../../utils/personalities')
Page({
  data: { activeTab: 0, rankPeriod: 'all', personalityList: [], rankingList: [], stats: null },
  onShow() { this.loadData() },
  async loadData() {
    try {
      const stats = await getGlobalStats()
      this.setData({ stats })
      const list = Object.entries(personalities).map(([key, p]) => {
        const count = stats.personalityCounts[key] || 0
        const percentage = stats.totalCount > 0 ? (count / stats.totalCount * 100).toFixed(1) : 0
        return { key, name: p.name, count, percentage }
      })
      this.setData({ personalityList: list })
      const ranking = await getPersonalityRank(this.data.rankPeriod)
      this.setData({ rankingList: ranking })
    } catch (e) {
      const list = Object.entries(personalities).map(([key, p]) => ({ key, name: p.name }))
      this.setData({ personalityList: list })
    }
  },
  switchTab(e) { this.setData({ activeTab: parseInt(e.currentTarget.dataset.tab) }); if (this.data.activeTab === 1) this.loadData() },
  changePeriod(e) { this.setData({ rankPeriod: e.currentTarget.dataset.period }); this.loadData() },
  goPersonalityDetail(e) { wx.navigateTo({ url: `/pages/personality/personality?key=${e.currentTarget.dataset.key}` }) }
})
