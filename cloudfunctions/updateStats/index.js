const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
exports.main = async (event, context) => {
  try {
    const records = await db.collection('records').get()
    const personalityCounts = {}
    records.data.forEach(record => {
      const p = record.personality
      personalityCounts[p] = (personalityCounts[p] || 0) + 1
    })
    const statsQuery = await db.collection('stats').doc('global').get()
    if (statsQuery.data) {
      await db.collection('stats').doc('global').update({
        data: { totalCount: records.data.length, personalityCounts, updatedAt: db.serverDate() }
      })
    } else {
      await db.collection('stats').add({
        data: { _id: 'global', totalCount: records.data.length, personalityCounts, updatedAt: db.serverDate() }
      })
    }
    return { success: true, count: records.data.length }
  } catch (err) {
    console.error('updateStats error:', err)
    return { success: false, error: err.message }
  }
}
