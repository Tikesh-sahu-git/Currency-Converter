import React, { useEffect, useState } from "react";

// Map some currency codes to country codes (for flags)
const currencyToCountry = {
  USD: "us",
  EUR: "eu",
  INR: "in",
  GBP: "gb",
  JPY: "jp",
  AUD: "au",
  CAD: "ca",
  CHF: "ch",
  CNY: "cn",
  RUB: "ru",
  BRL: "br",
  ZAR: "za",
};

export default function App() {
  const [currencies, setCurrencies] = useState({});
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [amount, setAmount] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch available currencies
  useEffect(() => {
    async function fetchCurrencies() {
      try {
        const res = await fetch("https://api.frankfurter.app/currencies");
        if (!res.ok) throw new Error("Failed to load currencies");
        const json = await res.json();
        setCurrencies(json);
      } catch (err) {
        setError(err.message);
      }
    }
    fetchCurrencies();
  }, []);

  // Auto-convert when values change
  useEffect(() => {
    if (!amount || isNaN(amount)) {
      setResult(null);
      return;
    }

    const fetchConversion = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = `https://api.frankfurter.app/latest?amount=${amount}&from=${from}&to=${to}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Conversion API error");
        const json = await res.json();
        setResult(json.rates[to]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (from !== to) fetchConversion();
  }, [amount, from, to]);

  const swap = () => {
    if (from === to) return;
    setFrom(to);
    setTo(from);
  };

  const getFlagUrl = (currency) => {
    const countryCode = currencyToCountry[currency];
    return countryCode
      ? `https://flagcdn.com/w40/${countryCode}.png`
      : "https://flagcdn.com/w40/un.png"; // fallback flag
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-white to-indigo-200 p-6">
      <div className="w-full max-w-lg bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8">
        {/* Header */}
        <h1 className="text-3xl font-bold text-center text-indigo-700 mb-2">
          💱 Currency Converter
        </h1>
        <p className="text-center text-gray-500 mb-6 text-sm">
          Live conversion powered by Frankfurter API
        </p>

        {/* Error */}
        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-100 p-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Amount */}
        <label className="block text-sm font-medium text-gray-700">
          Amount
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-2 block w-full rounded-xl border border-gray-300 px-4 py-2 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-300"
          />
        </label>

        {/* Currency Selectors */}
        <div className="flex items-end gap-3 mt-5">
          {/* From */}
          <label className="flex-1 text-sm font-medium text-gray-700">
            From
            <div className="relative mt-2">
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-2 pl-10 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-300"
              >
                {Object.entries(currencies).map(([code, name]) => (
                  <option key={code} value={code}>
                    {code} — {name}
                  </option>
                ))}
              </select>
              <img
                src={getFlagUrl(from)}
                alt={`${from} flag`}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full shadow-sm"
              />
            </div>
          </label>

          {/* Swap */}
          <button
            onClick={swap}
            disabled={from === to}
            className="mb-2 w-12 h-12 rounded-full border border-gray-300 bg-white shadow-md flex items-center justify-center text-xl hover:bg-indigo-50 transition transform hover:rotate-180 disabled:opacity-50"
            title="Swap currencies"
          >
            ⇄
          </button>

          {/* To */}
          <label className="flex-1 text-sm font-medium text-gray-700">
            To
            <div className="relative mt-2">
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-2 pl-10 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-300"
              >
                {Object.entries(currencies).map(([code, name]) => (
                  <option key={code} value={code}>
                    {code} — {name}
                  </option>
                ))}
              </select>
              <img
                src={getFlagUrl(to)}
                alt={`${to} flag`}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full shadow-sm"
              />
            </div>
          </label>
        </div>

        {/* Result */}
        <div className="mt-8 p-6 rounded-2xl bg-indigo-50 border border-indigo-100 text-center shadow-sm min-h-[120px] flex flex-col items-center justify-center">
          {loading ? (
            <p className="text-gray-500">Converting...</p>
          ) : result != null ? (
            <div className="animate-fadeIn">
              {/* Flags Row */}
              <div className="flex items-center justify-center gap-3 mb-3">
                <img
                  src={getFlagUrl(from)}
                  alt={`${from} flag`}
                  className="w-8 h-8 rounded-full shadow"
                />
                <span className="text-lg font-semibold">{from}</span>
                <span className="text-gray-500">→</span>
                <span className="text-lg font-semibold">{to}</span>
                <img
                  src={getFlagUrl(to)}
                  alt={`${to} flag`}
                  className="w-8 h-8 rounded-full shadow"
                />
              </div>
              {/* Result Numbers */}
              <p className="text-sm text-gray-600">
                {amount} {from} =
              </p>
              <p className="text-4xl font-extrabold text-indigo-700 mt-1">
                {Number(result).toLocaleString(undefined, {
                  maximumFractionDigits: 6,
                })}{" "}
                {to}
              </p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Enter amount to convert</p>
          )}
        </div>

        {/* Footer */}
        <p className="text-xs text-gray-400 text-center mt-6">
          Data from{" "}
          <a
            href="https://frankfurter.app"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-indigo-600"
          >
            frankfurter.app
          </a>
        </p>
      </div>
    </div>
  );
}
