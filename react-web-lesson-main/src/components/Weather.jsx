import { useEffect, useState } from "react";

export function Weather() {
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
      let ignore = false;
      async function loadWeather() {
        try {
          const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=43.597&longitude=39.7248&hourly=temperature_2m');
          if (!res.ok) throw new Error(`HTTP ${res.status}`); 
          const data = await res.json();
          console.log(data)
          if (!ignore) setWeatherData(data);
        } catch (err) {
          if (!ignore) setError(err);
        } finally {
          if (!ignore) setLoading(false);
        }
      }
      loadWeather();
      return () => { ignore = true; };
    }, []);
    
    if (loading) return <p>Загрузка…</p>;
    if (error)   return <p>Ошибка: {error.message}</p>;
    return (
      <div>
        <div className="text-center">
          <h2 className="text-secondary fs-4">Сейчас</h2>
          <div className="fs-1 fw-normal">
            {weatherData.hourly.time.slice(1, 25).map((dateStr, i) => {
                const temp = weatherData.hourly.temperature_2m[i + 1];
                const hour = new Date(dateStr).getHours();
                if (new Date().getHours() == hour) return temp;
            })}°C
          </div>
          <time>
            {weatherData.hourly.time.slice(1, 25).map((dateStr, i) => {
                const hour = new Date(dateStr).getHours();
                if (new Date().getHours() == hour) return hour + ":00"
            })}
          </time>
        </div>
        
        <div className="d-flex gap-2 a-overflowX p-3"> 
          {weatherData.hourly.time.slice(1, 25).map((dateStr, i) => {
            const temp = weatherData.hourly.temperature_2m[i + 1];
            const hour = new Date(dateStr).getHours();
            const today = new Date().getDate() == new Date(dateStr).getDate() && new Date().getHours() == hour;
            if (!today) {
                return (
                  <div key={dateStr}
                  className="card d-block p-1 px-2 text-center overflow"
                  style={{ width: 60 }}>
                    <div className="text-secondary">{hour}:00</div>
                    <div className="fw-semibold">{temp}°</div>
                  </div>
                );
            } else {
                return (
                  <div key={dateStr}
                  className="card d-block p-1 px-2 text-center overflow border-warning"
                  style={{ width: 60 }}>
                    <div className="text-secondary">{hour}:00</div>
                    <div className="fw-semibold">{temp}°</div>
                  </div>
                );
            }
          })}
        </div>
      </div>
    );
}

export default Weather;