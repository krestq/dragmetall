import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { 
  RefreshCw, AlertCircle, CheckCircle2, TrendingDown, ArrowRight,
  TrendingUp, Clock, Calendar, Sparkles, Disc, Gem, Hexagon, Eye, EyeOff
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const BACKEND_URL = 'http://127.0.0.1:8000';

// ===== Конфигурация всех 4 металлов =====
const METALS = {
  gold:      { name: 'Золото',   icon: Sparkles, color: '#f59e0b', gradient: 'from-amber-400 to-amber-600',  shadow: 'shadow-[0_0_30px_rgba(245,158,11,0.35)]',  basePrice: 2350, volatility: 15 },
  silver:    { name: 'Серебро',  icon: Disc,     color: '#94a3b8', gradient: 'from-slate-300 to-slate-500',  shadow: 'shadow-[0_0_30px_rgba(148,163,184,0.35)]',  basePrice: 29.5, volatility: 0.5 },
  platinum:  { name: 'Платина',  icon: Gem,      color: '#22d3ee', gradient: 'from-cyan-400 to-cyan-600',    shadow: 'shadow-[0_0_30px_rgba(34,211,238,0.35)]',   basePrice: 975,  volatility: 12 },
  palladium: { name: 'Палладий', icon: Hexagon,  color: '#3b82f6', gradient: 'from-blue-400 to-blue-600',    shadow: 'shadow-[0_0_30px_rgba(59,130,246,0.35)]',   basePrice: 1089, volatility: 18 }
};

// ===== Генерация исторических данных для графика =====
const generateHistoricalData = (period, visibleMetals) => {
  const data = [];
  const now = Date.now();
  const points = { '1D': 24, '1W': 7, '1M': 30, '1Y': 52 }[period];
  const timeStep = { '1D': 3600000, '1W': 86400000, '1M': 86400000, '1Y': 604800000 }[period];
  
  const formatTime = {
    '1D': (d) => new Date(d).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    '1W': (d) => new Date(d).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric' }),
    '1M': (d) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    '1Y': (d) => new Date(d).toLocaleDateString('ru-RU', { month: 'short', year: '2-digit' })
  }[period];

  for (let i = points - 1; i >= 0; i--) {
    const time = now - i * timeStep;
    const point = { time: formatTime(time) };
    
    visibleMetals.forEach(metal => {
      const config = METALS[metal];
      const base = config.basePrice;
      const vol = config.volatility;
      const trend = (points - i) * vol * 0.01;
      point[metal] = +(base + trend + (Math.random() - 0.5) * vol).toFixed(2);
    });
    
    data.push(point);
  }
  return data;
};

// ===== Кастомный Tooltip =====
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/50 rounded-xl p-4 shadow-xl">
        <p className="text-xs text-slate-400 mb-2 font-medium">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-6 py-1">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-xs text-slate-300 font-medium">{METALS[entry.dataKey].name}</span>
            </div>
            <span className="text-sm font-bold text-slate-100">${entry.value.toFixed(2)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

function ComparePage() {
  // Состояние для выбранного металла (детальный анализ)
  const [metal, setMetal] = useState('gold');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Состояние для графика сравнения
  const [period, setPeriod] = useState('1D');
  const [visibleMetals, setVisibleMetals] = useState(['gold', 'silver', 'platinum', 'palladium']);

  const config = METALS[metal];
  const CurrentIcon = config.icon;

  // ===== Запрос к бэкенду при смене металла =====
  const fetchData = useCallback(async (selectedMetal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/v1/spot-price`, { 
        params: { metal: selectedMetal } 
      });
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка соединения с сервером');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(metal); }, [metal, fetchData]);

  // ===== Данные для графика =====
  const chartData = useMemo(() => {
    return generateHistoricalData(period, visibleMetals);
  }, [period, visibleMetals]);

  const toggleMetal = (key) => {
    setVisibleMetals(prev => 
      prev.includes(key) ? prev.filter(m => m !== key) : [...prev, key]
    );
  };

  const periods = [
    { key: '1D', label: '1 День', icon: Clock },
    { key: '1W', label: '1 Неделя', icon: Calendar },
    { key: '1M', label: '1 Месяц', icon: Calendar },
    { key: '1Y', label: '1 Год', icon: Calendar }
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto px-6 py-10">
      {/* Заголовок страницы */}
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-br from-amber-300 via-amber-500 to-orange-500 bg-clip-text text-transparent mb-4 drop-shadow-sm">
          Мониторинг котировок
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-base leading-relaxed">
          Анализ стоимости драгоценных металлов в реальном времени. Сравните источники и отследите динамику цен.
        </p>
      </header>

      {/* ===== СЕКЦИЯ 1: Переключатель металлов ===== */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {Object.entries(METALS).map(([key, cfg]) => {
          const isActive = metal === key;
          const Icon = cfg.icon;
          return (
            <button
              key={key}
              onClick={() => setMetal(key)}
              className={`group relative overflow-hidden rounded-2xl font-semibold transition-all duration-300 ${
                isActive
                  ? `bg-gradient-to-r ${cfg.gradient} text-slate-950 ${cfg.shadow} scale-105`
                  : 'bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/50 hover:scale-105'
              } px-6 py-3.5 text-sm sm:text-base`}
            >
              {isActive && <div className="absolute inset-0 bg-white/10 blur-xl" />}
              <span className="relative z-10 flex items-center gap-2.5">
                <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110 rotate-6' : 'group-hover:scale-110'}`} />
                <span>{cfg.name}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Индикатор загрузки */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <RefreshCw className="w-10 h-10 text-amber-500 animate-spin" />
          <p className="text-slate-400 font-medium tracking-wide animate-pulse">Анализ рынков...</p>
        </div>
      )}

      {/* Ошибка */}
      {error && !loading && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-5 rounded-2xl flex items-center gap-4 mb-8 shadow-lg shadow-red-500/5">
          <AlertCircle className="w-6 h-6 shrink-0" />
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      {/* ===== СЕКЦИЯ 2: Детальный анализ выбранного металла ===== */}
      {!loading && data && (
        <>
          {/* Бейдж текущего металла */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/40 backdrop-blur-md border border-slate-700/50 rounded-2xl px-6 py-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl" style={{ backgroundColor: `${config.color}20`, color: config.color }}>
                <CurrentIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Выбранный металл</div>
                <div className="text-lg font-bold" style={{ color: config.color }}>{config.name}</div>
              </div>
            </div>
          </div>

          {/* Карточки с ценами и анализом */}
          <div className="grid gap-6 md:grid-cols-2 mb-12">
            {/* Источники цен */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-700/50 rounded-3xl p-8 shadow-xl">
              <h2 className="text-lg font-semibold text-slate-300 mb-6 flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                  <ArrowRight className="w-5 h-5" />
                </div>
                Биржевые сводки
              </h2>
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex justify-between items-center group hover:border-amber-500/30 transition-all duration-300 hover:scale-[1.02]">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-8 bg-amber-400 rounded-full" />
                    <span className="font-medium text-slate-300">Metalprice API</span>
                  </div>
                  <span className="text-2xl font-bold text-amber-400 tracking-tight font-mono">
                    ${data.metalprice_api_price}
                  </span>
                </div>
                <div className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex justify-between items-center group hover:border-teal-500/30 transition-all duration-300 hover:scale-[1.02]">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-8 bg-teal-400 rounded-full" />
                    <span className="font-medium text-slate-300">Alpha Vantage</span>
                  </div>
                  <span className="text-2xl font-bold text-teal-400 tracking-tight font-mono">
                    ${data.alpha_vantage_price}
                  </span>
                </div>
              </div>
            </div>

            {/* Анализ спреда */}
            <div className="bg-slate-900/40 backdrop-blur-md border border-slate-700/50 rounded-3xl p-8 shadow-xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[50px] rounded-full pointer-events-none" />
              <div className="relative z-10">
                <h2 className="text-lg font-semibold text-slate-300 mb-6 flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                  Анализ спреда
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-700/50">
                    <span className="text-slate-400 font-medium">Чистая разница:</span>
                    <span className="text-lg font-bold text-slate-200 font-mono">${data.difference_abs}</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-slate-700/50">
                    <span className="text-slate-400 font-medium">В процентах:</span>
                    <span className="text-lg font-bold text-slate-200 bg-slate-800 py-1 px-3 rounded-lg font-mono">
                      {data.difference_percent}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-emerald-900/20 border border-emerald-500/30 flex items-center gap-5 relative z-10">
                <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-xs text-emerald-500/80 uppercase tracking-widest font-bold mb-1">
                    Где выгоднее покупать
                  </div>
                  <div className="text-xl font-extrabold text-emerald-400">
                    {data.cheaper_source}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ===== СЕКЦИЯ 3: График сравнения всех металлов ===== */}
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-700/50 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Сравнение динамики всех металлов</h2>
              <p className="text-xs text-slate-400">Переключайте периоды и скрывайте ненужные линии</p>
            </div>
          </div>

          {/* Переключатель периода */}
          <div className="flex items-center gap-2 bg-slate-800/50 border border-slate-700/50 rounded-xl p-1">
            {periods.map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.key}
                  onClick={() => setPeriod(p.key)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-300 ${
                    period === p.key
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{p.label}</span>
                  <span className="sm:hidden">{p.key}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Кнопки скрытия/показа металлов */}
        <div className="flex flex-wrap justify-center gap-3 mb-6">
          {Object.entries(METALS).map(([key, cfg]) => {
            const isVisible = visibleMetals.includes(key);
            return (
              <button
                key={key}
                onClick={() => toggleMetal(key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                  isVisible
                    ? 'border-opacity-50 hover:scale-105'
                    : 'bg-slate-800/30 text-slate-500 border-transparent opacity-50 hover:opacity-75'
                }`}
                style={{
                  backgroundColor: isVisible ? `${cfg.color}20` : undefined,
                  color: isVisible ? cfg.color : undefined,
                  borderColor: isVisible ? cfg.color : undefined
                }}
              >
                {isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                {cfg.name}
              </button>
            );
          })}
        </div>

        {/* Сам график */}
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                {Object.entries(METALS).map(([key, cfg]) => (
                  <linearGradient key={key} id={`color-${key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={cfg.color} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={cfg.color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(51, 65, 85, 0.3)" vertical={false} />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} />
              <Tooltip content={<CustomTooltip />} />
              {Object.keys(METALS).map(key => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={METALS[key].name}
                  stroke={METALS[key].color}
                  strokeWidth={2.5}
                  fill={`url(#color-${key})`}
                  hide={!visibleMetals.includes(key)}
                  dot={false}
                  activeDot={{ r: 6, fill: METALS[key].color, stroke: '#020617', strokeWidth: 2 }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Статистика под графиком */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800">
          {visibleMetals.map(key => {
            const cfg = METALS[key];
            const prices = chartData.map(d => d[key]).filter(Boolean);
            if (prices.length === 0) return null;
            return (
              <div key={key} className="p-3 rounded-xl bg-slate-800/30 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cfg.color }} />
                  <span className="text-xs text-slate-400">{cfg.name}</span>
                </div>
                <div className="text-sm font-bold" style={{ color: cfg.color }}>
                  ${prices[prices.length - 1]?.toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Подсказка про историю */}
      <div className="mt-6 flex items-start gap-3 p-4 rounded-2xl bg-blue-500/5 border border-blue-500/20 text-blue-300">
        <div className="p-2 bg-blue-500/20 rounded-xl">
          <Clock className="w-5 h-5" />
        </div>
        <div className="text-sm">
          <span className="font-semibold">Запрос сохранён:</span> каждое переключение металла автоматически отправляет данные на сервер и добавляет запись в{' '}
          <span className="font-semibold text-blue-400">Историю</span>.
        </div>
      </div>
    </div>
  );
}

export default ComparePage;