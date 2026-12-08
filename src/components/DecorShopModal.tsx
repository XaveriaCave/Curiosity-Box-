import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { useCampus } from '../context/CampusContext';
import {
  ShoppingBag,
  X,
  Coins,
  Check,
  Sparkles,
  Lock,
  Layers,
  Trees,
  Coffee,
  Droplets,
  Server,
} from 'lucide-react';

export const DecorShopModal: React.FC = () => {
  const { decorItems, user, unlockDecorItem, toggleEquipDecorItem, setActiveModal } = useCampus();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [purchaseNotice, setPurchaseNotice] = useState<string | null>(null);

  const getDecorIcon = (iconName: string) => {
    switch (iconName) {
      case 'Layers':
        return <Layers className="w-6 h-6 text-amber-400" />;
      case 'Trees':
        return <Trees className="w-6 h-6 text-emerald-400" />;
      case 'Coffee':
        return <Coffee className="w-6 h-6 text-orange-400" />;
      case 'Droplets':
        return <Droplets className="w-6 h-6 text-cyan-400" />;
      case 'Server':
        return <Server className="w-6 h-6 text-teal-400" />;
      default:
        return <Sparkles className="w-6 h-6 text-emerald-400" />;
    }
  };

  const handleUnlock = (id: string, name: string) => {
    const success = unlockDecorItem(id);
    if (success) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#00D2B4', '#fbbf24', '#38bdf8'],
        });
      } catch {
        // ignore
      }
      setPurchaseNotice(`Unlocked and placed "${name}" in My Room!`);
      setTimeout(() => setPurchaseNotice(null), 3000);
    } else {
      setPurchaseNotice('Not enough coins! Pass AI quizzes or read lessons to earn coins.');
      setTimeout(() => setPurchaseNotice(null), 3000);
    }
  };

  const filteredItems = decorItems.filter(
    (item) => selectedCategory === 'all' || item.category === selectedCategory
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-800 bg-slate-900/90 z-20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                My Room Decor Shop
              </h2>
              <p className="text-xs text-slate-400">
                5 curated 3D items unlocked with Curiousity Box.io coins
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-950/70 border border-amber-500/40 text-amber-300 font-extrabold text-xs sm:text-sm shadow-md">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>{user.coins} Coins</span>
            </div>

            <button
              onClick={() => setActiveModal('none')}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notice Banner */}
        {purchaseNotice && (
          <div className="px-6 py-2 bg-emerald-950/80 border-b border-emerald-800 text-xs text-emerald-200 flex items-center justify-between">
            <span>{purchaseNotice}</span>
            <button onClick={() => setPurchaseNotice(null)} className="text-slate-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-800 bg-slate-950/40 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-slate-500 font-medium shrink-0">Category:</span>
          {['all', 'plant', 'appliance', 'furniture', 'accessory'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg capitalize font-medium transition shrink-0 ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Items Grid */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {filteredItems.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-8">No items in this category.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map((item) => {
                const isEquipped = Boolean(user.equippedItems[item.id]);
                const canAfford = user.coins >= item.price;

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition-all duration-200 ${
                      item.unlocked
                        ? isEquipped
                          ? 'border-emerald-500/80 bg-emerald-950/20 shadow-lg'
                          : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                        : 'border-slate-800/80 bg-slate-950/30 hover:border-slate-700/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 shadow-inner">
                          {getDecorIcon(item.icon)}
                        </div>
                        <span className="text-[10px] uppercase font-semibold text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded-md border border-slate-800">
                          {item.category}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-100">{item.name}</h3>
                      <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-800/80">
                      {item.unlocked ? (
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Unlocked
                          </span>

                          <button
                            onClick={() => toggleEquipDecorItem(item.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                              isEquipped
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            }`}
                          >
                            {isEquipped ? 'Placed in Room' : 'Place in Room'}
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 text-amber-400 font-bold text-xs">
                            <Coins className="w-3.5 h-3.5" />
                            <span>{item.price}</span>
                          </div>

                          <button
                            onClick={() => handleUnlock(item.id, item.name)}
                            disabled={!canAfford}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                              canAfford
                                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md active:scale-95'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Lock className="w-3 h-3" />
                            <span>Unlock</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3 border-t border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>Placed items are saved automatically to your profile in My Room.</span>
          <button
            onClick={() => setActiveModal('none')}
            className="w-full sm:w-auto px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
