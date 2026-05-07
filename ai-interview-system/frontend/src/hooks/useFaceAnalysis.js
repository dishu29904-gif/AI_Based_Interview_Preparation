/**
 * useFaceAnalysis — custom hook
 *
 * Loads face-api.js models, starts the webcam, and runs expression
 * detection every SCAN_INTERVAL ms. Accumulates an emotion timeline
 * that is persisted to localStorage so Results.jsx can read it.
 *
 * Detected emotions: neutral, happy, sad, angry, fearful, disgusted, surprised
 * We map these to interview-friendly labels for display.
 */
import { useEffect, useRef, useState, useCallback } from 'react'
import * as faceapi from 'face-api.js'

const SCAN_INTERVAL = 2000          // scan every 2 s
const MODELS_PATH   = '/models'     // served from public/models/

// Map raw face-api emotions → interview labels
const EMOTION_MAP = {
  happy:     { label: 'Happy',      emoji: '😊', color: '#10b981' },
  neutral:   { label: 'Neutral',    emoji: '😐', color: '#94a3b8' },
  surprised: { label: 'Surprised',  emoji: '😮', color: '#f59e0b' },
  fearful:   { label: 'Nervous',    emoji: '😰', color: '#ef4444' },
  sad:       { label: 'Sad',        emoji: '😔', color: '#6366f1' },
  angry:     { label: 'Stressed',   emoji: '😤', color: '#f97316' },
  disgusted: { label: 'Disgusted',  emoji: '😒', color: '#8b5cf6' },
}

