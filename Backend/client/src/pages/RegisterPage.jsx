import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Mail, Lock, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';

function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const localErrors = {};
    if (!email) localErrors.email = 'Email обязателен';
    else if (!/\S+@\S+\.\S+/.test(email)) localErrors.email = 'Некорректный формат email';
    
    if (!password) localErrors.password = 'Пароль обязателен';
    else if (password.length < 6) localErrors.password = 'Пароль должен быть не менее 6 символов';
    
    if (password !== confirmPassword) localErrors.confirmPassword = 'Пароли не совпадают';
    
    setErrors(localErrors);
    return Object.keys(localErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    try {
      await axios.post('http://127.0.0.1:8000/api/v1/auth/register', {
        email,
        password,
        confirm_password: confirmPassword
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setServerError(err.response?.data?.detail || 'Ошибка регистрации');
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-md mx-auto mt-4">
      <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <h2 className="text-3xl font-extrabold text-center bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent mb-2">
          Регистрация
        </h2>
        <p className="text-slate-400 text-center text-sm mb-8">Создайте учетную запись для мониторинга</p>

        {success ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-6 rounded-2xl text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-400 animate-bounce" />
            <p className="font-bold">Регистрация успешна!</p>
            <p className="text-xs text-slate-400">Перенаправление на страницу входа...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {serverError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email адрес</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
                <input
                  type="text"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full bg-slate-950/60 border ${errors.email ? 'border-red-500/50' : 'border-slate-800'} focus:border-amber-500/50 rounded-xl py-3.5 pl-12 pr-4 text-slate-200 placeholder-slate-600 focus:outline-none transition-all`}
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Пароль</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
                <input
                  type="password"
                  placeholder="Минимум 6 символов"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-slate-950/60 border ${errors.password ? 'border-red-500/50' : 'border-slate-800'} focus:border-amber-500/50 rounded-xl py-3.5 pl-12 pr-4 text-slate-200 placeholder-slate-600 focus:outline-none transition-all`}
                />
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.password}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Подтвердите пароль</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
                <input
                  type="password"
                  placeholder="Повторите пароль"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full bg-slate-950/60 border ${errors.confirmPassword ? 'border-red-500/50' : 'border-slate-800'} focus:border-amber-500/50 rounded-xl py-3.5 pl-12 pr-4 text-slate-200 placeholder-slate-600 focus:outline-none transition-all`}
                />
              </div>
              {errors.confirmPassword && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.confirmPassword}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl transition-all shadow-lg shadow-amber-500/5 mt-4 flex items-center justify-center gap-2"
            >
              <UserPlus className="w-5 h-5" /> Создать аккаунт
            </button>
          </form>
        )}

        <p className="text-center text-sm text-slate-400 mt-8">
          Уже зарегистрированы?{' '}
          <Link to="/login" className="text-amber-400 hover:text-amber-300 font-medium underline underline-offset-4">
            Войти
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;