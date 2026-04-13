const { questions } = require('../../utils/questions')
const { calculateResult } = require('../../utils/algorithm')
const { personalities } = require('../../utils/personalities')
Page({
  data: {
    questions, currentQuestion: 0, answers: [], question: null, selectedOption: -1
  },
  onLoad() {
    this.setData({ question: questions[0], answers: new Array(questions.length).fill(-1) })
  },
  selectOption(e) {
    const index = e.currentTarget.dataset.index
    const { currentQuestion, answers, questions } = this.data
    answers[currentQuestion] = index
    this.setData({ answers, selectedOption: index })
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) this.goToQuestion(currentQuestion + 1)
      else this.submitQuiz()
    }, 300)
  },
  prevQuestion() {
    if (this.data.currentQuestion > 0) this.goToQuestion(this.data.currentQuestion - 1)
  },
  goToQuestion(index) {
    this.setData({ currentQuestion: index, question: this.data.questions[index], selectedOption: this.data.answers[index] })
  },
  async submitQuiz() {
    wx.showLoading({ title: '计算中...' })
    const result = calculateResult(this.data.answers, personalities)
    const userInfo = wx.getStorageSync('userInfo') || {}
    wx.cloud.callFunction({
      name: 'submitTest',
      data: {
        answers: this.data.answers,
        personality: result.personalityKey,
        dimensionVector: result.dimensionVector,
        nickname: userInfo.nickName || '',
        avatarUrl: userInfo.avatarUrl || ''
      }
    }).catch(() => {})
    wx.hideLoading()
    wx.navigateTo({ url: `/pages/result/result?result=${encodeURIComponent(JSON.stringify(result))}` })
  }
})
