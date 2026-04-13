// miniprogram/utils/share-card.js
function generateShareCard(personality, personalityDesc) {
  return new Promise((resolve, reject) => {
    const query = wx.createSelectorQuery()
    query.select('#shareCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) {
          reject(new Error('Canvas not found'))
          return
        }

        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        const dpr = wx.getWindowInfo().pixelRatio

        canvas.width = 750 * dpr
        canvas.height = 1200 * dpr
        ctx.scale(dpr, dpr)

        // Background
        ctx.fillStyle = '#FFFDF5'
        ctx.fillRect(0, 0, 750, 1200)

        // Border
        ctx.strokeStyle = '#1A1A2E'
        ctx.lineWidth = 6
        ctx.strokeRect(20, 20, 710, 1160)

        // SBTi Logo
        ctx.fillStyle = '#1A1A2E'
        ctx.font = 'bold 80px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('SBTi', 375, 120)

        // Decorative line
        ctx.strokeStyle = '#FF6B6B'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(200, 150)
        ctx.lineTo(550, 150)
        ctx.stroke()

        // Personality name
        ctx.fillStyle = '#FF6B6B'
        ctx.font = 'bold 100px sans-serif'
        ctx.fillText(personality.name, 375, 300)

        // English abbreviation
        ctx.fillStyle = '#888'
        ctx.font = '36px sans-serif'
        ctx.fillText(personality.key, 375, 360)

        // Description (truncated)
        ctx.fillStyle = '#2D2D2D'
        ctx.font = '32px sans-serif'
        const desc = personality.shortDesc || personality.desc.substring(0, 50)
        wrapText(ctx, desc, 375, 440, 600, 44)

        // Bottom text
        ctx.fillStyle = '#4ECDC4'
        ctx.font = 'bold 36px sans-serif'
        ctx.fillText('扫码测测你是什么人格', 375, 1050)

        ctx.fillStyle = '#888'
        ctx.font = '24px sans-serif'
        ctx.fillText('SBTi 傻逼大人格测试', 375, 1100)

        // QR code placeholder
        ctx.fillStyle = '#f0f0f0'
        ctx.fillRect(300, 900, 150, 150)
        ctx.fillStyle = '#888'
        ctx.font = '20px sans-serif'
        ctx.fillText('小程序码', 375, 980)

        wx.canvasToTempFilePath({
          canvas,
          success: (res) => resolve(res.tempFilePath),
          fail: reject
        })
      })
  })
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const chars = text.split('')
  let line = ''
  let currentY = y

  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i]
    const metrics = ctx.measureText(testLine)
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, currentY)
      line = chars[i]
      currentY += lineHeight
    } else {
      line = testLine
    }
  }
  ctx.fillText(line, x, currentY)
}

module.exports = { generateShareCard }