export function useFaceAnalysis(sessionId) {
  const videoRef    = useRef(null)
  const canvasRef   = useRef(null)
  const intervalRef = useRef(null)
  const streamRef   = useRef(null)

  const [modelsLoaded,  setModelsLoaded]  = useState(false)
  const [cameraActive,  setCameraActive]  = useState(false)
  const [cameraError,   setCameraError]   = useState(null)
  const [currentEmotion, setCurrentEmotion] = useState(null)  // { label, emoji, color, scores }
  const [emotionLog,    setEmotionLog]    = useState([])       // [{time, emotion, scores, questionIndex}]
  const [faceDetected,  setFaceDetected]  = useState(false)

  // ── 1. Load models once ────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODELS_PATH),
          faceapi.nets.faceExpressionNet.loadFromUri(MODELS_PATH),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODELS_PATH),
        ])
        if (!cancelled) setModelsLoaded(true)
      } catch (err) {
        console.error('face-api model load error:', err)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  // ── 2. Start camera ────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    if (!modelsLoaded) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraActive(true)
      setCameraError(null)
    } catch (err) {
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera access denied. Please allow camera in browser settings.'
          : 'Could not start camera: ' + err.message
      )
    }
  }, [modelsLoaded])

  // ── 3. Stop camera ─────────────────────────────────────────────────────────
  const stopCamera = useCallback(() => {
    clearInterval(intervalRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraActive(false)
  }, [])

  // ── 4. Detection loop ──────────────────────────────────────────────────────
  const runDetection = useCallback(async (questionIndex) => {
    if (!videoRef.current || !modelsLoaded) return

    const video = videoRef.current
    if (video.readyState < 2) return   // not ready yet

    try {
      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.4 }))
        .withFaceLandmarks()
        .withFaceExpressions()

      if (!detection) {
        setFaceDetected(false)
        return
      }

      setFaceDetected(true)

      // Draw overlay on canvas
      if (canvasRef.current) {
        const dims = { width: video.videoWidth, height: video.videoHeight }
        faceapi.matchDimensions(canvasRef.current, dims)
        const resized = faceapi.resizeResults(detection, dims)
        const ctx = canvasRef.current.getContext('2d')
        ctx.clearRect(0, 0, dims.width, dims.height)
        faceapi.draw.drawDetections(canvasRef.current, resized)
        faceapi.draw.drawFaceExpressions(canvasRef.current, resized)
      }

      // Find dominant emotion
      const expressions = detection.expressions
      const dominant = Object.entries(expressions).reduce(
        (best, [k, v]) => (v > best[1] ? [k, v] : best),
        ['neutral', 0]
      )
      const emotionKey  = dominant[0]
      const emotionMeta = EMOTION_MAP[emotionKey] || EMOTION_MAP.neutral

      const entry = {
        time:          Date.now(),
        questionIndex,
        emotion:       emotionKey,
        label:         emotionMeta.label,
        emoji:         emotionMeta.emoji,
        color:         emotionMeta.color,
        scores: {
          happy:     +(expressions.happy     * 100).toFixed(1),
          neutral:   +(expressions.neutral   * 100).toFixed(1),
          surprised: +(expressions.surprised * 100).toFixed(1),
          fearful:   +(expressions.fearful   * 100).toFixed(1),
          sad:       +(expressions.sad       * 100).toFixed(1),
          angry:     +(expressions.angry     * 100).toFixed(1),
          disgusted: +(expressions.disgusted * 100).toFixed(1),
        }
      }

      setCurrentEmotion(emotionMeta)
      setEmotionLog(prev => {
        const updated = [...prev, entry]
        // Persist to localStorage so Results page can read it
        try {
          localStorage.setItem(
            `emotion_log_${sessionId}`,
            JSON.stringify(updated)
          )
        } catch (_) {}
        return updated
      })
    } catch (err) {
      // Silently ignore detection errors (e.g. video not ready)
    }
  }, [modelsLoaded, sessionId])

  // ── 5. Start/stop scanning ─────────────────────────────────────────────────
  const startScanning = useCallback((questionIndex = 0) => {
    clearInterval(intervalRef.current)
    intervalRef.current = setInterval(() => runDetection(questionIndex), SCAN_INTERVAL)
  }, [runDetection])

  const stopScanning = useCallback(() => {
    clearInterval(intervalRef.current)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera()
      stopScanning()
    }
  }, [stopCamera, stopScanning])

  // ── 6. Summary computation ─────────────────────────────────────────────────
  const getSummary = useCallback(() => {
    if (!emotionLog.length) return null

    // Count occurrences of each emotion
    const counts = {}
    emotionLog.forEach(e => {
      counts[e.emotion] = (counts[e.emotion] || 0) + 1
    })

    // Average scores across all readings
    const avgScores = { happy: 0, neutral: 0, surprised: 0, fearful: 0, sad: 0, angry: 0, disgusted: 0 }
    emotionLog.forEach(e => {
      Object.keys(avgScores).forEach(k => { avgScores[k] += e.scores[k] || 0 })
    })
    Object.keys(avgScores).forEach(k => { avgScores[k] = +(avgScores[k] / emotionLog.length).toFixed(1) })

    // Dominant emotion overall
    const dominant = Object.entries(counts).reduce((a, b) => b[1] > a[1] ? b : a, ['neutral', 0])

    // Compute a "composure score" 0-10
    // High happy+neutral = composed; high fearful+angry = stressed
    const composure = Math.min(10,
      ((avgScores.happy + avgScores.neutral) / 100) * 10 -
      ((avgScores.fearful + avgScores.angry) / 100) * 5
    )

    return {
      totalReadings:  emotionLog.length,
      dominantEmotion: dominant[0],
      dominantLabel:  EMOTION_MAP[dominant[0]]?.label || 'Neutral',
      dominantEmoji:  EMOTION_MAP[dominant[0]]?.emoji || '😐',
      counts,
      avgScores,
      composureScore: Math.max(0, +composure.toFixed(1)),
      timeline:       emotionLog,
    }
  }, [emotionLog])

  return {
    videoRef,
    canvasRef,
    modelsLoaded,
    cameraActive,
    cameraError,
    currentEmotion,
    emotionLog,
    faceDetected,
    startCamera,
    stopCamera,
    startScanning,
    stopScanning,
    getSummary,
    EMOTION_MAP,
  }
}
