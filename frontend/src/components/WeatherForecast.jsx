import React from 'react';
import { Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning, Calendar } from 'lucide-react';

export default function WeatherForecast({ forecast = [] }) {
  // Map strings to Lucide icon components
  const getIconComponent = (iconName) => {
    switch (iconName) {
      case 'Sun':
        return <Sun className="w-8 h-8 text-amber-500 animate-pulse" />;
      case 'CloudSun':
        return <CloudSun className="w-8 h-8 text-amber-400" />;
      case 'Cloud':
        return <Cloud className="w-8 h-8 text-slate-400" />;
      case 'CloudFog':
        return <CloudFog className="w-8 h-8 text-slate-350" />;
      case 'CloudDrizzle':
        return <CloudDrizzle className="w-8 h-8 text-sky-400" />;
      case 'CloudRain':
        return <CloudRain className="w-8 h-8 text-blue-500" />;
      case 'CloudSnow':
        return <CloudSnow className="w-8 h-8 text-sky-200" />;
      case 'CloudLightning':
        return <CloudLightning className="w-8 h-8 text-violet-500 animate-bounce" />;
      default:
        return <CloudSun className="w-8 h-8 text-slate-400" />;
    }
  };

  const formatDay = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } catch (e) {
      return dateStr;
    }
  };

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900/60 p-5 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm w-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="bg-sky-50 dark:bg-sky-950/30 p-1.5 rounded-lg text-sky-600 dark:text-sky-400">
          <Calendar className="w-5 h-5" />
        </div>
        <h4 className="font-bold text-slate-850 dark:text-slate-150 text-sm">7-Day Weather Forecast</h4>
      </div>

      {forecast.length === 0 ? (
        <div className="text-center py-6 text-xs text-slate-450 font-medium">Weather forecast loading...</div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          {forecast.map((day, idx) => (
            <div 
              key={idx} 
              className="flex-shrink-0 w-24 p-3 rounded-xl bg-slate-50/50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800/40 text-center flex flex-col items-center justify-between transition hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div>
                <span className="block text-xs font-black text-slate-800 dark:text-slate-200">{formatDay(day.date)}</span>
                <span className="block text-[9px] font-semibold text-slate-400 dark:text-slate-500 mt-0.5">{formatDate(day.date)}</span>
              </div>
              
              <div className="my-3 flex items-center justify-center">
                {getIconComponent(day.icon)}
              </div>

              <div>
                <div className="text-xs font-black text-slate-850 dark:text-slate-150">
                  {day.tempMax}°C
                </div>
                <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                  {day.tempMin}°C
                </div>
                <span className="block text-[8px] font-bold text-indigo-500 dark:text-violet-400 mt-1 max-w-[80px] overflow-hidden text-ellipsis whitespace-nowrap">
                  {day.condition}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
