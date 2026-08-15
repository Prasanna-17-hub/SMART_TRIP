import React from 'react';
import { Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning, Calendar } from 'lucide-react';

export default function WeatherForecast({ forecast = [] }) {
  const getIconComponent = (iconName) => {
    switch (iconName) {
      case 'Sun':
        return <Sun className="w-7 h-7 text-amber-400 animate-pulse" />;
      case 'CloudSun':
        return <CloudSun className="w-7 h-7 text-amber-300" />;
      case 'Cloud':
        return <Cloud className="w-7 h-7 text-slate-400" />;
      case 'CloudFog':
        return <CloudFog className="w-7 h-7 text-slate-400" />;
      case 'CloudDrizzle':
        return <CloudDrizzle className="w-7 h-7 text-sky-400" />;
      case 'CloudRain':
        return <CloudRain className="w-7 h-7 text-blue-400" />;
      case 'CloudSnow':
        return <CloudSnow className="w-7 h-7 text-sky-200" />;
      case 'CloudLightning':
        return <CloudLightning className="w-7 h-7 text-violet-400 animate-bounce" />;
      default:
        return <CloudSun className="w-7 h-7 text-slate-400" />;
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
    <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 shadow-sm w-full text-left">
      <div className="flex items-center gap-2 mb-4">
        <div className="bg-indigo-950 p-1.5 rounded-lg text-indigo-400 border border-indigo-900/40">
          <Calendar className="w-5 h-5" />
        </div>
        <h4 className="font-bold text-white text-sm">7-Day Destination Weather Forecast</h4>
      </div>

      {forecast.length === 0 ? (
        <div className="text-center py-6 text-xs text-slate-400 font-medium">Weather forecast loading...</div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-800">
          {forecast.map((day, idx) => (
            <div 
              key={idx} 
              className="flex-shrink-0 w-24 p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-center flex flex-col items-center justify-between transition hover:border-slate-700"
            >
              <div>
                <span className="block text-xs font-black text-white">{formatDay(day.date)}</span>
                <span className="block text-[9px] font-semibold text-slate-500 mt-0.5">{formatDate(day.date)}</span>
              </div>
              
              <div className="my-3 flex items-center justify-center">
                {getIconComponent(day.icon)}
              </div>

              <div>
                <div className="text-xs font-black text-white">
                  {day.tempMax}°C
                </div>
                <div className="text-[10px] font-bold text-slate-500">
                  {day.tempMin}°C
                </div>
                <span className="block text-[8px] font-bold text-indigo-400 mt-1 max-w-[80px] overflow-hidden text-ellipsis whitespace-nowrap">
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
