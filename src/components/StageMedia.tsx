import { aspirinMediaUrl } from '../api/aspirinMedia'
import { useId, useRef, useState } from 'react'
import type { Stage } from '../types/stage'

const DEFAULT_IMAGE = '/media/default.png'
const DEFAULT_VIDEO = '/media/default.mp4'

interface Props {
  stage: Stage
  className?: string
}

export function StageImage({ stage, className }: Props) {
  const [failed, setFailed] = useState(false)
  return <img className={className}
    src={failed ? DEFAULT_IMAGE : aspirinMediaUrl(stage.aspirin_stage_image) || DEFAULT_IMAGE}
    alt={stage.aspirin_stage_name} onError={() => setFailed(true)} />
}

export function StageVideo({ stage, className, autoPlay = false, showSoundToggle = false }: Props & { autoPlay?: boolean; showSoundToggle?: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const videoId = useId()
  const [muted, setMuted] = useState(true)
  const [failed, setFailed] = useState(false)
  const [posterFailed, setPosterFailed] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const source = failed ? DEFAULT_VIDEO : aspirinMediaUrl(stage.aspirin_stage_video) || DEFAULT_VIDEO
  const poster = posterFailed ? DEFAULT_IMAGE : aspirinMediaUrl(stage.aspirin_stage_image) || DEFAULT_IMAGE

  if (unavailable) return <div className="media-unavailable" role="status">Видео недоступно</div>
  return <>
    <img hidden src={poster} alt="" onError={() => setPosterFailed(true)} />
    <video ref={video} id={videoId} key={source} className={className} src={source} poster={poster}
      controls autoPlay={autoPlay} muted={muted} loop playsInline preload={autoPlay ? 'auto' : 'metadata'} aria-label={`Видео: ${stage.aspirin_stage_name}`}
      onVolumeChange={event => setMuted(event.currentTarget.muted || event.currentTarget.volume === 0)}
      onError={() => source === DEFAULT_VIDEO ? setUnavailable(true) : setFailed(true)}>
      Ваш браузер не поддерживает видео.
    </video>
    {showSoundToggle && <button type="button" className="aspirin-feed-sound-toggle" aria-label="Звук видео" aria-controls={videoId} aria-pressed={!muted}
      onClick={() => {
        const player = video.current
        if (!player) return
        const nextMuted = !muted
        if (!nextMuted && player.volume === 0) player.volume = 1
        player.muted = nextMuted
        setMuted(nextMuted)
        if (!nextMuted && player.paused) void player.play().catch(() => {})
      }}>{muted ? 'Включить звук' : 'Выключить звук'}</button>}
  </>
}
