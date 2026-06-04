import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Server, ShieldCheck, DatabaseZap } from 'lucide-react';

const BACKEND_URL = 'http://127.0.0.1:8000';

function StatusPage() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    axios.get(`${BACKEND_URL}/api/v1/status`).then(res => setStatus(res.data));
  }, []);

  const StatusPulse = ({ active }) => (
    <span className="relative flex h-3 w-3">
      {active && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
      <span className={`relative inline-flex rounded-full h-3 w-3 ${active ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
    </span>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-teal-500/10 rounded-2xl border border-teal-500/20">
          <Server className="w-8 h-8 text-teal-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Системный статус</h1>
          <p className="text-slate-400 text-sm mt-1">Проверка работоспособности узлов и API</p>
        </div>
      </div>
      
      {status ? (
        <div className="grid gap-4">
          {/* Главный сервер */}
          <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-700/50 flex justify-between items-center shadow-lg">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-slate-800 rounded-lg"><Server className="w-5 h-5 text-slate-300" /></div>
              <div>
                <h3 className="font-semibold text-slate-200">Главный сервер (FastAPI)</h3>
                <p className="text-xs text-slate-500 mt-1">Основаное ядро приложения</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <StatusPulse active={status.api_status === "Active"} />
              <span className="text-emerald-400 text-sm font-bold tracking-wide uppercase">Online</span>
            </div>
          </div>

          {/* Ключи API */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-700/50 shadow-lg flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="p-2 bg-amber-500/10 rounded-lg"><ShieldCheck className="w-5 h-5 text-amber-500" /></div>
                <StatusPulse active={status.metalprice_key_configured} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-200">Ключ Metalprice</h3>
                <p className={`text-sm mt-1 font-medium ${status.metalprice_key_configured ? 'text-emerald-500' : 'text-red-400'}`}>
                  {status.metalprice_key_configured ? 'Подключен и активен' : 'Ключ не найден (.env)'}
                </p>
              </div>
            </div>

            <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-700/50 shadow-lg flex flex-col justify-between">
              <div className="flex justify-between items-start mb-6">
                <div className="p-2 bg-teal-500/10 rounded-lg"><ShieldCheck className="w-5 h-5 text-teal-500" /></div>
                <StatusPulse active={status.alpha_vantage_key_configured} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-200">Ключ Alpha Vantage</h3>
                <p className={`text-sm mt-1 font-medium ${status.alpha_vantage_key_configured ? 'text-emerald-500' : 'text-red-400'}`}>
                  {status.alpha_vantage_key_configured ? 'Подключен и активен' : 'Ключ не найден (.env)'}
                </p>
              </div>
            </div>
          </div>

          {/* Кеш */}
          <div className="mt-4 bg-slate-800/40 p-5 rounded-2xl border border-slate-700 border-dashed flex justify-center items-center gap-3">
            <DatabaseZap className="w-5 h-5 text-slate-500" />
            <span className="text-slate-400 text-sm font-medium">Элементов в кеше оперативной памяти: <b className="text-slate-200">{status.cached_items_count}</b></span>
          </div>
        </div>
      ) : (
        <div className="flex justify-center py-20">
          <span className="text-slate-500 animate-pulse font-medium tracking-wider">Пинг систем...</span>
        </div>
      )}
    </div>
  );
}

export default StatusPage;