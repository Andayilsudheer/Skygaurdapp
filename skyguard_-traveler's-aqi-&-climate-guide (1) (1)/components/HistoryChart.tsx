import React, { useMemo, useState, memo } from 'react';
import { HistoricalDataPoint } from '../types';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';

interface HistoryChartProps {
  history: HistoricalDataPoint[];
}

const HistoryChart: React.FC<HistoryChartProps> = ({ history }) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Reverse history for newest-to-oldest display (matching the image: WED, TUE, MON...)
  const displayHistory = useMemo(() => [...history].reverse(), [history]);

  // Compute stats
  const stats = useMemo(() => {
    if (history.length === 0) return { meanAqi: 0, minTemp: 0, maxTemp: 0, status: 'STABLE' };
    
    const meanAqi = Math.round(history.reduce((acc, curr) => acc + curr.aqi, 0) / history.length);
    const temps = history.map(h => h.temp);
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    
    // Trend calculation based on the most recent data (which is the LAST element in the original history)
    const lastAqi = history[history.length - 1].aqi;
    const prevAvgAqi = history.slice(0, -1).reduce((acc, curr) => acc + curr.aqi, 0) / (history.length - 1 || 1);
    
    let status: 'IMPROVING' | 'WORSENING' | 'STABLE' = 'STABLE';
    if (lastAqi < prevAvgAqi - 2) status = 'IMPROVING';
    else if (lastAqi > prevAvgAqi + 2) status = 'WORSENING';

    return { meanAqi, minTemp, maxTemp, status };
  }, [history]);

  // Compute chart dimensions and scales
  const chartConfig = useMemo(() => {
    const width = 800;
    const height = 300;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const maxAqi = Math.max(...displayHistory.map(d => d.aqi), 100);
    const maxTemp = Math.max(...displayHistory.map(d => d.temp), 20);
    const minTemp = Math.min(...displayHistory.map(d => d.temp), 0);
    const tempRange = maxTemp - minTemp || 1;

    const barWidth = (chartWidth / displayHistory.length) * 0.4;
    const spacing = chartWidth / (displayHistory.length - 1 || 1);

    return { width, height, padding, chartWidth, chartHeight, maxAqi, maxTemp, minTemp, tempRange, barWidth, spacing };
  }, [displayHistory]);

  const tempPath = useMemo(() => {
    if (displayHistory.length < 2) return "";
    const points = displayHistory.map((d, i) => {
      const x = chartConfig.padding + i * chartConfig.spacing;
      const y = chartConfig.height - chartConfig.padding - ((d.temp - chartConfig.minTemp) / chartConfig.tempRange) * chartConfig.chartHeight;
      return { x, y };
    });

    return points.reduce((path, point, i, p) => {
      if (i === 0) return `M ${point.x},${point.y}`;
      const prev = p[i - 1];
      const cx = (prev.x + point.x) / 2;
      return `${path} C ${cx},${prev.y} ${cx},${point.y} ${point.x},${point.y}`;
    }, "");
  }, [displayHistory, chartConfig]);

  return (
    <div className="bg-[#0a0f1e] text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden border border-white/5">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-16">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#6366f1]"></span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Weekly Performance</span>
          </div>
          <h3 className="text-5xl font-bold tracking-tight">Atmospheric Log</h3>
        </div>

        <div className="flex items-center gap-4">
          {/* Mean AQI Card */}
          <div className="bg-[#161b2c] border border-white/5 px-8 py-5 rounded-[2rem] min-w-[160px]">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Weekly Mean</div>
            <div className="flex items-baseline space-x-1">
              <span className="text-4xl font-bold">{stats.meanAqi}</span>
              <span className="text-[10px] font-bold text-slate-500">AQI</span>
            </div>
          </div>

          {/* Range Card */}
          <div className="bg-[#161b2c] border border-white/5 px-8 py-5 rounded-[2rem] min-w-[160px]">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Range</div>
            <div className="text-4xl font-bold text-[#6366f1]">{stats.minTemp}-{stats.maxTemp}°</div>
          </div>

          {/* Status Card */}
          <div className="bg-[#161b2c] border border-white/5 px-8 py-5 rounded-[2rem] min-w-[160px]">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Status</div>
            <div className="flex items-center space-x-2">
              {stats.status === 'IMPROVING' && <TrendingDown className="w-5 h-5 text-emerald-400" />}
              {stats.status === 'WORSENING' && <TrendingUp className="w-5 h-5 text-rose-400" />}
              {stats.status === 'STABLE' && <Minus className="w-5 h-5 text-slate-400" />}
              <span className={`text-sm font-black tracking-wider ${
                stats.status === 'IMPROVING' ? 'text-emerald-400' : 
                stats.status === 'WORSENING' ? 'text-rose-400' : 'text-slate-400'
              }`}>
                {stats.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="relative w-full aspect-[8/3] min-h-[300px]">
        <svg 
          viewBox={`0 0 ${chartConfig.width} ${chartConfig.height}`} 
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          {/* Horizontal Grid Lines */}
          {[0, 0.33, 0.66, 1].map((tick) => (
            <line
              key={tick}
              x1={chartConfig.padding}
              y1={chartConfig.padding + chartConfig.chartHeight * tick}
              x2={chartConfig.width - chartConfig.padding}
              y2={chartConfig.padding + chartConfig.chartHeight * tick}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="1"
            />
          ))}

          {/* AQI Variance Bars */}
          {displayHistory.map((day, i) => {
            const barHeight = (day.aqi / chartConfig.maxAqi) * chartConfig.chartHeight * 0.6;
            const x = chartConfig.padding + i * chartConfig.spacing - chartConfig.barWidth / 2;
            const y = chartConfig.height - chartConfig.padding - barHeight;

            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={chartConfig.barWidth}
                  height={barHeight}
                  fill="#134e4a" // Dark teal/green
                  rx={16}
                  className="opacity-60"
                />
              </g>
            );
          })}

          {/* Temperature Trend Line */}
          <path
            d={tempPath}
            fill="none"
            stroke="#6366f1"
            strokeWidth="5"
            strokeLinecap="round"
            className="filter drop-shadow-[0_0_15px_rgba(99,102,241,0.8)]"
          />

          {/* Data Points */}
          {displayHistory.map((day, i) => {
            const x = chartConfig.padding + i * chartConfig.spacing;
            const y = chartConfig.height - chartConfig.padding - ((day.temp - chartConfig.minTemp) / chartConfig.tempRange) * chartConfig.chartHeight;
            return (
              <g key={i} onMouseEnter={() => setHoverIndex(i)} onMouseLeave={() => setHoverIndex(null)} className="cursor-pointer">
                <circle
                  cx={x}
                  cy={y}
                  r={7}
                  fill="white"
                  className="transition-all duration-300"
                />
                <circle
                  cx={x}
                  cy={y}
                  r={15}
                  fill="transparent"
                />
              </g>
            );
          })}
        </svg>

        {/* X-Axis Labels */}
        <div className="absolute inset-x-0 bottom-0 flex justify-between px-[40px] transform translate-y-10">
          {displayHistory.map((day, i) => (
            <span key={i} className={`text-[11px] font-bold uppercase tracking-widest transition-colors duration-300 ${hoverIndex === i ? 'text-white' : 'text-slate-600'}`}>
              {day.date}
            </span>
          ))}
        </div>

        {/* Tooltip */}
        {hoverIndex !== null && (
          <div 
            className="absolute z-50 pointer-events-none bg-[#1e293b] border border-white/10 text-white p-5 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            style={{ 
              left: `${(hoverIndex * chartConfig.spacing) + chartConfig.padding}px`,
              top: '40%',
              transform: 'translate(-50%, -100%)'
            }}
          >
            <div className="text-[10px] font-bold uppercase tracking-widest mb-2 text-slate-400">
              {displayHistory[hoverIndex].date}
            </div>
            <div className="flex items-center space-x-6">
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-500">AQI</div>
                <div className="text-2xl font-bold">{displayHistory[hoverIndex].aqi}</div>
              </div>
              <div className="w-px h-10 bg-white/10"></div>
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-500">TEMP</div>
                <div className="text-2xl font-bold">{displayHistory[hoverIndex].temp}°C</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legend Section */}
      <div className="mt-24 flex items-center justify-center space-x-16">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-1 bg-[#6366f1] rounded-full"></div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">Atmospheric Temperature Trend</span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex space-x-1.5">
            <div className="w-4 h-4 rounded-sm bg-[#134e4a]"></div>
            <div className="w-4 h-4 rounded-sm bg-[#facc15] opacity-40"></div>
            <div className="w-4 h-4 rounded-sm bg-[#ef4444] opacity-40"></div>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">AQI Intensity Variance</span>
        </div>
      </div>
    </div>
  );
};

export default memo(HistoryChart);