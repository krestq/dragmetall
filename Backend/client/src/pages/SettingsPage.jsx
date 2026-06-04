import React from 'react';
import { Settings, Bell, Palette } from 'lucide-react';

function SettingsPage() {
  return (
    <div className="animate-in fade-in duration-500 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Settings className="text-slate-400" /> Настройки (Демо)
      </h1>
      
      <div className="space-y-4">
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <Palette className="w-5 h-5 text-amber-500" />
            <h2 className="font-medium text-lg">Тема интерфейса</h2>
          </div>
          <div className="flex gap-4">
            <button className="px-4 py-2 bg-slate-900 border border-amber-500/50 rounded-lg text-amber-500 text-sm">Темная (Текущая)</button>
            <button className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-400 text-sm opacity-50 cursor-not-allowed">Светлая (В разработке)</button>
          </div>
        </div>

        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <Bell className="w-5 h-5 text-teal-500" />
            <h2 className="font-medium text-lg">Уведомления об изменении цен</h2>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="w-5 h-5 accent-amber-500 rounded bg-slate-900 border-slate-700" disabled />
            <span className="text-slate-400 text-sm">Присылать alert при расхождении больше 5%</span>
          </label>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;