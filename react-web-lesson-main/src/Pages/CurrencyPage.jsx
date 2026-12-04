import { useEffect, useState } from "react";

const CURRENCY_CODES = ["USD", "EUR", "GBP", "CNY", "JPY", "CHF"];

function CurrencyPage() {
    const [currencies, setCurrencies] = useState([]);
    const [date, setDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let ignore = false;

        async function getCurrencies() {
            setLoading(true);
            setError("");
            try {
                const response = await fetch("https://www.cbr-xml-daily.ru/daily_json.js");
                if (!response.ok) throw new Error("Ошибка получения курсов валют");

                const data = await response.json();

                const result = CURRENCY_CODES.map((code) => {
                    const currency = data.Valute[code];
                    return {
                        code: currency.CharCode,
                        name: currency.Name,
                        value: currency.Value / currency.Nominal,
                        previous: currency.Previous / currency.Nominal,
                    };
                });

                if (!ignore) {
                    setCurrencies(result);
                    setDate(data.Date);
                }
            } catch (err) {
                if (!ignore) setError("Не удалось загрузить курсы валют");
                console.error(err);
            } finally {
                if (!ignore) setLoading(false);
            }
        }

        getCurrencies();
        return () => { ignore = true; };
    }, [reloadKey]);

    const formatRate = (num) =>
        num.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
        <section className="currency">
            <h2>Курсы валют ЦБ РФ</h2>

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <span className="text-secondary">
                    {date
                        ? "Обновлено: " + new Date(date).toLocaleDateString("ru-RU", {
                              day: "numeric", month: "long", year: "numeric",
                          })
                        : "Загрузка данных…"}
                </span>
                <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => setReloadKey((k) => k + 1)}
                    disabled={loading}
                >
                    Обновить
                </button>
            </div>

            {loading && (
                <div className="card p-5 text-center text-secondary">Загрузка курсов…</div>
            )}

            {error && !loading && (
                <div className="card p-4 text-center">
                    <p className="text-danger mb-2">{error}</p>
                    <button className="btn btn-primary" onClick={() => setReloadKey((k) => k + 1)}>
                        Повторить
                    </button>
                </div>
            )}

            {!loading && !error && (
                <>
                    <div className="currency-grid fade-in">
                        {currencies.map((currency) => {
                            const difference = currency.value - currency.previous;
                            const percent = Math.abs((difference / currency.previous) * 100);
                            const direction = difference > 0 ? "up" : difference < 0 ? "down" : "flat";
                            const sign = difference > 0 ? "+" : difference < 0 ? "-" : "";

                            return (
                                <div className="card currency-card shadow-sm p-3" key={currency.code}>
                                    <div className="d-flex justify-content-between align-items-center w-100 gap-2">
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="currency-code">{currency.code}</span>
                                            <span className="text-secondary currency-name">{currency.name}</span>
                                        </div>

                                        <div className="text-end">
                                            <div className="fs-4 fw-bold nowrap">{formatRate(currency.value)} ₽</div>
                                            <div className={"currency-change " + direction}>
                                                {difference === 0
                                                    ? "без изменений"
                                                    : sign + Math.abs(difference).toFixed(4) + " ₽ (" + sign + percent.toFixed(2) + "%)"}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <p className="text-secondary mt-3 currency-source">
                        Данные: Центральный банк РФ, курс указан за 1 единицу валюты
                    </p>
                </>
            )}
        </section>
    );
}

export default CurrencyPage;