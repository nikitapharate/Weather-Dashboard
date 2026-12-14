import React from 'react';
import { Search, MapPin, Sun, Cloud, CloudRain, CloudSun, Wind, Droplets, Thermometer, Sunrise, Sunset, LoaderCircle, AlertCircle } from 'lucide-react';

const iconFor = (code, size=30) => {
  if (code === 0) return <Sun size={size}/>;
  if ([1,2].includes(code)) return <CloudSun size={size}/>;
  if (code === 3 || [45,48].includes(code)) return <Cloud size={size}/>;
  if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return <CloudRain size={size}/>;
  return <Cloud size={size}/>;
};
const labelFor = code => ({0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Depositing rime fog',51:'Light drizzle',53:'Drizzle',55:'Dense drizzle',61:'Slight rain',63:'Moderate rain',65:'Heavy rain',71:'Slight snow',73:'Snow',75:'Heavy snow',80:'Rain showers',81:'Rain showers',82:'Heavy rain showers',95:'Thunderstorm'}[code] || 'Mixed conditions');
const dayName = date => new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short'});
const timeLabel = value => value ? new Date(value).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}) : '—';

export default function App(){
  const [query,setQuery] = React.useState('Pune');
  const [place,setPlace] = React.useState('Pune, India');
  const [weather,setWeather] = React.useState(null);
  const [loading,setLoading] = React.useState(false);
  const [error,setError] = React.useState('');
  const [unit,setUnit] = React.useState('celsius');

  async function loadWeather(city){
    const search = city.trim();
    if(!search){setError('Enter a city name to search.');return;}
    setLoading(true);setError('');
    try{
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(search)}&count=1&language=en&format=json`);
      if(!geoRes.ok) throw new Error('Could not search for this city. Please try again.');
      const geo = await geoRes.json();
      if(!geo.results?.length) throw new Error('City not found. Check the spelling and try again.');
      const loc = geo.results[0];
      const params = new URLSearchParams({latitude:loc.latitude,longitude:loc.longitude,current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',daily:'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max',timezone:'auto',forecast_days:'5'});
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
      if(!res.ok) throw new Error('Weather service is unavailable. Please try again later.');
      const data = await res.json();
      setWeather(data);setPlace([loc.name,loc.admin1,loc.country].filter(Boolean).join(', '));setQuery(loc.name);
    }catch(e){setError(e.message || 'Something went wrong. Please try again.');}
    finally{setLoading(false);}
  }
  React.useEffect(()=>{loadWeather('Pune');},[]);
  const temp = n => unit==='celsius' ? Math.round(n) : Math.round(n*9/5+32);
  const current = weather?.current, daily = weather?.daily;
  return <div className="app-shell">
    <header className="topbar"><a className="logo" href="#"><span className="logo-icon"><Sun size={19}/></span> skycast</a><span className="top-note">WEATHER AT A GLANCE</span><button className="unit-switch" onClick={()=>setUnit(unit==='celsius'?'fahrenheit':'celsius')}>°{unit==='celsius'?'C':'F'} <span> / °{unit==='celsius'?'F':'C'}</span></button></header>
    <main className="dashboard">
      <section className="welcome"><div><p className="eyebrow">YOUR LOCAL FORECAST</p><h1>Weather, <span>made simple.</span></h1><p className="subheading">A clear view of what's happening outside.</p></div>
        <form className="search" onSubmit={e=>{e.preventDefault();loadWeather(query);}}><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search city..." aria-label="Search city"/><button type="submit" disabled={loading}>{loading?<LoaderCircle className="spin" size={18}/>: 'Search'}</button></form>
      </section>
      {error && <div className="error"><AlertCircle size={18}/>{error}</div>}
      {loading && !weather && <div className="loading"><LoaderCircle className="spin"/> Loading weather...</div>}
      {current && <><section className="current-card">
        <div className="current-left"><div className="location"><MapPin size={16}/>{place}</div><div className="current-temp">{temp(current.temperature_2m)}<span>°{unit==='celsius'?'C':'F'}</span></div><p className="condition">{labelFor(current.weather_code)}</p><p className="feels">Feels like {temp(current.apparent_temperature)}°</p></div>
        <div className="weather-symbol">{iconFor(current.weather_code,100)}<span>{current.is_day?'DAYTIME':'NIGHTTIME'}</span></div>
        <div className="current-bottom"><span>Updated just now · Live API data</span><span>{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</span></div>
      </section>
      <section className="metrics">
        <article><div className="metric-icon"><Droplets/></div><span>Humidity</span><strong>{current.relative_humidity_2m}%</strong></article>
        <article><div className="metric-icon"><Wind/></div><span>Wind speed</span><strong>{Math.round(current.wind_speed_10m)} <small>km/h</small></strong></article>
        <article><div className="metric-icon"><Thermometer/></div><span>Precipitation</span><strong>{current.precipitation} <small>mm</small></strong></article>
        <article><div className="metric-icon"><Sunrise/></div><span>Sunrise</span><strong>{timeLabel(daily.sunrise[0])}</strong></article>
      </section>
      <section className="forecast-section"><div className="section-title"><div><p className="eyebrow">COMING UP</p><h2>5-day forecast</h2></div><span className="forecast-label">DAILY OUTLOOK</span></div>
        <div className="forecast-grid">{daily.time.map((date,i)=><article className={'forecast-day '+(i===0?'today':'')} key={date}><span className="day">{i===0?'Today':dayName(date)}</span><div className="forecast-icon">{iconFor(daily.weather_code[i],30)}</div><span className="forecast-condition">{labelFor(daily.weather_code[i])}</span><div className="temps"><strong>{temp(daily.temperature_2m_max[i])}°</strong><span>{temp(daily.temperature_2m_min[i])}°</span></div></article>)}</div>
      </section>
      <footer className="footnote"><span>Weather data provided by Open-Meteo.</span><span>Built with React · Vite · CSS</span></footer>
      </>}
    </main>
  </div>;
}
