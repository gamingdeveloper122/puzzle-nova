import React, { useState } from 'react';
import { PlayerProfile, ShopItem } from '../types/game';
import { SHOP_ITEMS } from '../data/shop';
import { X, ShoppingBag, Coins, Sparkles, Check, Lightbulb, RotateCcw, FastForward, Palette, Moon, Flame } from 'lucide-react';

interface ShopModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onBuyItem: (item: ShopItem) => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  profile,
  onClose,
  onBuyItem,
}) => {
  const [activeTab, setActiveTab] = useState<'powerup' | 'avatar' | 'theme'>('powerup');

  const filteredItems = SHOP_ITEMS.filter((item) => item.type === activeTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden text-slate-100">
        {/* HEADER */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-pink-400" />
            <h2 className="text-xl font-black font-['Orbitron',sans-serif] tracking-wider text-white">
              COSMIC SHOP
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950 border border-amber-500/40 text-amber-300 font-bold text-xs">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              {profile.coins}
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TABS */}
        <div className="flex items-center gap-2 p-3 bg-slate-950/30 border-b border-slate-800">
          {(['powerup', 'avatar', 'theme'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'powerup' ? 'Power-ups' : tab === 'avatar' ? 'Avatars' : 'Board Themes'}
            </button>
          ))}
        </div>

        {/* SHOP ITEMS LIST */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredItems.map((item) => {
            const canAfford = profile.coins >= item.costCoins;

            return (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400 shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{item.name}</h4>
                    <p className="text-xs text-slate-400">{item.description}</p>
                  </div>
                </div>

                <button
                  onClick={() => onBuyItem(item)}
                  disabled={!canAfford}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs shadow-md transition-all ${
                    canAfford
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:scale-105 active:scale-95'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>{item.costCoins}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
