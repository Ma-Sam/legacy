import { useExperience } from './context';

export function ExperienceControls() {
  const { sound, volume, setSound, setVolume, effects, setEffects, replay } = useExperience();
  return <details className="experience-controls">
    <summary aria-label="Experience settings"><span aria-hidden="true">{sound ? '◖))' : '◖×'}</span> <span className="sound-label">{sound ? 'Sound on' : 'Sound off'}</span></summary>
    <div>
      <button type="button" aria-pressed={sound} onClick={() => setSound(!sound)}>Sound {sound ? 'on' : 'off'}</button>
      <label>Volume <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /></label>
      <button type="button" aria-pressed={effects} onClick={() => setEffects(!effects)}>Effects {effects ? 'on' : 'off'}</button>
      <button type="button" onClick={replay}>Replay intro</button>
    </div>
  </details>;
}
