import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import {
  Upload as UploadIcon, FileText, CheckCircle, Loader2,
  ChevronRight, X, Briefcase, FolderOpen, Sparkles,
  Code2, GraduationCap, Layers, Clock, Zap, Shield
} from 'lucide-react'
import { uploadResume } from '../services/api'
import clsx from 'clsx'

const ROLES = [
  'Data Scientist', 'Web Developer', 'Backend Developer',
  'Frontend Developer', 'DevOps Engineer', 'Software Engineer',
  'Data Engineer', 'Mobile Developer'
]

const DIFFICULTIES = [
  { value: 'easy',   label: 'Easy',   desc: '5 tech + 5 behavioral, 2 min/question', color: '#10b981' },
  { value: 'medium', label: 'Medium', desc: '7 tech + 3 behavioral, 90 sec/question', color: '#6366f1' },
  { value: 'hard',   label: 'Hard',   desc: '9 tech + 1 behavioral, 60 sec/question', color: '#ef4444' },
]

const MODES = [
  { value: 'practice', label: 'Practice Mode', desc: 'No time pressure, hints available', icon: Shield },
  { value: 'mock',     label: 'Mock Interview', desc: 'Timed questions, auto-advance', icon: Clock },
]

const SKILL_COLORS = [
  'bg-blue-500/15 text-blue-300 border-blue-500/25',
  'bg-violet-500/15 text-violet-300 border-violet-500/25',
  'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  'bg-amber-500/15 text-amber-300 border-amber-500/25',
  'bg-pink-500/15 text-pink-300 border-pink-500/25',
  'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
]

