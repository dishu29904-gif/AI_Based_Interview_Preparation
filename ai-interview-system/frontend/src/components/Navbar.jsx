import { Link, useLocation } from 'react-router-dom'
import { Brain, Upload, History, Home, Trophy, TrendingUp, Sparkles } from 'lucide-react'
import clsx from 'clsx'

const navLinks = [
  { to: '/',            label: 'Home',        icon: Home      },
  { to: '/upload',      label: 'Interview',   icon: Upload    },
  { to: '/history',     label: 'History',     icon: History   },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy    },
  { to: '/analytics',   label: 'Analytics',   icon: TrendingUp},
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50 }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,13,20,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }} />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" style={{ textDecoration: 'none' }}>
            <div className="relative">
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 15px rgba(99,102,241,0.4)',
              }}>
                <Brain style={{ width: 18, height: 18, color: '#fff' }} />
              </div>
              <span style={{
                position: 'absolute', top: -2, right: -2,
                width: 10, height: 10, borderRadius: '50%',
                background: '#10b981', border: '2px solid #0a0d14'
              }} />
            </div>
            <div className="hidden sm:block">
              <div className="gradient-text" style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.2 }}>InterviewAI</div>
              <div style={{ fontSize: 9, color: '#475569', letterSpacing: '0.1em', textTransform: 'uppercase' }}>AI Powered</div>
            </div>
          </Link>

          {/* Nav links */}
          <div className="flex items-center gap-1" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '6px 6px' }}>
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active = pathname === to
              return (
                <Link key={to} to={to} style={{ textDecoration: 'none', position: 'relative' }}
                  className={clsx('flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200',
                    active ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                  )}>
                  {active && (
                    <span style={{
                      position: 'absolute', inset: 0, borderRadius: 12,
                      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                      boxShadow: '0 0 12px rgba(99,102,241,0.4)',
                    }} />
                  )}
                  <Icon style={{ width: 14, height: 14, position: 'relative' }} />
                  <span className="relative hidden sm:block">{label}</span>
                </Link>
              )
            })}
          </div>

          {/* CTA */}
          <Link to="/upload" className="hidden md:flex btn-primary text-xs px-4 py-2" style={{ borderRadius: 12, textDecoration: 'none' }}>
            <Sparkles style={{ width: 14, height: 14 }} /> New Interview
          </Link>
        </div>
      </div>
    </nav>
  )
}
