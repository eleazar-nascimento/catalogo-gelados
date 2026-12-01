import { Megaphone, Power, Search, X } from 'lucide-react';
import { useMemo } from 'react';
import { ClientCardSkeleton } from '../../components/ui/Skeleton';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { FILTER_CATEGORIES } from '../../constants/catalog';
import type { Product, StoreSettings } from '../../domain/entities/catalog';
import {
  buildCartItems,
  filterAndSortClientProducts,
  formatBRL,
} from '../../domain/rules/catalogRules';
import type { ThemeMode } from '../../hooks/useTheme';
import { useCartStore } from '../../store/useCartStore';
import { CartCheckoutModal } from './CartCheckoutModal';
import { ClientProductCard } from './ClientProductCard';

interface ClientCatalogViewProps {
  products: Product[];
  isLoading: boolean;
  settings: StoreSettings;
  storeName: string;
  ownerName: string;
  whatsappPhone: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function ClientCatalogView({
  products,
  isLoading,
  settings,
  storeName,
  ownerName,
  whatsappPhone,
  theme,
  onToggleTheme,
}: ClientCatalogViewProps) {
  const cart = useCartStore((s) => s.cart);
  const updateCart = useCartStore((s) => s.updateCart);
  const setCartOpen = useCartStore((s) => s.setCartOpen);
  const selectedCategory = useCartStore((s) => s.selectedCategory);
  const setSelectedCategory = useCartStore((s) => s.setSelectedCategory);
  const clientSearch = useCartStore((s) => s.clientSearch);
  const setClientSearch = useCartStore((s) => s.setClientSearch);
  const onlyAvailableClient = useCartStore((s) => s.onlyAvailableClient);
  const toggleOnlyAvailableClient = useCartStore(
    (s) => s.toggleOnlyAvailableClient,
  );

  const visibleProducts = useMemo(
    () =>
      filterAndSortClientProducts(
        products,
        selectedCategory,
        onlyAvailableClient,
        clientSearch,
      ),
    [products, selectedCategory, onlyAvailableClient, clientSearch],
  );

  const cartItems = useMemo(
    () => buildCartItems(cart, products),
    [cart, products],
  );
  const totalCartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const totalCartPrice = cartItems.reduce(
    (acc, item) => acc + item.price * item.qty,
    0,
  );

  return (
    <main
      key="client-view"
      className="max-w-4xl mx-auto px-4 pt-5 animate-fade-in"
    >
      <header className="relative bg-gradient-to-br from-[#4BBBC2] via-[#3CAAB2] to-[#2F8F98] dark:from-[#2C7F87] dark:via-[#22666E] dark:to-[#194E55] text-white rounded-3xl p-5 sm:p-6 shadow-md mb-5 transition-colors duration-200">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src="/dulka-logo.svg"
              alt={`Logo ${storeName}`}
              className="w-16 h-16 sm:w-24 sm:h-24 rounded-full shrink-0 shadow-lg ring-4 ring-white/30"
            />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-xs text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    settings.isOpen
                      ? 'bg-emerald-300 animate-pulse'
                      : 'bg-red-300'
                  }`}
                />
                {settings.isOpen
                  ? 'Estoque atualizado em tempo real'
                  : 'Fechado no momento'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                {storeName}
              </h1>
              <p className="text-white/90 text-sm sm:text-base mt-1">
                Gelados da {ownerName} — escolha seus sabores e monte o pedido
                pelo WhatsApp!
              </p>
            </div>
          </div>

          <ThemeToggle
            theme={theme}
            onToggle={onToggleTheme}
            variant="glass"
            className="shrink-0"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pt-5 pb-1 no-scrollbar">
          {FILTER_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all active:scale-95 touch-manipulation ${
                  active
                    ? 'bg-white text-[#2A7C84] shadow'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </header>

      {!settings.isOpen && (
        <div className="mb-5 rounded-2xl p-4 bg-red-50 dark:bg-red-950/50 border-2 border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 flex items-center gap-3 animate-fade-in">
          <Power className="w-6 h-6 shrink-0 text-red-600 dark:text-red-400" />
          <div>
            <p className="font-extrabold text-base">Loja fechada no momento</p>
            <p className="text-sm opacity-90">{settings.closedMessage}</p>
          </div>
        </div>
      )}

      {settings.isOpen && settings.promoBanner && (
        <div className="mb-5 rounded-2xl p-4 bg-rose-50 dark:bg-rose-950/40 border-2 border-[#F27B96]/50 text-rose-950 dark:text-rose-200 flex items-center gap-3 animate-fade-in">
          <Megaphone className="w-5 h-5 shrink-0 text-[#F27B96]" />
          <p className="text-sm sm:text-base font-bold">
            {settings.promoBanner}
          </p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5 mb-5">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={clientSearch}
            onChange={(e) => setClientSearch(e.target.value)}
            placeholder="Buscar sabor (ex: ninho, morango, coco...)"
            className="w-full pl-11 pr-10 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm sm:text-base focus:border-[#4BBBC2] focus:outline-none transition-colors"
          />
          {clientSearch && (
            <button
              type="button"
              onClick={() => setClientSearch('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={toggleOnlyAvailableClient}
          className={`min-h-[48px] px-4 py-2.5 rounded-2xl border-2 font-bold text-sm whitespace-nowrap transition-all active:scale-95 touch-manipulation ${
            onlyAvailableClient
              ? 'bg-[#3CAAB2] text-white border-[#3CAAB2] shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          {onlyAvailableClient ? '✓ Só disponíveis' : 'Só disponíveis'}
        </button>
      </div>

      <section
        aria-busy={isLoading}
        aria-label={isLoading ? 'Carregando catálogo' : 'Sabores disponíveis'}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {isLoading ? (
          ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'].map((id) => (
            <ClientCardSkeleton key={id} />
          ))
        ) : visibleProducts.length === 0 ? (
          <div className="sm:col-span-2 lg:col-span-3 bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center">
            <p className="text-4xl mb-2">❄️</p>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {clientSearch
                ? `Nenhum sabor encontrado para "${clientSearch}"`
                : 'Nenhum sabor disponível nesta categoria'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
              {clientSearch
                ? 'Tente buscar outro nome ou limpe a busca.'
                : `Em breve a ${ownerName} atualiza o freezer com novos sabores!`}
            </p>
          </div>
        ) : (
          visibleProducts.map((product, index) => (
            <ClientProductCard
              key={product.id}
              product={product}
              index={index}
              isStoreOpen={settings.isOpen}
              qtyInCart={Math.min(cart[product.id] || 0, product.stock)}
              onUpdateCart={updateCart}
            />
          ))
        )}
      </section>

      {settings.isOpen && totalCartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 max-w-2xl mx-auto animate-bounce-in">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full bg-[#25D366] hover:bg-[#1FB858] text-white p-4 rounded-2xl shadow-xl flex items-center justify-between transition-all active:scale-98 touch-manipulation"
          >
            <div className="flex items-center gap-3">
              <span className="bg-white text-emerald-700 font-black w-9 h-9 rounded-xl flex items-center justify-center text-base">
                {totalCartCount}
              </span>
              <div className="text-left">
                <p className="font-extrabold text-base leading-tight">
                  Ver meu pedido
                </p>
                <p className="text-xs text-white/90">
                  Toque para finalizar e enviar no WhatsApp
                </p>
              </div>
            </div>
            <span className="text-xl font-black">
              {formatBRL(totalCartPrice)}
            </span>
          </button>
        </div>
      )}

      <CartCheckoutModal
        items={cartItems}
        storeName={storeName}
        ownerName={ownerName}
        pixKey={settings.pixKey}
        whatsappPhone={whatsappPhone}
      />
    </main>
  );
}
