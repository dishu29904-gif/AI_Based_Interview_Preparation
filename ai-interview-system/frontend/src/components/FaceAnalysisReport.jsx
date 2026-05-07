/**
 * FaceAnalysisReport — shown in Results page.
 * Reads emotion data from localStorage and renders:
 *   - Dominant emotion card
 *   - Composure score ring
 *   - Emotion distribution bar chart
 *   - Emotion timeline (per question)
 *   - Interviewer insight paragraph
 */
import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, Legend
} from 'recharts'
import { Camera, TrendingUp, Brain, AlertCircle } from 'lucide-react'
import clsx from 'clsx'

const EMOTION_META = {
  happy:     { label: 'Happy',     emoji: '😊', color: '#10b981' },
  neutral:   { label: 'Neutral',   emoji: '😐', color: '#94a3b8' },
  surprised: { label: 'Surprised', emoji: '😮', color: '#f59e0b' },
  fearful:   { label: 'Nervous',   emoji: '😰', color: '#ef4444' },
  sad:       { label: 'Sad',       emoji: '😔', color: '#6366f1' },
  angry:     { label: 'Stressed',  emoji: '😤', color: '#f97316' },
  disgusted: { label: 'Disgusted', emoji: '😒', color: '#8b5cf6' },
}

// Circular composure score
function ComposureRing({ score }) {
  const radius = 48
  const stroke = 8
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 10) * circumference
  const color = score >= 7 ? '#10b981' : score >= 4 ? '#f59e0b' : '#ef4444'
  const size = (radius + stroke) * 2

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#1e293b" strokeWidth={stroke} />
          <circle
            cx={size/2} cy={size/2} r={radius} fill="none"
            stroke={color} strokeWidth={stroke}
            strokeDasharray={circumference} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.2s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold" style={{ color }}>{score.toFixed(1)}</span>
          <span className="text-slate-500 text-xs">/10</span>
        </div>
      </div>
      <span className="text-slate-400 text-sm">Composure Score</span>
    </div>
  )
}

// Generate insight text from summary
function buildInsight(summary) {
  const { dominantLabel, avgScores, composureScore, totalReadings } = summary
  const lines = []

  if (composureScore >= 7) {
    lines.push(`You maintained excellent composure throughout the interview. Your dominant expression was ${dominantLabel.toLowerCase()}, which signals confidence and engagement.`)
  } else if (composureScore >= 4) {
    lines.push(`You showed moderate composure during the interview. Your dominant expression was ${dominantLabel.toLowerCase()}.`)
  } else {
    lines.push(`The analysis detected signs of stress or nervousness. Your dominant expression was ${dominantLabel.toLowerCase()}.`)
  }

  if (avgScores.happy > 20) lines.push('Your positive expressions will leave a good impression on interviewers.')
  if (avgScores.fearful > 15) lines.push('Practice mock interviews to reduce visible nervousness — it gets better with repetition.')
  if (avgScores.neutral > 40) lines.push('A neutral expression is professional, but try to show more enthusiasm when discussing your strengths.')
  if (avgScores.angry > 10) lines.push('Watch for stress-related expressions — deep breathing before answering can help.')

  lines.push(`Analysis based on ${totalReadings} facial scans taken every 2 seconds during the session.`)
  return lines
}

