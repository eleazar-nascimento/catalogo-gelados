import { Edit3, Minus, Plus, Star, Trash2 } from 'lucide-react';
import { FLAVOR_THEMES } from '../../constants/catalog';
import type { Product } from '../../domain/entities/catalog';
import { formatBRL, isMultiIcon } from '../../domain/rules/catalogRules';

interface SellerProductCardProps {
  product: Product;
  index: number;
  isHighlighted: boolean;
  onUpdateStock: (id: string, delta: number) => void;
  onOpenExactStock: (product: Product) => void;
  onOpenEdit: (product: Product) => void;
  onRequestDelete: (product: Product) => void;
}

export function SellerProductCard({
  product,
  index,
  isHighlighted,
  onUpdateStock,
  onOpenExactStock,
  onOpenEdit,
  onRequestDelete,
}: SellerProductCardProps) {
  const flavorTheme = FLAVOR_THEMES[product.theme] || FLAVOR_THEMES.sky;
  const isOut = product.stock === 0;
  const isLow = product.stock > 0 && product.stock <= 5;

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 35, 210)}ms` }}
      className={`animate-card-in rounded-3xl p-5 border-2 transition-all duration-200 shadow-sm hover:shadow-md ${
        isOut
          ? 'bg-slate-200/80 dark:bg-slate-900/70 border-slate-300 dark:border-slate-800'
          : `${flavorTheme.bg} ${flavorTheme.border}`
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className={`w-16 h-16 rounded-2xl object-cover shrink-0 shadow-inner border border-slate-200/80 dark:border-slate-700 ${
                isOut ? 'grayscale opacity-75' : ''
              }`}
            />
          ) : (
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-inner leading-none transition-transform duration-200 ${
                isMultiIcon(product.emoji)
                  ? 'text-2xl tracking-tighter'
                  : 'text-4xl'
              } ${
                isOut
                  ? 'bg-slate-300 dark:bg-slate-800 grayscale'
                  : flavorTheme.iconBg
              }`}
            >
              {product.emoji}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap mb-1">
              <span
                className={`inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg ${
                  isOut ? 'bg-slate-500 text-white' : flavorTheme.badge
                }`}
              >
                {product.category}
              </span>
              {product.featured && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2 py-1 rounded-lg bg-amber-400 text-slate-950">
                  <Star className="w-3 h-3 fill-current" />
                  Destaque
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {product.name}
            </h2>
            {product.description && (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                {product.description}
              </p>
            )}
            <p className="text-lg font-bold text-slate-700 dark:text-slate-300 mt-0.5">
              {formatBRL(product.price)} cada
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onOpenEdit(product)}
            title="Editar sabor ou preço"
            aria-label={`Editar ${product.name}`}
            className="p-2.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800/80 rounded-xl transition-all active:scale-95 touch-manipulation"
          >
            <Edit3 className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onRequestDelete(product)}
            title="Remover sabor"
            aria-label={`Remover ${product.name}`}
            className="p-2.5 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-white/80 dark:hover:bg-slate-800/80 rounded-xl transition-all active:scale-95 touch-manipulation"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="mt-5 bg-white dark:bg-slate-900/95 rounded-2xl p-3 border-2 border-slate-200/90 dark:border-slate-700/80 shadow-inner flex items-center justify-between gap-2 transition-colors">
        <button
          type="button"
          onClick={() => onUpdateStock(product.id, -1)}
          disabled={isOut}
          aria-label={`Diminuir 1 de ${product.name}`}
          className={`w-20 h-20 sm:w-24 sm:h-20 rounded-2xl flex flex-col items-center justify-center font-black text-2xl transition-all select-none touch-manipulation ${
            isOut
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed'
              : 'bg-red-600 hover:bg-red-700 active:scale-95 text-white shadow-md'
          }`}
        >
          <Minus className="w-7 h-7 stroke-[3]" />
          <span className="text-sm font-extrabold -mt-1">1</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenExactStock(product)}
          title="Toque para digitar a quantidade exata"
          className={`flex-1 py-2 px-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 transition-all duration-200 flex flex-col items-center justify-center group touch-manipulation ${
            isHighlighted
              ? 'ring-4 ring-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 scale-105'
              : ''
          }`}
        >
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
            Tem no freezer
            <Edit3 className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200" />
          </span>
          <span
            className={`text-5xl sm:text-6xl font-black tracking-tight my-0.5 transition-colors ${
              isOut
                ? 'text-red-600 dark:text-red-400'
                : isLow
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-900 dark:text-white'
            }`}
          >
            {product.stock}
          </span>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 underline">
            {isOut ? 'ACABOU! (Toque p/ repor)' : 'Toque para digitar'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onUpdateStock(product.id, 1)}
          aria-label={`Adicionar 1 de ${product.name}`}
          className="w-20 h-20 sm:w-24 sm:h-20 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white flex flex-col items-center justify-center font-black text-2xl shadow-md transition-all select-none touch-manipulation"
        >
          <Plus className="w-7 h-7 stroke-[3]" />
          <span className="text-sm font-extrabold -mt-1">1</span>
        </button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onUpdateStock(product.id, -5)}
          disabled={isOut}
          className={`min-h-[54px] py-2.5 px-2 rounded-xl font-extrabold text-sm sm:text-base border-2 transition-all touch-manipulation ${
            isOut
              ? 'bg-slate-100 dark:bg-slate-800/60 text-slate-300 dark:text-slate-600 border-slate-200 dark:border-slate-800 cursor-not-allowed'
              : 'bg-white dark:bg-slate-900 hover:bg-red-50 dark:hover:bg-red-950/50 active:scale-95 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/70 shadow-xs'
          }`}
        >
          -5
        </button>
        <button
          type="button"
          onClick={() => onUpdateStock(product.id, -10)}
          disabled={isOut}
          className={`min-h-[54px] py-2.5 px-2 rounded-xl font-extrabold text-sm sm:text-base border-2 transition-all touch-manipulation ${
            isOut
              ? 'bg-slate-100 dark:bg-slate-800/60 text-slate-300 dark:text-slate-600 border-slate-200 dark:border-slate-800 cursor-not-allowed'
              : 'bg-white dark:bg-slate-900 hover:bg-red-50 dark:hover:bg-red-950/50 active:scale-95 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/70 shadow-xs'
          }`}
        >
          -10
        </button>
        <button
          type="button"
          onClick={() => onUpdateStock(product.id, 10)}
          className="min-h-[54px] py-2.5 px-2 rounded-xl font-extrabold text-sm sm:text-base border-2 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 active:scale-95 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/70 shadow-xs transition-all touch-manipulation"
        >
          Repor +10
        </button>
      </div>
    </article>
  );
}
