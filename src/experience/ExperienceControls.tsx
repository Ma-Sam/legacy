import { useExperience } from './context';

export function MuteControl() {
  const { muted, setMuted } = useExperience();
  return <button type="button" className="legacy-mute" aria-label="Mute sound" aria-pressed={muted}
    title={muted ? 'Unmute sound' : 'Mute sound'} data-quiet onClick={() => setMuted(!muted)}>
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 9v6h4l5 4V5L7 9H3Z" />
      {muted ? <path d="m16 9 5 6m0-6-5 6" /> : <path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />}
    </svg>
  </button>;
}
