import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { BRAILLE_MAP, textToBraille, brailleToText, dotsToUnicode } from '../utils/braille'
import type { LearnMode, QuizHistoryItem } from '../types'

export const useBrailleStore = defineStore('braille', () => {
  const inputText = ref('')
  const brailleOutput = ref<number[][]>([])
  const learnMode = ref<LearnMode>('charToBraille')
  const quizChar = ref('')
  const selectedDots = ref<number[]>([])
  const score = ref({ correct: 0, total: 0 })
  const history = ref<QuizHistoryItem[]>([])

  const brailleUnicode = computed(() =>
    brailleOutput.value.map(d => dotsToUnicode(d)).join('')
  )

  function translate() {
    brailleOutput.value = textToBraille(inputText.value)
  }

  function reverseTranslate() {
    // Simple: take selectedDots and find matching char
    return brailleToText(selectedDots.value)
  }

  function generateQuiz() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    quizChar.value = chars[Math.floor(Math.random() * chars.length)]
    selectedDots.value = []
  }

  function toggleDot(dot: number) {
    const idx = selectedDots.value.indexOf(dot)
    if (idx >= 0) selectedDots.value.splice(idx, 1)
    else selectedDots.value.push(dot)
  }

  function checkQuizAnswer() {
    const correctDots = [...(BRAILLE_MAP[quizChar.value] || [])]
    const userDots = [...selectedDots.value]
    const correct = JSON.stringify([...selectedDots.value].sort()) === JSON.stringify(correctDots.sort())
    score.value.total++
    if (correct) score.value.correct++
    history.value.unshift({
      input: quizChar.value,
      userDots,
      correctDots,
      correct,
      timestamp: Date.now()
    })
    if (navigator.vibrate) navigator.vibrate(correct ? 100 : [100, 50, 100])
    generateQuiz()
  }

  function resetScore() {
    score.value = { correct: 0, total: 0 }
    history.value = []
  }

  function formatTimestamp(ts: number): string {
    const d = new Date(ts)
    const pad = (n: number) => n.toString().padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  }

  function exportPDF(): string {
    const lines = inputText.value.toUpperCase().split('')
    let out = '盲文翻译输出\n'
    out += `导出时间: ${formatTimestamp(Date.now())}\n\n`
    out += '原文 | 盲文点位 | 盲文符号\n'
    out += '--- | --- | ---\n'
    for (const ch of lines) {
      if (ch === ' ') {
        out += '空格 | - | (空格)\n'
        continue
      }
      const dots = BRAILLE_MAP[ch] || []
      out += `${ch} | [${dots.join(',')}] | ${dotsToUnicode(dots)}\n`
    }

    if (history.value.length > 0) {
      out += '\n\n========== 练习记录 ==========\n\n'
      out += '练习时间 | 原文 | 你的点位 | 正确点位 | 结果\n'
      out += '--- | --- | --- | --- | ---\n'
      for (const h of history.value) {
        out += `${formatTimestamp(h.timestamp)} | ${h.input} | [${h.userDots.join(',')}] | [${h.correctDots.join(',')}] | ${h.correct ? '✓正确' : '✗错误'}\n`
      }
      out += `\n总计: ${score.value.total} 题 | 正确: ${score.value.correct} | 错误: ${score.value.total - score.value.correct} | 正确率: ${score.value.total ? Math.round(score.value.correct / score.value.total * 100) : 0}%\n`
    }
    return out
  }

  return {
    inputText, brailleOutput, learnMode, quizChar, selectedDots, score, history,
    brailleUnicode, translate, reverseTranslate, generateQuiz, toggleDot,
    checkQuizAnswer, resetScore, exportPDF
  }
})
