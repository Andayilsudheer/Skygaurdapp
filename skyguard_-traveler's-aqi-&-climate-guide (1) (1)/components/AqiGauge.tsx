import React from 'react';

interface AqiGaugeProps {
  value: number;
  level: string;
  sourceUrl?: string;
}

const AqiGauge: React.FC<AqiGaugeProps> = ({ value, level, sourceUrl }) => {
  const isDark = document.documentElement.classList.contains('dark');

  const getColors = (val: number) => {
    if (val <= 50) return { bg: 'bg-emerald-500', text: 'text-emerald-500', label: 'Good', light: 'bg-emerald-50 dark:bg-emerald-500/10', hex: '#10b981' };
    if (val <= 100) return { bg: 'bg-yellow-400', text: 'text-yellow-600 dark:text-yellow-400', label: 'Moderate', light: 'bg-yellow-50 dark:bg-yellow-400/10', hex: '#facc15' };
    if (val <= 150) return { bg: 'bg-orange-500', text: 'text-orange-500', label: 'Sensitive', light: 'bg-orange-50 dark:bg-orange-500/10', hex: '#f97316' };
    if (val <= 200) return { bg: 'bg-red-500', text: 'text-red-500', label: 'Unhealthy', light: 'bg-red-50 dark:bg-red-500/10', hex: '#ef4444' };
    if (val <= 300) return { bg: 'bg-purple-600', text: 'text-purple-600', label: 'Very Unhealthy', light: 'bg-purple-50 dark:bg-purple-600/10', hex: '#9333ea' };
    return { bg: 'bg-rose-900', text: 'text-rose-900 dark:text-rose-400', label: 'Hazardous', light: 'bg-rose-50 dark:bg-rose-950/20', hex: '#891336' };
  };

  const colors = getColors(value);
  const percentage = Math.min((value / 400) * 100, 100);

  return (
    <div className={`p-6 rounded-3xl ${colors.light} border border-slate-200 dark:border-slate-800 border-opacity-20 shadow-sm flex flex-col items-center justify-center transition-all duration-500 relative group/gauge`}>
      <a 
        href={sourceUrl || "https://www.aqi.in/in"} 
        target="_blank" 
        rel="noopener noreferrer"
        className="absolute top-4 right-4 text-[8px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-500 transition-colors flex items-center space-x-1"
      >
        <span>AQI.IN</span>
        <i className="fa-solid fa-arrow-up-right-from-square"></i>
      </a>

      <div className="relative w-48 h-24 overflow-hidden mb-4">
        <div className="absolute top-0 left-0 w-full h-48 rounded-full border-[16px] border-slate-200 dark:border-slate-800"></div>
        <div 
          className={`absolute top-0 left-0 w-full h-48 rounded-full border-[16px] border-transparent transition-all duration-1000`}
          style={{ 
            borderColor: 'transparent',
            borderTopColor: colors.hex,
            borderRightColor: colors.hex,
            transform: `rotate(${(-135 + (percentage * 1.8))}deg)`,
          }}
        ></div>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2 text-center">
          <span className={`text-5xl font-bold ${colors.text}`}>{value}</span>
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-1">AQI Index</span>
        </div>
      </div>
      
      <div className={`px-4 py-1.5 rounded-full ${colors.bg} text-white text-xs font-black shadow-lg transition-colors duration-300 mb-4`}>
        {level.toUpperCase()}
      </div>

      {/* Mini AQI Level Legend Bar */}
      <div className="w-full max-w-[140px] space-y-2">
        <div className="flex h-1.5 w-full rounded-full overflow-hidden opacity-60 dark:opacity-40">
          <div className="flex-1 bg-emerald-500"></div>
          <div className="flex-1 bg-yellow-400"></div>
          <div className="flex-1 bg-orange-500"></div>
          <div className="flex-1 bg-red-500"></div>
          <div className="flex-1 bg-purple-600"></div>
          <div className="flex-1 bg-rose-900"></div>
        </div>
        <div className="flex justify-between text-[7px] font-black uppercase tracking-tighter text-slate-400 dark:text-slate-500 opacity-60">
          <span>0</span>
          <span>50</span>
          <span>100</span>
          <span>150</span>
          <span>200</span>
          <span>300+</span>
        </div>
      </div>
      
      <div className="mt-4 text-[8px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest opacity-50">
        Data verified via AQI.in
      </div>
    </div>
  );
};

export default AqiGauge;