import React from 'react';
import {
  Settings,
  Volume2,
  VolumeX,
  Bell,
  Sliders,
  ShieldCheck,
  Moon,
  Sun,
  MapPin,
  X,
  Check,
  Zap
} from 'lucide-react';
import { playAlertChime } from '../utils/audioAlerts';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  onToggleSound: (enabled: boolean) => void;
  chimeVolume: number;
  onChangeVolume: (vol: number) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  highUrgencyOnly: boolean;
  onToggleHighUrgencyOnly: (val: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  soundEnabled,
  onToggleSound,
  chimeVolume,
  onChangeVolume,
  isDark,
  onToggleTheme,
  highUrgencyOnly,
  onToggleHighUrgencyOnly
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl p-6 text-zinc-100 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-white uppercase tracking-widest">
                System Preferences & Audio Settings
              </h3>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Customize alert sounds, notifications, and campus parameters
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Audio Alerts Section */}
        <div className="space-y-4">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest flex items-center justify-between">
            <span>Audible Campus Chime Alerts</span>
            <span className="font-mono text-zinc-400">WEB AUDIO SYNTH</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-4">
            
            {/* Enable/Mute Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-400">
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Smart Alert Chimes</div>
                  <div className="text-[10px] text-zinc-500">Play tone when critical alerts arrive</div>
                </div>
              </div>

              <button
                onClick={() => {
                  const next = !soundEnabled;
                  onToggleSound(next);
                  if (next) playAlertChime('high', chimeVolume);
                }}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                  soundEnabled ? 'bg-white' : 'bg-zinc-800'
                }`}
              >
                <div className={`w-5 h-5 rounded-full transition-transform ${
                  soundEnabled ? 'translate-x-6 bg-black' : 'translate-x-0 bg-zinc-400'
                }`} />
              </button>
            </div>

            {/* Chime Volume Slider */}
            {soundEnabled && (
              <div className="space-y-2 pt-2 border-t border-zinc-800/60">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-400 text-[11px]">Chime Volume Level</span>
                  <span className="font-mono font-bold text-white">{Math.round(chimeVolume * 100)}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0.1}
                    max={1.0}
                    step={0.05}
                    value={chimeVolume}
                    onChange={(e) => onChangeVolume(Number(e.target.value))}
                    className="w-full accent-white bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
                  />
                  <button
                    onClick={() => playAlertChime('high', chimeVolume)}
                    className="px-2.5 py-1 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800 text-[10px] font-mono shrink-0 flex items-center gap-1"
                  >
                    <Zap className="w-3 h-3 text-amber-400" /> Test
                  </button>
                </div>
              </div>
            )}

            {/* Filter high urgency only */}
            <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60">
              <div>
                <div className="text-xs font-semibold text-white">Urgent Alerts Only</div>
                <div className="text-[10px] text-zinc-500">Only trigger chime for room changes & attendance risks</div>
              </div>

              <button
                onClick={() => onToggleHighUrgencyOnly(!highUrgencyOnly)}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                  highUrgencyOnly ? 'bg-white' : 'bg-zinc-800'
                }`}
              >
                <div className={`w-5 h-5 rounded-full transition-transform ${
                  highUrgencyOnly ? 'translate-x-6 bg-black' : 'translate-x-0 bg-zinc-400'
                }`} />
              </button>
            </div>

          </div>
        </div>

        {/* Theme & Display Section */}
        <div className="space-y-3">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">
            Visual & Display Theme
          </div>

          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200">
                {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
              </div>
              <div>
                <div className="text-xs font-bold text-white">High Contrast Dark Mode</div>
                <div className="text-[10px] text-zinc-500">Futuristic OLED black workspace</div>
              </div>
            </div>

            <button
              onClick={onToggleTheme}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                isDark ? 'bg-white' : 'bg-zinc-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full transition-transform ${
                isDark ? 'translate-x-6 bg-black' : 'translate-x-0 bg-zinc-400'
              }`} />
            </button>
          </div>
        </div>

        {/* Footer */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight hover:bg-zinc-200 transition-colors shadow-md"
        >
          Save & Apply Preferences
        </button>

      </div>
    </div>
  );
};
