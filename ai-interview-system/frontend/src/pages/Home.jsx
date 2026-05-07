import { Link } from 'react-router-dom'
import {
  Brain, Upload, MessageSquare, BarChart3,
  Zap, Camera, ArrowRight, CheckCircle,
  Sparkles, TrendingUp, Shield, Star
} from 'lucide-react'

const features = [
  {
    icon: Upload,
    title: 'Resume Parsing',
    desc: 'Upload PDF or DOCX. AI extracts skills, experience, and auto-detects your target role.',
    gradient: 'from-blue-500 to-cyan-400',
    glow: 'rgba(59,130,246,0.3)',
  },
  {
    icon: Brain,
    title: 'Smart Questions',
    desc: 'Role-specific technical and behavioral questions generated from your unique profile.',
    gradient: 'from-violet-500 to-purple-400',
    glow: 'rgba(139,92,246,0.3)',
  },
  {
    icon: Camera,
    title: 'Emotion Detection',
    desc: 'Live facial analysis tracks your expressions — happy, nervous, confident — in real time.',
    gradient: 'from-pink-500 to-rose-400',
    glow: 'rgba(236,72,153,0.3)',
  },
  {
    icon: BarChart3,
    title: 'AI Evaluation',
    desc: 'Scored on content quality, sentiment, and confidence with actionable feedback.',
    gradient: 'from-amber-500 to-orange-400',
    glow: 'rgba(245,158,11,0.3)',
  },
]

const steps = [
  { num: '01', icon: Upload,       title: 'Upload Resume',    desc: 'Drop your PDF or DOCX resume',         color: 'from-blue-500 to-cyan-500' },
  { num: '02', icon: Brain,        title: 'Get Questions',    desc: 'AI generates 10 tailored questions',   color: 'from-violet-500 to-purple-500' },
  { num: '03', icon: MessageSquare,title: 'Answer & Record',  desc: 'Type or speak your answers live',      color: 'from-emerald-500 to-teal-500' },
  { num: '04', icon: BarChart3,    title: 'Get Feedback',     desc: 'Receive scores and improvement tips',  color: 'from-amber-500 to-orange-500' },
]

const stats = [
  { value: '10+',      label: 'Questions per session' },
  { value: '7',        label: 'Emotions detected' },
  { value: '3',        label: 'Scoring dimensions' },
  { value: '8+',       label: 'Job roles supported' },
]

const testimonials = [
  { text: 'The facial emotion analysis is incredible. I could see exactly when I looked nervous.', name: 'Priya S.', role: 'Software Engineer' },
  { text: 'Got my dream job after 2 weeks of practice. The AI feedback was spot on.', name: 'Rahul M.', role: 'Data Scientist' },
  { text: 'Best interview prep tool I\'ve used. The question quality is surprisingly good.', name: 'Ananya K.', role: 'Frontend Developer' },
]

