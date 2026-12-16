'use client'

import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type WordVideoPlayerProps = {
  src: string
  poster?: string
  title: string
  playLabel: string
}

/**
 * Minimal client wrapper around the 9:16 word video that overlays a centered
 * circular play button when paused and hides it while playing.
 */
export function WordVideoPlayer({ src, poster, title, playLabel }: WordVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const rawParam = new URLSearchParams(window.location.search).get('t')
    const hashMatch = window.location.hash.match(/^#t=(\d+(?:\.\d+)?)$/)
    const raw = rawParam ?? hashMatch?.[1] ?? null
    if (!raw) return
    const seconds = Number(raw)
    if (!Number.isFinite(seconds) || seconds < 0) return

    const applySeek = () => {
      const maxTime =
        Number.isFinite(video.duration) && video.duration > 0 ? Math.max(0, video.duration - 0.1) : seconds
      video.currentTime = Math.min(seconds, maxTime)
    }

    if (video.readyState >= 1) applySeek()
    else video.addEventListener('loadedmetadata', applySeek, { once: true })
  }, [])

  function handlePlay() {
    const video = videoRef.current
    if (!video) return
    const playPromise = video.play()
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        setIsPlaying(false)
      })
    }
  }

  return (
    <div className="relative mx-auto w-[min(60vw,240px)] max-w-full md:mx-0 md:w-full">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        title={title}
        className="block aspect-[9/16] h-auto w-full rounded-3xl border border-border bg-card object-cover"
        controls
        playsInline
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />
      {!isPlaying && (
        <button
          type="button"
          onClick={handlePlay}
          aria-label={playLabel}
          className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/45 bg-black/40 text-white shadow-lg backdrop-blur-xs transition hover:scale-105 hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
        >
          <Play className="ml-1 size-7 fill-current" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
