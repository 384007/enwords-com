'use client'

import { Mic, Pause, Play, RotateCcw, ShieldCheck, Square, Star, Volume2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Locale } from '@/lib/i18n/config'
import { toTraditionalDeep } from '@/lib/i18n/traditional'
import { scorePronunciation, type PronunciationScore } from '@/lib/speech'

type WordSpeakPracticeProps = {
  word: string
  displayWord: string
  ipa: string | null
  exampleEn: string | null
  exampleZh?: string | null
  locale: Locale
}

type PracticeMode = 'recognition' | 'recorder' | 'unsupported'
type TargetKind = 'word' | 'sentence'

interface BrowserSpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean
  length: number
  [index: number]: BrowserSpeechRecognitionAlternative
}

interface BrowserSpeechRecognitionResultList {
  length: number
  [index: number]: BrowserSpeechRecognitionResult
}

interface BrowserSpeechRecognitionEvent extends Event {
  results: BrowserSpeechRecognitionResultList
}

interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string
}

interface BrowserSpeechRecognition extends EventTarget {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

type BrowserSpeechRecognitionCtor = new () => BrowserSpeechRecognition

type SpeakCopy = {
  heading: string
  subtitle: string
  privacyBadge: string
  targetWord: string
  targetSentence: string
  listenModel: string
  listenSlow: string
  speakingNow: string
  ttsUnsupported: string
  tapToSpeak: string
  stopListening: string
  listeningPrompt: string
  interimHeard: string
  heardLabel: string
  tryAgain: string
  starMessages: Record<1 | 2 | 3, string>
  starAria: string
  switchToRecorder: string
  switchToRecognition: string
  fallbackNotice: string
  networkFallbackNotice: string
  recordStart: string
  recordStop: string
  recordingPrompt: string
  playMine: string
  pauseMine: string
  clearRecording: string
  compareTip: string
  micDenied: string
  noSpeech: string
  micUnavailable: string
  unsupportedAll: string
}

const EN_COPY: SpeakCopy = {
  heading: 'Speak & Practice',
  subtitle: 'Listen to the browser voice first, then say it out loud together.',
  privacyBadge: 'Audio stays in your browser — nothing is uploaded or saved.',
  targetWord: 'Word',
  targetSentence: 'Example sentence',
  listenModel: 'Listen',
  listenSlow: 'Slow',
  speakingNow: 'Playing model voice…',
  ttsUnsupported: 'Browser speech synthesis is unavailable here; watch the video above for audio.',
  tapToSpeak: 'Tap to speak',
  stopListening: 'Stop',
  listeningPrompt: 'Listening… say "{target}"',
  interimHeard: 'Hearing: {text}',
  heardLabel: 'Heard:',
  tryAgain: 'Speak again',
  starMessages: {
    3: 'Awesome! Super clear pronunciation!',
    2: 'Good job! Listen once more and try again for 3 stars.',
    1: 'Nice try! Listen closely to the model and repeat slowly.',
  },
  starAria: '{stars} out of 3 stars',
  switchToRecorder: 'Use record & playback instead',
  switchToRecognition: 'Back to star check',
  fallbackNotice: 'Speech recognition is unavailable in this browser — record and play back your voice to compare.',
  networkFallbackNotice: 'Browser speech recognition service could not be reached — switched to local record & playback.',
  recordStart: 'Record my voice',
  recordStop: 'Stop recording',
  recordingPrompt: 'Recording locally (up to 6s)… say "{target}"',
  playMine: 'Play my voice',
  pauseMine: 'Pause playback',
  clearRecording: 'Clear',
  compareTip: 'Tap "Listen" then "Play my voice" to compare side by side. Recording clears automatically when you leave.',
  micDenied: 'Microphone permission was blocked. Allow microphone access in your browser settings to practice.',
  noSpeech: 'No voice detected — move a little closer to the microphone and try again.',
  micUnavailable: 'No microphone was found on this device.',
  unsupportedAll: 'Voice recognition and microphone recording are unavailable in this browser. Use "Listen" above and repeat out loud together.',
}

const ZH_COPY: SpeakCopy = {
  heading: '开口跟读 Speak & Practice',
  subtitle: '先听浏览器发音示范，再和孩子一起大声跟读。',
  privacyBadge: '语音仅在浏览器本地处理，不上传、不保存录音。',
  targetWord: '单词',
  targetSentence: '例句',
  listenModel: '听示范',
  listenSlow: '慢速读',
  speakingNow: '正在播放发音示范…',
  ttsUnsupported: '当前浏览器不支持语音合成，可参考上方视频原声跟读。',
  tapToSpeak: '点击跟读',
  stopListening: '停止识别',
  listeningPrompt: '正在聆听…请大声读「{target}」',
  interimHeard: '识别中：{text}',
  heardLabel: '识别结果：',
  tryAgain: '再试一次',
  starMessages: {
    3: '太棒了！发音很清晰！',
    2: '不错哦！再听一遍示范，试试拿满 3 颗星。',
    1: '勇敢开口很棒！慢速听一遍示范再跟读一次。',
  },
  starAria: '{stars} 颗星（满分 3 颗星）',
  switchToRecorder: '改用录音回放对比',
  switchToRecognition: '切回跟读星级评分',
  fallbackNotice: '当前浏览器不支持语音识别，已降级为本地录音回放对比。',
  networkFallbackNotice: '浏览器语音识别服务暂不可用，已自动切换为本地录音回放对比。',
  recordStart: '点击录音',
  recordStop: '停止录音',
  recordingPrompt: '正在本地录音（最多 6 秒）…请读「{target}」',
  playMine: '回放我的声音',
  pauseMine: '暂停回放',
  clearRecording: '清除录音',
  compareTip: '先点「听示范」，再点「回放我的声音」对比发音；离开页面即自动销毁，不保存录音。',
  micDenied: '麦克风权限被拒绝，请在浏览器地址栏允许麦克风权限后再试。',
  noSpeech: '没有检测到声音，请靠近麦克风再试一次。',
  micUnavailable: '当前设备未检测到可用麦克风。',
  unsupportedAll: '当前浏览器不支持麦克风识别与录音，可使用上方「听示范」陪孩子直接开口跟读。',
}

const MAX_RECORDING_MS = 6000

function getCopy(locale: Locale): SpeakCopy {
  if (locale === 'en') return EN_COPY
  if (locale === 'zh-hant') return toTraditionalDeep(ZH_COPY)
  return ZH_COPY
}

function getSpeechRecognitionCtor(): BrowserSpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const win = window as unknown as {
    SpeechRecognition?: BrowserSpeechRecognitionCtor
    webkitSpeechRecognition?: BrowserSpeechRecognitionCtor
  }
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null
}

function pickEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-us' && v.localService) ??
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en-')) ??
    voices[0]
  )
}

function pickRecorderMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined
  }
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
  return candidates.find((type) => MediaRecorder.isTypeSupported(type))
}

export function WordSpeakPractice({
  word,
  displayWord,
  ipa,
  exampleEn,
  exampleZh,
  locale,
}: WordSpeakPracticeProps) {
  const copy = useMemo(() => getCopy(locale), [locale])
  const [targetKind, setTargetKind] = useState<TargetKind>('word')
  const [mode, setMode] = useState<PracticeMode>('recognition')
  const [canRecognize, setCanRecognize] = useState(false)
  const [canRecord, setCanRecord] = useState(false)
  const [ttsSupported, setTtsSupported] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [score, setScore] = useState<PronunciationScore | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [isRecording, setIsRecording] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null)
  const [isPlayingBack, setIsPlayingBack] = useState(false)

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const recordTimerRef = useRef<number | null>(null)
  const recordTickRef = useRef<number | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const recordingUrlRef = useRef<string | null>(null)
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])

  const targetText = targetKind === 'sentence' && exampleEn ? exampleEn : word
  const shownText = targetKind === 'sentence' && exampleEn ? exampleEn : displayWord

  const revokeRecordingUrl = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setIsPlayingBack(false)
    if (recordingUrlRef.current) {
      URL.revokeObjectURL(recordingUrlRef.current)
      recordingUrlRef.current = null
    }
    setRecordingUrl(null)
  }, [])

  const stopMediaTracks = useCallback(() => {
    if (recordTimerRef.current !== null) {
      window.clearTimeout(recordTimerRef.current)
      recordTimerRef.current = null
    }
    if (recordTickRef.current !== null) {
      window.clearInterval(recordTickRef.current)
      recordTickRef.current = null
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop())
      mediaStreamRef.current = null
    }
  }, [])

  useEffect(() => {
    const hasTts = typeof window !== 'undefined' && 'speechSynthesis' in window
    setTtsSupported(hasTts)

    if (hasTts) {
      const syncVoices = () => {
        voicesRef.current = window.speechSynthesis.getVoices()
      }
      syncVoices()
      window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices)
    }

    const hasRec = Boolean(getSpeechRecognitionCtor())
    const hasMediaRecorder =
      typeof window !== 'undefined' &&
      typeof MediaRecorder !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia)

    setCanRecognize(hasRec)
    setCanRecord(hasMediaRecorder)

    if (hasRec) {
      setMode('recognition')
    } else if (hasMediaRecorder) {
      setMode('recorder')
      setStatusMessage(copy.fallbackNotice)
    } else {
      setMode('unsupported')
    }

    return () => {
      if (hasTts) window.speechSynthesis.cancel()
      recognitionRef.current?.abort()
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop()
      }
      stopMediaTracks()
      revokeRecordingUrl()
    }
  }, [copy.fallbackNotice, revokeRecordingUrl, stopMediaTracks])

  useEffect(() => {
    recognitionRef.current?.abort()
    setIsListening(false)
    setInterimText('')
    setScore(null)
    setErrorMessage(null)
    revokeRecordingUrl()
  }, [targetKind, revokeRecordingUrl])

  function speakModel(rate: number) {
    if (!('speechSynthesis' in window)) {
      setTtsSupported(false)
      return
    }
    try {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(targetText)
      utterance.lang = 'en-US'
      utterance.rate = rate
      utterance.pitch = 1.02
      const voice = pickEnglishVoice(
        voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices(),
      )
      if (voice) utterance.voice = voice
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)
      setIsSpeaking(true)
      window.speechSynthesis.speak(utterance)
    } catch {
      setIsSpeaking(false)
      setTtsSupported(false)
    }
  }

  function startRecognition() {
    const Ctor = getSpeechRecognitionCtor()
    if (!Ctor) {
      if (canRecord) {
        setMode('recorder')
        setStatusMessage(copy.fallbackNotice)
      } else {
        setMode('unsupported')
      }
      return
    }

    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    setErrorMessage(null)
    setStatusMessage(null)
    setInterimText('')
    setScore(null)

    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      setIsSpeaking(false)

      const recognition = new Ctor()
      recognition.lang = 'en-US'
      recognition.interimResults = true
      recognition.maxAlternatives = 5
      recognition.continuous = false
      recognitionRef.current = recognition

      recognition.onresult = (event) => {
        const lastResult = event.results[event.results.length - 1]
        if (!lastResult) return

        const alternatives: string[] = []
        for (let i = 0; i < lastResult.length; i += 1) {
          const transcript = lastResult[i]?.transcript
          if (transcript) alternatives.push(transcript)
        }

        if (!lastResult.isFinal) {
          setInterimText(alternatives[0] ?? '')
          return
        }

        setInterimText('')
        const nextScore = scorePronunciation(targetText, alternatives)
        setScore(nextScore)
      }

      recognition.onerror = (event) => {
        setIsListening(false)
        setInterimText('')
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          setErrorMessage(copy.micDenied)
        } else if (event.error === 'no-speech') {
          setErrorMessage(copy.noSpeech)
        } else if (event.error === 'audio-capture') {
          setErrorMessage(copy.micUnavailable)
        } else if (
          event.error === 'network' ||
          event.error === 'service-not-allowed' ||
          event.error === 'language-not-supported'
        ) {
          if (canRecord) {
            setMode('recorder')
            setStatusMessage(copy.networkFallbackNotice)
          } else {
            setErrorMessage(copy.unsupportedAll)
          }
        }
      }

      recognition.onend = () => {
        setIsListening(false)
        setInterimText('')
      }

      setIsListening(true)
      recognition.start()
    } catch {
      setIsListening(false)
      if (canRecord) {
        setMode('recorder')
        setStatusMessage(copy.fallbackNotice)
      } else {
        setMode('unsupported')
      }
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    stopMediaTracks()
    setIsRecording(false)
  }

  async function startRecording() {
    if (isRecording) {
      stopRecording()
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMode('unsupported')
      return
    }

    setErrorMessage(null)
    revokeRecordingUrl()

    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      setIsSpeaking(false)

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream
      const mimeType = pickRecorderMimeType()
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      const chunks: BlobPart[] = []

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      recorder.onstop = () => {
        stopMediaTracks()
        setIsRecording(false)
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || 'audio/webm' })
          const nextUrl = URL.createObjectURL(blob)
          recordingUrlRef.current = nextUrl
          setRecordingUrl(nextUrl)
        }
      }

      recorder.onerror = () => {
        stopMediaTracks()
        setIsRecording(false)
        setErrorMessage(copy.micUnavailable)
      }

      setRecordingSeconds(0)
      setIsRecording(true)
      recorder.start()

      recordTickRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1)
      }, 1000)

      recordTimerRef.current = window.setTimeout(() => {
        stopRecording()
      }, MAX_RECORDING_MS)
    } catch (err) {
      stopMediaTracks()
      setIsRecording(false)
      const name = err instanceof Error ? err.name : ''
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMessage(copy.micDenied)
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setErrorMessage(copy.micUnavailable)
      } else {
        setErrorMessage(copy.unsupportedAll)
      }
    }
  }

  function togglePlayback() {
    const audio = audioRef.current
    if (!audio || !recordingUrl) return
    if (isPlayingBack) {
      audio.pause()
      setIsPlayingBack(false)
      return
    }
    audio.play().then(
      () => setIsPlayingBack(true),
      () => setIsPlayingBack(false),
    )
  }

  function handleModeSwitch(nextMode: 'recognition' | 'recorder') {
    recognitionRef.current?.abort()
    setIsListening(false)
    setInterimText('')
    stopRecording()
    setErrorMessage(null)
    setStatusMessage(nextMode === 'recorder' && !canRecognize ? copy.fallbackNotice : null)
    setMode(nextMode)
  }

  return (
    <section
      aria-labelledby="word-speak-title"
      className="mt-12 rounded-3xl border border-border bg-card p-6 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="word-speak-title" className="text-xl font-bold">
            {copy.heading}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{copy.subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-sunken px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
          {copy.privacyBadge}
        </span>
      </div>

      {exampleEn ? (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={copy.heading}>
          <button
            type="button"
            onClick={() => setTargetKind('word')}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              targetKind === 'word'
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-surface-sunken text-foreground hover:border-accent hover:text-accent'
            }`}
          >
            {copy.targetWord}: {displayWord}
          </button>
          <button
            type="button"
            onClick={() => setTargetKind('sentence')}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              targetKind === 'sentence'
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-surface-sunken text-foreground hover:border-accent hover:text-accent'
            }`}
          >
            {copy.targetSentence}
          </button>
        </div>
      ) : null}

      <div className="mt-5 rounded-2xl border border-border/80 bg-surface-sunken p-5">
        <p className="text-2xl font-bold text-balance sm:text-3xl">{shownText}</p>
        {targetKind === 'word' && ipa ? (
          <p className="mt-1 font-mono text-sm text-muted-foreground">{ipa}</p>
        ) : null}
        {targetKind === 'sentence' && exampleZh ? (
          <p className="mt-1.5 text-sm text-muted-foreground">{exampleZh}</p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => speakModel(0.85)}
            disabled={!ttsSupported}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Volume2 className="size-4" aria-hidden="true" />
            {copy.listenModel}
          </button>

          <button
            type="button"
            onClick={() => speakModel(0.62)}
            disabled={!ttsSupported}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copy.listenSlow}
          </button>

          {mode === 'recognition' && (
            <button
              type="button"
              onClick={startRecognition}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                isListening
                  ? 'bg-destructive text-white'
                  : 'bg-accent text-accent-foreground hover:bg-accent-light'
              }`}
            >
              {isListening ? (
                <>
                  <Square className="size-4 fill-current" aria-hidden="true" />
                  {copy.stopListening}
                </>
              ) : (
                <>
                  <Mic className="size-4" aria-hidden="true" />
                  {score ? copy.tryAgain : copy.tapToSpeak}
                </>
              )}
            </button>
          )}

          {mode === 'recorder' && (
            <button
              type="button"
              onClick={startRecording}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                isRecording
                  ? 'bg-destructive text-white'
                  : 'bg-accent text-accent-foreground hover:bg-accent-light'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="size-4 fill-current" aria-hidden="true" />
                  {copy.recordStop} ({recordingSeconds}s)
                </>
              ) : (
                <>
                  <Mic className="size-4" aria-hidden="true" />
                  {copy.recordStart}
                </>
              )}
            </button>
          )}
        </div>

        {isSpeaking ? (
          <p className="mt-3 text-sm font-medium text-accent" aria-live="polite">
            {copy.speakingNow}
          </p>
        ) : null}

        {!ttsSupported ? (
          <p className="mt-3 text-sm text-muted-foreground">{copy.ttsUnsupported}</p>
        ) : null}

        {isListening ? (
          <div className="mt-4 rounded-2xl border border-accent/50 bg-card/70 px-4 py-3 text-sm" aria-live="polite">
            <p className="font-semibold text-accent">
              {copy.listeningPrompt.replace('{target}', shownText)}
            </p>
            {interimText ? (
              <p className="mt-1 text-muted-foreground">
                {copy.interimHeard.replace('{text}', interimText)}
              </p>
            ) : null}
          </div>
        ) : null}

        {isRecording ? (
          <div className="mt-4 rounded-2xl border border-accent/50 bg-card/70 px-4 py-3 text-sm" aria-live="polite">
            <p className="font-semibold text-accent">
              {copy.recordingPrompt.replace('{target}', shownText)}
            </p>
          </div>
        ) : null}

        {score ? (
          <div
            className="mt-4 rounded-2xl border border-border bg-card p-4"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex items-center gap-1"
                aria-label={copy.starAria.replace('{stars}', String(score.stars))}
              >
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`size-6 ${
                      n <= score.stars
                        ? 'fill-accent text-accent'
                        : 'text-muted-foreground/40'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="font-bold text-foreground">{copy.starMessages[score.stars]}</span>
            </div>
            {score.matchedTranscript ? (
              <p className="mt-2 text-sm text-muted-foreground">
                {copy.heardLabel} <span className="font-semibold text-foreground">&ldquo;{score.matchedTranscript}&rdquo;</span>
              </p>
            ) : null}
          </div>
        ) : null}

        {mode === 'recorder' && recordingUrl ? (
          <div className="mt-4 rounded-2xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={togglePlayback}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {isPlayingBack ? (
                  <>
                    <Pause className="size-4" aria-hidden="true" />
                    {copy.pauseMine}
                  </>
                ) : (
                  <>
                    <Play className="size-4 fill-current" aria-hidden="true" />
                    {copy.playMine}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={revokeRecordingUrl}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                {copy.clearRecording}
              </button>
            </div>
            <audio
              ref={audioRef}
              src={recordingUrl}
              onEnded={() => setIsPlayingBack(false)}
              onPause={() => setIsPlayingBack(false)}
              className="mt-3 w-full"
              controls
            />
            <p className="mt-2 text-xs text-muted-foreground">{copy.compareTip}</p>
          </div>
        ) : null}

        {statusMessage ? (
          <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
            {statusMessage}
          </p>
        ) : null}

        {errorMessage ? (
          <p className="mt-3 text-sm font-medium text-destructive" role="alert">
            {errorMessage}
          </p>
        ) : null}

        {mode === 'unsupported' ? (
          <p className="mt-3 text-sm text-muted-foreground">{copy.unsupportedAll}</p>
        ) : null}

        {(canRecognize && canRecord) && (
          <div className="mt-4">
            {mode === 'recognition' ? (
              <button
                type="button"
                onClick={() => handleModeSwitch('recorder')}
                className="cursor-pointer text-xs font-semibold text-muted-foreground underline underline-offset-4 transition hover:text-accent"
              >
                {copy.switchToRecorder}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleModeSwitch('recognition')}
                className="cursor-pointer text-xs font-semibold text-muted-foreground underline underline-offset-4 transition hover:text-accent"
              >
                {copy.switchToRecognition}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