export default function Upload() {
  const navigate = useNavigate()
  const [file,       setFile]       = useState(null)
  const [targetRole, setTargetRole] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [mode,       setMode]       = useState('practice')
  const [uploading,  setUploading]  = useState(false)
  const [progress,   setProgress]   = useState(0)
  const [parsed,     setParsed]     = useState(null)

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length > 0) { toast.error('Only PDF, DOCX, or TXT files accepted'); return }
    if (accepted.length > 0) { setFile(accepted[0]); setParsed(null) }
  }, [])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    noClick: true,
    noKeyboard: true,
  })

  const handleUpload = async () => {
    if (!file) { toast.error('Please select a resume file first'); return }
    setUploading(true); setProgress(0)
    try {
      const data = await uploadResume(file, targetRole, difficulty, mode, setProgress)
      setParsed(data)
      toast.success('Resume parsed successfully!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed. Please try again.')
    } finally { setUploading(false) }
  }

  const handleStart = () => {
    if (parsed?.session_id) navigate(`/interview/${parsed.session_id}`)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">

      {/* ── Page header ── */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium">
          <Sparkles className="w-3.5 h-3.5" /> Step 1 of 4 — Upload Resume
        </div>
        <h1 className="text-4xl font-black mb-3 text-white">Upload Your Resume</h1>
        <p className="text-slate-400 text-lg">AI will extract your skills and generate tailored interview questions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ── Left: upload controls ── */}
        <div className="space-y-5">

          {/* Drop zone */}
          <div
            {...getRootProps()}
            className={clsx(
              'relative border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-300 overflow-hidden',
              isDragActive
                ? 'border-brand-500 bg-brand-500/10 scale-[1.02]'
                : file
                ? 'border-emerald-500/50 bg-emerald-500/5'
                : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
            )}
          >
            {/* Animated background when dragging */}
            {isDragActive && (
              <div className="absolute inset-0 bg-brand-500/5 animate-pulse rounded-3xl" />
            )}
            <input {...getInputProps()} />

            {file ? (
              <div className="relative space-y-3">
                <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8 text-emerald-400" />
                </div>
                <p className="font-bold text-emerald-400 text-lg">{file.name}</p>
                <p className="text-slate-500 text-sm">{(file.size / 1024).toFixed(1)} KB · Ready to analyze</p>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setFile(null); setParsed(null) }}
                  className="inline-flex items-center gap-1.5 text-slate-500 hover:text-red-400 text-sm transition-colors mx-auto"
                >
                  <X className="w-3.5 h-3.5" /> Remove file
                </button>
              </div>
            ) : (
              <div className="relative space-y-4">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto border border-white/10">
                  <UploadIcon className="w-7 h-7 text-slate-400" />
                </div>
                <div>
                  <p className="font-semibold text-slate-200 text-lg">
                    {isDragActive ? '📂 Drop it here!' : 'Drag & drop your resume'}
                  </p>
                  <p className="text-slate-600 text-sm mt-1">PDF, DOCX, or TXT · max 10 MB</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); open() }}
                  className="btn-secondary text-sm px-5 py-2.5 mx-auto rounded-xl"
                >
                  <FolderOpen className="w-4 h-4" /> Browse Files
                </button>
              </div>
            )}
          </div>

          {/* Role selector */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-2">
              <Briefcase className="w-4 h-4" />
              Target Role
              <span className="text-slate-600 font-normal">(optional — auto-detected)</span>
            </label>
            <select value={targetRole} onChange={e => setTargetRole(e.target.value)} className="input-field">
              <option value="">Auto-detect from resume</option>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-3">
              <Zap className="w-4 h-4" /> Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTIES.map(d => (
                <button key={d.value} type="button" onClick={() => setDifficulty(d.value)}
                  className="p-3 rounded-xl border text-left transition-all duration-200"
                  style={{
                    background: difficulty === d.value ? `${d.color}15` : 'rgba(255,255,255,0.02)',
                    borderColor: difficulty === d.value ? `${d.color}50` : 'rgba(255,255,255,0.08)',
                  }}>
                  <div className="font-bold text-sm" style={{ color: difficulty === d.value ? d.color : '#94a3b8' }}>{d.label}</div>
                  <div className="text-xs text-slate-600 mt-0.5 leading-tight">{d.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Mode */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-400 mb-3">
              <Clock className="w-4 h-4" /> Interview Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              {MODES.map(m => (
                <button key={m.value} type="button" onClick={() => setMode(m.value)}
                  className="p-3 rounded-xl border text-left transition-all duration-200 flex items-start gap-3"
                  style={{
                    background: mode === m.value ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.02)',
                    borderColor: mode === m.value ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)',
                  }}>
                  <m.icon className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: mode === m.value ? '#818cf8' : '#64748b' }} />
                  <div>
                    <div className="font-bold text-xs" style={{ color: mode === m.value ? '#818cf8' : '#94a3b8' }}>{m.label}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{m.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Progress */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Analyzing resume with AI...</span>
                <span className="text-brand-400 font-mono">{progress}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, #6366f1, #a78bfa)'
                  }}
                />
              </div>
            </div>
          )}

          {/* Action button */}
          {!parsed ? (
            <button type="button" onClick={handleUpload} disabled={!file || uploading} className="btn-primary w-full py-4 rounded-2xl text-base">
              {uploading
                ? <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing Resume...</>
                : <><Sparkles className="w-5 h-5" /> Upload & Parse Resume</>
              }
            </button>
          ) : (
            <button type="button" onClick={handleStart} className="btn-success w-full py-4 rounded-2xl text-base group">
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              Start Interview Session
            </button>
          )}
        </div>

        {/* ── Right: parsed results ── */}
        <div className="space-y-4">
          {parsed ? (
            <div className="animate-slide-up space-y-4">

              {/* Detected role */}
              <div className="card gradient-border">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-brand-500/20 rounded-lg flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-brand-400" />
                  </div>
                  <h3 className="font-semibold text-slate-200">Detected Role</h3>
                </div>
                <span className="badge-brand text-sm px-4 py-1.5">
                  <Sparkles className="w-3 h-3" />
                  {parsed.detected_role}
                </span>
              </div>

              {/* Skills */}
              <div className="card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                    <Code2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <h3 className="font-semibold text-slate-200">
                    Extracted Skills
                    <span className="ml-2 badge-green text-xs">{parsed.skills?.length || 0}</span>
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(parsed.skills || []).slice(0, 18).map((skill, i) => (
                    <span key={skill} className={`badge border text-xs ${SKILL_COLORS[i % SKILL_COLORS.length]}`}>
                      {skill}
                    </span>
                  ))}
                  {(parsed.skills?.length || 0) > 18 && (
                    <span className="badge-slate text-xs">+{parsed.skills.length - 18} more</span>
                  )}
                </div>
              </div>

              {/* Experience */}
              {parsed.experience?.length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center">
                      <Layers className="w-4 h-4 text-amber-400" />
                    </div>
                    <h3 className="font-semibold text-slate-200">Experience</h3>
                  </div>
                  <div className="space-y-3">
                    {parsed.experience.slice(0, 3).map((exp, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-2 flex-shrink-0" />
                        <div>
                          <p className="text-slate-200 font-medium text-sm">{exp.title}</p>
                          {exp.start_date && (
                            <p className="text-slate-500 text-xs mt-0.5">{exp.start_date} — {exp.end_date}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {parsed.education?.length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-violet-500/20 rounded-lg flex items-center justify-center">
                      <GraduationCap className="w-4 h-4 text-violet-400" />
                    </div>
                    <h3 className="font-semibold text-slate-200">Education</h3>
                  </div>
                  <div className="space-y-2">
                    {parsed.education.slice(0, 2).map((edu, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-2 flex-shrink-0" />
                        <div>
                          <p className="text-slate-200 font-medium text-sm">{edu.degree}</p>
                          <p className="text-slate-500 text-xs">{edu.year}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-center text-slate-600 text-sm">
                ✅ {parsed.message}
              </p>
            </div>
          ) : (
            <div className="card h-full flex flex-col items-center justify-center text-center py-20 border-dashed min-h-[400px]">
              <div className="w-20 h-20 bg-white/[0.03] rounded-3xl flex items-center justify-center mx-auto mb-5 border border-white/5">
                <FileText className="w-9 h-9 text-slate-700" />
              </div>
              <p className="text-slate-500 font-semibold text-lg mb-2">Resume analysis will appear here</p>
              <p className="text-slate-700 text-sm max-w-xs">
                Upload your resume to see extracted skills, experience, and education
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
