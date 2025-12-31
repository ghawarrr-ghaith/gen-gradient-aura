import React, { useRef, useEffect, useState, useMemo, useImperativeHandle, forwardRef } from 'react';
import { GeneratorConfig } from '../types';
import { PRNG, smoothSin, NoiseGenerator, calculateMotion } from '../utils/mathUtils';

interface GradientCanvasProps {
  config: GeneratorConfig;
  isPlaying: boolean;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}

export interface GradientCanvasHandle {
  exportImage: (width: number, height: number) => string;
}

const GradientCanvas = forwardRef<GradientCanvasHandle, GradientCanvasProps>(({ config, isPlaying, onCanvasReady }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const timeRef = useRef<number>(0);
  
  // Initialize objects for the scene based on seed
  const sceneObjects = useMemo(() => {
    const prng = new PRNG(config.seed);
    const objects = [];
    
    // For Mesh: Create 6-12 "blobs"
    if (config.algorithm === 'mesh') {
      const count = 6 + Math.floor(config.complexity * 6);
      for (let i = 0; i < count; i++) {
        objects.push({
          x: prng.range(0, 1),
          y: prng.range(0, 1),
          vx: prng.range(-1, 1),
          vy: prng.range(-1, 1),
          radius: prng.range(0.3, 0.8), // Relative to screen size
          colorIndex: Math.floor(prng.range(0, config.colors.length)),
          phase: prng.range(0, Math.PI * 2),
          speed: prng.range(0.2, 0.8)
        });
      }
    } 
    // For Waves: Create layer configs
    else if (config.algorithm === 'waves') {
      const count = 5 + Math.floor(config.complexity * 10);
      for (let i = 0; i < count; i++) {
        objects.push({
          offsetY: prng.range(0.1, 0.9),
          amplitude: prng.range(0.05, 0.3),
          frequency: prng.range(1, 4), // Base frequency
          speed: prng.range(0.5, 1.5) * (prng.next() > 0.5 ? 1 : -1),
          colorIndex: i % config.colors.length,
          thickness: prng.range(20, 100)
        });
      }
    }
    // For Aurora: Vertical strips
    else if (config.algorithm === 'aurora') {
      const count = 10 + Math.floor(config.complexity * 10);
      for (let i = 0; i < count; i++) {
        objects.push({
          x: prng.range(-0.2, 1.2),
          width: prng.range(0.1, 0.4),
          tilt: prng.range(-0.2, 0.2),
          colorIndex: i % config.colors.length,
          speed: prng.range(0.1, 0.5),
          phase: prng.range(0, Math.PI * 2)
        });
      }
    }
    // For Grain: Particle Cloud
    else if (config.algorithm === 'grain') {
      const count = 1000 + Math.floor(config.complexity * 3000); 
      for (let i = 0; i < count; i++) {
        const x = prng.range(0, 1);
        const y = prng.range(0, 1);
        
        const baseColorIdx = x * (config.colors.length - 1);
        const jitterAmount = config.scatter * 3;
        const jitter = prng.range(-jitterAmount, jitterAmount);
        let colorIndex = Math.floor(baseColorIdx + jitter);
        
        if (colorIndex < 0) colorIndex = 0;
        if (colorIndex >= config.colors.length) colorIndex = config.colors.length - 1;

        objects.push({
          x: x,
          y: y,
          vx: prng.range(-0.2, 0.2),
          vy: prng.range(-0.2, 0.2),
          size: prng.range(1.5, 3.5),
          colorIndex: colorIndex,
          phase: prng.range(0, Math.PI * 2)
        });
      }
    }
    // For Fluid: Flow Field Particles
    else if (config.algorithm === 'fluid') {
      const count = 20 + Math.floor(config.complexity * 30);
      const noiseGen = new NoiseGenerator(config.seed);
      
      for (let i = 0; i < count; i++) {
        objects.push({
          x: prng.range(0, 1),
          y: prng.range(0, 1),
          vx: 0,
          vy: 0,
          radius: prng.range(0.4, 1.0),
          colorIndex: Math.floor(prng.range(0, config.colors.length)),
          noiseOffset: prng.range(0, 100),
          // Store these in object to keep them stable
          initialX: prng.range(0, 1),
          initialY: prng.range(0, 1)
        });
      }
    }

    return objects;
  }, [config.algorithm, config.seed, config.complexity, config.colors.length, config.scatter]);

  // Shared noise generator for the frame loop
  const noiseGenerator = useMemo(() => new NoiseGenerator(config.seed), [config.seed]);

  // Decoupled Update Logic
  const updateScene = (dt: number, t: number, objs: any[]) => {
      const speedMultiplier = config.speed * 0.002;
      
      if (config.algorithm === 'grain') {
          objs.forEach(obj => {
             const drift = Math.sin(t * 2 + obj.phase) * 0.001;
             obj.x += (obj.vx * speedMultiplier * 0.5) + drift;
             obj.y += (obj.vy * speedMultiplier * 0.5);
             
             if(obj.x < 0) obj.x += 1;
             if(obj.x > 1) obj.x -= 1;
             if(obj.y < 0) obj.y += 1;
             if(obj.y > 1) obj.y -= 1;
          });
      } else if (config.algorithm === 'fluid') {
        const turbulence = config.turbulence * 3;
        const viscosity = 0.99 - (config.viscosity * 0.1);
        const flowStrength = 0.005 * config.speed;
        
        objs.forEach(obj => {
            const noiseVal = noiseGenerator.noise3D(
                obj.x * turbulence, 
                obj.y * turbulence, 
                t * 0.2 + obj.noiseOffset
            );
            const angle = noiseVal * Math.PI * 2;
            const tx = Math.cos(angle) * flowStrength;
            const ty = Math.sin(angle) * flowStrength;
            
            obj.vx = (obj.vx * viscosity) + tx;
            obj.vy = (obj.vy * viscosity) + ty;
            
            obj.x += obj.vx;
            obj.y += obj.vy;
            
            if (obj.x < -0.2) obj.x += 1.4;
            if (obj.x > 1.2) obj.x -= 1.4;
            if (obj.y < -0.2) obj.y += 1.4;
            if (obj.y > 1.2) obj.y -= 1.4;
        });
      }
      // Mesh, Waves, Aurora are calculated entirely in draw based on 't', no persistent mutation needed
  };

  // Pure Rendering Logic (Draws to any context)
  const renderScene = (ctx: CanvasRenderingContext2D, width: number, height: number, t: number, objs: any[]) => {
    // Background
    ctx.fillStyle = config.colors[0] || '#000';
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'screen';
    if (config.algorithm === 'waves') ctx.globalCompositeOperation = 'source-over';

    if (config.algorithm === 'mesh') {
      objs.forEach((obj, i) => {
        const x = (obj.x * width) + Math.sin(t * obj.speed + obj.phase) * (width * 0.3 * config.scale);
        const y = (obj.y * height) + Math.cos(t * obj.speed * 0.8 + obj.phase) * (height * 0.3 * config.scale);
        const r = Math.min(width, height) * obj.radius * config.scale;

        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        const color = config.colors[obj.colorIndex % config.colors.length];
        
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;
        ctx.globalCompositeOperation = i % 2 === 0 ? 'screen' : 'overlay';
        ctx.globalAlpha = 0.8;
        
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });
    } 
    else if (config.algorithm === 'waves') {
      objs.forEach((obj, i) => {
        ctx.beginPath();
        const color = config.colors[obj.colorIndex];
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = obj.thickness * config.scale;
        ctx.globalAlpha = 0.5;
        ctx.globalCompositeOperation = 'hard-light';

        const yBase = obj.offsetY * height;
        ctx.moveTo(0, yBase);
        const effectiveFreq = obj.frequency * config.frequency;

        for (let x = 0; x <= width; x += width/100) { 
           const normalizedX = x / width;
           const waveY = Math.sin(normalizedX * Math.PI * effectiveFreq + t * obj.speed) * (height * obj.amplitude * config.scale);
           const waveY2 = Math.cos(normalizedX * Math.PI * effectiveFreq * 2 + t * obj.speed * 1.5) * (height * obj.amplitude * 0.3 * config.scale);
           ctx.lineTo(x, yBase + waveY + waveY2);
        }
        ctx.stroke();
        
        if (i < 2) {
            ctx.lineTo(width, height);
            ctx.lineTo(0, height);
            ctx.globalAlpha = 0.1;
            ctx.fill();
        }
      });
    }
    else if (config.algorithm === 'aurora') {
       objs.forEach((obj) => {
         const xBase = obj.x * width;
         const tilt = obj.tilt * width;
         const grad = ctx.createLinearGradient(xBase, 0, xBase + tilt, height);
         const color = config.colors[obj.colorIndex];
         
         grad.addColorStop(0, 'transparent');
         grad.addColorStop(0.2, color);
         grad.addColorStop(0.5, color);
         grad.addColorStop(0.8, color);
         grad.addColorStop(1, 'transparent');

         ctx.fillStyle = grad;
         ctx.globalCompositeOperation = 'screen';
         ctx.globalAlpha = 0.4;

         ctx.beginPath();
         const bandWidth = width * obj.width * config.scale;
         const freq = 10 * config.frequency;

         for (let y = 0; y <= height; y+=height/30) {
             const ny = y / height;
             const wave = Math.sin(ny * freq + t * obj.speed + obj.phase) * (width * 0.1 * config.scale);
             const xLeft = xBase + (y/height * tilt) + wave;
             if (y === 0) ctx.moveTo(xLeft, y);
             else ctx.lineTo(xLeft, y);
         }
         
         for (let y = height; y >= 0; y-=height/30) {
             const ny = y / height;
             const wave = Math.sin(ny * freq + t * obj.speed + obj.phase) * (width * 0.1 * config.scale);
             const xRight = xBase + (y/height * tilt) + wave + bandWidth;
             ctx.lineTo(xRight, y);
         }
         ctx.closePath();
         ctx.fill();
       });
    }
    else if (config.algorithm === 'grain') {
      objs.forEach((obj) => {
         const x = obj.x * width;
         const y = obj.y * height;
         ctx.fillStyle = config.colors[obj.colorIndex];
         ctx.globalAlpha = 0.7;
         ctx.globalCompositeOperation = 'screen';
         const s = obj.size * config.scale;
         ctx.fillRect(x, y, s, s);
      });
    }
    else if (config.algorithm === 'fluid') {
        objs.forEach((obj) => {
            const x = obj.x * width;
            const y = obj.y * height;
            const speed = Math.sqrt(obj.vx*obj.vx + obj.vy*obj.vy);
            const r = Math.min(width, height) * obj.radius * config.scale * (1 + speed * 10);
            
            const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
            const color = config.colors[obj.colorIndex % config.colors.length];
            
            grad.addColorStop(0, color);
            grad.addColorStop(0.4, color);
            grad.addColorStop(1, 'transparent');
            
            ctx.fillStyle = grad;
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = 0.6;
            
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // Post Processing Noise
    if (config.noise > 0) {
        ctx.globalCompositeOperation = 'overlay';
        ctx.fillStyle = `rgba(255,255,255,${config.noise * 0.15})`;
        for(let n=0; n<100; n++) {
            ctx.fillRect(Math.random()*width, Math.random()*height, 2, 2);
        }
    }
  };

  useImperativeHandle(ref, () => ({
      exportImage: (width: number, height: number) => {
          const exportCanvas = document.createElement('canvas');
          exportCanvas.width = width;
          exportCanvas.height = height;
          const ctx = exportCanvas.getContext('2d');
          
          if (ctx) {
             // Create a separate filtered canvas to mimic CSS filters
             const rawCanvas = document.createElement('canvas');
             rawCanvas.width = width;
             rawCanvas.height = height;
             const rawCtx = rawCanvas.getContext('2d');
             
             if (rawCtx) {
                 const t = calculateMotion(timeRef.current, config.easing);
                 renderScene(rawCtx, width, height, t, sceneObjects);
                 
                 // Apply filters
                 ctx.filter = `blur(${config.blur * 80}px) contrast(1.1) saturate(1.2)`;
                 ctx.drawImage(rawCanvas, 0, 0);
             }
          }
          return exportCanvas.toDataURL('image/png');
      }
  }));

  const animate = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    }
    
    const width = rect.width;
    const height = rect.height;
    
    if (isPlaying) {
      timeRef.current += (config.speed * 0.002) * 16;
      const t = calculateMotion(timeRef.current, config.easing);
      updateScene(16, t, sceneObjects);
    }
    
    const t = calculateMotion(timeRef.current, config.easing);
    renderScene(ctx, width, height, t, sceneObjects);
    
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    if (canvasRef.current && onCanvasReady) {
        onCanvasReady(canvasRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [config, isPlaying, sceneObjects, noiseGenerator]); // Scene objects dep ensures restart on config change

  useEffect(() => {
     const handleResize = () => {};
     window.addEventListener('resize', handleResize);
     return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <canvas 
      ref={canvasRef}
      className={`w-full h-full block transition-all duration-700 ease-in-out`}
      style={{
          filter: `blur(${config.blur * 80}px) contrast(1.1) saturate(1.2)`,
      }}
    />
  );
});

export default GradientCanvas;
