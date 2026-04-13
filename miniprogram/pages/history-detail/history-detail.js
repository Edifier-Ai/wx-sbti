const { personalities } = require('../../utils/personalities')
const { DIMENSION_NAMES } = require('../../utils/algorithm')
Page({
  data: { record: null, personalityName: '', personalityDesc: '', dimensionLabels: DIMENSION_NAMES },
  onLoad(options) { this.loadRecord(options.id) },
  async loadRecord(id) {
    try {
      const db = wx.cloud.database()
      const result = await db.collection('records').doc(id).get()
      const record = result.data
      const personality = personalities[record.personality]
      this.setData({ record, personalityName: personality?.name || record.personality, personalityDesc: personality?.desc || '暂无描述' })
    } catch (e) {
      wx.showToast({ title: '记录不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },
  getLevelLabel(level) { return ['L', 'M', 'H'][level - 1] || 'M' },
  retake() { wx.navigateTo({ url: '/pages/quiz/quiz' }) }
})
