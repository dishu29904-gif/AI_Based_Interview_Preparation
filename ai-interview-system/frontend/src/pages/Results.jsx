import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, Cell
} from 'recharts'
import {
  Trophy, TrendingUp, Lightbulb, CheckCircle, XCircle,
  ChevronDown, ChevronUp, Loader2, Upload, BarChart3, Star, Sparkles,
  Download, Medal, Send
} from 'lucide-react'
import clsx from 'clsx'
import { getResults, exportPDF, submitLeaderboard } from '../services/api'
import toast from 'react-hot-toast'
import FaceAnalysisReport from '../components/FaceAnalysisReport'

// â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const scoreHex   = s => !s ? '#475569' : s >= 8 ? '#10b981' : s >= 6 ? '#6366f1' : s >= 4 ? '#f59e0b' : '#ef4444'
const scoreClass = s => !s ? 'text-slate-500' : s >= 8 ? 'text-emerald-400' : s >= 6 ? 'text-brand-400' : s >= 4 ? 'text-amber-400' : 'text-red-400'
const scoreBg    = s => !s ? 'bg-slate-800/50 border-slate-700/50' : s >= 8 ? 'bg-emerald-500/10 border-emerald-500/20' : s >= 6 ? 'bg-brand-500/10 border-brand-500/20' : s >= 4 ? 'bg-amber-500/10 border-amber-500/20' : 'bg-red-500/10 border-red-500/20'

// â”€â”€ Score ring â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function ScoreRing({ score, label, size = 'lg' }) {
  const r   = size === 'lg' ? 52 : 34
  const sw  = size === 'lg' ? 7  : 5
  const c   = 2 * Math.PI * r
  const off = c - ((score || 0) / 10) * c
  const sz  = (r + sw) * 2
  const col = scoreHex(score)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: sz, height: sz }}>
        <svg width={sz} height={sz} className="-rotate-90">
          <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={sw} />
          <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke={col} strokeWidth={sw}
            strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.2s ease-out', filter: `drop-shadow(0 0 6px ${col}60)` }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={clsx('font-black', size === 'lg' ? 'text-2xl' : 'text-lg', scoreClass(score))}>
            {score?.toFixed(1) ?? 'â€”'}
          </span>
          {size === 'lg' && <span className="text-slate-600 text-xs">/10</span>}
        </div>
      </div>
      <span className="text-slate-500 text-xs text-center font-medium">{label}</span>
    </div>
  )
}

