import React from 'react';

export const PuzzleNovaLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const scaleClass =
    size === 'sm' ? 'scale-75' : size === 'lg' ? 'scale-110 sm:scale-125' : 'scale-100';

  return (
    <div className={`relative flex flex-col items-center justify-center select-none py-2 ${scaleClass}`}>
      {/* Outer galactic halo background glow */}
      <div className="absolute w-64 h-32 bg-gradient-to-r from-purple-600/30 via-cyan-500/30 to-amber-500/30 blur-3xl rounded-full animate-pulse pointer-events-none" />

      {/* Stylized Galactic Stellar Core & Geometric Puzzle Shards SVG */}
      <div className="relative w-28 h-28 mb-1 flex items-center justify-center">
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-[0_0_20px_rgba(34,211,238,0.5)]">
          <defs>
            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e879f9" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#9333ea" />
            </linearGradient>
            <linearGradient id="cyanGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
            <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#67e8f9" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>

          {/* Outer Orbiting Ring with Puzzle Interlocks */}
          <circle
            cx="100"
            cy="100"
            r="82"
            fill="none"
            stroke="url(#cyanGradient)"
            strokeWidth="3"
            strokeDasharray="12 6 4 6"
            className="animate-[spin_20s_linear_infinite]"
          />
          <circle
            cx="100"
            cy="100"
            r="70"
            fill="none"
            stroke="url(#purpleGradient)"
            strokeWidth="2"
            strokeDasharray="8 8"
            className="animate-[spin_15s_linear_infinite_reverse]"
            opacity="0.7"
          />

          {/* 4 Interlocking Geometric Puzzle Shards forming a Nova Quadrant */}
          {/* Top Shard (Gold) */}
          <polygon
            points="100,28 138,66 100,92 62,66"
            fill="url(#goldGradient)"
            stroke="#fef08a"
            strokeWidth="1.5"
            className="transition-transform duration-300 hover:scale-105 origin-center"
          />
          {/* Right Shard (Purple) */}
          <polygon
            points="172,100 134,138 108,100 134,62"
            fill="url(#purpleGradient)"
            stroke="#f0abfc"
            strokeWidth="1.5"
          />
          {/* Bottom Shard (Cyan) */}
          <polygon
            points="100,172 62,134 100,108 138,134"
            fill="url(#cyanGradient)"
            stroke="#a5f3fc"
            strokeWidth="1.5"
          />
          {/* Left Shard (Gold/Amber) */}
          <polygon
            points="28,100 66,62 92,100 66,138"
            fill="url(#goldGradient)"
            stroke="#fde047"
            strokeWidth="1.5"
            opacity="0.9"
          />

          {/* Central Supernova Starburst Core */}
          <circle cx="100" cy="100" r="24" fill="url(#coreGlow)" />
          <path
            d="M 100 70 L 104 96 L 130 100 L 104 104 L 100 130 L 96 104 L 70 100 L 96 96 Z"
            fill="#ffffff"
            className="animate-pulse"
          />
          <circle cx="100" cy="100" r="6" fill="#ffffff" />
        </svg>
      </div>

      {/* Stylized Typography: 'PUZZLE NOVA' */}
      <div className="relative text-center tracking-wider font-['Orbitron',sans-serif]">
        <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.2em] bg-clip-text text-transparent bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300 drop-shadow-[0_4px_12px_rgba(147,51,234,0.6)]">
          PUZZLE <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-amber-400">NOVA</span>
        </h1>
        <div className="flex items-center justify-center gap-2 mt-0.5">
          <div className="h-[1px] w-8 bg-gradient-to-r from-transparent to-cyan-400" />
          <p className="text-[10px] font-semibold tracking-[0.3em] uppercase text-cyan-300/80">
            COSMIC MATRIX PUZZLE
          </p>
          <div className="h-[1px] w-8 bg-gradient-to-l from-transparent to-cyan-400" />
        </div>
      </div>
    </div>
  );
};
