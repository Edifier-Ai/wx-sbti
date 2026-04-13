// miniprogram/utils/cloud.js
const db = wx.cloud.database()

async function getGlobalStats() {
  try {
    const result = await db.collection('stats').doc('global').get()
    return result.data
  } catch (e) {
    return { totalCount: 0, personalityCounts: {} }
  }
}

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
