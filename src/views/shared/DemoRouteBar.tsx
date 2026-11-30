import { Sparkles, Store, User } from 'lucide-react';

interface DemoRouteBarProps {
  viewMode: 'seller' | 'client';
  sellerPath: string;
  onNavigate: (path: string) => void;
}

export function DemoRouteBar({
  viewMode,
  sellerPath,
  onNavigate,
}: DemoRouteBarProps) {
  return (
    <div className="bg-slate-900 dark:bg-slate-950 dark:border-b dark:border-slate-800 text-white px-3 py-2.5 sticky top-0 z-40 shadow-md">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Alternar rota (modo teste):</span>
        </div>

        <div className="flex bg-slate-800 p-1 rounded-xl w-full sm:w-auto">
          <button
            type="button"
            onClick={() => onNavigate(sellerPath)}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              viewMode === 'seller'
                ? 'bg-emerald-500 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Store className="w-4 h-4" />
            Balcão ({sellerPath})
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              viewMode === 'client'
                ? 'bg-[#4BBBC2] text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            Cliente (/)
          </button>
        </div>
      </div>
    </div>
  );
}
