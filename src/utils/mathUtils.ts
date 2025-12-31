// Simple Pseudo-random number generator with seed
export class PRNG {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  // Linear Congruential Generator
  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }

  // Range helper
  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }
}

export const lerp = (start: number, end: number, t: number) => {
  return start * (1 - t) + end * t;
};

// Fast approximations for noise-like movement without heavy Perlin imports
export const smoothSin = (t: number, frequency: number, phase: number) => {
  return Math.sin(t * frequency + phase);
};

// Calculates the effective time value based on the selected easing function
// Modifies continuous time `t` to create different motion characteristics
export const calculateMotion = (t: number, type: string) => {
    switch (type) {
        case 'linear': 
            return t;
        case 'pulse':
            // Rhythmic slow/fast: accelerates and decelerates smoothly
            return t + Math.sin(t) * 0.5; 
        case 'elastic':
             // Rubber-band effect: creates a jittery, oscillating forward motion
             return t + Math.sin(t * 3) * Math.cos(t * 10) * 0.1;
        case 'stutter':
             // Quantized time: creates a low-framerate, stop-motion aesthetic
             // Returns time in discrete steps
             return Math.floor(t * 8) / 8;
        default: 
            return t;
    }
}

// A lightweight value noise generator for fluid simulations
export class NoiseGenerator {
  private perm: number[];
  
  constructor(seed: number) {
    this.perm = new Array(512);
    const prng = new PRNG(seed);
    const p = new Array(256).fill(0).map((_, i) => i);
    
    // Shuffle
    for (let i = 255; i > 0; i--) {
      const r = Math.floor(prng.next() * (i + 1));
      [p[i], p[r]] = [p[r], p[i]];
    }
    
    // Duplicate
    for (let i = 0; i < 512; i++) {
      this.perm[i] = p[i & 255];
    }
  }
  
  fade(t: number) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  
  grad(hash: number, x: number, y: number, z: number) {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }
  
  // 3D Simplex-ish noise (Simplified for this use case to Value Noise interpolation)
  noise3D(x: number, y: number, z: number) {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const Z = Math.floor(z) & 255;
    
    x -= Math.floor(x);
    y -= Math.floor(y);
    z -= Math.floor(z);
    
    const u = this.fade(x);
    const v = this.fade(y);
    const w = this.fade(z);
    
    const A = this.perm[X] + Y;
    const AA = this.perm[A] + Z;
    const AB = this.perm[A + 1] + Z;
    const B = this.perm[X + 1] + Y;
    const BA = this.perm[B] + Z;
    const BB = this.perm[B + 1] + Z;
    
    return lerp(
      lerp(
        lerp(this.grad(this.perm[AA], x, y, z), this.grad(this.perm[BA], x - 1, y, z), u),
        lerp(this.grad(this.perm[AB], x, y - 1, z), this.grad(this.perm[BB], x - 1, y - 1, z), u),
        v
      ),
      lerp(
        lerp(this.grad(this.perm[AA + 1], x, y, z - 1), this.grad(this.perm[BA + 1], x - 1, y, z - 1), u),
        lerp(this.grad(this.perm[AB + 1], x, y - 1, z - 1), this.grad(this.perm[BB + 1], x - 1, y - 1, z - 1), u),
        v
      ),
      w
    );
  }
}
