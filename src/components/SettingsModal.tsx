import React from 'react';
import { PlayerProfile } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { X, Settings, Volume2, VolumeX, Moon, Sun, RotateCcw, HelpCircle } from 'lucide-react';

interface SettingsModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onUpdateSettings: (sfx: number, bgm: number, darkTheme: boolean) => void;
  onResetProgress: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  profile,
  onClose,
  onUpdateSettings,
  onResetProgress,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden text-slate-100 p-5">
        {/* HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-300" />
            <h2 className="text-xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
              SETTINGS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AUDIO SLIDERS */}
        <div className="space-y-4 my-5">
          {/* SFX Volume */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="text-slate-300">Sound Effects (SFX)</span>
              <span className="text-cyan-400">{Math.floor(profile.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={profile.sfxVolume}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onUpdateSettings(val, profile.bgmVolume, profile.darkTheme);
                soundEngine.setVolumes(val, profile.bgmVolume);
              }}
              className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* BGM Volume */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="text-slate-300">Cosmic Music (BGM)</span>
              <span className="text-cyan-400">{Math.floor(profile.bgmVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={profile.bgmVolume}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onUpdateSettings(profile.sfxVolume, val, profile.darkTheme);
                soundEngine.setVolumes(profile.sfxVolume, val);
                if (val > 0) soundEngine.startBgm();
                else soundEngine.stopBgm();
              }}
              className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* RESET PROGRESS */}
        <div className="pt-2 border-t border-slate-800">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all progress? This action cannot be undone.')) {
                onResetProgress();
                onClose();
              }
            }}
            className="w-full py-3 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30 font-bold text-xs hover:bg-red-600/30 transition-colors"
          >
            Reset All Game Progress
          </button>
        </div>
      </div>
    </div>
  );
};
