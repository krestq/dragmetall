import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, RefreshCw, Database, Filter } from 'lucide-react';

const BACKEND_URL = 'http://127.0.0.1:8000';

const METALS = {
  gold: { name: 'Золото', bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/20' },
  silver: { name: 'Серебро', bg: 'bg-slate-400/10', text: 'text-slate-300', border: 'border-slate-400/20' },
  platinum: { name: 'Платина', bg: 'bg-cyan-400/10', text: 'text-cyan-400', border: 'border-cyan-400/20' },
  palladium: { name: 'Палладий', bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' }
};

function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${BACKEND_URL}/api/v1/history`)
      .then(res => { setHistory(res.data.history || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filteredHistory = filter === 'all' ? history : history.filter(item => item.metal === filter);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
            <Clock className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-100">История запросов</h1>
            <p className="text-slate-400 text-sm mt-1">Последние проверки рыночных цен</p>
          </div>
        </div>
      </div>

      {/* Фильтры по металлам */}
      <div className="flex flex-wrap gap-2 mb-6 bg-slate-900/40 p-2 rounded-2xl border border-slate-800">
        <button onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            filter === 'all' ? 'bg-slate-700 text-white shadow-lg' : 'text-slate-400 hover:text-white'
          }`}>
          <Filter className="w-4 h-4 inline mr-2" />Все
        </button>
        {Object.entries(METALS).map(([key, cfg]) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              filter === key ? `${cfg.bg} ${cfg.text} shadow-lg` : 'text-slate-400 hover:text-white'
            }`}>
            {cfg.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-3xl border-dashed">
          <Database className="w-12 h-12 text-slate-600 mb-4" />
          <h3 className="text-xl font-semibold text-slate-300">История пуста</h3>
          <p className="text-slate-500 mt-2">Сделайте первый запрос на странице сравнения.</p>
        </div>
      ) : (
        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-800/80 text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="px-6 py-5 font-semibold">Время</th>
                  <th className="px-6 py-5 font-semibold">Металл</th>
                  <th className="px-6 py-5 font-semibold">Metalprice</th>
                  <th className="px-6 py-5 font-semibold">Alpha Vantage</th>
                  <th className="px-6 py-5 font-semibold">Выгода</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredHistory.map((item, idx) => {
                  const cfg = METALS[item.metal] || METALS.gold;
                  return (
                    <tr key={idx} className="hover:bg-slate-800/40 transition-colors duration-200 group">
                      <td className="px-6 py-4 text-slate-400 font-medium font-mono text-xs">
                        {new Date(item.time * 1000).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                          {cfg.name}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-300 group-hover:text-amber-400 transition-colors">${item.price_1}</td>
                      <td className="px-6 py-4 font-semibold text-slate-300 group-hover:text-teal-400 transition-colors">${item.price_2}</td>
                      <td className="px-6 py-4">
                        <span className="text-emerald-400 font-semibold bg-emerald-400/10 px-3 py-1 rounded-lg capitalize">
                          {item.cheaper}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default HistoryPage;