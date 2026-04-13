const { DIMENSION_NAMES } = require('../../utils/algorithm')

Component({
  data: {
    canvasWidth: 300,
    canvasHeight: 300
  },
  properties: {
    values: { type: Array, value: [] }
  },
  observers: {
    'values': function(values) {
      if (values.length > 0) this.drawRadar(values)
    }
  },
  methods: {
    drawRadar(values) {
      const query = wx.createSelectorQuery().in(this)
      query.select('#radarCanvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res[0]) return
          const canvas = res[0].node
          const ctx = canvas.getContext('2d')
          const dpr = wx.getWindowInfo().pixelRatio
          const width = this.data.canvasWidth
          const height = this.data.canvasHeight
          canvas.width = width * dpr
          canvas.height = height * dpr
          ctx.scale(dpr, dpr)
          const cx = width / 2
          const cy = height / 2
          const radius = Math.min(cx, cy) - 40
          const dims = DIMENSION_NAMES.slice(0, values.length)
          // Grid
          for (let level = 1; level <= 3; level++) {
            const r = (radius / 3) * level
            ctx.beginPath()
            ctx.strokeStyle = '#e0e0e0'
            ctx.lineWidth = 1
            for (let i = 0; i <= dims.length; i++) {
              const angle = (Math.PI * 2 / dims.length) * i - Math.PI / 2
              const x = cx + r * Math.cos(angle)
              const y = cy + r * Math.sin(angle)
              if (i === 0) ctx.moveTo(x, y)
              else ctx.lineTo(x, y)
            }
            ctx.stroke()
          }
          // Axis lines
          for (let i = 0; i < dims.length; i++) {
            const angle = (Math.PI * 2 / dims.length) * i - Math.PI / 2
            ctx.beginPath()
            ctx.strokeStyle = '#e0e0e0'
            ctx.moveTo(cx, cy)
            ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle))
            ctx.stroke()
          }
          // Data polygon
          ctx.beginPath()
          ctx.fillStyle = 'rgba(255, 107, 107, 0.3)'
          ctx.strokeStyle = '#FF6B6B'
          ctx.lineWidth = 2
          for (let i = 0; i <= dims.length; i++) {
            const idx = i % dims.length
            const val = values[idx] / 3
            const angle = (Math.PI * 2 / dims.length) * i - Math.PI / 2
            const x = cx + radius * val * Math.cos(angle)
            const y = cy + radius * val * Math.sin(angle)
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.fill()
          ctx.stroke()
          // Labels
          ctx.fillStyle = '#888'
          ctx.font = '10px sans-serif'
          ctx.textAlign = 'center'
          for (let i = 0; i < dims.length; i++) {
            const angle = (Math.PI * 2 / dims.length) * i - Math.PI / 2
            const labelRadius = radius + 15
            const x = cx + labelRadius * Math.cos(angle)
            const y = cy + labelRadius * Math.sin(angle)
            ctx.fillText(dims[i], x, y + 4)
          }
        })
    }
  }
})
