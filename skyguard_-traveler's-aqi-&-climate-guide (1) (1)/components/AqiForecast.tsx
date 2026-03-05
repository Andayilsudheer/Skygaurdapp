import React from 'react';
import { AqiForecastPoint } from '../types';

interface AqiForecastProps {
  forecast: AqiForecastPoint[];
}

const AqiForecast: React.FC<AqiForecastProps> = ({ forecast }) => {
  const getPeriodStyle = (time: string) => {
    switch (time) {
      case 'Morning':
        return {
          container: 'bg-[#FFD96A] text-[#9A7D2C]',
          badge: 'bg-[#9A7D2C]/10 text-[#9A7D2C]',
          statusBadge: 'bg-[#9A7D2C]/10',
          icon: 'fa-coffee'
        };
      case 'Afternoon':
        return {
          container: 'bg-[#5AC8FA] text-[#2C6E9A]',
          badge: 'bg-[#2C6E9A]/10 text-[#2C6E9A]',
          statusBadge: 'bg-[#2C6E9A]/10',
          icon: 'fa-sun'
        };
      case 'Evening':
        return {
          container: 'bg-[#9584FF] text-[#E0E0FF]',
          badge: 'bg-[#E0E0FF]/20 text-[#E0E0FF]',
          statusBadge: 'bg-[#E0E0FF]/20',
          icon: 'fa-cloud-moon'
        };
      case 'Night':
        return {
          container: 'bg-[#2D3440] dark:bg-[#1E293B] text-[#E2E8F0]',
          badge: 'bg-white/5 text-[#E2E8F0]',
          statusBadge: 'bg-white/5',
          icon: 'fa-moon'
        };
      default:
        return {
          container: 'bg-slate-200 text-slate-600',
          badge: 'bg-slate-300',
          statusBadge: 'bg-slate-300',
          icon: 'fa-clock'
        };
    }
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {forecast.map((point, idx) => {
          const style = getPeriodStyle(point.time);
          return (
            <div 
              key={idx} 
              className={`${style.container} p-4 rounded-[1.5rem] flex flex-col justify-between h-[150px] shadow-md transition-all hover:scale-[1.05] duration-300 border border-black/5 dark:border-white/5`}
            >
              {/* Header: Period & Icon */}
              <div className="flex justify-between items-start">
                <span className="text-[8px] font-black uppercase tracking-widest opacity-80">{point.time}</span>
                <i className={`fa-solid ${style.icon} text-[10px] opacity-70`}></i>
              </div>

              {/* Center: AQI Value & Status */}
              <div className="flex flex-col items-center justify-center py-1">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black tracking-tighter leading-none">{point.value}</span>
                  <span className="text-[7px] font-bold uppercase opacity-60">AQI</span>
                </div>
                <div className={`${style.statusBadge} mt-1.5 px-2 py-0.5 rounded-full text-[6px] font-black uppercase tracking-tighter text-center whitespace-nowrap`}>
                  {point.level}
                </div>
              </div>

              {/* Footer: Temp & Condition */}
              <div className="flex justify-between items-end border-t border-black/5 pt-2">
                <div className="flex items-center gap-1">
                  <i className="fa-solid fa-temperature-three-quarters text-[8px] opacity-60"></i>
                  <span className="text-[11px] font-black">{point.temp}°</span>
                </div>
                <span className="text-[8px] font-bold opacity-60 truncate max-w-[45px] text-right">
                  {point.condition}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AqiForecast;