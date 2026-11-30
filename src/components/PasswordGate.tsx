import { Eye, EyeOff, Loader2, Lock, LogIn } from 'lucide-react';
import { useState } from 'react';
import type { ThemeMode } from '../hooks/useTheme';
import { ThemeToggle } from './ui/ThemeToggle';

interface PasswordGateProps {
  authMode: 'supabase' | 'local';
  defaultEmail: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSignIn: (email: string, password: string) => Promise<{ error: string | null }>;
  onBackToCatalog: () => void;
}

export function PasswordGate({
  authMode,
  defaultEmail,
  theme,
  onToggleTheme,
  onSignIn,
  onBackToCatalog,
}: PasswordGateProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || (authMode === 'supabase' && !email.trim())) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    const { error } = await onSignIn(email, password);
    setIsSubmitting(false);

    if (error) {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([80, 40, 80]);
      }
      setErrorMessage(error);
    }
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
          {authMode === 'supabase'
            ? 'Área da Dona Dulcineia. Entre com seu e-mail e senha.'
            : 'Área da Dona Dulcineia. Digite a senha para liberar a edição.'}
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4 text-left">
          {authMode === 'supabase' && (
            <div>
              <label
                htmlFor="seller-email"
                className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                E-mail
              </label>
              <input
                id="seller-email"
                type="email"
                autoComplete="email"
                autoFocus={!defaultEmail}
                required
                placeholder="ex: dulka@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full text-base sm:text-lg font-semibold px-4 py-3.5 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#4BBBC2] focus:outline-none transition-colors"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="seller-password"
              className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Senha
            </label>
            <div className="relative">
              <input
                id="seller-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                autoFocus={authMode === 'local' || Boolean(defaultEmail)}
                required
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className={`w-full text-lg font-semibold pl-4 pr-14 py-3.5 rounded-2xl border-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none transition-colors ${
                  errorMessage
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

          {errorMessage && (
            <p
              role="alert"
              className="text-red-600 dark:text-red-400 font-bold text-sm text-center animate-fade-in"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[56px] py-4 px-5 rounded-2xl bg-[#3CAAB2] hover:bg-[#31939A] disabled:opacity-70 active:scale-95 text-white font-extrabold text-lg shadow-md flex items-center justify-center gap-2 transition-all touch-manipulation"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Entrando...
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                Entrar no Balcão
              </>
            )}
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
