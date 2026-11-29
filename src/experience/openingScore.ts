export const openingCues = {
  darkness: 0,
  streaks: 1,
  impact: 2,
  campaign: 3,
  transition: 4,
  end: 5,
} as const;

const tau = 2 * Math.PI;
const smooth = (x: number) => Math.min(1, Math.max(0, x)) ** 2;
const tone = (phase: number) => Math.sin(tau * phase);
const resonance = (age: number) => age < 0 ? 0 : smooth(age / 0.018) * (
  0.062 * tone(157 * age) * Math.exp(-1.7 * age)
  + 0.033 * tone(396.5 * age) * Math.exp(-2.9 * age)
  + 0.019 * tone(661.8 * age) * Math.exp(-3.8 * age)
);

/** Original five-second stereo score. Every cue uses the visual timeline's timebase. */
export function synthesizeOpening(context: BaseAudioContext) {
  const rate = 24000;
  const score = context.createBuffer(2, rate * openingCues.end, rate);
  const left = score.getChannelData(0);
  const right = score.getChannelData(1);
  const reflections = [[0.037, 0.21], [0.083, 0.16], [0.139, 0.12], [0.211, 0.08]];
  let seed = 527911;
  let drift = 0;
  let air = 0;
  let sweep = 0;
  for (let i = 0; i < left.length; i++) {
    const t = i / rate;
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const noise = seed / 2147483648;
    drift += 0.017 * (noise - drift);
    air += 0.19 * (noise - air);
    sweep += 0.07 * (noise - sweep);
    const fade = smooth(t / 0.15) * smooth((openingCues.end - t) / 0.18);
    const bed = 0.18 * tone(34 * t + 0.036 * tone(0.57 * t)) * (0.69 + 0.31 * tone(0.41 * t));
    // Upper harmonics keep the intended bass contour audible on small speakers.
    const harmonics = 0.056 * tone(102 * t) + 0.027 * tone(204 * t + 0.18);
    const grit = 0.22 * drift + 0.025 * tone(91 * t + 0.7 * tone(2.25 * t));
    const rise = t - openingCues.streaks;
    const riser = rise >= 0 && rise < 1
      ? (0.26 * (air - drift) + 0.07 * tone(41 * rise + 183 * rise ** 3)) * smooth(rise) * smooth((1 - rise) / 0.014)
      : 0;
    const hit = t - openingCues.impact;
    const reverseAge = -hit;
    const reverse = reverseAge > 0 && reverseAge < 0.42
      ? (0.10 * tone(-613 * reverseAge) + 0.07 * (air - drift))
        * Math.exp(-11 * reverseAge) * smooth(reverseAge / 0.012)
      : 0;
    const impact = hit >= 0 ? smooth(hit / 0.009) * (
      0.48 * tone(33 * hit + 0.92 * (1 - Math.exp(-25 * hit))) * Math.exp(-6 * hit)
      + 0.30 * air * Math.exp(-23 * hit)
    ) : 0;
    const metal = resonance(hit);
    let hallL = 0;
    let hallR = 0;
    for (const [delay, gain] of reflections) {
      hallL += resonance(hit - delay) * gain;
      hallR += resonance(hit - delay * 1.23) * gain;
    }
    const exit = t - openingCues.transition;
    const whoosh = exit >= 0
      ? (0.70 * (sweep - 0.63 * drift) + 0.12 * tone(174 * exit - 65 * exit ** 2))
        * smooth(exit / 0.17) * Math.exp(-3.2 * Math.max(0, exit - 0.17))
      : 0;
    const centered = bed + harmonics + grit + reverse + impact + metal;
    left[i] = fade * Math.tanh(centered + riser * 0.85 + whoosh + hallL);
    right[i] = fade * Math.tanh(centered + riser + whoosh * 0.87 + hallR);
  }
  return score;
}
