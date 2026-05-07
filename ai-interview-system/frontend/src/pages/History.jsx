import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getHistory } from '../services/api'
import {
  Clock, Trophy, ChevronRight, Upload, Loader2,
  BarChart3, CheckCircle, AlertCircle, Sparkles, TrendingUp
} from 'lucide-react'
import clsx from 'clsx'
import toast from 'react-hot-toast'

const scoreColor  = s => !s ? '#64748b' : s >= 8 ? '#10b981' : s >= 6 ? '#6366f1' : s >= 4 ? '#f59e0b' : '#ef4444'
const scoreBadge  = s => !s ? 'badge-slate' : s >= 8 ? 'badge-green' : s >= 6 ? 'badge-brand' : s >= 4 ? 'badge-yellow' : 'badge-red'
const scoreLabel  = s => !s ? 'N/A' : s >= 8 ? 'Excellent' : s >= 6 ? 'Good' : s >= 4 ? 'Average' : 'Needs Work'

export default function History() {
  const [sessions, setSessions] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    getHistory()
      .then(setSessions)
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 flex items-center justify-center mx-auto">
            <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
          </div>
          <p className="text-slate-400">Loading sessions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">

      {/* Header */}
      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="text-brand-400 text-sm font-semibold tracking-widest uppercase mb-2">Dashboard</p>
          <h1 className="text-4xl font-black text-white">Interview History</h1>
          <p className="text-slate-500 mt-1">
            {sessions.length} session{sessions.length !== 1 ? 's' : ''} recorded
          </p>
        </div>
        <Link to="/upload" className="btn-primary">
          <Sparkles className="w-4 h-4" /> New Interview
        </Link>
      </div>

      {/* Summary stats */}
      {sessions.length > 0 && (() => {
        const completed = sessions.filter(s => s.status === 'completed' && s.overall_score)
        const avg = completed.length
          ? (completed.reduce((a, s) => a + s.overall_score, 0) / completed.length).toFixed(1)
          : null
        const best = completed.length
          ? Math.max(...completed.map(s => s.overall_score)).toFixed(1)
          : null
        return (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Total Sessions', value: sessions.length, icon: BarChart3, color: 'text-brand-400' },
              { label: 'Average Score',  value: avg ? `${avg}/10` : '—', icon: TrendingUp, color: 'text-emerald-400' },
              { label: 'Best Score',     value: best ? `${best}/10` : '—', icon: Trophy, color: 'text-amber-400' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card text-center">
                <Icon className={`w-6 h-6 ${color} mx-auto mb-2`} />
                <div className="text-2xl font-black text-white">{value}</div>
                <div className="text-slate-500 text-xs mt-1">{label}</div>
              </div>
            ))}
          </div>
        )
      })()}

      {/* Session list */}
      {sessions.length === 0 ? (
        <div className="card text-center py-24">
          <div className="w-20 h-20 bg-white/[0.03] rounded-3xl flex items-center justify-center mx-auto mb-5 border border-white/5">
            <BarChart3 className="w-9 h-9 text-slate-700" />
          </div>
          <h3 className="text-xl font-bold text-slate-400 mb-2">No sessions yet</h3>
          <p className="text-slate-600 mb-8">Upload your resume to start your first interview session</p>
          <Link to="/upload" className="btn-primary mx-auto w-fit">
            <Upload className="w-4 h-4" /> Get Started
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session, i) => (
            <div
              key={session.session_id}
              className="card-hover group"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="flex items-center gap-4">
                {/* Score ring */}
                <div
                  className="flex-shrink-0 w-16 h-16 rounded-2xl flex flex-col items-center justify-center border"
                  style={{
                    background: session.overall_score ? `${scoreColor(session.overall_score)}15` : 'rgba(255,255,255,0.03)',
                    borderColor: session.overall_score ? `${scoreColor(session.overall_score)}30` : 'rgba(255,255,255,0.07)',
                  }}
                >
                  {session.overall_score ? (
                    <>
                      <span className="text-xl font-black" style={{ color: scoreColor(session.overall_score) }}>
                        {session.overall_score.toFixed(1)}
                      </span>
                      <span className="text-slate-600 text-[10px]">/10</span>
                    </>
                  ) : (
                    <AlertCircle className="w-6 h-6 text-slate-600" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-bold text-slate-100">{session.target_role}</h3>
                    <span className={clsx(
                      'badge text-xs',
                      session.status === 'completed'
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                    )}>
                      {session.status === 'completed'
                        ? <><CheckCircle className="w-3 h-3" /> Completed</>
                        : <><Clock className="w-3 h-3" /> In Progress</>
                      }
                    </span>
                    {session.overall_score && (
                      <span className={`badge text-xs ${scoreBadge(session.overall_score)}`}>
                        {scoreLabel(session.overall_score)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(session.created_at).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'short', day: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </span>
                    <span className="text-slate-700">·</span>
                    <span>Session #{session.session_id}</span>
                  </div>
                </div>

                {/* Arrow */}
                <Link
                  to={`/results/${session.session_id}`}
                  className="flex-shrink-0 flex items-center gap-2 text-slate-500 group-hover:text-brand-400 text-sm font-medium transition-colors"
                >
                  <span className="hidden sm:block">View Results</span>
                  <div className="w-8 h-8 rounded-lg bg-white/5 group-hover:bg-brand-500/20 flex items-center justify-center transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
