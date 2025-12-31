import { GeneratorConfig } from '../types';

export const ALGORITHMS = ['mesh', 'waves', 'aurora', 'grain', 'fluid'] as const;
export const EASINGS = ['linear', 'pulse', 'elastic', 'stutter'] as const;

export const DEFAULT_CONFIG: GeneratorConfig = {
  algorithm: 'mesh',
  colors: ['#4f46e5', '#ec4899', '#8b5cf6', '#06b6d4', '#10b981'],
  speed: 0.5,
  complexity: 0.5,
  scale: 1.0,
  blur: 0.6,
  noise: 0.1,
  seed: 12345,
  viscosity: 0.3,
  turbulence: 0.6,
  frequency: 0.5,
  scatter: 0.3,
  easing: 'linear'
};
