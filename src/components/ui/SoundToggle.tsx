import { useSound } from '../../lib/SoundProvider';
import './SoundToggle.css';

/**
 * Films autoplay muted because browsers require it. This lets the visitor
 * bring the terminal ambience in deliberately.
 */
export function SoundToggle({ className = '' }: { className?: string }) {
  const { soundOn, toggleSound } = useSound();

  return (
    <button
      type="button"
      className={`sound-toggle ${className}`.trim()}
      onClick={toggleSound}
      aria-pressed={soundOn}
    >
      <span className="sound-toggle__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="sound-toggle__label">
        {soundOn ? 'Sound on' : 'Ambient sound'}
      </span>
    </button>
  );
}
