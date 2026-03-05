import React from 'react';
import { TravelAdvice } from '../types';

interface AdviceCardProps {
  advice?: TravelAdvice;
  city: string;
  loading?: boolean;
}

const AdviceCard: React.FC<AdviceCardProps> = ({ advice, city, loading }) => {
  const getTypeColorClass = (type: string) => {
    switch (type) {
      case 'Outdoor': return 'text-emerald-300';
      case 'Indoor': return 'text-amber-300';
      case 'Cultural': return 'text-sky-300';
      case 'Relaxation': return 'text-pink-300';
      default: return 'text-indigo-200';
    }
  };

  // Helper to ensure the icon has the correct 'fa-' prefix for FontAwesome
  const formatIcon = (icon: string) => {
    if (!icon) return 'fa-location-dot';
    return icon.startsWith('fa-') ? icon : `fa-${icon}`;
  };

  if (loading || !advice) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="bg-gradient-to-br from-indigo-600/50 to-blue-800/50 p-8 md:p-10 rounded-[3rem] border border-white/10 text-white relative overflow-hidden">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-white/10 rounded-2xl"></div>
            <div className="space-y-2">
              <div className="h-6 w-48 bg-white/20 rounded"></div>
              <div className="h-3 w-24 bg-white/10 rounded"></div>
            </div>
          </div>
          <div className="h-4 w-full bg-white/10 rounded mb-4"></div>
          <div className="h-4 w-3/4 bg-white/10 rounded mb-10"></div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white/5 p-6 rounded-2xl h-40 border border-white/5"></div>
            ))}
          </div>
          
          <div className="pt-8 border-t border-white/10">
            <div className="h-3 w-32 bg-white/10 rounded mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white/5 p-5 rounded-2xl h-32 border border-white/5"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-indigo-600 to-blue-800 p-8 md:p-10 rounded-[3rem] shadow-2xl shadow-indigo-500/20 text-white relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/10">
              <i className="fa-solid fa-wand-magic-sparkles text-xl text-yellow-300"></i>
            </div>
            <div>
              <h3 className="text-2xl font-black tracking-tight">Traveler's Smart Strategy</h3>
              <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mt-0.5">AI Analysis Result</p>
            </div>
          </div>

          <p className="text-indigo-50 text-lg leading-relaxed mb-10 font-medium italic border-l-4 border-yellow-400/50 pl-6">
            "{advice.travelSummary}"
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white/5 p-6 rounded-2xl backdrop-blur-sm border border-white/5 hover:bg-white/10 transition-colors">
              <h4 className="flex items-center text-[10px] font-black mb-4 text-indigo-200 uppercase tracking-[0.2em]">
                <i className="fa-solid fa-suitcase mr-2 text-yellow-400"></i> Essential Gear
              </h4>
              <ul className="space-y-3">
                {advice.essentialGear.map((item, idx) => (
                  <li key={idx} className="flex items-start text-sm font-semibold opacity-90">
                    <span className="text-yellow-400 mr-2 mt-1 text-[8px]">•</span> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white/5 p-6 rounded-2xl backdrop-blur-sm border border-white/5 hover:bg-white/10 transition-colors">
              <h4 className="flex items-center text-[10px] font-black mb-4 text-indigo-200 uppercase tracking-[0.2em]">
                <i className="fa-solid fa-shirt mr-2 text-yellow-400"></i> Recommended Attire
              </h4>
              <ul className="space-y-3">
                {advice.clothingSuggestions.map((item, idx) => (
                  <li key={idx} className="flex items-start text-sm font-semibold opacity-90">
                    <span className="text-yellow-400 mr-2 mt-1 text-[8px]">•</span> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white/5 p-6 rounded-2xl backdrop-blur-sm border border-white/5 hover:bg-white/10 transition-colors">
              <h4 className="flex items-center text-[10px] font-black mb-4 text-indigo-200 uppercase tracking-[0.2em]">
                <i className="fa-solid fa-heart-pulse mr-2 text-yellow-400"></i> Health Precautions
              </h4>
              <ul className="space-y-3">
                {advice.healthPrecautions.map((item, idx) => (
                  <li key={idx} className="flex items-start text-sm font-semibold opacity-90">
                    <span className="text-yellow-400 mr-2 mt-1 text-[8px]">•</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Integrated Destination Section */}
          <div className="pt-8 border-t border-white/10">
            <div className="flex items-center space-x-4 mb-6">
               <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-200/60 whitespace-nowrap">Where to visit today</h4>
               <div className="h-px flex-1 bg-white/10"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {advice.destinationTips.map((tip, idx) => {
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${tip.name} ${city}`)}`;
                return (
                  <a 
                    key={idx} 
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white/10 p-5 rounded-2xl border border-white/5 group hover:bg-white/20 hover:-translate-y-1 transition-all duration-500 block relative"
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <i className={`fa-solid ${formatIcon(tip.icon)} text-base ${getTypeColorClass(tip.type)}`}></i>
                      </div>
                      <span className={`text-[9px] font-black uppercase tracking-widest ${getTypeColorClass(tip.type)}`}>
                        {tip.type}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <h5 className="font-bold text-white mb-1 group-hover:text-yellow-300 transition-colors">{tip.name}</h5>
                      <i className="fa-solid fa-arrow-up-right-from-square text-[10px] text-white/40 group-hover:text-yellow-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"></i>
                    </div>
                    <p className="text-[11px] text-indigo-100/70 font-medium leading-relaxed italic">
                      {tip.reason}
                    </p>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdviceCard;