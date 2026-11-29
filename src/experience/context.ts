import { createContext, useContext } from 'react';
import type { Sound } from './audio';

interface Experience {
  reduced: boolean;
  pointer: boolean;
  sound: boolean;
  volume: number;
  effects: boolean;
  setEffects: (value: boolean) => void;
  setSound: (value: boolean) => void;
  setVolume: (value: number) => void;
  play: (event: Sound) => void;
  replay: () => void;
}

export const ExperienceContext = createContext<Experience | null>(null);

export function useExperience() {
  const context = useContext(ExperienceContext);
  if (!context) throw new Error('ExperienceProvider is required.');
  return context;
}