export default function FaceAnalysisReport({ sessionId }) {
  // Read from localStorage
  const summary = useMemo(() => {
    try {
      const raw = localStorage.getItem(`face_summary_${sessionId}`)
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  }, [sessionId])

  if (!summary || summary.totalReadings === 0) {
    return (
      <div className="card border-dashed text-center py-10">
        <Camera className="w-12 h-12 text-slate-700 mx-auto mb-3" />
        <p className="text-slate-500 font-medium">No facial analysis data</p>
        <p className="text-slate-600 text-sm mt-1">
          Enable the camera during your next interview session to see emotion analysis here.
        </p>
      </div>
    )
  }

  // Distribution bar chart data
  const distData = Object.entries(summary.avgScores)
    .map(([key, val]) => ({
      name:  EMOTION_META[key]?.label || key,
      value: val,
      color: EMOTION_META[key]?.color || '#94a3b8',
      emoji: EMOTION_META[key]?.emoji || '😐',
    }))
    .sort((a, b) => b.value - a.value)

  // Timeline data — group by question index, average scores per question
  const timelineByQ = {}
  summary.timeline.forEach(entry => {
    const qi = entry.questionIndex ?? 0
    if (!timelineByQ[qi]) timelineByQ[qi] = { happy: [], neutral: [], fearful: [], surprised: [] }
    Object.keys(timelineByQ[qi]).forEach(k => {
      if (entry.scores[k] !== undefined) timelineByQ[qi][k].push(entry.scores[k])
    })
  })
  const timelineData = Object.entries(timelineByQ).map(([qi, scores]) => ({
    name: `Q${parseInt(qi) + 1}`,
    Happy:    +(scores.happy.reduce((a, b) => a + b, 0) / Math.max(scores.happy.length, 1)).toFixed(1),
    Neutral:  +(scores.neutral.reduce((a, b) => a + b, 0) / Math.max(scores.neutral.length, 1)).toFixed(1),
    Nervous:  +(scores.fearful.reduce((a, b) => a + b, 0) / Math.max(scores.fearful.length, 1)).toFixed(1),
    Surprised:+(scores.surprised.reduce((a, b) => a + b, 0) / Math.max(scores.surprised.length, 1)).toFixed(1),
  }))

  const insight = buildInsight(summary)
  const dominant = EMOTION_META[summary.dominantEmotion] || EMOTION_META.neutral

  return (
    <div className="space-y-6">
      {/* Section header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center">
          <Camera className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Facial Emotion Analysis</h2>
          <p className="text-slate-500 text-sm">{summary.totalReadings} scans · AI-powered expression detection</p>
        </div>
      </div>

      {/* Top row: dominant emotion + composure + top emotions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Dominant emotion */}
        <div className="card text-center">
          <p className="text-slate-500 text-xs mb-3">Dominant Expression</p>
          <div className="text-5xl mb-2">{dominant.emoji}</div>
          <p className="font-bold text-lg" style={{ color: dominant.color }}>{dominant.label}</p>
          <p className="text-slate-600 text-xs mt-1">
            {summary.counts[summary.dominantEmotion] || 0} of {summary.totalReadings} readings
          </p>
        </div>

        {/* Composure ring */}
        <div className="card flex items-center justify-center">
          <ComposureRing score={summary.composureScore} />
        </div>

        {/* Top 3 emotions */}
        <div className="card">
          <p className="text-slate-500 text-xs mb-3">Top Expressions</p>
          <div className="space-y-2">
            {distData.slice(0, 4).map(({ name, value, color, emoji }) => (
              <div key={name} className="flex items-center gap-2">
                <span className="text-base w-6">{emoji}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="text-slate-400">{name}</span>
                    <span style={{ color }}>{value.toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(value, 100)}%`, background: color }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Emotion distribution bar chart */}
      <div className="card">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-pink-400" />
          Average Emotion Distribution
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={distData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickFormatter={v => `${v}%`} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
              formatter={(v) => [`${v}%`]}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {distData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Emotion timeline per question */}
      {timelineData.length > 1 && (
        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Emotion Trend Per Question
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={timelineData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={v => `${v}%`} />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                formatter={(v) => [`${v}%`]}
              />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
              <Line type="monotone" dataKey="Happy"     stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Neutral"   stroke="#94a3b8" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="Nervous"   stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} strokeDasharray="4 4" />
              <Line type="monotone" dataKey="Surprised" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* AI insight paragraph */}
      <div className="card bg-gradient-to-br from-pink-900/20 to-rose-900/20 border-pink-500/20">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-pink-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h4 className="font-semibold text-pink-300">Interviewer Insight</h4>
            {insight.map((line, i) => (
              <p key={i} className="text-slate-300 text-sm leading-relaxed">{line}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
