const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command
exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext()
  const { answers, personality, dimensionVector, nickname, avatarUrl } = event
  try {
    await db.collection('records').add({
      data: {
        _openid: OPENID,
        answers, personality, dimensionVector,
        createdAt: db.serverDate()
      }
    })
    const userQuery = await db.collection('users').where({ _openid: OPENID }).get()
    if (userQuery.data.length > 0) {
      await db.collection('users').doc(userQuery.data[0]._id).update({
        data: { totalTests: _.inc(1) }
      })
    } else {
      await db.collection('users').add({
        data: { _openid: OPENID, nickname: nickname || '', avatarUrl: avatarUrl || '', totalTests: 1, createdAt: db.serverDate() }
      })
    }
    try {
      await db.collection('stats').doc('global').update({
        data: { totalCount: _.inc(1), [`personalityCounts.${personality}`]: _.inc(1), updatedAt: db.serverDate() }
      })
    } catch (statsErr) {
      await db.collection('stats').add({
        data: { _id: 'global', totalCount: 1, personalityCounts: { [personality]: 1 }, updatedAt: db.serverDate() }
      })
    }
    return { success: true }
  } catch (err) {
    console.error('submitTest error:', err)
    return { success: false, error: err.message }
  }
}
