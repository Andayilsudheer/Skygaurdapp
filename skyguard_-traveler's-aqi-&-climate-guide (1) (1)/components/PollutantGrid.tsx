import React, { useState } from 'react';
import { Pollutant } from '../types';

interface PollutantCardProps {
  pollutant: Pollutant;
}

const PollutantCard: React.FC<PollutantCardProps> = ({ pollutant }) => {
  const [showInfo, setShowInfo] = useState(false);

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('good')) return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20';
    if (s.includes('fair') || s.includes('moderate')) return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20';
    if (s.includes('poor')) return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20';
    return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20';
  };

  return (
    <div 
      onClick={() => setShowInfo(!showInfo)}
      className={`p-5 rounded-2xl border transition-all duration-500 cursor-pointer flex flex-col h-full group
        ${showInfo 
          ? 'bg-indigo-50/50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-800 ring-1 ring-indigo-100 dark:ring-indigo-900/30' 
          : 'bg-slate-50/30 dark:bg-slate-800/30 border-slate-50 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'}`}
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter">{pollutant.name}</span>
        <div className="flex items-center space-x-2">
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase transition-colors duration-500 ${getStatusColor(pollutant.status)}`}>
            {pollutant.status}
          </span>
          <i className={`fa-solid fa-circle-info text-xs transition-colors duration-500 ${showInfo ? 'text-indigo-500' : 'text-slate-300 dark:text-slate-600'}`}></i>
        </div>
      </div>
      
      <div className="flex items-baseline mb-3">
        <span className="text-2xl font-bold text-slate-700 dark:text-slate-200 transition-colors duration-500">{pollutant.value}</span>
        <span className="ml-1 text-xs text-slate-400 dark:text-slate-500 transition-colors duration-500">{pollutant.unit}</span>
      </div>

      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${showInfo ? 'max-h-32 opacity-100 mt-2 border-t border-slate-100 dark:border-slate-800 pt-3' : 'max-h-0 opacity-0'}`}>
        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 italic">
          {pollutant.description}
        </p>
      </div>
      
      {!showInfo && (
        <div className="mt-auto pt-2 flex justify-end">
          <span className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-widest group-hover:text-indigo-400 transition-colors duration-500">Click for details</span>
        </div>
      )}
    </div>
  );
};

interface PollutantGridProps {
  pollutants: Pollutant[];
}

const PollutantGrid: React.FC<PollutantGridProps> = ({ pollutants }) => {
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all duration-500">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 transition-colors duration-500">Air Pollutant Breakdown</h3>
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest transition-colors duration-500">Interactive details</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pollutants.map((p, idx) => (
          <PollutantCard key={idx} pollutant={p} />
        ))}
      </div>
    </div>
  );
};

export default PollutantGrid;