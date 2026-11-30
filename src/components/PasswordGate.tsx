import { Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import { useState } from 'react';
import type { ThemeMode } from '../hooks/useTheme';
import { ThemeToggle } from './ui/ThemeToggle';

interface PasswordGateProps {
  expectedPassword: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onUnlock: () => void;
  onBackToCatalog: () => void;
}

export function PasswordGate({
  expectedPassword,
  theme,
  onToggleTheme,
  onUnlock,
  onBackToCatalog,
}: PasswordGateProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    if (password === expectedPassword) {
      setError(false);
      onUnlock();
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([80, 40, 80]);
    }
    setError(true);
  };

  return (
    <main className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4 transition-colors duration-200">
      <div className="relative bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-xl border-2 border-slate-200 dark:border-slate-800 text-center animate-modal-in">
        <div className="absolute top-4 right-4">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>

        <div className="relative w-24 h-24 mx-auto mb-3">
          <img
            src="/dulka-logo.svg"
            alt="Logo Dulka Chup-Chup"
            className="w-24 h-24 rounded-full shadow-md"
          />
          <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center border-2 border-white dark:border-slate-900 shadow">
            <Lock className="w-4 h-4" />
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Dulka • Balcão
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-400 mt-1">
          Área da Dona Dulcineia. Digite a senha para liberar a edição.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
          <div>
            <label
              htmlFor="seller-password"
              className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Senha do Balcão
            </label>
            <div className="relative">
              <input
                id="seller-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                autoFocus
                required
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(false);
                }}
                className={`w-full text-lg font-semibold pl-4 pr-14 py-4 rounded-2xl border-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none transition-colors ${
                  error
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-slate-300 dark:border-slate-700 focus:border-[#4BBBC2]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors touch-manipulation"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-red-600 dark:text-red-400 font-bold text-sm text-center animate-fade-in"
            >
              Senha incorreta, tente novamente.
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[56px] py-4 px-5 rounded-2xl bg-[#3CAAB2] hover:bg-[#31939A] active:scale-95 text-white font-extrabold text-lg shadow-md flex items-center justify-center gap-2 transition-all touch-manipulation"
          >
            <LogIn className="w-5 h-5" />
            Entrar no Balcão
          </button>

          <button
            type="button"
            onClick={onBackToCatalog}
            className="w-full min-h-[48px] py-3 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 text-slate-700 dark:text-slate-200 font-bold text-base transition-all touch-manipulation"
          >
            Voltar para o Catálogo
          </button>
        </form>
      </div>
    </main>
  );
}
