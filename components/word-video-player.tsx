'use client'

import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { VideoQualityTier } from '@/lib/videos'

type WordVideoPlayerProps = {
  /** Primary / 1080p video URL. */
  src: string
  /** Optional 720p stream URL; prioritized by default whenever present. */
  lowResSrc?: string
  defaultQuality?: VideoQualityTier
  poster?: string
  title: string
  playLabel: string
  variant?: 'word' | 'video' | 'watch'
  eager?: boolean
  qualityLabels?: {
    q720: string
    q1080: string
  }
}

function parseSeekParam(): number | null {
  if (typeof window === 'undefined') return null
  const rawParam = new URLSearchParams(window.location.search).get('t')
  const hashMatch = window.location.hash.match(/^#t=(\d+(?:\.\d+)?)$/)
  const raw = rawParam ?? hashMatch?.[1] ?? null
  if (!raw) return null
  const seconds = Number(raw)
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null
}

/**
 * 9:16 video player with poster-first display, preload="none", viewport lazy
 * attachment, off-screen & hidden-tab auto-pause, playsInline, and 720p-first
 * quality selection with automatic 1080p error fallback.
 */
export function WordVideoPlayer({
  src,
  lowResSrc,
  defaultQuality,
  poster,
  title,
  playLabel,
  variant = 'watch',
  eager = true,
  qualityLabels,
}: WordVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const pendingSeekRef = useRef<number | null>(null)
  const shouldResumeRef = useRef(false)

  const hasDualQuality = Boolean(lowResSrc && lowResSrc !== src)
  const initialQuality: VideoQualityTier = lowResSrc ? '720p' : (defaultQuality ?? '1080p')

  const [quality, setQuality] = useState<VideoQualityTier>(initialQuality)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasPlayIntent, setHasPlayIntent] = useState(false)
  const [isNearViewport, setIsNearViewport] = useState(eager)

  const activeSrc = quality === '720p' && lowResSrc ? lowResSrc : src
  const shouldAttachSrc = isNearViewport || hasPlayIntent
  const activePoster = isNearViewport || hasPlayIntent ? poster : undefined

  // Lazy-attach video src (and below-fold poster) when approaching the viewport.
  useEffect(() => {
    if (isNearViewport) return
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearViewport(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [isNearViewport])

  // Off-screen auto-pause + background tab auto-pause.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let observer: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting && !video.paused && !video.ended) {
              video.pause()
            }
          }
        },
        { threshold: 0.15 },
      )
      observer.observe(video)
    }

    const onVisibilityChange = () => {
      if (document.hidden && !video.paused && !video.ended) {
        video.pause()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  // SeekToAction support (?t= / #t=).
  useEffect(() => {
    const seconds = parseSeekParam()
    if (seconds === null) return
    pendingSeekRef.current = seconds
    setIsNearViewport(true)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !shouldAttachSrc) return

    const applySeek = () => {
      const targetTime = pendingSeekRef.current
      if (targetTime === null) return
      const maxTime =
        Number.isFinite(video.duration) && video.duration > 0 ? Math.max(0, video.duration - 0.1) : targetTime
      video.currentTime = Math.min(targetTime, maxTime)
      pendingSeekRef.current = null
      if (shouldResumeRef.current) {
        shouldResumeRef.current = false
        video.play().catch(() => setIsPlaying(false))
      }
    }

    if (video.readyState >= 1) applySeek()
    else video.addEventListener('loadedmetadata', applySeek, { once: true })
  }, [shouldAttachSrc, activeSrc])

  function handlePlay() {
    const video = videoRef.current
    if (!video) return
    setHasPlayIntent(true)
    setIsNearViewport(true)
    if (!video.getAttribute('src')) {
      video.setAttribute('src', activeSrc)
      video.load()
    }
    const playPromise = video.play()
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        setIsPlaying(false)
      })
    }
  }

  function switchQuality(nextQuality: VideoQualityTier) {
    if (nextQuality === quality) return
    const video = videoRef.current
    if (video) {
      pendingSeekRef.current = video.currentTime > 0 ? video.currentTime : pendingSeekRef.current
      shouldResumeRef.current = !video.paused && !video.ended
    }
    setHasPlayIntent(true)
    setIsNearViewport(true)
    setQuality(nextQuality)
  }

  function handleError() {
    // Automatic fallback from 720p to 1080p if 720p fails to load.
    if (quality === '720p' && lowResSrc && src !== lowResSrc) {
      switchQuality('1080p')
    }
  }

  const wrapperClass = 'relative -mx-4 w-[calc(100%+2rem)] sm:mx-0 sm:w-full'

  return (
    <div ref={containerRef} className={wrapperClass}>
      <div className="relative h-[clamp(260px,52dvh,400px)] w-full overflow-hidden border-y border-border bg-neutral-950 sm:h-[clamp(300px,54vh,480px)] sm:rounded-3xl sm:border">
        {activePoster ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-25 blur-2xl"
            style={{ backgroundImage: `url("${activePoster}")` }}
          />
        ) : null}
        <video
          ref={videoRef}
          src={shouldAttachSrc ? activeSrc : undefined}
          data-src={activeSrc}
          data-quality={quality}
          poster={activePoster}
          title={title}
          className="relative z-10 block h-full w-full bg-transparent object-contain"
          controls
          playsInline
          preload="none"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onError={handleError}
        />
        {!isPlaying && (
          <button
            type="button"
            onClick={handlePlay}
            aria-label={playLabel}
            className="absolute left-1/2 top-1/2 z-20 grid size-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/45 bg-black/50 text-white shadow-lg backdrop-blur-xs transition hover:scale-105 hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 sm:size-20"
          >
            <Play className="ml-1 size-7 fill-current sm:size-8" aria-hidden="true" />
          </button>
        )}
      </div>

      {hasDualQuality && (
        <div className="mt-2.5 flex items-center justify-center gap-1.5 px-4 text-xs sm:px-0">
          <button
            type="button"
            onClick={() => switchQuality('720p')}
            className={`cursor-pointer rounded-full border px-2.5 py-0.5 font-semibold transition ${
              quality === '720p'
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-card text-muted-foreground hover:border-accent hover:text-accent'
            }`}
          >
            {qualityLabels?.q720 ?? '720p'}
          </button>
          <button
            type="button"
            onClick={() => switchQuality('1080p')}
            className={`cursor-pointer rounded-full border px-2.5 py-0.5 font-semibold transition ${
              quality === '1080p'
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-card text-muted-foreground hover:border-accent hover:text-accent'
            }`}
          >
            {qualityLabels?.q1080 ?? '1080p'}
          </button>
        </div>
      )}
    </div>
  )
}
