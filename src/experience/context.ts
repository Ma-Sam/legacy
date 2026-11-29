import { createContext, useContext } from 'react';
import type { Sound } from './audio';

interface Experience {
  reduced: boolean;
  pointer: boolean;
  muted: boolean;
  setMuted: (muted: boolean) => void;
  play: (event: Sound) => void;
}

export const ExperienceContext = createContext<Experience | null>(null);

export function useExperience() {
  const context = useContext(ExperienceContext);
  if (!context) throw new Error('ExperienceProvider is required.');
  return context;
}
