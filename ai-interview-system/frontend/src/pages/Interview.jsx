import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Mic, MicOff, Send, ChevronRight, ChevronLeft, Loader2, CheckCircle, Clock, MessageSquare, BarChart3, AlertCircle, Volume2, Lightbulb, Eye, EyeOff, Pause, Play } from 'lucide-react'
import clsx from 'clsx'
import { getQuestions, submitAnswer, submitVoiceAnswer, evaluateSession, getHint, pauseSession, getProgress } from '../services/api'
import { useFaceAnalysis } from '../hooks/useFaceAnalysis'
import CameraWidget from '../components/CameraWidget'

function CountdownRing({ seconds, total }) {
  const r = 22, sw = 4, c = 2 * Math.PI * r
  const pct = Math.max(0, seconds / total)
  const color = pct > 0.5 ? '#10b981' : pct > 0.25 ? '#f59e0b' : '#ef4444'
  const sz = (r + sw) * 2
  return (
    <div className="relative flex items-center justify-center" style={{ width: sz, height: sz }}>
      <svg width={sz} height={sz} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={sw} />
        <circle cx={sz/2} cy={sz/2} r={r} fill="none" stroke={color} strokeWidth={sw}
          strokeDasharray={c} strokeDashoffset={c - pct * c} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s' }} />
      </svg>
      <span className="absolute font-mono font-bold text-sm" style={{ color }}>{seconds}</span>
    </div>
  )
}

