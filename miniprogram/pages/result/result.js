const { generateShareCard } = require('../../utils/share-card')
const { DIMENSION_NAMES } = require('../../utils/algorithm')
Page({
  data: { result: null, testCount: 0, dimensionLabels: DIMENSION_NAMES },
  onLoad(options) {
    if (options.result) {
      const result = JSON.parse(decodeURIComponent(options.result))
      this.setData({ result })
    }
    this.loadTestCount()
  },
  loadTestCount() {
    try {
      const db = wx.cloud.database()
      db.collection('records').count().then(res => this.setData({ testCount: res.total })).catch(() => {})
    } catch (e) {}
  },
  getLevelLabel(level) { return ['L', 'M', 'H'][level - 1] || 'M' },
  getLevelClass(level) { return 'level-' + this.getLevelLabel(level) },
  retakeQuiz() { wx.navigateBack() },
  goDiscover() { wx.switchTab({ url: '/pages/discover/discover' }) },
  async generateShare() {
    wx.showLoading({ title: '生成中...' })
    try {
      const path = await generateShareCard({
        name: this.data.result.personalityName,
        key: this.data.result.personalityKey,
        shortDesc: this.data.result.personalityDesc,
        desc: this.data.result.personalityDesc
      })
      wx.hideLoading()
      wx.saveImageToPhotosAlbum({
        filePath: path,
        success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
        fail: () => wx.previewImage({ urls: [path] })
      })
    } catch (e) {
      wx.hideLoading()
      wx.showToast({ title: '生成失败', icon: 'none' })
    }
  },
  onShareAppMessage() {
    return { title: `我测出了 ${this.data.result?.personalityName || 'SBTi'}！SBTi 傻逼大人格测试`, path: '/pages/index/index' }
  }
})
