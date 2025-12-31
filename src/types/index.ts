export type AlgorithmType = 'mesh' | 'waves' | 'aurora' | 'grain' | 'fluid';
export type EasingType = 'linear' | 'pulse' | 'elastic' | 'stutter';

export interface ColorStop {
  id: string;
  color: string;
  position?: number;
}

export interface GeneratorConfig {
  algorithm: AlgorithmType;
  colors: string[];
  speed: number;
  complexity: number;
  scale: number;
  blur: number;
  noise: number;
  seed: number;
  viscosity: number;
  turbulence: number;
  frequency: number;
  scatter: number;
  easing: EasingType;
}

export interface Preset {
  name: string;
  config: GeneratorConfig;
}


