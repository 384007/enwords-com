'use client'

import { Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { VideoQualityTier } from '@/lib/videos'

type WordVideoPlayerProps = {
  /** Primary / 1080p video URL. */
  src: string
  /** Optional 720p stream URL; prioritized by default whenever present. */
  lowResSrc?: string
  defaultQuality?: VideoQualityTier
  poster?: string
  width?: number
  height?: number
  title: string
  playLabel: string
  replayLabel?: string
  variant?: 'word' | 'video' | 'watch'
  eager?: boolean
  qualityLabels?: {
    q720: string
    q1080: string
  }
}

type PlayerState = 'idle' | 'active' | 'ended'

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
 * 9:16 portrait video player sized to fit the first viewport cleanly,
 * with SSR <video src/poster/width/height/playsInline>, preload="metadata" when eager,
 * single-button state machine (idle -> play -> native controls -> replay),
 * off-screen & hidden-tab auto-pause, and 720p-first quality fallback.
 */
export function WordVideoPlayer({
  src,
  lowResSrc,
  defaultQuality,
  poster,
  width = 720,
  height = 1280,
  title,
  playLabel,
  replayLabel,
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
  const [playerState, setPlayerState] = useState<PlayerState>('idle')

  const activeSrc = quality === '720p' && lowResSrc ? lowResSrc : src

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
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const applySeek = () => {
      const targetTime = pendingSeekRef.current
      if (targetTime === null) return
      const maxTime =
        Number.isFinite(video.duration) && video.duration > 0 ? Math.max(0, video.duration - 0.1) : targetTime
      video.currentTime = Math.min(targetTime, maxTime)
      pendingSeekRef.current = null
      if (shouldResumeRef.current) {
        shouldResumeRef.current = false
        video.play().catch(() => setPlayerState('idle'))
      }
    }

    if (video.readyState >= 1) applySeek()
    else video.addEventListener('loadedmetadata', applySeek, { once: true })
  }, [activeSrc])

  function handlePlay() {
    const video = videoRef.current
    if (!video) return
    if (playerState === 'ended' || video.ended) {
      video.currentTime = 0
    }
    const playPromise = video.play()
    setPlayerState('active')
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        setPlayerState(video.ended ? 'ended' : 'idle')
      })
    }
  }

  function switchQuality(nextQuality: VideoQualityTier) {
    if (nextQuality === quality) return
    const video = videoRef.current
    if (video && playerState === 'active') {
      pendingSeekRef.current = video.currentTime > 0 ? video.currentTime : pendingSeekRef.current
      shouldResumeRef.current = !video.paused && !video.ended
    }
    setQuality(nextQuality)
  }

  function handleError() {
    // Automatic fallback from 720p to 1080p if 720p fails to load.
    if (quality === '720p' && lowResSrc && src !== lowResSrc) {
      switchQuality('1080p')
    }
  }

  const showOverlayButton = playerState !== 'active'
  const overlayLabel = playerState === 'ended' ? (replayLabel ?? playLabel) : playLabel

  return (
    <div ref={containerRef} className="relative mx-auto w-full">
      <div className="relative mx-auto aspect-[9/16] w-[min(100%,max(220px,calc((100svh-var(--watch-chrome,247px))*9/16)),420px)] overflow-hidden rounded-3xl border border-border bg-card">
        <video
          ref={videoRef}
          src={activeSrc}
          data-quality={quality}
          poster={poster}
          width={width}
          height={height}
          title={title}
          className="block w-full h-full object-cover"
          controls={playerState === 'active'}
          playsInline
          preload={eager ? 'metadata' : 'none'}
          onPlay={() => setPlayerState('active')}
          onEnded={() => setPlayerState('ended')}
          onError={handleError}
        />
        {showOverlayButton && (
          <button
            type="button"
            onClick={handlePlay}
            aria-label={overlayLabel}
            className="absolute left-1/2 top-1/2 z-10 grid size-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/45 bg-black/50 text-white shadow-lg backdrop-blur-xs transition hover:scale-105 hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 sm:size-20"
          >
            {playerState === 'ended' ? (
              <RotateCcw className="size-7 sm:size-8" aria-hidden="true" />
            ) : (
              <Play className="ml-1 size-7 fill-current sm:size-8" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {hasDualQuality && (
        <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs">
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
