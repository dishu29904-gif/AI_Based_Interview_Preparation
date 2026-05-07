import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts'
import { TrendingUp, TrendingDown, Target, AlertTriangle, Upload, Loader2, BarChart3, Brain } from 'lucide-react'
import { getAnalytics } from '../services/api'
import toast from 'react-hot-toast'

const tooltipStyle = { background: '#0f1117', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#e2e8f0' }
const scoreColor = s => s >= 8 ? '#10b981' : s >= 6 ? '#6366f1' : s >= 4 ? '#f59e0b' : '#ef4444'

export default function Analytics() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAnalytics()
      .then(setData)
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 style={{ width: 40, height: 40, color: '#6366f1', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
        <p style={{ color: '#64748b' }}>Loading analytics...</p>
      </div>
    </div>
  )

  if (!data || data.total_sessions === 0) return (
    <div style={{ maxWidth: 600, margin: '4rem auto', padding: '0 1rem', textAlign: 'center' }}>
      <div className="card" style={{ padding: '4rem 2rem' }}>
        <BarChart3 style={{ width: 56, height: 56, color: '#1e293b', margin: '0 auto 16px' }} />
        <h2 style={{ color: '#475569', fontWeight: 700, marginBottom: 8 }}>No data yet</h2>
        <p style={{ color: '#334155', marginBottom: 24 }}>Complete at least one interview session to see your analytics.</p>
        <Link to="/upload" className="btn-primary" style={{ display: 'inline-flex', textDecoration: 'none' }}>
          <Upload style={{ width: 16, height: 16 }} /> Start Interview
        </Link>
      </div>
    </div>
  )

  const trendData = data.score_trend.map((s, i) => ({
    name: `S${i + 1}`,
    Overall: +s.overall?.toFixed(1),
    Content: +s.content?.toFixed(1),
    Confidence: +s.confidence?.toFixed(1),
    role: s.role,
    difficulty: s.difficulty,
  }))

  const roleData = Object.entries(data.role_averages).map(([role, avg]) => ({
    name: role.split(' ')[0],
    fullName: role,
    score: avg,
  }))

  const catData = Object.entries(data.category_averages)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, avg]) => ({ name: cat, score: avg }))

  const improvement = data.improvement
  const isImproving = improvement > 0

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '3rem 1rem', animation: 'fadeIn 0.4s ease-out' }}>

      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 11, color: '#6366f1', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>Progress Tracking</div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: '#f1f5f9', margin: '0 0 6px' }}>Your Analytics</h1>
        <p style={{ color: '#64748b' }}>Performance insights across {data.total_sessions} interview session{data.total_sessions !== 1 ? 's' : ''}</p>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'Total Sessions', value: data.total_sessions, icon: BarChart3, color: '#6366f1' },
          { label: 'Improvement', value: `${improvement > 0 ? '+' : ''}${improvement?.toFixed(1)}`, icon: improvement >= 0 ? TrendingUp : TrendingDown, color: isImproving ? '#10b981' : '#ef4444' },
          { label: 'Weak Areas', value: data.weak_areas?.length || 0, icon: AlertTriangle, color: '#f59e0b' },
          { label: 'Best Category', value: catData[0]?.name || '—', icon: Target, color: '#10b981', small: true },
        ].map(({ label, value, icon: Icon, color, small }) => (
          <div key={label} className="card" style={{ textAlign: 'center' }}>
            <Icon style={{ width: 22, height: 22, color, margin: '0 auto 10px' }} />
            <div style={{ fontSize: small ? 16 : 26, fontWeight: 900, color, lineHeight: 1.1 }}>{value}</div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Score trend */}
      {trendData.length > 1 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, color: '#f1f5f9' }}>
            <TrendingUp style={{ width: 18, height: 18, color: '#10b981' }} /> Score Trend Over Sessions
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendData} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ color: '#64748b', fontSize: 11 }} />
              <Line type="monotone" dataKey="Overall"    stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 4 }} />
              <Line type="monotone" dataKey="Content"    stroke="#6366f1" strokeWidth={2}   dot={{ fill: '#6366f1', r: 3 }} strokeDasharray="5 5" />
              <Line type="monotone" dataKey="Confidence" stroke="#f59e0b" strokeWidth={2}   dot={{ fill: '#f59e0b', r: 3 }} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        {/* Category scores */}
        {catData.length > 0 && (
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, color: '#f1f5f9' }}>
              <Brain style={{ width: 18, height: 18, color: '#818cf8' }} /> Category Performance
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={catData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis type="number" domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {catData.map((entry, i) => (
                    <Cell key={i} fill={scoreColor(entry.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Role averages */}
        {roleData.length > 0 && (
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, color: '#f1f5f9' }}>
              <Target style={{ width: 18, height: 18, color: '#f59e0b' }} /> Score by Role
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={roleData} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v, n, p) => [v, p.payload.fullName]} />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {roleData.map((entry, i) => (
                    <Cell key={i} fill={scoreColor(entry.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Weak areas */}
      {data.weak_areas?.length > 0 && (
        <div className="card" style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: '#fbbf24' }}>
            <AlertTriangle style={{ width: 18, height: 18 }} /> Areas Needing Improvement
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
            {data.weak_areas.map(({ category, avg_score }) => (
              <div key={category} style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
                <div style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>{category}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${avg_score * 10}%`, background: scoreColor(avg_score), borderRadius: 99 }} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: scoreColor(avg_score) }}>{avg_score?.toFixed(1)}</span>
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>Practice more {category} questions</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
