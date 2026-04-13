Component({
  data: { percent: 0 },
  properties: {
    current: { type: Number, value: 0 },
    total: { type: Number, value: 1 }
  },
  observers: {
    'current, total': function(current, total) {
      this.setData({ percent: total > 0 ? (current / total * 100).toFixed(1) : 0 })
    }
  }
})
