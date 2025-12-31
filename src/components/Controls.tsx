import React, { useState, useEffect } from 'react';
import { Icons } from './IconComponents';
import { GeneratorConfig, AlgorithmType, EasingType } from '../types';
import { generateRandomPalette } from '../utils/colorUtils';

interface ControlsProps {
    config: GeneratorConfig;
    setConfig: React.Dispatch<React.SetStateAction<GeneratorConfig>>;
    onRandomize: () => void;
    onDownload: (width: number, height: number) => void;
    isPlaying: boolean;
    setIsPlaying: (playing: boolean) => void;
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
}

const Algorithms: { id: AlgorithmType; label: string; icon: React.ElementType }[] = [
    { id: 'mesh', label: 'Mesh Orbs', icon: Icons.Mesh },
    { id: 'waves', label: 'Neon Waves', icon: Icons.Waves },
    { id: 'aurora', label: 'Aurora', icon: Icons.Aurora },
    { id: 'grain', label: 'Grain Cloud', icon: Icons.Grain },
    { id: 'fluid', label: 'Liquid Flow', icon: Icons.Fluid },
];

const Easings: { id: EasingType; label: string }[] = [
    { id: 'linear', label: 'Linear' },
    { id: 'pulse', label: 'Pulse' },
    { id: 'elastic', label: 'Elastic' },
    { id: 'stutter', label: 'Step' },
];

const DEFAULT_PRESETS = [
    { name: 'Cotton Candy', colors: ['#ff9a9e', '#fad0c4', '#ffd1ff', '#a18cd1', '#fbc2eb'] },
    { name: 'Cyberpunk', colors: ['#2E3192', '#1BFFFF', '#D4145A', '#FBB03B', '#8E44AD'] },
    { name: 'Tropical', colors: ['#009245', '#FCEE21', '#662D8C', '#ED1E79', '#00A8C5'] },
    { name: 'Slate', colors: ['#D3CCE3', '#E9E4F0', '#2C3E50', '#4CA1AF', '#000000'] },
    { name: 'Sunset', colors: ['#FF416C', '#FF4B2B', '#FFB75E', '#ED213A', '#93291E'] },
];

interface PalettePreset {
    name: string;
    colors: string[];
}

type ResolutionMode = '1080p' | '4k' | 'custom';

interface PresetDropdownProps {
    presets: PalettePreset[];
    onSelectPreset: (preset: PalettePreset) => void;
    onDeletePreset: (index: number) => void;
    currentColors: string[];
}

