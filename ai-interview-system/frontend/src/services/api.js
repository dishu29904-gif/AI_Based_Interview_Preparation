import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 60000 })

// ── Resume ────────────────────────────────────────────────────────────────────
export const uploadResume = async (file, targetRole = '', difficulty = 'medium', mode = 'practice', onProgress) => {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('target_role', targetRole)
  fd.append('difficulty', difficulty)
  fd.append('mode', mode)
  const res = await api.post('/resume/upload', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: e => { if (onProgress && e.total) onProgress(Math.round(e.loaded * 100 / e.total)) }
  })
  return res.data
}

// ── Questions ─────────────────────────────────────────────────────────────────
export const getQuestions = async (sessionId) => (await api.get(`/questions/${sessionId}`)).data
export const getHint      = async (questionId) => (await api.get(`/questions/hint/${questionId}`)).data

// ── Answers ───────────────────────────────────────────────────────────────────
export const submitAnswer = async (sessionId, questionId, answerText, timeTaken = null, hintUsed = 0) => {
  const res = await api.post('/answers/submit', {
    session_id: sessionId, question_id: questionId,
    answer_text: answerText, input_type: 'text',
    time_taken_seconds: timeTaken, hint_used: hintUsed,
  })
  return res.data
}

export const submitVoiceAnswer = async (sessionId, questionId, audioBlob) => {
  const fd = new FormData()
  fd.append('session_id', sessionId)
  fd.append('question_id', questionId)
  fd.append('audio', audioBlob, 'recording.webm')
  return (await api.post('/answers/submit-voice', fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data
}

// ── Evaluation ────────────────────────────────────────────────────────────────
export const evaluateAnswer  = async (answerId)  => (await api.post('/evaluation/evaluate', { answer_id: answerId })).data
export const evaluateSession = async (sessionId) => (await api.post(`/evaluation/evaluate-session/${sessionId}`)).data

// ── Results ───────────────────────────────────────────────────────────────────
export const getResults  = async (sessionId) => (await api.get(`/results/${sessionId}`)).data
export const getHistory  = async ()          => (await api.get('/results/history')).data
export const exportPDF   = async (sessionId) => {
  const res = await api.get(`/results/export/pdf/${sessionId}`, { responseType: 'blob' })
  const url = URL.createObjectURL(new Blob([res.data], { type: 'text/plain' }))
  const a = document.createElement('a')
  a.href = url; a.download = `interview_report_${sessionId}.txt`; a.click()
  URL.revokeObjectURL(url)
}

// ── Session management ────────────────────────────────────────────────────────
export const pauseSession    = async (sessionId) => (await api.post(`/session/pause/${sessionId}`)).data
export const resumeSession   = async (sessionId) => (await api.post(`/session/resume/${sessionId}`)).data
export const getProgress     = async (sessionId) => (await api.get(`/session/progress/${sessionId}`)).data
export const getAnalytics    = async ()          => (await api.get('/session/analytics')).data

// ── Leaderboard ───────────────────────────────────────────────────────────────
export const getLeaderboard    = async (role = '', difficulty = '') => {
  const params = new URLSearchParams()
  if (role) params.append('role', role)
  if (difficulty) params.append('difficulty', difficulty)
  return (await api.get(`/leaderboard?${params}`)).data
}
export const submitLeaderboard = async (sessionId, playerName) =>
  (await api.post('/leaderboard/submit', { session_id: sessionId, player_name: playerName })).data

// ── Health ────────────────────────────────────────────────────────────────────
export const checkHealth = async () => (await api.get('/health')).data

export default api
