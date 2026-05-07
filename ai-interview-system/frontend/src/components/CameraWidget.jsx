import { useState } from 'react'
import { Camera, CameraOff, Loader2, AlertCircle, Minimize2 } from 'lucide-react'
import clsx from 'clsx'

export default function CameraWidget({
  videoRef, canvasRef, modelsLoaded, cameraActive,
  cameraError, currentEmotion, faceDetected, onStart, onStop,
}) {
  const [minimized, setMinimized] = useState(false)
  const [starting,  setStarting]  = useState(false)

  const handleStart = async () => { setStarting(true); await onStart(); setStarting(false) }

  if (minimized) return (
    <button
      onClick={() => setMinimized(false)}
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-[#131720] border border-white/10 flex items-center justify-center shadow-card hover:border-brand-500/40 transition-all duration-200 hover:-translate-y-0.5"
      title="Expand camera"
    >
      {cameraActive && currentEmotion
        ? <span className="text-2xl">{currentEmotion.emoji}</span>
        : <Camera className="w-5 h-5 text-slate-500" />
      }
    </button>
  )

  return (
    <div className="fixed bottom-6 right-6 z-40 w-72 rounded-2xl overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.6)] border border-white/[0.08]"
      style={{ background: '#0f1117' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <span className={clsx('w-2 h-2 rounded-full', cameraActive ? 'bg-red-500 animate-pulse' : 'bg-slate-700')} />
          <span className="text-xs font-semibold text-slate-400">
            {cameraActive ? 'Face Monitoring' : 'Camera Off'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {cameraActive && (
            <button onClick={onStop} className="btn-ghost p-1.5 rounded-lg" title="Stop camera">
              <CameraOff className="w-3.5 h-3.5" />
            </button>
          )}
          <button onClick={() => setMinimized(true)} className="btn-ghost p-1.5 rounded-lg" title="Minimize">
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Video */}
      <div className="relative bg-black" style={{ aspectRatio: '4/3' }}>
        <video ref={videoRef} muted playsInline className={clsx('w-full h-full object-cover', !cameraActive && 'hidden')} />
        <canvas ref={canvasRef} className={clsx('absolute inset-0 w-full h-full', !cameraActive && 'hidden')} />

        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5">
            {cameraError ? (
              <>
                <AlertCircle className="w-8 h-8 text-red-400" />
                <p className="text-red-400 text-xs text-center leading-relaxed">{cameraError}</p>
              </>
            ) : !modelsLoaded ? (
              <>
                <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
                <p className="text-slate-500 text-xs">Loading AI models...</p>
              </>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                  <Camera className="w-7 h-7 text-slate-600" />
                </div>
                <p className="text-slate-500 text-xs text-center leading-relaxed">
                  Enable camera for live facial emotion analysis
                </p>
                <button onClick={handleStart} disabled={starting || !modelsLoaded} className="btn-primary text-xs px-4 py-2 rounded-xl">
                  {starting ? <><Loader2 className="w-3 h-3 animate-spin" /> Starting...</> : <><Camera className="w-3 h-3" /> Enable Camera</>}
                </button>
              </>
            )}
          </div>
        )}

        {/* No face warning */}
        {cameraActive && !faceDetected && (
          <div className="absolute top-2 inset-x-2 bg-amber-500/20 border border-amber-500/30 rounded-lg px-2 py-1.5">
            <p className="text-amber-400 text-xs text-center">👤 Center your face in frame</p>
          </div>
        )}

        {/* Scan line effect when active */}
        {cameraActive && faceDetected && (
          <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-brand-400/60 to-transparent scan-line pointer-events-none" />
        )}
      </div>

      {/* Emotion bar */}
      {cameraActive && (
        <div className="px-3 py-2.5 border-t border-white/[0.06]">
          {currentEmotion ? (
            <div className="flex items-center gap-2.5">
              <span className="text-xl">{currentEmotion.emoji}</span>
              <div className="flex-1">
                <p className="text-xs font-bold" style={{ color: currentEmotion.color }}>{currentEmotion.label}</p>
                <p className="text-slate-700 text-[10px]">Current expression</p>
              </div>
              {/* Waveform */}
              <div className="flex gap-0.5 items-end h-5">
                {[3, 5, 4, 7, 3, 6, 4, 5, 3].map((h, i) => (
                  <div key={i} className="w-0.5 rounded-full animate-bounce-sm"
                    style={{ height: `${h * 2}px`, background: currentEmotion.color, animationDelay: `${i * 80}ms` }} />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-slate-700 text-xs text-center">Scanning for face...</p>
          )}
        </div>
      )}
    </div>
  )
}
