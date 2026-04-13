const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
exports.main = async (event, context) => {
  try {
    const result = await db.collection('stats').doc('global').get()
    return { success: true, data: result.data }
  } catch (err) {
    return { success: true, data: { totalCount: 0, personalityCounts: {} } }
  }
}
