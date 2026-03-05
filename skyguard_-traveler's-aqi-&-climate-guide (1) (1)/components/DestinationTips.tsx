import React from 'react';
import { DestinationTip } from '../types';

interface DestinationTipsProps {
  tips: DestinationTip[];
}

const DestinationTips: React.FC<DestinationTipsProps> = ({ tips }) => {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Outdoor': return 'text-emerald-500 bg-emerald-500/10';
      case 'Indoor': return 'text-amber-500 bg-amber-500/10';
      case 'Cultural': return 'text-indigo-500 bg-indigo-500/10';
      case 'Relaxation': return 'text-sky-500 bg-sky-500/10';
      default: return 'text-slate-500 bg-slate-500/10';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4 mb-2">
        <div className="h-px flex-1 bg-slate-200 dark:bg-white/5"></div>
        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 dark:text-slate-500">Curated Local Destinations</h3>
        <div className="h-px flex-1 bg-slate-200 dark:bg-white/5"></div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tips.map((tip, idx) => (
          <div 
            key={idx} 
            className="group relative bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-white/50 dark:border-white/5 p-6 rounded-[2rem] hover:scale-[1.03] transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/5"
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${getTypeColor(tip.type)} group-hover:rotate-6 transition-transform duration-500`}>
              <i className={`fa-solid ${tip.icon} text-xl`}></i>
            </div>
            
            <div className="space-y-2">
              <span className={`text-[9px] font-black uppercase tracking-widest ${getTypeColor(tip.type).split(' ')[0]}`}>
                {tip.type} Recommendation
              </span>
              <h4 className="text-lg font-bold text-slate-800 dark:text-white leading-tight">{tip.name}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                {tip.reason}
              </p>
            </div>
            
            <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
               <i className="fa-solid fa-arrow-up-right-from-square text-[10px] text-slate-300"></i>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DestinationTips;