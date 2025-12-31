import React, { useState, useRef, useCallback } from 'react';
import GradientCanvas, { GradientCanvasHandle } from './components/GradientCanvas';
import Controls from './components/Controls';
import { GeneratorConfig } from './types';
import { DEFAULT_CONFIG, ALGORITHMS, EASINGS } from './constants';
import { generateRandomPalette } from './utils/colorUtils';
import { useDownloadDesign } from './hooks/useDownloadDesign';

const App: React.FC = () => {
  const [config, setConfig] = useState<GeneratorConfig>(DEFAULT_CONFIG);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const canvasRef = useRef<GradientCanvasHandle>(null);

  const handleRandomize = useCallback(() => {
    const randomAlgo = ALGORITHMS[Math.floor(Math.random() * ALGORITHMS.length)];
    const randomEasing = EASINGS[Math.floor(Math.random() * EASINGS.length)];

    setConfig({
      ...config,
      colors: generateRandomPalette(),
      seed: Math.random() * 10000,
      complexity: 0.3 + Math.random() * 0.7,
      scale: 0.8 + Math.random() * 0.8,
      speed: 0.2 + Math.random() * 0.8,
      algorithm: randomAlgo as any,
      viscosity: Math.random() * 0.8,
      turbulence: 0.2 + Math.random() * 1.5,
      frequency: 0.2 + Math.random() * 0.8,
      scatter: Math.random() * 1.0,
      easing: randomEasing as any,
    });
  }, [config]);

  const handleDownload = useDownloadDesign(canvasRef);

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden flex font-sans">
      {/* Global Noise Overlay */}
      <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>

      {/* Sidebar Controls */}
      <Controls
        config={config}
        setConfig={setConfig}
        onRandomize={handleRandomize}
        onDownload={() => handleDownload(1920, 1080)}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      {/* Main Canvas Area */}
      <main className="flex-1 relative h-full w-full">
        <GradientCanvas
          ref={canvasRef}
          config={config}
          isPlaying={isPlaying}
        />

        {/* Vignette Overlay */}
        <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.6)] z-10"></div>

        {/* Simple Watermark/Overlay if UI is hidden */}
        {!isSidebarOpen && (
          <div className="absolute bottom-8 right-8 text-white/20 font-bold text-xl select-none pointer-events-none">
            AuraGen
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