const PresetDropdown: React.FC<PresetDropdownProps> = ({ presets, onSelectPreset, onDeletePreset, currentColors }) => {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = React.useRef<HTMLButtonElement>(null);
    const [dropdownPos, setDropdownPos] = useState<{ top?: number; bottom?: number; left: number; width: number; maxHeight: number } | null>(null);

    const currentPreset = presets.find(p =>
        p.colors.length === currentColors.length &&
        p.colors.every((c, i) => c === currentColors[i])
    );

    return (
        <div className="relative">
            <button
                ref={buttonRef}
                onClick={() => {
                    if (!isOpen && buttonRef.current) {
                        const rect = buttonRef.current.getBoundingClientRect();
                        const viewportHeight = window.innerHeight;
                        const spaceBelow = viewportHeight - rect.bottom - 8;
                        const spaceAbove = rect.top - 8;
                        const maxDropdownHeight = 240;

                        if (spaceBelow >= maxDropdownHeight) {
                            setDropdownPos({
                                top: rect.bottom + 8,
                                left: rect.left,
                                width: rect.width,
                                maxHeight: maxDropdownHeight
                            });
                        } else if (spaceAbove >= maxDropdownHeight) {
                            setDropdownPos({
                                bottom: viewportHeight - rect.top + 8,
                                left: rect.left,
                                width: rect.width,
                                maxHeight: maxDropdownHeight
                            });
                        } else {
                            if (spaceBelow >= spaceAbove) {
                                setDropdownPos({
                                    top: rect.bottom + 8,
                                    left: rect.left,
                                    width: rect.width,
                                    maxHeight: Math.max(120, spaceBelow - 8)
                                });
                            } else {
                                setDropdownPos({
                                    bottom: viewportHeight - rect.top + 8,
                                    left: rect.left,
                                    width: rect.width,
                                    maxHeight: Math.max(120, spaceAbove - 8)
                                });
                            }
                        }
                    }
                    setIsOpen(!isOpen);
                }}
                className="w-full flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-zinc-900/50 border border-white/10 text-white text-[10px] sm:text-xs font-medium hover:bg-zinc-900 transition-all group"
            >
                <div className="flex items-center gap-2 sm:gap-3">
                    <span className="text-zinc-500 font-bold uppercase tracking-wider text-[9px] sm:text-[10px]">Preset</span>
                    <div className="h-3 sm:h-4 w-[1px] bg-white/10"></div>
                    <span className="truncate">{currentPreset ? currentPreset.name : 'Custom'}</span>
                </div>
                <Icons.Chevron size={14} className={`text-zinc-500 group-hover:text-white transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && dropdownPos && (
                <div
                    className="fixed bg-zinc-950/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl z-[100] overflow-hidden overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2"
                    style={{
                        top: dropdownPos.top,
                        bottom: dropdownPos.bottom,
                        left: dropdownPos.left,
                        width: dropdownPos.width,
                        maxHeight: dropdownPos.maxHeight
                    }}
                >
                    {presets.map((preset, index) => (
                        <button
                            key={index}
                            onClick={() => {
                                onSelectPreset(preset);
                                setIsOpen(false);
                            }}
                            className={`group w-full text-left px-4 py-3.5 text-xs flex items-center justify-between transition-all duration-200 border-b border-white/5 last:border-0 relative overflow-hidden first:rounded-t-xl last:rounded-b-xl ${currentPreset?.name === preset.name
                                ? 'bg-gradient-to-r from-white/10 to-white/5 text-white'
                                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                }`}
                            style={{
                                animationDelay: `${index * 30}ms`
                            }}
                        >
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="flex gap-1 p-1 rounded-lg bg-black/20 ring-1 ring-white/5">
                                    {preset.colors.map((c, i) => (
                                        <div
                                            key={i}
                                            className="w-3 h-3 rounded-md ring-1 ring-black/50 transition-transform group-hover:scale-110"
                                            style={{
                                                backgroundColor: c,
                                                transitionDelay: `${i * 30}ms`
                                            }}
                                        />
                                    ))}
                                </div>
                                <span className="font-medium tracking-wide">{preset.name}</span>
                            </div>
                            {currentPreset?.name === preset.name && (
                                <>
                                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent pointer-events-none" />
                                    <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)] animate-pulse relative z-10" />
                                </>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const Controls: React.FC<ControlsProps> = ({
    config,
    setConfig,
    onRandomize,
    onDownload,
    isPlaying,
    setIsPlaying,
    isOpen,
    setIsOpen,
}) => {
    const [presets, setPresets] = useState<PalettePreset[]>(() => {
        try {
            const saved = localStorage.getItem('auragen_presets');
            return saved ? JSON.parse(saved) : DEFAULT_PRESETS;
        } catch (e) {
            return DEFAULT_PRESETS;
        }
    });
    const [newPresetName, setNewPresetName] = useState('');

    // Export Settings
    const [exportMode, setExportMode] = useState<ResolutionMode>('4k');
    const [customWidth, setCustomWidth] = useState(1920);
    const [customHeight, setCustomHeight] = useState(1080);

    useEffect(() => {
        localStorage.setItem('auragen_presets', JSON.stringify(presets));
    }, [presets]);

    const updateConfig = (key: keyof GeneratorConfig, value: any) => {
        setConfig(prev => ({ ...prev, [key]: value }));
    };

    const handleColorChange = (index: number, newColor: string) => {
        const newColors = [...config.colors];
        newColors[index] = newColor;
        updateConfig('colors', newColors);
    };

    const generateNewColors = () => {
        updateConfig('colors', generateRandomPalette());
    };

    const handleSavePreset = () => {
        if (!newPresetName.trim()) return;
        const newPreset: PalettePreset = {
            name: newPresetName.trim(),
            colors: [...config.colors]
        };
        setPresets([...presets, newPreset]);
        setNewPresetName('');
    };

    const handleDeletePreset = (index: number) => {
        const updated = [...presets];
        updated.splice(index, 1);
        setPresets(updated);
    };

    const handleExport = () => {
        let w = 1920;
        let h = 1080;
        if (exportMode === '4k') {
            w = 3840;
            h = 2160;
        } else if (exportMode === 'custom') {
            w = customWidth;
            h = customHeight;
        }
        onDownload(w, h);
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="absolute top-6 left-6 z-50 p-4 bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl text-white hover:bg-white/10 transition-all shadow-xl hover:shadow-2xl hover:scale-105 group"
            >
                <Icons.Settings size={20} className="group-hover:rotate-45 transition-transform duration-500" />
            </button>
        )
    }

    return (
        <aside className="fixed top-0 left-0 h-full w-full sm:w-96 md:w-80 bg-zinc-950/95 backdrop-blur-2xl border-r border-white/5 z-50 flex flex-col transition-all duration-300 ease-out shadow-2xl">
            {/* Header */}
            <div className="p-4 sm:p-6 border-b border-white/5 flex flex-col gap-3 sm:gap-4 bg-white/5">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <Icons.Settings size={14} className="text-white sm:w-4 sm:h-4" />
                        </div>
                        <div>
                            <h1 className="text-base sm:text-lg font-bold text-white tracking-widest uppercase">
                                Aura
                            </h1>
                            <p className="text-[8px] sm:text-[9px] text-zinc-500 font-medium tracking-[0.2em] uppercase">
                                Gradient Gen
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-1.5 sm:p-2 hover:bg-white/10 rounded-lg text-zinc-500 hover:text-white transition-colors"
                    >
                        <Icons.X size={18} className="sm:w-5 sm:h-5" />
                    </button>
                </div>

                {/* Actions Row */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-lg bg-zinc-900 border border-white/10 text-[10px] sm:text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all uppercase tracking-wider"
                    >
                        {isPlaying ? <Icons.Pause size={12} className="sm:w-3.5 sm:h-3.5" /> : <Icons.Play size={12} className="sm:w-3.5 sm:h-3.5" />}
                        {isPlaying ? 'Pause' : 'Play'}
                    </button>
                    <button
                        onClick={handleExport}
                        className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-lg bg-zinc-900 border border-white/10 text-[10px] sm:text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all uppercase tracking-wider"
                    >
                        <Icons.Download size={12} className="sm:w-3.5 sm:h-3.5" />
                        Export
                    </button>
                    <button
                        onClick={onRandomize}
                        className="flex items-center justify-center gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-lg bg-zinc-900 border border-white/10 text-[10px] sm:text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all uppercase tracking-wider"
                    >
                        <Icons.Shuffle size={12} className="sm:w-3.5 sm:h-3.5" />
                    </button>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 sm:space-y-8 custom-scrollbar">

                {/* Algorithm Selection */}
                <div className="space-y-3">
                    <SectionHeader icon={<Icons.Grid size={12} />} label="Algorithm" />
                    <div className="grid grid-cols-3 gap-2">
                        {Algorithms.map((algo) => (
                            <button
                                key={algo.id}
                                onClick={() => updateConfig('algorithm', algo.id)}
                                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-300 ${config.algorithm === algo.id
                                    ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300 shadow-[0_0_20px_-5px_rgba(99,102,241,0.3)]'
                                    : 'bg-zinc-900/50 border-white/5 text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
                                    }`}
                            >
                                <algo.icon size={22} strokeWidth={1.5} />
                                <span className="text-[10px] uppercase font-bold tracking-wider">{algo.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Colors */}
                <div className="space-y-3 sm:space-y-4">
                    <div className="flex justify-between items-center">
                        <SectionHeader icon={<Icons.Palette size={12} />} label="Palette" />
                        <button onClick={generateNewColors} className="text-xs flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 transition-colors font-medium px-2 py-1 rounded-md hover:bg-indigo-500/10">
                            <Icons.RefreshCw size={12} /> Regenerate
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                        {config.colors.map((color, idx) => (
                            <div key={idx} className="relative group w-11 h-11 rounded-full p-0.5 border border-white/10 hover:border-white/30 transition-all cursor-pointer shadow-lg hover:scale-110 duration-200">
                                <input
                                    type="color"
                                    value={color}
                                    onChange={(e) => handleColorChange(idx, e.target.value)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="w-full h-full rounded-full shadow-inner" style={{ backgroundColor: color }} />
                            </div>
                        ))}
                    </div>

                    {/* Presets Dropdown */}
                    <div className="space-y-3 pt-3 sm:pt-4 border-t border-white/5">
                        <PresetDropdown
                            presets={presets}
                            onSelectPreset={(preset) => updateConfig('colors', [...preset.colors])}
                            onDeletePreset={handleDeletePreset}
                            currentColors={config.colors}
                        />
                    </div>
                </div>

                {/* Sliders */}
                <div className="space-y-8">
                    <SectionHeader icon={<Icons.Sliders size={12} />} label="Parameters" />

                    <div className="space-y-6">
                        <ControlSlider
                            label="Complexity"
                            value={config.complexity}
                            onChange={(v) => updateConfig('complexity', v)}
                            min={0} max={1} step={0.01}
                        />
                        <ControlSlider
                            label="Speed"
                            value={config.speed}
                            onChange={(v) => updateConfig('speed', v)}
                            min={0} max={2} step={0.1}
                        />
                    </div>

                    {/* Easing Control */}
                    <div className="space-y-3 p-4 bg-zinc-900/30 rounded-xl border border-white/5">
                        <div className="flex justify-between text-xs text-zinc-400 font-medium uppercase tracking-wider">
                            <span>Motion Curve</span>
                        </div>
                        <div className="grid grid-cols-4 gap-1 p-1 bg-black/40 rounded-lg">
                            {Easings.map((easing) => (
                                <button
                                    key={easing.id}
                                    onClick={() => updateConfig('easing', easing.id)}
                                    className={`text-[10px] py-2 rounded-md font-medium transition-all ${config.easing === easing.id ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}
                                >
                                    {easing.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <ControlSlider
                            label="Scale"
                            value={config.scale}
                            onChange={(v) => updateConfig('scale', v)}
                            min={0.5} max={2.5} step={0.1}
                        />
                        <ControlSlider
                            label="Blur Strength"
                            value={config.blur}
                            onChange={(v) => updateConfig('blur', v)}
                            min={0} max={1.5} step={0.05}
                        />
                        <ControlSlider
                            label="Noise Texture"
                            value={config.noise}
                            onChange={(v) => updateConfig('noise', v)}
                            min={0} max={1} step={0.05}
                        />
                    </div>

                    {/* Algorithm Specific Sliders */}
                    {config.algorithm === 'fluid' && (
                        <div className="p-4 bg-indigo-500/5 rounded-xl space-y-5 border border-indigo-500/20 animate-in fade-in slide-in-from-top-4">
                            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider pb-2 border-b border-indigo-500/10">
                                <Icons.Fluid size={14} /> Fluid Dynamics
                            </div>
                            <ControlSlider
                                label="Viscosity"
                                value={config.viscosity}
                                onChange={(v) => updateConfig('viscosity', v)}
                                min={0} max={0.95} step={0.01}
                                theme="indigo"
                            />
                            <ControlSlider
                                label="Turbulence"
                                value={config.turbulence}
                                onChange={(v) => updateConfig('turbulence', v)}
                                min={0} max={2} step={0.05}
                                theme="indigo"
                            />
                        </div>
                    )}
                    {config.algorithm === 'grain' && (
                        <div className="p-4 bg-amber-500/5 rounded-xl space-y-5 border border-amber-500/20 animate-in fade-in slide-in-from-top-4">
                            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider pb-2 border-b border-amber-500/10">
                                <Icons.Grain size={14} /> Particle System
                            </div>
                            <ControlSlider
                                label="Scatter Amount"
                                value={config.scatter}
                                onChange={(v) => updateConfig('scatter', v)}
                                min={0} max={1} step={0.05}
                                theme="amber"
                            />
                        </div>
                    )}
                    {(config.algorithm === 'waves' || config.algorithm === 'aurora') && (
                        <div className="p-4 bg-cyan-500/5 rounded-xl space-y-5 border border-cyan-500/20 animate-in fade-in slide-in-from-top-4">
                            <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold uppercase tracking-wider pb-2 border-b border-cyan-500/10">
                                <Icons.Waves size={14} /> Wave Properties
                            </div>
                            <ControlSlider
                                label="Frequency"
                                value={config.frequency}
                                onChange={(v) => updateConfig('frequency', v)}
                                min={0.1} max={2} step={0.1}
                                theme="cyan"
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-6 border-t border-white/5 bg-zinc-950/50 backdrop-blur-sm">
                <div className="text-[9px] sm:text-[10px] text-zinc-600 font-mono text-center uppercase tracking-widest">
                    Algorithmic Gradient Synthesis
                </div>
            </div>
        </aside>
    );
};

// Helper Subcomponent for Sliders
const ControlSlider: React.FC<{
    label: string;
    value: number;
    onChange: (val: number) => void;
    min: number;
    max: number;
    step: number;
    theme?: 'default' | 'indigo' | 'cyan' | 'amber';
}> = ({ label, value, onChange, min, max, step, theme = 'default' }) => {

    // Normalize value for gradient visualization
    const percentage = ((value - min) / (max - min)) * 100;

    let activeColorClass = 'bg-white';
    if (theme === 'indigo') activeColorClass = 'bg-indigo-400';
    if (theme === 'cyan') activeColorClass = 'bg-cyan-400';
    if (theme === 'amber') activeColorClass = 'bg-amber-400';

    return (
        <div className="space-y-2.5 group">
            <div className="flex justify-between text-xs font-medium text-zinc-500 group-hover:text-zinc-300 transition-colors">
                <span>{label}</span>
                <span className="font-mono opacity-70">{value.toFixed(2)}</span>
            </div>
            <div className="relative h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div
                    className={`absolute h-full left-0 top-0 transition-all duration-75 ${activeColorClass} opacity-80 group-hover:opacity-100`}
                    style={{ width: `${percentage}%` }}
                />
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={(e) => onChange(parseFloat(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
            </div>
        </div>
    );
};

const SectionHeader: React.FC<{ icon: React.ReactNode, label: string }> = ({ icon, label }) => (
    <div className="flex items-center gap-2 text-zinc-500 text-xs font-heavy uppercase tracking-widest pl-1">
        {icon}
        <span className="font-bold">{label}</span>
    </div>
);

export default Controls;
