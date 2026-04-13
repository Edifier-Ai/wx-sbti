const { personalities } = require('../../utils/personalities')
Page({
  data: { key: '', personality: null },
  onLoad(options) {
    const key = options.key
    const p = personalities[key]
    if (p) { this.setData({ key, personality: p }); wx.setNavigationBarTitle({ title: p.name }) }
    else { wx.showToast({ title: '人格不存在', icon: 'none' }); setTimeout(() => wx.navigateBack(), 1500) }
  },
  startQuiz() { wx.navigateTo({ url: '/pages/quiz/quiz' }) }
})