export default function Home() {
  return (
    <div className="animate-fade-in overflow-hidden">

      {/* ══════════════════════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[92vh] flex items-center">
        {/* Animated background orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)' }} />
          <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] rounded-full animate-float"
            style={{ background: 'radial-gradient(ellipse, rgba(139,92,246,0.08) 0%, transparent 70%)', animationDelay: '2s' }} />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full animate-float"
            style={{ background: 'radial-gradient(ellipse, rgba(59,130,246,0.07) 0%, transparent 70%)', animationDelay: '4s' }} />
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center w-full">
          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full text-sm font-medium
            bg-brand-500/10 border border-brand-500/20 text-brand-400 animate-slide-up">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            AI-Powered Interview Preparation Platform
            <Sparkles className="w-3.5 h-3.5" />
          </div>

          {/* Headline */}
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black mb-6 leading-[1.05] tracking-tight animate-slide-up"
            style={{ animationDelay: '0.1s' }}>
            <span className="text-white">Ace Your</span>
            <br />
            <span className="gradient-text">Next Interview</span>
          </h1>

          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up"
            style={{ animationDelay: '0.2s' }}>
            Upload your resume, practice with AI-generated questions, get real-time
            facial emotion analysis, and receive detailed performance feedback.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-slide-up"
            style={{ animationDelay: '0.3s' }}>
            <Link to="/upload" className="btn-primary text-base px-8 py-4 rounded-2xl group">
              <Zap className="w-5 h-5" />
              Start Interview Prep
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/history" className="btn-secondary text-base px-8 py-4 rounded-2xl">
              <BarChart3 className="w-5 h-5" />
              View Past Sessions
            </Link>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto animate-slide-up"
            style={{ animationDelay: '0.4s' }}>
            {stats.map(({ value, label }) => (
              <div key={label} className="card-glass text-center py-4 px-3">
                <div className="text-3xl font-black gradient-text mb-1">{value}</div>
                <div className="text-slate-500 text-xs font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <p className="text-brand-400 text-sm font-semibold tracking-widest uppercase mb-3">Features</p>
          <h2 className="text-4xl font-bold mb-4">Everything You Need to Prepare</h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            A complete AI toolkit that covers every dimension of interview performance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(({ icon: Icon, title, desc, gradient, glow }, i) => (
            <div
              key={title}
              className="card-hover group relative overflow-hidden"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
                style={{ background: `radial-gradient(circle at 50% 0%, ${glow} 0%, transparent 70%)` }} />

              <div className={`relative w-12 h-12 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}
                style={{ boxShadow: `0 8px 24px ${glow}` }}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="relative font-bold text-lg mb-2 text-white">{title}</h3>
              <p className="relative text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-900/10 to-transparent pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-brand-400 text-sm font-semibold tracking-widest uppercase mb-3">Process</p>
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-slate-400 text-lg">Four steps from resume to results</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ num, icon: Icon, title, desc, color }, i) => (
              <div key={num} className="relative group">
                {/* Connector */}
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-[calc(50%+2.5rem)] right-0 h-px"
                    style={{ background: 'linear-gradient(90deg, rgba(99,102,241,0.4), transparent)' }} />
                )}
                <div className="card text-center group-hover:-translate-y-1 transition-transform duration-300">
                  {/* Step number */}
                  <div className="text-xs font-bold text-slate-600 mb-4 tracking-widest">{num}</div>
                  {/* Icon */}
                  <div className={`w-16 h-16 bg-gradient-to-br ${color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="font-bold text-base mb-2">{title}</h3>
                  <p className="text-slate-500 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-14">
          <p className="text-brand-400 text-sm font-semibold tracking-widest uppercase mb-3">Testimonials</p>
          <h2 className="text-4xl font-bold mb-4">Loved by Job Seekers</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map(({ text, name, role }) => (
            <div key={name} className="card-glass relative">
              {/* Quote mark */}
              <div className="text-5xl text-brand-500/20 font-serif leading-none mb-3">"</div>
              <p className="text-slate-300 text-sm leading-relaxed mb-5">{text}</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                  {name[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{name}</p>
                  <p className="text-xs text-slate-500">{role}</p>
                </div>
                <div className="ml-auto flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 pb-28">
        <div className="relative overflow-hidden rounded-3xl p-12 text-center"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(139,92,246,0.15) 50%, rgba(59,130,246,0.1) 100%)', border: '1px solid rgba(99,102,241,0.25)' }}>
          {/* Background decoration */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)' }} />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)' }} />
          </div>

          <div className="relative">
            <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-slate-300">
              <Shield className="w-4 h-4 text-emerald-400" />
              100% Free · No account required · Runs locally
            </div>
            <h2 className="text-4xl sm:text-5xl font-black mb-4 text-white">
              Ready to Land Your
              <span className="gradient-text"> Dream Job?</span>
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
              Upload your resume and start your AI-powered mock interview in under 60 seconds.
            </p>
            <Link to="/upload" className="btn-primary text-lg px-10 py-4 rounded-2xl mx-auto w-fit group">
              <Zap className="w-5 h-5" />
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
