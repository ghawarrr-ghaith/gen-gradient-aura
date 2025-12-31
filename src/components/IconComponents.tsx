import React from 'react';
import {
  Settings2,
  Download,
  Shuffle,
  Play,
  Pause,
  Palette,
  Waves,
  Grid3X3,
  Wind,
  Zap,
  Maximize2,
  Droplets,
  Save,
  Trash2,
  Activity,
  Monitor,
  ChevronDown,
  RefreshCw,
  LayoutGrid,
  SlidersHorizontal,
  X
} from 'lucide-react';

export const Icons = {
  Settings: Settings2,
  Download,
  Shuffle,
  Play,
  Pause,
  Palette,
  Waves,
  Mesh: Grid3X3,
  Aurora: Wind,
  Grain: Zap,
  Fluid: Droplets,
  Fullscreen: Maximize2,
  Save,
  Trash: Trash2,
  Easing: Activity,
  Resolution: Monitor,
  Chevron: ChevronDown,
  RefreshCw: RefreshCw,
  Grid: LayoutGrid,
  Sliders: SlidersHorizontal,
  Monitor: Monitor, // Re-exporting as Monitor for consistency with Controls.tsx usage if needed, though Resolution was mapped to it previously. Controls uses Icons.Monitor
  X: X
};
