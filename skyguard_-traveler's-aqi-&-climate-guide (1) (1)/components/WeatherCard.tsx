
import React from 'react';
import { WeatherInfo } from '../types';

interface WeatherCardProps {
  weather: WeatherInfo;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ weather }) => {
  const getUvRisk = (uv: number) => {
    if (uv <= 2) return 'Low';
    if (uv <= 5) return 'Moderate';
    if (uv <= 7) return 'High';
    if (uv <= 10) return 'Very High';
    return 'Extreme';
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 h-full transition-colors duration-300">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Local Climate</h3>
        <span className="text-3xl font-light text-slate-600 dark:text-slate-400">{weather.temp}°C</span>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center space-x-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <i className="fa-solid fa-droplet"></i>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Humidity</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{weather.humidity}%</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
          <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
            <i className="fa-solid fa-sun"></i>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">UV Index</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{weather.uvIndex} ({getUvRisk(weather.uvIndex)})</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
          <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <i className="fa-solid fa-eye"></i>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Visibility</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{weather.visibility}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
          <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-600 dark:text-teal-400">
            <i className="fa-solid fa-wind"></i>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Condition</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">{weather.condition}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherCard;
