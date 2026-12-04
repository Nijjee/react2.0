import { useEffect, useState } from "react";

const CITIES = [
    { name: "Сочи", latitude: 43.5992, longitude: 39.7257 },
    { name: "Москва", latitude: 55.7558, longitude: 37.6173 },
    { name: "Санкт-Петербург", latitude: 59.9343, longitude: 30.3351 },
    { name: "Новосибирск", latitude: 55.0084, longitude: 82.9357 },
];

const WEATHER_CODES = {
    0: "Ясно",
    1: "Преимущественно ясно",
    2: "Переменная облачность",
    3: "Пасмурно",
    45: "Туман",
    48: "Изморозь",
    51: "Слабая морось",
    53: "Морось",
    55: "Сильная морось",
    56: "Ледяная морось",
    57: "Ледяная морось",
    61: "Небольшой дождь",
    63: "Дождь",
    65: "Сильный дождь",
    66: "Ледяной дождь",
    67: "Ледяной дождь",
    71: "Небольшой снег",
    73: "Снег",
    75: "Сильный снег",
    77: "Снежная крупа",
    80: "Небольшой ливень",
    81: "Ливень",
    82: "Сильный ливень",
    85: "Снегопад",
    86: "Сильный снегопад",
    95: "Гроза",
    96: "Гроза с градом",
    99: "Гроза с градом",
};

function getWeatherText(code) {
    return WEATHER_CODES[code] ?? "Неизвестно";
}

function Weather() {
    const [city, setCity] = useState(CITIES[0]);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let ignore = false;

        async function loadWeather() {
            setLoading(true);
            setError(null);
            try {
                const params = new URLSearchParams({
                    latitude: city.latitude,
                    longitude: city.longitude,
                    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
                    hourly: "temperature_2m,weather_code",
                    daily: "weather_code,temperature_2m_max,temperature_2m_min",
                    timezone: "auto",
                    forecast_days: "7",
                });
                const res = await fetch("https://api.open-meteo.com/v1/forecast?" + params);
                if (!res.ok) throw new Error("HTTP " + res.status);
                const json = await res.json();
                if (!ignore) setData(json);
            } catch (err) {
                if (!ignore) setError(err);
            } finally {
                if (!ignore) setLoading(false);
            }
        }

        loadWeather();
        return () => { ignore = true; };
    }, [city, reloadKey]);

    let hours = [];
    if (data) {
        const nowHour = data.current.time.slice(0, 13);
        const start = Math.max(0, data.hourly.time.findIndex((t) => t.slice(0, 13) === nowHour));
        hours = data.hourly.time.slice(start, start + 24).map((time, i) => ({
            time,
            label: time.slice(11, 16),
            temp: Math.round(data.hourly.temperature_2m[start + i]),
            isNow: i === 0,
        }));
    }

    const days = data
        ? data.daily.time.map((date, i) => ({
              date,
              label:
                  i === 0
                      ? "Сегодня"
                      : new Date(date + "T00:00:00").toLocaleDateString("ru-RU", {
                            weekday: "short", day: "numeric", month: "short",
                        }),
              text: getWeatherText(data.daily.weather_code[i]),
              max: Math.round(data.daily.temperature_2m_max[i]),
              min: Math.round(data.daily.temperature_2m_min[i]),
          }))
        : [];

    return (
        <section className="weather">
            <h2>Погода</h2>

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div className="d-flex gap-2 flex-wrap">
                    {CITIES.map((c) => (
                        <button
                            key={c.name}
                            className={"btn btn-sm " + (city.name === c.name ? "btn-primary shadow-sm" : "btn-outline-primary")}
                            onClick={() => setCity(c)}
                        >
                            {c.name}
                        </button>
                    ))}
                </div>
                <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => setReloadKey((k) => k + 1)}
                    disabled={loading}
                >
                    Обновить
                </button>
            </div>

            {loading && (
                <div className="card p-5 text-center text-secondary">Загрузка погоды…</div>
            )}

            {error && !loading && (
                <div className="card p-4 text-center">
                    <p className="text-danger mb-2">Не удалось загрузить погоду ({error.message})</p>
                    <p className="text-secondary mb-3">
                        Если это ошибка сети — включите VPN и попробуйте ещё раз.
                    </p>
                    <button className="btn btn-primary" onClick={() => setReloadKey((k) => k + 1)}>
                        Повторить
                    </button>
                </div>
            )}

            {!loading && !error && data && (
                <div className="fade-in">
                    <div className="card weather-hero shadow-sm p-4 mb-4">
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 w-100">
                            <div>
                                <div className="text-secondary mb-1">
                                    {city.name}, {data.current.time.slice(11, 16)}
                                </div>
                                <div className="weather-temp fw-bold">
                                    {Math.round(data.current.temperature_2m)}°C
                                </div>
                                <div className="fs-5">{getWeatherText(data.current.weather_code)}</div>
                            </div>

                            <div className="d-flex flex-column gap-1 text-secondary">
                                <span>Ощущается как {Math.round(data.current.apparent_temperature)}°C</span>
                                <span>Влажность: {data.current.relative_humidity_2m}%</span>
                                <span>Ветер: {Math.round(data.current.wind_speed_10m)} км/ч</span>
                            </div>
                        </div>
                    </div>

                    <h3 className="fs-5 mb-2">Почасовой прогноз</h3>
                    <div className="d-flex gap-2 a-overflowX pb-2 hourly-strip mb-4">
                        {hours.map((h) => (
                            <div
                                key={h.time}
                                className={"card hour-card p-2 text-center " + (h.isNow ? "border-warning" : "")}
                            >
                                <div className="text-secondary hour-label">{h.isNow ? "Сейчас" : h.label}</div>
                                <div className="fw-semibold fs-5">{h.temp}°</div>
                            </div>
                        ))}
                    </div>

                    <h3 className="fs-5 mb-2">Прогноз на 7 дней</h3>
                    <div className="card">
                        {days.map((d, i) => (
                            <div
                                key={d.date}
                                className={"d-flex justify-content-between align-items-center gap-2 px-3 py-2 " + (i > 0 ? "border-top" : "")}
                            >
                                <span className="day-label fw-medium">{d.label}</span>
                                <span className="text-secondary day-text">{d.text}</span>
                                <span className="nowrap">
                                    <span className="text-secondary">{d.min}°</span>{" "}
                                    <strong>{d.max}°</strong>
                                </span>
                            </div>
                        ))}
                    </div>

                    <p className="text-secondary mt-2 weather-source">Источник: Open-Meteo</p>
                </div>
            )}
        </section>
    );
}

export default Weather;