import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getLeaderboard, submitLeaderboard, getHistory } from '../services/api'
import { Trophy, Medal, Star, Upload, Loader2, Filter, Send } from 'lucide-react'
import toast from 'react-hot-toast'

const ROLES = ['', 'Data Scientist', 'Web Developer', 'Backend Developer', 'Frontend Developer', 'DevOps Engineer', 'Software Engineer', 'Data Engineer', 'Mobile Developer']
const DIFFS = ['', 'easy', 'medium', 'hard']

const diffColor = d => d === 'easy' ? '#10b981' : d === 'hard' ? '#ef4444' : '#6366f1'
const scoreColor = s => s >= 8 ? '#10b981' : s >= 6 ? '#6366f1' : s >= 4 ? '#f59e0b' : '#ef4444'
const rankIcon = r => r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : `#${r}`

export default function Leaderboard() {
  const [entries,    setEntries]    = useState([])
  const [loading,    setLoading]    = useState(true)
  const [roleFilter, setRoleFilter] = useState('')
  const [diffFilter, setDiffFilter] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showSubmit, setShowSubmit] = useState(false)
  const [playerName, setPlayerName] = useState('')
  const [sessions,   setSessions]   = useState([])
  const [selSession, setSelSession] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const data = await getLeaderboard(roleFilter, diffFilter)
      setEntries(data)
    } catch { toast.error('Failed to load leaderboard') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [roleFilter, diffFilter])

  useEffect(() => {
    getHistory().then(h => {
      const completed = h.filter(s => s.status === 'completed' && s.overall_score)
      setSessions(completed)
    }).catch(() => {})
  }, [])

  const handleSubmit = async () => {
    if (!playerName.trim()) { toast.error('Enter your name'); return }
    if (!selSession) { toast.error('Select a session'); return }
    setSubmitting(true)
    try {
      await submitLeaderboard(parseInt(selSession), playerName.trim())
      toast.success('Score submitted to leaderboard!')
      setShowSubmit(false)
      setPlayerName('')
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Submission failed')
    } finally { setSubmitting(false) }
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '3rem 1rem', animation: 'fadeIn 0.4s ease-out' }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{ fontSize: 11, color: '#f59e0b', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>Hall of Fame</div>
        <h1 style={{ fontSize: 40, fontWeight: 900, color: '#f1f5f9', margin: '0 0 8px' }}>Leaderboard</h1>
        <p style={{ color: '#64748b', fontSize: 15 }}>Top performers ranked by overall interview score</p>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 13 }}>
          <Filter style={{ width: 14, height: 14 }} /> Filter:
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="input-field" style={{ width: 'auto', padding: '6px 12px', fontSize: 13 }}>
          <option value="">All Roles</option>
          {ROLES.filter(Boolean).map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <select value={diffFilter} onChange={e => setDiffFilter(e.target.value)} className="input-field" style={{ width: 'auto', padding: '6px 12px', fontSize: 13 }}>
          <option value="">All Difficulties</option>
          {DIFFS.filter(Boolean).map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
        </select>
        <div style={{ marginLeft: 'auto' }}>
          <button onClick={() => setShowSubmit(s => !s)} className="btn-primary" style={{ padding: '8px 18px', fontSize: 13 }}>
            <Trophy style={{ width: 14, height: 14 }} /> Submit My Score
          </button>
        </div>
      </div>

      {/* Submit panel */}
      {showSubmit && (
        <div className="card" style={{ marginBottom: 20, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 14, color: '#818cf8' }}>Submit Your Score</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'end' }}>
            <div>
              <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>Your Name</label>
              <input value={playerName} onChange={e => setPlayerName(e.target.value)} placeholder="Enter your name" className="input-field" style={{ fontSize: 13 }} />
            </div>
            <div>
              <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 6 }}>Session</label>
              <select value={selSession} onChange={e => setSelSession(e.target.value)} className="input-field" style={{ fontSize: 13 }}>
                <option value="">Select completed session</option>
                {sessions.map(s => (
                  <option key={s.session_id} value={s.session_id}>
                    {s.target_role} — {s.overall_score?.toFixed(1)}/10 ({s.difficulty})
                  </option>
                ))}
              </select>
            </div>
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary" style={{ padding: '10px 20px', fontSize: 13 }}>
              {submitting ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <Send style={{ width: 14, height: 14 }} />}
              Submit
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <Loader2 style={{ width: 40, height: 40, color: '#6366f1', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
          <p style={{ color: '#64748b' }}>Loading leaderboard...</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Trophy style={{ width: 56, height: 56, color: '#1e293b', margin: '0 auto 16px' }} />
          <h3 style={{ color: '#475569', fontWeight: 700, marginBottom: 8 }}>No entries yet</h3>
          <p style={{ color: '#334155', marginBottom: 20 }}>Complete an interview and submit your score to appear here!</p>
          <Link to="/upload" className="btn-primary" style={{ display: 'inline-flex', textDecoration: 'none' }}>
            <Upload style={{ width: 16, height: 16 }} /> Start Interview
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {entries.map((entry, i) => (
            <div key={i} className="card-hover" style={{
              display: 'flex', alignItems: 'center', gap: 16,
              background: i < 3 ? `rgba(245,158,11,${0.06 - i * 0.015})` : 'var(--bg-card)',
              border: i === 0 ? '1px solid rgba(245,158,11,0.3)' : '1px solid var(--border)',
            }}>
              {/* Rank */}
              <div style={{ flexShrink: 0, width: 48, textAlign: 'center', fontSize: i < 3 ? 24 : 15, fontWeight: 800, color: i < 3 ? '#f59e0b' : '#475569' }}>
                {rankIcon(entry.rank)}
              </div>

              {/* Avatar */}
              <div style={{ flexShrink: 0, width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800, color: '#fff' }}>
                {entry.player_name[0]?.toUpperCase()}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 15 }}>{entry.player_name}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, color: '#64748b' }}>{entry.target_role}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: diffColor(entry.difficulty) }}>
                    {entry.difficulty?.toUpperCase()}
                  </span>
                  <span style={{ fontSize: 11, color: '#475569' }}>
                    {entry.answered_questions}/{entry.total_questions} answered
                  </span>
                </div>
              </div>

              {/* Score */}
              <div style={{ flexShrink: 0, textAlign: 'right' }}>
                <div style={{ fontSize: 26, fontWeight: 900, color: scoreColor(entry.overall_score), lineHeight: 1 }}>
                  {entry.overall_score?.toFixed(1)}
                </div>
                <div style={{ fontSize: 11, color: '#475569' }}>/10</div>
              </div>

              {/* Stars for top 3 */}
              {i < 3 && (
                <div style={{ flexShrink: 0, display: 'flex', gap: 2 }}>
                  {[...Array(3 - i)].map((_, j) => (
                    <Star key={j} style={{ width: 14, height: 14, color: '#f59e0b', fill: '#f59e0b' }} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
