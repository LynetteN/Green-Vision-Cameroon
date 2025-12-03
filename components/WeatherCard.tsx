import React from 'react';
import { CloudSun } from 'lucide-react';
import { WeatherData } from '../types';

const WeatherCard: React.FC = () => {
  // Hardcoded for the UI match, normally would come from an API
  const weather: WeatherData = {
    location: 'Douala, Cameroon',
    temp: 28,
    condition: 'Partly Cloudy',
    wind: '12 km/h',
    humidity: '82%',
    precip: '15%'
  };

  return (
    <div className="mt-6 w-full bg-[#9CAF92] rounded-3xl p-6 text-[#F3F6F2] shadow-lg relative overflow-hidden">
      
      {/* Background decoration circle */}
      <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>

      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-sm font-medium opacity-90">{weather.location}</h3>
          <div className="flex items-center mt-1">
             <span className="text-6xl font-bold tracking-tighter">{weather.temp}°C</span>
          </div>
          <p className="text-lg opacity-90 font-medium">{weather.condition}</p>
        </div>
        <div className="mt-2">
           <CloudSun size={64} className="opacity-90" />
        </div>
      </div>

      <div className="h-px w-full bg-white/20 my-4"></div>

      <div className="flex justify-between items-center text-sm font-medium">
        <div className="text-center">
          <p className="opacity-70 text-xs mb-1">Wind</p>
          <p>{weather.wind}</p>
        </div>
        <div className="text-center">
          <p className="opacity-70 text-xs mb-1">Humidity</p>
          <p>{weather.humidity}</p>
        </div>
        <div className="text-center">
          <p className="opacity-70 text-xs mb-1">Precip.</p>
          <p>{weather.precip}</p>
        </div>
      </div>
    </div>
  );
};

export default WeatherCard;