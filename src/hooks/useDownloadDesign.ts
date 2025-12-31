import { useCallback } from 'react';
import { GradientCanvasHandle } from '../components/GradientCanvas';

export const useDownloadDesign = (canvasRef: React.RefObject<GradientCanvasHandle | null>) => {
  return useCallback((width: number, height: number) => {
    if (!canvasRef.current) return;
    
    const dataUrl = canvasRef.current.exportImage(width, height);
    
    const link = document.createElement('a');
    link.download = `auragen-${Date.now()}-${width}x${height}.png`;
    link.href = dataUrl;
    link.click();
  }, [canvasRef]);
};
