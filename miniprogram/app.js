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
      // Fallback: openid will be empty
    }
  }
})
