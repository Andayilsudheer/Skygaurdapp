
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchCoreEnvironment, fetchTravelAdvice, getReverseGeocode, getCitySuggestions, generateLandmarkDoodle } from './services/geminiService';
import { CityEnvironment } from './types';
import AqiGauge from './components/AqiGauge';
import WeatherCard from './components/WeatherCard';
import AdviceCard from './components/AdviceCard';
import PollutantGrid from './components/PollutantGrid';
import AqiForecast from './components/AqiForecast';
import HistoryChart from './components/HistoryChart';

// Declaration for the AI Studio key selection API
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    // Added 'readonly' to ensure identical modifiers with system-provided definitions
    readonly aistudio: AIStudio;
  }
}

const SkyToggle: React.FC<{ isDarkMode: boolean; onToggle: () => void }> = ({ isDarkMode, onToggle }) => {
  return (
    <div className="sky-toggle" onClick={onToggle}>
      <div className="sky-toggle-orb"></div>
      <div className="sky-elements">
        <div className="star"></div>
        <div className="star"></div>
        <div className="star"></div>
        <div className="star"></div>
      </div>
      <div className={`absolute inset-0 transition-opacity duration-1000 ${isDarkMode ? 'opacity-0' : 'opacity-100'} bg-gradient-to-r from-orange-100/20 to-transparent pointer-events-none`}></div>
    </div>
  );
};