// â”€â”€ Question result card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function QuestionCard({ answer, index }) {
  const [open, setOpen] = useState(false)
  const score = answer.final_score

  return (
    <div className={clsx('card border transition-all duration-300', open ? 'border-white/10' : 'border-white/[0.06] hover:border-white/10')}>
      <button onClick={() => setOpen(!open)} className="w-full text-left">
        <div className="flex items-start gap-4">
          {/* Score badge */}
          <div className={clsx('flex-shrink-0 w-12 h-12 rounded-xl flex flex-col items-center justify-center border', scoreBg(score))}>
            <span className={clsx('text-base font-black', scoreClass(score))}>{score?.toFixed(1) ?? 'â€”'}</span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className={clsx('badge text-xs', answer.question_type === 'technical' ? 'badge-brand' : 'bg-violet-500/15 text-violet-400 border border-violet-500/25')}>
                {answer.question_type}
              </span>
              <span className="badge-slate text-xs">{answer.category}</span>
              {answer.sentiment_label && (
                <span className={clsx('badge text-xs',
                  answer.sentiment_label === 'confident' ? 'badge-green' :
                  answer.sentiment_label === 'nervous'   ? 'badge-red'   : 'badge-slate'
                )}>
                  {answer.sentiment_label}
                </span>
              )}
            </div>
            <p className="text-slate-200 text-sm font-medium leading-relaxed line-clamp-2">
              {answer.question_text}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Mini score bars */}
            <div className="hidden sm:flex gap-1 items-end h-6">
              {[answer.content_score, answer.confidence_score, answer.sentiment_score].map((s, i) => (
                <div key={i} className="w-1.5 rounded-full" style={{ height: `${((s||0)/10)*24}px`, background: scoreHex(s), opacity: 0.8 }} />
              ))}
            </div>
            <div className="w-7 h-7 rounded-lg bg-white/[0.04] flex items-center justify-center">
              {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </div>
          </div>
        </div>
      </button>

      {open && (
        <div className="mt-5 pt-5 border-t border-white/[0.06] space-y-5 animate-slide-up">
          {/* Score breakdown */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Content',    score: answer.content_score,    weight: '50%' },
              { label: 'Confidence', score: answer.confidence_score, weight: '30%' },
              { label: 'Sentiment',  score: answer.sentiment_score,  weight: '20%' },
            ].map(({ label, score: s, weight }) => (
              <div key={label} className={clsx('rounded-xl p-3 text-center border', scoreBg(s))}>
                <div className={clsx('text-xl font-black', scoreClass(s))}>{s?.toFixed(1) ?? 'â€”'}</div>
                <div className="text-slate-400 text-xs mt-0.5">{label}</div>
                <div className="text-slate-700 text-[10px]">{weight}</div>
              </div>
            ))}
          </div>

          {/* Answer text */}
          {answer.answer_text && (
            <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4">
              <p className="text-slate-600 text-xs mb-2 font-medium">Your answer</p>
              <p className="text-slate-300 text-sm leading-relaxed">{answer.answer_text}</p>
            </div>
          )}

          {/* Feedback */}
          {answer.feedback && (
            <div className="bg-brand-500/5 border border-brand-500/15 rounded-xl p-4">
              <p className="text-brand-300 text-sm leading-relaxed">{answer.feedback}</p>
            </div>
          )}

          {/* Strengths / Weaknesses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {answer.strengths?.length > 0 && (
              <div>
                <h4 className="text-emerald-400 text-xs font-bold mb-2 flex items-center gap-1.5 uppercase tracking-wide">
                  <CheckCircle className="w-3.5 h-3.5" /> Strengths
                </h4>
                <ul className="space-y-1.5">
                  {answer.strengths.map((s, i) => (
                    <li key={i} className="text-slate-400 text-xs flex items-start gap-2">
                      <span className="text-emerald-500 mt-0.5 flex-shrink-0">âœ“</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {answer.weaknesses?.length > 0 && (
              <div>
                <h4 className="text-red-400 text-xs font-bold mb-2 flex items-center gap-1.5 uppercase tracking-wide">
                  <XCircle className="w-3.5 h-3.5" /> Weaknesses
                </h4>
                <ul className="space-y-1.5">
                  {answer.weaknesses.map((w, i) => (
                    <li key={i} className="text-slate-400 text-xs flex items-start gap-2">
                      <span className="text-red-500 mt-0.5 flex-shrink-0">âœ—</span> {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {answer.suggestions?.length > 0 && (
            <div>
              <h4 className="text-amber-400 text-xs font-bold mb-2 flex items-center gap-1.5 uppercase tracking-wide">
                <Lightbulb className="w-3.5 h-3.5" /> Suggestions
              </h4>
              <ul className="space-y-1.5">
                {answer.suggestions.map((s, i) => (
                  <li key={i} className="text-slate-400 text-xs flex items-start gap-2">
                    <span className="text-amber-500 mt-0.5 flex-shrink-0">â†’</span> {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Model answer reveal */}
          {answer.expected_answer && (
            <div style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 12, padding: '12px 16px' }}>
              <h4 style={{ fontSize: 11, fontWeight: 700, color: '#34d399', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <CheckCircle style={{ width: 13, height: 13 }} /> Model Answer
              </h4>
              <p style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.7 }}>{answer.expected_answer}</p>
            </div>
          )}

          {/* Hint used indicator */}
          {answer.hint_used === 1 && (
            <div style={{ fontSize: 11, color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Lightbulb style={{ width: 12, height: 12 }} /> Hint was used for this question
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// â”€â”€ Main Results page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export default function Results() {
  const { sessionId } = useParams()
  const [results,      setResults]      = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [exporting,    setExporting]    = useState(false)
  const [playerName,   setPlayerName]   = useState('')
  const [submittingLB, setSubmittingLB] = useState(false)
  const [lbSubmitted,  setLbSubmitted]  = useState(false)

  useEffect(() => {
    getResults(parseInt(sessionId))
      .then(setResults)
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false))
  }, [sessionId])

  const handleExport = async () => {
    setExporting(true)
    try { await exportPDF(parseInt(sessionId)); toast.success('Report downloaded!') }
    catch { toast.error('Export failed') }
    finally { setExporting(false) }
  }

  const handleLeaderboard = async () => {
    if (!playerName.trim()) { toast.error('Enter your name first'); return }
    setSubmittingLB(true)
    try {
      await submitLeaderboard(parseInt(sessionId), playerName.trim())
      toast.success('Score submitted to leaderboard!')
      setLbSubmitted(true)
    } catch (e) { toast.error(e.response?.data?.detail || 'Submission failed') }
    finally { setSubmittingLB(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <div style={{ width:64, height:64, borderRadius:16, background:'rgba(99,102,241,0.1)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto' }}>
          <Loader2 className="w-8 h-8 text-brand-400" style={{ animation:'spin 1s linear infinite' }} />
        </div>
        <p className="text-slate-400">Loading your results...</p>
      </div>
    </div>
  )

  if (!results) return null

  const answered = results.answers.filter(a => a.final_score != null)

  const barData = answered.map((a, i) => ({
    name: `Q${i + 1}`,
    Content:    +(a.content_score    || 0).toFixed(1),
    Confidence: +(a.confidence_score || 0).toFixed(1),
    Final:      +(a.final_score      || 0).toFixed(1),
  }))

  const radarData = [
    { subject: 'Content',    score: results.avg_content_score    || 0 },
    { subject: 'Confidence', score: results.avg_confidence_score || 0 },
    { subject: 'Sentiment',  score: results.avg_sentiment_score  || 0 },
    { subject: 'Technical',  score: +(answered.filter(a => a.question_type === 'technical').reduce((s, a) => s + a.final_score, 0) / Math.max(answered.filter(a => a.question_type === 'technical').length, 1)).toFixed(1) },
    { subject: 'Behavioral', score: +(answered.filter(a => a.question_type === 'behavioral').reduce((s, a) => s + a.final_score, 0) / Math.max(answered.filter(a => a.question_type === 'behavioral').length, 1)).toFixed(1) },
  ]

  const overall = results.overall_score
  const overallLabel = !overall ? 'N/A' : overall >= 8 ? 'Excellent' : overall >= 6 ? 'Good' : overall >= 4 ? 'Average' : 'Needs Work'

  const tooltipStyle = { background: '#0f1117', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', color: '#e2e8f0' }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">

      {/* â”€â”€ Header â”€â”€ */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-medium">
          <Trophy className="w-4 h-4" /> Interview Complete
        </div>
        <h1 className="text-5xl font-black mb-3 text-white">Your Results</h1>
        <p className="text-slate-500">
          <span className="text-brand-400 font-semibold">{results.target_role}</span>
          {' Â· '}
          {results.answered_questions}/{results.total_questions} questions answered
        </p>
      </div>

      {/* â”€â”€ Overall score hero â”€â”€ */}
      <div className="card mb-8 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: `radial-gradient(ellipse at 50% 0%, ${scoreHex(overall)}15 0%, transparent 60%)` }} />

        <div className="relative flex flex-wrap justify-center gap-10 mb-6">
          <ScoreRing score={overall} label="Overall Score" size="lg" />
          <ScoreRing score={results.avg_content_score}    label="Content"    size="sm" />
          <ScoreRing score={results.avg_confidence_score} label="Confidence" size="sm" />
          <ScoreRing score={results.avg_sentiment_score}  label="Sentiment"  size="sm" />
        </div>

        {/* Grade badge */}
        <div className="flex justify-center mb-5">
          <span className={clsx('badge text-sm px-5 py-2 font-bold', scoreBg(overall))}>
            <Sparkles className="w-4 h-4" />
            <span className={scoreClass(overall)}>{overallLabel}</span>
          </span>
        </div>

        {results.summary_feedback && (
          <div className={clsx('rounded-2xl p-4 border text-sm leading-relaxed max-w-2xl mx-auto text-center', scoreBg(overall))}>
            <p className={scoreClass(overall)}>{results.summary_feedback}</p>
          </div>
        )}
      </div>

      {/* â”€â”€ Charts â”€â”€ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        {/* Bar chart */}
        <div className="card">
          <h3 className="font-bold mb-5 flex items-center gap-2 text-slate-200">
            <BarChart3 className="w-5 h-5 text-brand-400" /> Per-Question Scores
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Legend wrapperStyle={{ color: '#64748b', fontSize: 11 }} />
              <Bar dataKey="Content"    fill="#6366f1" radius={[4,4,0,0]} />
              <Bar dataKey="Confidence" fill="#8b5cf6" radius={[4,4,0,0]} />
              <Bar dataKey="Final"      fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar chart */}
        <div className="card">
          <h3 className="font-bold mb-5 flex items-center gap-2 text-slate-200">
            <Star className="w-5 h-5 text-amber-400" /> Skill Radar
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 10]} tick={{ fill: '#334155', fontSize: 9 }} />
              <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Score trend */}
      {barData.length > 1 && (
        <div className="card mb-8">
          <h3 className="font-bold mb-5 flex items-center gap-2 text-slate-200">
            <TrendingUp className="w-5 h-5 text-emerald-400" /> Score Trend
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={barData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="Final"   stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 4 }} />
              <Line type="monotone" dataKey="Content" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 3 }} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Per-question analysis */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-xl font-bold text-white">Question-by-Question Analysis</h2>
          <span className="badge-slate text-xs">{results.answers.length} questions</span>
        </div>
        <div className="space-y-3">
          {results.answers.map((a, i) => <QuestionCard key={a.question_id} answer={a} index={i} />)}
        </div>
      </div>

      {/* Facial emotion analysis */}
      <div className="mb-10">
        <FaceAnalysisReport sessionId={sessionId} />
      </div>

      {/* Export + Leaderboard */}
      <div className="card mb-8" style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* PDF Export */}
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, color: '#f1f5f9', fontSize: 15 }}>
              <Download style={{ width: 16, height: 16, color: '#818cf8' }} /> Download Report
            </h3>
            <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
              Get a full text report with all scores, feedback, and model answers.
            </p>
            <button onClick={handleExport} disabled={exporting} className="btn-primary" style={{ fontSize: 13, padding: '8px 18px' }}>
              {exporting
                ? <><Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> Exporting...</>
                : <><Download style={{ width: 14, height: 14 }} /> Export Report</>
              }
            </button>
          </div>

          {/* Leaderboard submit */}
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, color: '#f1f5f9', fontSize: 15 }}>
              <Medal style={{ width: 16, height: 16, color: '#f59e0b' }} /> Submit to Leaderboard
            </h3>
            {lbSubmitted ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10b981', fontSize: 13, fontWeight: 600 }}>
                <CheckCircle style={{ width: 16, height: 16 }} /> Score submitted! Check the leaderboard.
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <input value={playerName} onChange={e => setPlayerName(e.target.value)}
                  placeholder="Your name" className="input-field" style={{ fontSize: 13, flex: 1 }} />
                <button onClick={handleLeaderboard} disabled={submittingLB || !results?.overall_score} className="btn-primary" style={{ fontSize: 13, padding: '8px 16px', flexShrink: 0 }}>
                  {submittingLB
                    ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} />
                    : <Send style={{ width: 14, height: 14 }} />
                  }
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/upload" className="btn-primary px-8 py-4 rounded-2xl">
          <Upload className="w-5 h-5" /> Start New Interview
        </Link>
        <Link to="/history" className="btn-secondary px-8 py-4 rounded-2xl">
          <BarChart3 className="w-5 h-5" /> View All Sessions
        </Link>
      </div>
    </div>
  )
}

