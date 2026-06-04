import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Coins, History, Activity, Settings, LogIn, LogOut } from 'lucide-react';

// Импорт страниц компонентов
import ComparePage from './pages/ComparePage';
import HistoryPage from './pages/HistoryPage';
import StatusPage from './pages/StatusPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

function App() {
  const [user, setUser] = useState(null);

  // Проверка сессии пользователя при загрузке приложения
  useEffect(() => {
    const savedUser = localStorage.getItem('user_email');
    if (savedUser) setUser(savedUser);
  }, []);

  // Функция выхода из аккаунта
  const handleLogout = () => {
    localStorage.removeItem('user_token');
    localStorage.removeItem('user_email');
    setUser(null);
  };

  // Стили «Неоновой капсулы» (Вариант 1) для NavLink
  const getNavLinkClass = ({ isActive }) => 
    `group flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-semibold text-sm tracking-wide border transition-all duration-300 ${
      isActive 
        ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.15)] scale-[1.02]' 
        : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900 hover:border-slate-800/80 hover:text-slate-200'
    }`;

  return (
    <Router>
      {/* Главный контейнер с темной премиум-темой */}
      <div className="relative min-h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
        
        {/* Фоновые декоративные свечения */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-amber-500/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-teal-500/5 blur-[120px] pointer-events-none" />

        {/* Шапка сайта с эффектом размытия стекла */}
        <nav className="sticky top-0 z-50 bg-slate-950/70 backdrop-blur-md border-b border-slate-800/60 shadow-sm">
          <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
            
            {/* Логотип */}
            <div className="flex items-center gap-3 cursor-pointer group shrink-0">
              <div className="p-2.5 bg-amber-500/10 rounded-xl group-hover:bg-amber-500/20 transition-colors">
                <Coins className="w-6 h-6 text-amber-500" />
              </div>
              <span className="font-extrabold text-lg sm:text-xl tracking-wide bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">
                MetalCheck
              </span>
            </div>
            
            {/* Навигационное меню (Вариант 1) */}
            <div className="flex gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-1">
              <NavLink to="/" className={getNavLinkClass}>
                <Coins className="w-4 h-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" /> 
                <span className="hidden md:inline">Сравнение</span>
              </NavLink>

              <NavLink to="/history" className={getNavLinkClass}>
                <History className="w-4 h-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" /> 
                <span className="hidden md:inline">История</span>
              </NavLink>

              <NavLink to="/status" className={getNavLinkClass}>
                <Activity className="w-4 h-4 transition-transform duration-300 group-hover:scale-110 group-hover:animate-pulse" /> 
                <span className="hidden md:inline">Статус</span>
              </NavLink>

              <NavLink to="/settings" className={getNavLinkClass}>
                <Settings className="w-4 h-4 transition-transform duration-500 group-hover:rotate-90" /> 
                <span className="hidden md:inline">Настройки</span>
              </NavLink>
            </div>

            {/* Правый блок: Профиль / Кнопка входа */}
            <div className="flex items-center gap-2 shrink-0">
              {user ? (
                <div className="flex items-center gap-3">
                  {/* Почта вошедшего пользователя */}
                  <span className="text-xs font-semibold text-slate-400 hidden lg:inline bg-slate-900/80 px-3 py-2 rounded-xl border border-slate-800/80 tracking-wide">
                    {user}
                  </span>
                  {/* Кнопка Выйти */}
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3.5 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition-all duration-300 font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-500/5 active:scale-95"
                  >
                    <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Выйти</span>
                  </button>
                </div>
              ) : (
                /* Кнопка Войти */
                <NavLink 
                  to="/login" 
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 rounded-xl transition-all duration-300 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/10 active:scale-95"
                >
                  <LogIn className="w-4 h-4" /> Войти
                </NavLink>
              )}
            </div>

          </div>
        </nav>

        {/* Главный контейнер для страниц */}
        <main className="relative z-10 p-6 md:p-12 max-w-5xl mx-auto">
          <Routes>
            <Route path="/" element={<ComparePage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/status" element={<StatusPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            
            {/* Маршруты авторизации (если пользователь авторизован, его редиректит на главную) */}
            <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage onLogin={(email) => setUser(email)} />} />
            <Route path="/register" element={user ? <Navigate to="/" /> : <RegisterPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;