const AtmosLoader: React.FC = () => {
  const [statusIdx, setStatusIdx] = useState(0);
  const statuses = [
    "Scanning Particulate Matter...",
    "Calibrating Thermal Sensors...",
    "Querying Atmospheric Satellites...",
    "Analyzing Traveler Gear Strategy...",
    "Finalizing Environment Report..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIdx((prev) => (prev + 1) % statuses.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center px-6">
      <div className="relative w-48 h-48 mb-12">
        {/* Background Clouds */}
        <div className="absolute top-4 left-0 text-slate-200 dark:text-slate-800 animate-drift" style={{ animationDelay: '0s' }}>
          <i className="fa-solid fa-cloud text-4xl"></i>
        </div>
        <div className="absolute top-20 right-4 text-slate-200 dark:text-slate-800 animate-drift" style={{ animationDelay: '1s' }}>
          <i className="fa-solid fa-cloud text-5xl"></i>
        </div>
        <div className="absolute bottom-8 left-12 text-slate-200 dark:text-slate-800 animate-drift" style={{ animationDelay: '2s' }}>
          <i className="fa-solid fa-cloud text-3xl"></i>
        </div>

        {/* Scan Ring */}
        <div className="absolute inset-0 border-[1px] border-indigo-600/10 dark:border-indigo-400/10 rounded-full animate-rotate-slow"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-32 h-32 bg-indigo-600/5 dark:bg-indigo-400/5 rounded-full animate-pulse-scan"></div>
        </div>

        {/* Logo Icon */}
        <div className="absolute inset-0 flex items-center justify-center animate-soar">
           <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-3xl shadow-xl flex items-center justify-center overflow-hidden border border-slate-100 dark:border-white/5">
             <img 
               src="https://picsum.photos/seed/skyguard-leaf-v2/256/256" 
               alt="Leaf Logo" 
               className="w-full h-full object-cover"
               referrerPolicy="no-referrer"
             />
           </div>
        </div>
      </div>

      <div className="space-y-4 max-w-sm">
        <h2 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">SkyGuard Atmos-Scan</h2>
        <div className="flex items-center justify-center space-x-3">
          <div className="flex space-x-1">
            <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
            <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
            <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px] min-h-[1.5em] transition-all duration-1000">
            {statuses[statusIdx]}
          </p>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [data, setData] = useState<CityEnvironment | null>(null);
  const [doodleUrl, setDoodleUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [error, setError] = useState<{ message: string; isQuota: boolean } | null>(null);
  const [activeView, setActiveView] = useState<'realtime' | 'history'>('realtime');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  const handleSearch = async (location: string) => {
    if (!location.trim()) return;
    setLoading(true);
    setLoadingAdvice(false);
    setError(null);
    setShowSuggestions(false);
    setDoodleUrl(null);
    try {
      // Stage 1: Load Core Environment (AQI, Weather, History)
      const coreResult = await fetchCoreEnvironment(location);
      setData({ ...coreResult, advice: undefined });
      setLoading(false); // Core data loaded, show it!
      setSearchQuery('');
      setActiveView('realtime');
      
      if (coreResult.landmark) {
        generateLandmarkDoodle(coreResult.landmark, coreResult.city).then(url => {
          setDoodleUrl(url);
        });
      }

      // Stage 2: Load Travel Advice
      setLoadingAdvice(true);
      const { advice: adviceResult, sources: adviceSources } = await fetchTravelAdvice(coreResult.city, coreResult.aqi.aqiValue, coreResult.weather.condition);
      setData(prev => {
        if (!prev) return null;
        
        // Merge unique sources
        const allSources = [...prev.sources];
        adviceSources.forEach(as => {
          if (!allSources.find(s => s.uri === as.uri)) {
            allSources.push(as);
          }
        });

        return { ...prev, advice: adviceResult, sources: allSources };
      });
      setLoadingAdvice(false);

    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes("Requested entity was not found")) {
        handleOpenSelectKey();
        return;
      }
      const isQuota = err?.status === 429 || err?.message?.includes('quota') || err?.message?.includes('RESOURCE_EXHAUSTED');
      setError({
        message: isQuota 
          ? "The shared API quota has been exhausted. To continue using SkyGuard without limits, please connect your own paid API key."
          : "We couldn't retrieve environmental data for that location. Please try another city.",
        isQuota
      });
      setLoading(false);
      setLoadingAdvice(false);
    }
  };

  const handleOpenSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      setError(null);
      if (data) handleSearch(data.city);
    } catch (err) {
      console.error("Failed to open key selector", err);
    }
  };

  const triggerGeolocation = useCallback(() => {
    if ("geolocation" in navigator) {
      setGeoLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const cityName = await getReverseGeocode(position.coords.latitude, position.coords.longitude);
            handleSearch(cityName);
          } catch (err) {
            setError({ message: "Failed to determine city name from your location.", isQuota: false });
          } finally {
            setGeoLoading(false);
          }
        },
        (err) => {
          setError({ message: "Location access denied or unavailable.", isQuota: false });
          setGeoLoading(false);
        }
      );
    } else {
      setError({ message: "Geolocation is not supported by your browser.", isQuota: false });
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length >= 2 && showSuggestions) {
        setSuggestLoading(true);
        const results = await getCitySuggestions(searchQuery);
        setSuggestions(results.slice(0, 5));
        setSuggestLoading(false);
      } else {
        setSuggestions([]);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [searchQuery, showSuggestions]);

  useEffect(() => {
    triggerGeolocation();
  }, [triggerGeolocation]);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowSuggestions(true);
    setSelectedIndex(-1);
  };

  const onSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    handleSearch(suggestion);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        onSuggestionClick(suggestions[selectedIndex]);
      } else {
        handleSearch(searchQuery);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === query.toLowerCase() ? (
            <span key={i} className="text-indigo-600 dark:text-indigo-400 font-black">{part}</span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 pb-20 overflow-x-hidden">
      <nav className="sticky top-0 z-50 bg-white/20 dark:bg-slate-900/20 backdrop-blur-2xl border-b border-white/20 dark:border-white/5 px-4 py-6 mb-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex items-center justify-between md:justify-start md:space-x-10">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-[1.25rem] flex items-center justify-center shadow-2xl shadow-indigo-500/20 hover:rotate-6 transition-all duration-500 overflow-hidden border border-slate-100 dark:border-white/5">
                <img 
                  src="https://picsum.photos/seed/skyguard-leaf-v2/128/128" 
                  alt="SkyGuard Logo" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tighter text-slate-900 dark:text-white leading-none">SkyGuard</h1>
                <p className="text-[9px] text-indigo-500 dark:text-indigo-400 font-bold uppercase tracking-[0.3em] mt-1 opacity-70">Travel Intelligence</p>
              </div>
            </div>
            <SkyToggle isDarkMode={isDarkMode} onToggle={toggleDarkMode} />
          </div>

          <div className="relative flex-1 max-w-xl flex items-center gap-4" ref={searchContainerRef}>
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Find City, Country..."
                className="w-full pl-14 pr-14 py-4.5 bg-white/40 dark:bg-slate-800/40 border border-white/40 dark:border-white/5 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500/30 text-slate-800 dark:text-slate-100 transition-all backdrop-blur-md font-semibold"
                value={searchQuery}
                onChange={onInputChange}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={handleKeyDown}
              />
              <i className="fa-solid fa-magnifying-glass absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 transition-colors"></i>
              <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center">
                {suggestLoading && (
                  <div className="text-indigo-600 dark:text-indigo-400 animate-soar">
                    <i className="fa-solid fa-paper-plane text-lg"></i>
                  </div>
                )}
              </div>
            </div>

            <button 
              onClick={triggerGeolocation}
              disabled={geoLoading}
              className="p-4.5 bg-white/40 dark:bg-slate-800/40 border border-white/40 dark:border-white/5 text-slate-600 dark:text-indigo-400 rounded-[1.5rem] hover:bg-white dark:hover:bg-slate-700 shadow-sm disabled:opacity-50 active:scale-90 transition-all backdrop-blur-md"
              title="Current Location"
            >
              <i className={`fa-solid ${geoLoading ? 'fa-spinner fa-spin' : 'fa-location-dot'} text-lg`}></i>
            </button>

            {showSuggestions && searchQuery.length >= 2 && (
              <div className="absolute top-full left-0 right-0 mt-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur-3xl border border-white/20 dark:border-white/5 rounded-[2rem] shadow-2xl overflow-hidden z-[60] animate-in fade-in slide-in-from-top-4 duration-500">
                {suggestLoading ? (
                  <div className="px-8 py-6 flex items-center space-x-4 text-slate-400">
                    <i className="fa-solid fa-circle-notch fa-spin"></i>
                    <span className="text-xs font-bold uppercase tracking-widest">Scanning Cities...</span>
                  </div>
                ) : suggestions.length > 0 ? (
                  <ul className="py-2">
                    {suggestions.map((suggestion, idx) => (
                      <li key={idx}>
                        <button
                          onClick={() => onSuggestionClick(suggestion)}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={`w-full text-left px-8 py-4.5 flex items-center space-x-5 group transition-all ${selectedIndex === idx ? 'bg-indigo-50 dark:bg-indigo-900/30' : 'hover:bg-indigo-50 dark:hover:bg-indigo-900/20'}`}
                        >
                          <i className={`fa-solid fa-location-arrow transition-all duration-500 ${selectedIndex === idx ? 'text-indigo-500 -rotate-12' : 'text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 group-hover:-rotate-12'}`}></i>
                          <span className={`text-sm font-semibold transition-colors ${selectedIndex === idx ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                            {highlightMatch(suggestion, searchQuery)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-8 py-6 flex items-center space-x-4 text-slate-400">
                    <i className="fa-solid fa-map-pin"></i>
                    <span className="text-xs font-bold uppercase tracking-widest">No matching cities found</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6">
        {loading ? (
          <AtmosLoader />
        ) : error ? (
          <div className={`bg-white/40 dark:bg-opacity-10 backdrop-blur-md border ${error.isQuota ? 'border-amber-200 dark:border-amber-900/30' : 'border-rose-200/50 dark:border-rose-900/30'} p-16 rounded-[3rem] text-center max-w-2xl mx-auto mt-16 animate-in fade-in zoom-in-95 duration-500 shadow-2xl shadow-black/5`}>
            <div className={`w-24 h-24 ${error.isQuota ? 'bg-amber-50 dark:bg-amber-900/20' : 'bg-rose-50 dark:bg-rose-900/20'} rounded-full flex items-center justify-center mx-auto mb-8`}>
               <i className={`fa-solid ${error.isQuota ? 'fa-bolt text-amber-500' : 'fa-triangle-exclamation text-rose-500'} text-5xl`}></i>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">{error.isQuota ? 'Atmospheric Limit Reached' : 'Search Unsuccessful'}</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-4 leading-relaxed font-medium">{error.message}</p>
            
            <div className="flex flex-col gap-4 mt-10">
              {error.isQuota ? (
                <>
                  <button 
                    onClick={handleOpenSelectKey}
                    className="bg-indigo-600 text-white px-12 py-4.5 rounded-[1.5rem] font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-indigo-500/20"
                  >
                    Connect Your API Key
                  </button>
                  <a 
                    href="https://ai.google.dev/gemini-api/docs/billing" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-500 transition-colors"
                  >
                    Learn about billing & project limits <i className="fa-solid fa-arrow-up-right-from-square ml-1"></i>
                  </a>
                </>
              ) : (
                <button 
                  onClick={triggerGeolocation}
                  className="bg-indigo-600 text-white px-12 py-4.5 rounded-[1.5rem] font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-indigo-500/20"
                >
                  Try Localized Search
                </button>
              )}
            </div>
          </div>
        ) : data ? (
          <div className="space-y-16 animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-out">
            <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-10 pb-12 border-b border-slate-200/50 dark:border-white/5 overflow-visible">
              {doodleUrl && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[180%] opacity-[0.08] dark:opacity-[0.12] pointer-events-none select-none z-0 transition-opacity duration-1000 mix-blend-multiply dark:mix-blend-screen animate-in fade-in scale-in-95">
                  <img src={doodleUrl} alt={data.landmark} className="w-full h-full object-contain dark:invert" />
                </div>
              )}
              <div className="space-y-4 relative z-10">
                <div className="inline-flex items-center space-x-3 bg-white/40 dark:bg-white/5 px-5 py-2 rounded-full font-black text-[10px] uppercase tracking-[0.2em] border border-white/50 dark:border-white/5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>{data.country}</span>
                </div>
                <h2 className="text-6xl md:text-8xl font-black text-slate-900 dark:text-white tracking-tighter leading-tight">{data.city}</h2>
                <div className="flex items-center space-x-2 text-indigo-500 dark:text-indigo-400 font-bold text-xs uppercase tracking-widest opacity-80">
                  <i className="fa-solid fa-landmark"></i>
                  <span>Home of the {data.landmark}</span>
                </div>
              </div>

              {/* View Switcher */}
              <div className="relative z-10 p-1.5 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/40 dark:border-white/5 rounded-2xl inline-flex shadow-sm">
                <button 
                  onClick={() => setActiveView('realtime')}
                  className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeView === 'realtime' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  Live Intel
                </button>
                <button 
                  onClick={() => setActiveView('history')}
                  className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeView === 'history' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  Past 7 Days
                </button>
              </div>
            </div>

            {activeView === 'realtime' ? (
              <div className="space-y-16 animate-in fade-in slide-in-from-right-8 duration-700">
                <p className="text-slate-500 dark:text-slate-400 max-w-3xl text-lg md:text-xl font-medium leading-relaxed">
                  {data.aqi.description}
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  <div className="lg:col-span-1">
                    <AqiGauge value={data.aqi.aqiValue} level={data.aqi.level} sourceUrl={data.sourceUrl} />
                  </div>
                  <div className="lg:col-span-2 group">
                    <WeatherCard weather={data.weather} />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center space-x-4 px-2">
                     <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Daily Forecast Cycle</h4>
                     <div className="h-px flex-1 bg-slate-200 dark:bg-white/5"></div>
                  </div>
                  <AqiForecast forecast={data.aqi.forecast} />
                </div>

                <div className="relative pt-8">
                   <PollutantGrid pollutants={data.aqi.pollutants} />
                </div>

                <div className="transform hover:scale-[1.01] transition-transform duration-700">
                   <AdviceCard advice={data.advice} city={data.city} loading={loadingAdvice} />
                </div>
              </div>
            ) : (
              <div className="space-y-16 animate-in fade-in slide-in-from-left-8 duration-700">
                <div className="grid grid-cols-1 gap-12">
                   <HistoryChart history={data.history} />
                </div>
                
                <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md p-10 rounded-[2.5rem] border border-slate-100 dark:border-white/5">
                   <div className="flex items-center space-x-4 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                         <i className="fa-solid fa-chart-line"></i>
                      </div>
                      <h4 className="text-xl font-black text-slate-800 dark:text-white">Historical Insight</h4>
                   </div>
                   <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium italic">
                      Over the past week, {data.city} has maintained an average AQI of {Math.round(data.history.reduce((a, b) => a + b.aqi, 0) / 7)}. 
                      The air quality trend suggests a {data.history[0].aqi > data.history[6].aqi ? 'favorable clearing' : 'slight increase in particulate presence'} compared to earlier in the week.
                      Travelers planning outdoor excursions should consider the peak {data.history.reduce((prev, curr) => prev.aqi > curr.aqi ? prev : curr).date} data when finalizing their itineraries.
                   </p>
                </div>
              </div>
            )}

            <div className="pt-12 pb-20">
              <div className="flex items-center space-x-4 mb-8 opacity-40">
                 <div className="h-px flex-1 bg-slate-300 dark:bg-white/10"></div>
                 <h4 className="text-[10px] font-black uppercase tracking-[0.5em] whitespace-nowrap">Evidence & Grounding</h4>
                 <div className="h-px flex-1 bg-slate-300 dark:bg-white/10"></div>
              </div>
              <div className="flex flex-wrap justify-center gap-4">
                {data.sources.slice(0, 9).map((source, i) => (
                  <a 
                    key={i} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group flex items-center space-x-4 bg-white/20 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 border border-white/40 dark:border-white/5 px-6 py-4 rounded-[1.5rem] transition-all shadow-sm hover:shadow-xl hover:-translate-y-1 backdrop-blur-sm"
                  >
                    <div className="w-10 h-10 rounded-[1rem] bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-indigo-500 transition-colors">
                       <i className="fa-solid fa-arrow-up-right-from-square text-xs"></i>
                    </div>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white truncate max-w-[220px]">{source.title}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-40 flex flex-col items-center animate-in fade-in duration-1000">
             <div className="w-40 h-40 bg-white dark:bg-slate-800 rounded-[3rem] flex items-center justify-center mb-12 transform rotate-6 border border-slate-100 dark:border-white/5 shadow-2xl shadow-indigo-500/10 overflow-hidden">
                <img 
                  src="https://picsum.photos/seed/skyguard-leaf-v2/512/512" 
                  alt="SkyGuard Leaf" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
             </div>
             <h3 className="text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tighter">Prepare for the Skies</h3>
             <p className="text-slate-500 dark:text-slate-400 mt-6 max-w-md text-lg font-medium leading-relaxed">Search for any global city to receive real-time environmental intelligence and tailored traveler gear recommendations.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