export default function Interview() {
  const { sessionId } = useParams()
  const navigate = useNavigate()

  const [questions,    setQuestions]    = useState([])
  const [role,         setRole]         = useState('')
  const [mode,         setMode]         = useState('practice')
  const [difficulty,   setDifficulty]   = useState('medium')
  const [timeLimitSec, setTimeLimitSec] = useState(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers,      setAnswers]      = useState({})
  const [hintsUsed,    setHintsUsed]    = useState({})
  const [currentHint,  setCurrentHint]  = useState(null)
  const [showHint,     setShowHint]     = useState(false)
  const [showExpected, setShowExpected] = useState({})
  const [loading,      setLoading]      = useState(true)
  const [submitting,   setSubmitting]   = useState(false)
  const [evaluating,   setEvaluating]   = useState(false)
  const [paused,       setPaused]       = useState(false)
  const [inputMode,    setInputMode]    = useState('text')
  const [recording,    setRecording]    = useState(false)
  const [elapsed,      setElapsed]      = useState(0)
  const [countdown,    setCountdown]    = useState(null)

  const mediaRecorderRef = useRef(null)
  const audioChunksRef   = useRef([])
  const elapsedRef       = useRef(null)
  const countdownRef     = useRef(null)

  const { videoRef, canvasRef, modelsLoaded, cameraActive, cameraError,
    currentEmotion, faceDetected, startCamera, stopCamera,
    startScanning, stopScanning, getSummary } = useFaceAnalysis(sessionId)

  // Load questions + restore progress
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getQuestions(parseInt(sessionId))
        setQuestions(data.questions)
        setRole(data.target_role)
        setMode(data.mode || 'practice')
        setDifficulty(data.difficulty || 'medium')
        setTimeLimitSec(data.time_limit_seconds || null)

        // Restore saved answers from progress
        const prog = await getProgress(parseInt(sessionId)).catch(() => null)
        if (prog && prog.answers_map) {
          const restored = {}
          Object.entries(prog.answers_map).forEach(([qid, ans]) => {
            restored[parseInt(qid)] = { text: ans.answer_text, answerId: ans.answer_id, hintUsed: ans.hint_used }
          })
          setAnswers(restored)
          // Restore hints used
          const hints = {}
          Object.entries(prog.answers_map).forEach(([qid, ans]) => {
            if (ans.hint_used) hints[parseInt(qid)] = true
          })
          setHintsUsed(hints)
        }
      } catch { toast.error('Failed to load questions') }
      finally { setLoading(false) }
    }
    load()
  }, [sessionId])

  // Elapsed timer
  useEffect(() => {
    if (!paused) {
      elapsedRef.current = setInterval(() => setElapsed(t => t + 1), 1000)
    } else {
      clearInterval(elapsedRef.current)
    }
    return () => clearInterval(elapsedRef.current)
  }, [paused])

  // Mock mode countdown per question
  useEffect(() => {
    if (mode !== 'mock' || !timeLimitSec || paused) return
    setCountdown(timeLimitSec)
    clearInterval(countdownRef.current)
    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownRef.current)
          toast('Time up! Moving to next question.', { icon: '⏰' })
          setTimeout(() => {
            if (currentIndex < questions.length - 1) setCurrentIndex(i => i + 1)
          }, 800)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(countdownRef.current)
  }, [currentIndex, mode, timeLimitSec, paused])

  // Camera scanning
  useEffect(() => { if (cameraActive) startScanning(currentIndex) }, [currentIndex, cameraActive])
  useEffect(() => { if (cameraActive) startScanning(currentIndex); else stopScanning() }, [cameraActive])

  const currentQuestion = questions[currentIndex]
  const currentAnswer   = answers[currentQuestion?.id] || { text: '', answerId: null }
  const answeredCount   = Object.keys(answers).filter(id => answers[id]?.text?.trim()).length
  const formatTime      = s => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`

  const handleTextChange = e => setAnswers(p => ({ ...p, [currentQuestion.id]: { ...p[currentQuestion.id], text: e.target.value } }))

  const handleSubmitText = async () => {
    const text = currentAnswer.text?.trim()
    if (!text) { toast.error('Please write an answer first'); return }
    setSubmitting(true)
    try {
      const hintUsed = hintsUsed[currentQuestion.id] ? 1 : 0
      const data = await submitAnswer(parseInt(sessionId), currentQuestion.id, text, elapsed, hintUsed)
      setAnswers(p => ({ ...p, [currentQuestion.id]: { text, answerId: data.answer_id } }))
      toast.success('Answer saved!')
      if (currentIndex < questions.length - 1) setTimeout(() => setCurrentIndex(i => i + 1), 400)
    } catch { toast.error('Failed to save answer') }
    finally { setSubmitting(false) }
  }

  const handleGetHint = async () => {
    if (hintsUsed[currentQuestion.id]) { setShowHint(h => !h); return }
    try {
      const data = await getHint(currentQuestion.id)
      setCurrentHint(data.hint)
      setHintsUsed(p => ({ ...p, [currentQuestion.id]: true }))
      setShowHint(true)
      toast('Hint revealed — this will be noted in your report', { icon: '💡' })
    } catch { toast.error('Could not load hint') }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      audioChunksRef.current = []
      const mr = new MediaRecorder(stream)
      mediaRecorderRef.current = mr
      mr.ondataavailable = e => { if (e.data.size > 0) audioChunksRef.current.push(e.data) }
      mr.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        stream.getTracks().forEach(t => t.stop())
        setSubmitting(true)
        toast.loading('Transcribing...', { id: 'tr' })
        try {
          const data = await submitVoiceAnswer(parseInt(sessionId), currentQuestion.id, blob)
          const text = data.message.replace("Voice answer transcribed: '", '').replace(/'\s*$/, '')
          setAnswers(p => ({ ...p, [currentQuestion.id]: { text, answerId: data.answer_id } }))
          toast.success('Transcribed!', { id: 'tr' })
          if (currentIndex < questions.length - 1) setTimeout(() => setCurrentIndex(i => i + 1), 600)
        } catch { toast.error('Transcription failed', { id: 'tr' }) }
        finally { setSubmitting(false) }
      }
      mr.start(); setRecording(true)
      toast('Recording...', { icon: '🎙️' })
    } catch { toast.error('Microphone access denied.') }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) { mediaRecorderRef.current.stop(); setRecording(false) }
  }

  const handlePause = async () => {
    try {
      await pauseSession(parseInt(sessionId))
      setPaused(true)
      stopCamera()
      toast('Session paused. Come back anytime!', { icon: '⏸️' })
    } catch { toast.error('Could not pause session') }
  }

  const handleFinish = async () => {
    if (answeredCount === 0) { toast.error('Answer at least one question first'); return }
    const unanswered = questions.length - answeredCount
    if (unanswered > 0 && !window.confirm(`${unanswered} unanswered question(s). Finish anyway?`)) return
    const summary = getSummary()
    if (summary) { try { localStorage.setItem(`face_summary_${sessionId}`, JSON.stringify(summary)) } catch {} }
    stopCamera()
    setEvaluating(true)
    toast.loading('AI evaluating your answers...', { id: 'eval' })
    try {
      await evaluateSession(parseInt(sessionId))
      toast.success('Evaluation complete!', { id: 'eval' })
      navigate(`/results/${sessionId}`)
    } catch { toast.error('Evaluation failed', { id: 'eval' }) }
    finally { setEvaluating(false) }
  }

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ width:64, height:64, borderRadius:16, background:'rgba(99,102,241,0.1)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
          <Loader2 style={{ width:32, height:32, color:'#818cf8', animation:'spin 1s linear infinite' }} />
        </div>
        <p style={{ color:'#64748b' }}>Loading interview questions...</p>
      </div>
    </div>
  )

  if (!questions.length) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh' }}>
      <div style={{ textAlign:'center' }}>
        <AlertCircle style={{ width:48, height:48, color:'#ef4444', margin:'0 auto 12px' }} />
        <p style={{ color:'#64748b' }}>No questions found for this session.</p>
      </div>
    </div>
  )

  const isTechnical = currentQuestion.question_type === 'technical'
  const diffColor = difficulty === 'easy' ? '#10b981' : difficulty === 'hard' ? '#ef4444' : '#6366f1'

  return (
    <div style={{ maxWidth:900, margin:'0 auto', padding:'2rem 1rem 10rem', animation:'fadeIn 0.4s ease-out' }}>

      {/* Paused overlay */}
      {paused && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', zIndex:100, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(8px)' }}>
          <div className="card" style={{ textAlign:'center', maxWidth:400, padding:'2.5rem' }}>
            <Pause style={{ width:48, height:48, color:'#818cf8', margin:'0 auto 16px' }} />
            <h2 style={{ fontSize:24, fontWeight:800, marginBottom:8 }}>Session Paused</h2>
            <p style={{ color:'#64748b', marginBottom:24 }}>Your progress is saved. Resume when ready.</p>
            <button className="btn-primary" style={{ width:'100%' }} onClick={() => setPaused(false)}>
              <Play style={{ width:18, height:18 }} /> Resume Interview
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:12, marginBottom:28 }}>
        <div>
          <div style={{ fontSize:11, color:'#6366f1', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:4 }}>
            {mode === 'mock' ? '🎯 Mock Interview' : '📚 Practice Mode'} · {difficulty.toUpperCase()}
          </div>
          <h1 style={{ fontSize:22, fontWeight:900, color:'#f1f5f9', margin:0 }}>{role}</h1>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          {/* Elapsed */}
          <div style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:12, padding:'6px 14px' }}>
            <Clock style={{ width:14, height:14, color:'#64748b' }} />
            <span style={{ fontFamily:'monospace', color:'#94a3b8', fontSize:13 }}>{formatTime(elapsed)}</span>
          </div>
          {/* Mock countdown */}
          {mode === 'mock' && countdown !== null && timeLimitSec && (
            <CountdownRing seconds={countdown} total={timeLimitSec} />
          )}
          {/* Answered */}
          <div style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:12, padding:'6px 14px' }}>
            <CheckCircle style={{ width:14, height:14, color:'#10b981' }} />
            <span style={{ color:'#94a3b8', fontSize:13, fontWeight:600 }}>{answeredCount}/{questions.length}</span>
          </div>
          {/* Live emotion */}
          {cameraActive && currentEmotion && (
            <div style={{ display:'flex', alignItems:'center', gap:6, borderRadius:12, padding:'6px 14px', border:`1px solid ${currentEmotion.color}40`, background:`${currentEmotion.color}12` }}>
              <span style={{ fontSize:16 }}>{currentEmotion.emoji}</span>
              <span style={{ fontSize:12, fontWeight:700, color:currentEmotion.color }}>{currentEmotion.label}</span>
            </div>
          )}
          {/* Pause button (practice mode) */}
          {mode === 'practice' && (
            <button onClick={handlePause} className="btn-secondary" style={{ padding:'6px 14px', fontSize:12, borderRadius:12 }}>
              <Pause style={{ width:14, height:14 }} /> Pause
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom:24 }}>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'#475569', marginBottom:6 }}>
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>{Math.round((answeredCount / questions.length) * 100)}% answered</span>
        </div>
        <div style={{ height:3, background:'rgba(255,255,255,0.05)', borderRadius:99, overflow:'hidden' }}>
          <div style={{ height:'100%', borderRadius:99, background:'linear-gradient(90deg,#6366f1,#a78bfa)', transition:'width 0.6s ease', width:`${((currentIndex+1)/questions.length)*100}%` }} />
        </div>
      </div>

      {/* Question nav dots */}
      <div style={{ display:'flex', gap:6, marginBottom:24, flexWrap:'wrap' }}>
        {questions.map((q, i) => (
          <button key={q.id} onClick={() => setCurrentIndex(i)}
            style={{
              width:32, height:32, borderRadius:8, fontSize:11, fontWeight:700, cursor:'pointer', border:'none',
              background: i === currentIndex ? '#6366f1' : answers[q.id]?.text ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.04)',
              color: i === currentIndex ? '#fff' : answers[q.id]?.text ? '#34d399' : '#475569',
              boxShadow: i === currentIndex ? '0 0 12px rgba(99,102,241,0.4)' : 'none',
              transition:'all 0.2s',
            }}>
            {i + 1}
          </button>
        ))}
      </div>

      {/* Question card */}
      <div className="card" style={{ marginBottom:16, position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background: isTechnical ? 'linear-gradient(90deg,#6366f1,#06b6d4)' : 'linear-gradient(90deg,#8b5cf6,#ec4899)' }} />
        <div style={{ display:'flex', alignItems:'flex-start', gap:16, paddingTop:8 }}>
          <div style={{ flexShrink:0, width:44, height:44, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:15, background: isTechnical ? 'rgba(99,102,241,0.15)' : 'rgba(139,92,246,0.15)', color: isTechnical ? '#818cf8' : '#a78bfa' }}>
            {currentIndex + 1}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ display:'flex', gap:8, marginBottom:10, flexWrap:'wrap' }}>
              <span style={{ fontSize:11, fontWeight:700, padding:'2px 10px', borderRadius:99, background: isTechnical ? 'rgba(99,102,241,0.15)' : 'rgba(139,92,246,0.15)', color: isTechnical ? '#818cf8' : '#a78bfa', border:`1px solid ${isTechnical ? 'rgba(99,102,241,0.3)' : 'rgba(139,92,246,0.3)'}` }}>
                {currentQuestion.question_type}
              </span>
              <span style={{ fontSize:11, fontWeight:600, padding:'2px 10px', borderRadius:99, background:'rgba(255,255,255,0.05)', color:'#64748b', border:'1px solid rgba(255,255,255,0.08)' }}>
                {currentQuestion.category}
              </span>
              <span style={{ fontSize:11, fontWeight:700, padding:'2px 10px', borderRadius:99, background:`${diffColor}15`, color:diffColor, border:`1px solid ${diffColor}30` }}>
                {currentQuestion.difficulty || difficulty}
              </span>
            </div>
            <p style={{ fontSize:17, fontWeight:600, color:'#f1f5f9', lineHeight:1.6, margin:0 }}>
              {currentQuestion.question_text}
            </p>
          </div>
        </div>
      </div>

      {/* Hint section */}
      {mode === 'practice' && (
        <div style={{ marginBottom:12 }}>
          <button onClick={handleGetHint} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color: hintsUsed[currentQuestion.id] ? '#f59e0b' : '#64748b', background:'none', border:'none', cursor:'pointer', padding:'4px 0', fontWeight:600 }}>
            <Lightbulb style={{ width:14, height:14 }} />
            {hintsUsed[currentQuestion.id] ? (showHint ? 'Hide Hint' : 'Show Hint') : 'Get Hint'}
            {hintsUsed[currentQuestion.id] && <span style={{ fontSize:10, color:'#f59e0b' }}>(used)</span>}
          </button>
          {showHint && hintsUsed[currentQuestion.id] && currentHint && (
            <div style={{ marginTop:8, padding:'10px 14px', borderRadius:10, background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)', fontSize:13, color:'#fbbf24', lineHeight:1.5 }}>
              💡 {currentHint}
            </div>
          )}
        </div>
      )}

      {/* Input mode toggle */}
      <div style={{ display:'flex', gap:8, marginBottom:12 }}>
        {[{m:'text', icon:MessageSquare, label:'Text'}, {m:'voice', icon:Mic, label:'Voice'}].map(({m, icon:Icon, label}) => (
          <button key={m} onClick={() => setInputMode(m)}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 16px', borderRadius:10, fontSize:13, fontWeight:600, cursor:'pointer', transition:'all 0.2s', border: inputMode===m ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(255,255,255,0.07)', background: inputMode===m ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)', color: inputMode===m ? '#818cf8' : '#64748b' }}>
            <Icon style={{ width:14, height:14 }} />{label}
          </button>
        ))}
      </div>

      {/* Answer input */}
      <div className="card" style={{ marginBottom:20 }}>
        {inputMode === 'text' ? (
          <div>
            <textarea value={currentAnswer.text || ''} onChange={handleTextChange}
              placeholder="Type your answer here... Be specific and use examples from your experience."
              rows={6} className="input-field" style={{ resize:'none', fontSize:14, lineHeight:1.7, marginBottom:12 }} />
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <span style={{ fontSize:11, color:'#475569', fontFamily:'monospace' }}>
                {(currentAnswer.text || '').split(/\s+/).filter(Boolean).length} words
              </span>
              <button onClick={handleSubmitText} disabled={submitting || !currentAnswer.text?.trim()} className="btn-primary" style={{ padding:'8px 20px', fontSize:13 }}>
                {submitting ? <><Loader2 style={{ width:14, height:14, animation:'spin 1s linear infinite' }} /> Saving...</> : <><Send style={{ width:14, height:14 }} /> Save Answer</>}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign:'center', padding:'24px 0' }}>
            <div style={{ position:'relative', display:'inline-block', marginBottom:16 }}>
              {recording && <span style={{ position:'absolute', inset:-8, borderRadius:'50%', background:'rgba(239,68,68,0.2)', animation:'pulseRing 1.5s ease-out infinite' }} />}
              <button onClick={recording ? stopRecording : startRecording} disabled={submitting}
                style={{ width:88, height:88, borderRadius:'50%', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', background: recording ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: recording ? '0 0 24px rgba(239,68,68,0.5)' : '0 0 24px rgba(99,102,241,0.4)', animation: recording ? 'recording-pulse 1.5s ease-in-out infinite' : 'none' }}>
                {recording ? <MicOff style={{ width:36, height:36, color:'#fff' }} /> : <Mic style={{ width:36, height:36, color:'#fff' }} />}
              </button>
            </div>
            <p style={{ color: recording ? '#ef4444' : '#64748b', fontSize:13, fontWeight:600 }}>
              {recording ? '🔴 Recording... Click to stop' : submitting ? 'Transcribing...' : 'Click microphone to record'}
            </p>
            {currentAnswer.text && (
              <div style={{ marginTop:16, padding:'12px 16px', borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', textAlign:'left' }}>
                <p style={{ fontSize:11, color:'#475569', marginBottom:6, display:'flex', alignItems:'center', gap:4 }}><Volume2 style={{ width:12, height:12 }} /> Transcribed</p>
                <p style={{ fontSize:13, color:'#cbd5e1', lineHeight:1.6 }}>{currentAnswer.text}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <button onClick={() => setCurrentIndex(i => Math.max(0, i-1))} disabled={currentIndex === 0} className="btn-secondary">
          <ChevronLeft style={{ width:18, height:18 }} /> Previous
        </button>
        <div style={{ display:'flex', gap:10 }}>
          {currentIndex < questions.length - 1 ? (
            <button onClick={() => setCurrentIndex(i => i+1)} className="btn-primary">
              Next <ChevronRight style={{ width:18, height:18 }} />
            </button>
          ) : (
            <button onClick={handleFinish} disabled={evaluating} className="btn-success">
              {evaluating ? <><Loader2 style={{ width:18, height:18, animation:'spin 1s linear infinite' }} /> Evaluating...</> : <><BarChart3 style={{ width:18, height:18 }} /> Finish & Get Results</>}
            </button>
          )}
        </div>
      </div>

      <CameraWidget videoRef={videoRef} canvasRef={canvasRef} modelsLoaded={modelsLoaded}
        cameraActive={cameraActive} cameraError={cameraError} currentEmotion={currentEmotion}
        faceDetected={faceDetected} onStart={startCamera} onStop={stopCamera} />
    </div>
  )
}
