import { useEffect, useRef, useState } from 'react';
import type { SceneMedia } from '../../data/media';
import { features } from '../../config/site.config';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { useMotion } from '../../lib/MotionProvider';
import { useSound } from '../../lib/SoundProvider';
import './SceneVideo.css';

type Props = {
  media: SceneMedia;
  /** Only the active scene plays, everything else stays paused. */
  active?: boolean;
  /** The opening scene loads immediately, the rest wait until they are near. */
  eager?: boolean;
  className?: string;
  objectPosition?: string;
  /** Shows native controls, used when reduced motion is requested. */
  controls?: boolean;
};

/**
 * A film layer with its still always underneath. If the footage has not been
 * supplied yet, or the network drops it, the poster carries the scene and the
 * layout never shifts.
 */
export function SceneVideo({
  media,
  active = true,
  eager = false,
  className = '',
  objectPosition = 'center',
  controls = false,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const failedSources = useRef(0);
  const [state, setState] = useState<'idle' | 'ready' | 'unavailable'>('idle');

  // Browsers report a failure on each <source>, not on the video element, so
  // the scene is only treated as unavailable once every source has failed.
  const onSourceError = () => {
    failedSources.current += 1;
    if (failedSources.current >= 2) setState('unavailable');
  };
  const isMobile = useMediaQuery('(max-width: 760px)');
  const { reducedMotion } = useMotion();
  const { soundOn } = useSound();

  const poster = isMobile ? media.posterMobile : media.poster;
  const webm = isMobile ? media.webmMobile : media.webm;
  const mp4 = isMobile ? media.mp4Mobile : media.mp4;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || state === 'unavailable') return;

    if (active && !reducedMotion) {
      const attempt = video.play();
      if (attempt) attempt.catch(() => undefined);
    } else if (!active) {
      video.pause();
    }
  }, [active, reducedMotion, state]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !(soundOn && active);
    if (soundOn && active && !reducedMotion) {
      const attempt = video.play();
      if (attempt) attempt.catch(() => undefined);
    }
  }, [soundOn, active, reducedMotion]);

  // Until the footage is supplied the still carries the scene on its own, so
  // the browser is never asked for a file that does not exist yet.
  const showFilm = features.videoFootageReady;

  return (
    <div
      className={`scene-video ${className}`.trim()}
      data-state={showFilm ? state : 'unavailable'}
      data-active={active ? 'true' : 'false'}
    >
      <img
        className="scene-video__still"
        src={poster}
        alt={media.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        style={{ objectPosition }}
      />
      {showFilm && (
        <video
          ref={videoRef}
          className="scene-video__film"
          poster={poster}
          muted
          loop
          playsInline
          controls={controls}
          preload={eager ? 'auto' : 'none'}
          aria-label={media.alt}
          style={{ objectPosition }}
          onLoadedData={() => setState('ready')}
          onError={onSourceError}
        >
          <source src={webm} type="video/webm" onError={onSourceError} />
          <source src={mp4} type="video/mp4" onError={onSourceError} />
        </video>
      )}
    </div>
  );
}
