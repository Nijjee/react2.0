import { useEffect, useState } from "react";

function CurrencyPage() {
    const [currencies, setCurrencies] = useState([]);
    const [date, setDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function getCurrencies() {
            try {
                const response = await fetch(
                    "https://www.cbr-xml-daily.ru/daily_json.js"
                );

                if (!response.ok) {
                    throw new Error("Ошибка получения курсов валют");
                }

                const data = await response.json();

                const codes = ["USD", "EUR", "GBP", "CNY"];

                const result = codes.map((code) => {
                    const currency = data.Valute[code];

                    return {
                        code: currency.CharCode,
                        name: currency.Name,
                        value: currency.Value / currency.Nominal,
                        previous: currency.Previous / currency.Nominal,
                    };
                });

                setCurrencies(result);
                setDate(data.Date);
            } catch (err) {
                setError("Не удалось загрузить курсы валют");
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        getCurrencies();
    }, []);

    const up = <span style={{ color: 'green' }}>▲</span>;
    const down = <span style={{ color: 'red' }}>▼</span>;

    return (
        <section className="currency">
            <h2>Курсы валют ЦБ РФ</h2>

            {loading && <p>Загрузка курсов...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && (
                <>
                    <p>Дата обновления: {new Date(date).toLocaleDateString("ru-RU")}</p>

                    <div className="currency-list">
                        {currencies.map((currency) => {
                            const difference = currency.value - currency.previous;

                            return (
                                <div className="d-flex border justify-content-between px-4 py-2" key={currency.code}>
                                    <div className="text-start">
                                        <h3>{currency.code}</h3>
                                        <p>{currency.name}</p>
                                    </div>

                                    <div>
                                        <strong>
                                            {currency.value.toFixed(2)} ₽
                                        </strong>

                                        <p>
                                            {difference > 0 ? up : difference < 0 ? down : "—"}
                                            {" "}
                                            {Math.abs(difference).toFixed(4)} ₽
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </section>
    );
}

export default CurrencyPage;