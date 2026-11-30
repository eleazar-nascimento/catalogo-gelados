import { AlertCircle, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { FLAVOR_THEMES } from '../../constants/catalog';
import type { Product } from '../../domain/entities/catalog';
import { formatBRL, isMultiIcon } from '../../domain/rules/catalogRules';

interface ClientProductCardProps {
  product: Product;
  index: number;
  isStoreOpen: boolean;
  qtyInCart: number;
  onUpdateCart: (product: Product, delta: number) => void;
}

export function ClientProductCard({
  product,
  index,
  isStoreOpen,
  qtyInCart,
  onUpdateCart,
}: ClientProductCardProps) {
  const flavorTheme = FLAVOR_THEMES[product.theme] || FLAVOR_THEMES.sky;
  const isOut = product.stock === 0;
  const isLastUnits = product.stock > 0 && product.stock <= 5;

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 35, 245)}ms` }}
      className={`animate-card-in rounded-3xl p-5 border transition-all duration-200 flex flex-col justify-between ${
        isOut
          ? 'bg-slate-100 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-65'
          : product.featured
            ? 'bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700/80 shadow-sm hover:shadow-md hover:-translate-y-0.5'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md hover:-translate-y-0.5'
      }`}
    >
      <div>
        {product.imageUrl ? (
          <div className="relative -mx-2 -mt-2 mb-3 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className={`w-full h-44 object-cover ${
                isOut ? 'grayscale opacity-75' : ''
              }`}
            />
            <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
              {isOut ? (
                <span className="bg-slate-900/85 text-white text-xs font-extrabold uppercase px-3 py-1.5 rounded-full backdrop-blur-xs">
                  Acabou
                </span>
              ) : isLastUnits ? (
                <span className="bg-amber-400 text-slate-950 text-xs font-extrabold px-3 py-1.5 rounded-full shadow flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Restam {product.stock} un.!
                </span>
              ) : (
                <span className="bg-emerald-600/95 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow backdrop-blur-xs">
                  Restam {product.stock} un.
                </span>
              )}
              {product.featured && !isOut && (
                <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full shadow">
                  <Star className="w-3 h-3 fill-current" />
                  Destaque
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-2">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 leading-none ${
                isMultiIcon(product.emoji)
                  ? 'text-xl tracking-tighter'
                  : 'text-3xl'
              } ${
                isOut
                  ? 'bg-slate-200 dark:bg-slate-800 grayscale'
                  : flavorTheme.iconBg
              }`}
            >
              {product.emoji}
            </div>

            <div className="flex flex-col items-end gap-1">
              {isOut ? (
                <span className="bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-400 text-xs font-extrabold uppercase px-3 py-1.5 rounded-full">
                  Acabou
                </span>
              ) : isLastUnits ? (
                <span className="bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-xs font-extrabold px-3 py-1.5 rounded-full flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Restam {product.stock} un.!
                </span>
              ) : (
                <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80 text-xs font-bold px-3 py-1.5 rounded-full">
                  Restam {product.stock} un.
                </span>
              )}
              {product.featured && !isOut && (
                <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-950 text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full">
                  <Star className="w-3 h-3 fill-current" />
                  Destaque
                </span>
              )}
            </div>
          </div>
        )}

        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {product.category}
          </p>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
            {product.name}
          </h2>
          {product.description && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-snug">
              {product.description}
            </p>
          )}
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {formatBRL(product.price)}
          </p>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
        {!isStoreOpen ? (
          <button
            type="button"
            disabled
            className="w-full py-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-500 font-bold text-sm cursor-not-allowed"
          >
            Loja fechada no momento
          </button>
        ) : isOut ? (
          <button
            type="button"
            disabled
            className="w-full py-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 font-bold text-sm cursor-not-allowed"
          >
            Indisponível no momento
          </button>
        ) : qtyInCart === 0 ? (
          <button
            type="button"
            onClick={() => onUpdateCart(product, 1)}
            className="w-full py-3 px-4 rounded-xl bg-[#3CAAB2] hover:bg-[#31939A] active:scale-95 text-white font-bold text-base flex items-center justify-center gap-2 transition-all shadow-xs touch-manipulation"
          >
            <ShoppingBag className="w-4 h-4" />
            Pedir
          </button>
        ) : (
          <div className="flex items-center justify-between bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 rounded-xl p-1.5">
            <button
              type="button"
              onClick={() => onUpdateCart(product, -1)}
              aria-label={`Remover 1 ${product.name} do pedido`}
              className="w-10 h-10 rounded-lg bg-white dark:bg-slate-900 text-[#2A7C84] dark:text-[#66D1D8] font-black flex items-center justify-center shadow-xs hover:bg-sky-100 dark:hover:bg-slate-700 active:scale-95 transition-all touch-manipulation"
            >
              <Minus className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-slate-900 dark:text-white text-base">
              {qtyInCart} no pedido
            </span>
            <button
              type="button"
              onClick={() => onUpdateCart(product, 1)}
              disabled={qtyInCart >= product.stock}
              aria-label={`Adicionar 1 ${product.name} ao pedido`}
              className={`w-10 h-10 rounded-lg font-black flex items-center justify-center shadow-xs transition-all active:scale-95 touch-manipulation ${
                qtyInCart >= product.stock
                  ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  : 'bg-[#3CAAB2] text-white hover:bg-[#31939A]'
              }`}
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
