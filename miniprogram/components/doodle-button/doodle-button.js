Component({
  properties: {
    variant: { type: String, value: 'primary' },
    customStyle: { type: String, value: '' }
  },
  methods: {
    onTap() {
      this.triggerEvent('tap')
    }
  }
})
