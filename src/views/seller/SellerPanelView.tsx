import {
  AlertTriangle,
  BarChart3,
  Check,
  Cloud,
  CloudOff,
  ImageDown,
  LogOut,
  Plus,
  Power,
  QrCode,
  RotateCcw,
  Settings,
  Snowflake,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { WhatsAppIcon } from '../../components/icons/WhatsAppIcon';
import { QrCodeModal } from '../../components/QrCodeModal';
import { SalesDashboard } from '../../components/SalesDashboard';
import { StoreSettingsModal } from '../../components/StoreSettingsModal';
import { Modal } from '../../components/ui/Modal';
import { SellerCardSkeleton } from '../../components/ui/Skeleton';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { FILTER_CATEGORIES } from '../../constants/catalog';
import type {
  Product,
  ProductFormState,
  SaleRecord,
  StoreSettings,
  ToastState,
} from '../../domain/entities/catalog';
import {
  buildSellerWhatsAppMessage,
  filterSellerProducts,
} from '../../domain/rules/catalogRules';
import type { ThemeMode } from '../../hooks/useTheme';
import { useCartStore } from '../../store/useCartStore';
import { productUseCases } from '../../use-cases/products/productUseCases';
import { generateStatusMenuImage } from '../../utils/menuCardGenerator';
import { ProductFormModal } from './ProductFormModal';
import { SellerProductCard } from './SellerProductCard';

interface SellerPanelViewProps {
  products: Product[];
  setProducts: (updater: (prev: Product[]) => Product[]) => void;
  isLoading: boolean;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  sales: SaleRecord[];
  settings: StoreSettings;
  storeName: string;
  ownerName: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogout: () => void;
  onUpdateSettings: (patch: Partial<StoreSettings>) => void;
  onQueueStockDelta: (id: string, delta: number) => void;
  onSetExactStockRemote: (id: string, stock: number) => Promise<void>;
  onSaveProductRemote: (
    product: Product,
    previousImageUrl?: string,
  ) => Promise<void>;
  onDeleteProductRemote: (product: Product) => Promise<void>;
  onRestoreSnapshotRemote: (snapshot: Product[]) => Promise<void>;
  onRecordSale: (product: Product, quantity: number) => string;
  onRemoveSale: (saleId: string) => void;
}

const triggerHaptic = () => {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(40);
  }
};

export function SellerPanelView({
  products,
  setProducts,
  isLoading,
  syncStatus,
  sales,
  settings,
  storeName,
  ownerName,
  theme,
  onToggleTheme,
  onLogout,
  onUpdateSettings,
  onQueueStockDelta,
  onSetExactStockRemote,
  onSaveProductRemote,
  onDeleteProductRemote,
  onRestoreSnapshotRemote,
  onRecordSale,
  onRemoveSale,
}: SellerPanelViewProps) {
  const sellerTab = useCartStore((s) => s.sellerTab);
  const setSellerTab = useCartStore((s) => s.setSellerTab);
  const selectedCategory = useCartStore((s) => s.selectedCategory);
  const setSelectedCategory = useCartStore((s) => s.setSelectedCategory);
  const onlyLowStockSeller = useCartStore((s) => s.onlyLowStockSeller);
  const setOnlyLowStockSeller = useCartStore((s) => s.setOnlyLowStockSeller);
  const openWhatsAppModal = useCartStore((s) => s.openWhatsAppModal);

  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [editingStockProduct, setEditingStockProduct] =
    useState<Product | null>(null);
  const [customStockInput, setCustomStockInput] = useState('');

  const [formModalState, setFormModalState] = useState<{
    open: boolean;
    product: Product | null;
    key: number;
  }>({ open: false, product: null, key: 0 });

  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const pulseProductCounter = (id: string) => {
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    setHighlightedId(id);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedId(null);
    }, 350);
  };

  const showUndoToast = (
    message: string,
    previousProducts: Product[],
    saleIdToUndo?: string,
  ) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, previousProducts, saleIdToUndo });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 6500);
  };

  const handleUndo = () => {
    if (!toast?.previousProducts) return;
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    triggerHaptic();
    const previous = toast.previousProducts;
    setProducts(() => previous);
    void onRestoreSnapshotRemote(previous);
    if (toast.saleIdToUndo) {
      onRemoveSale(toast.saleIdToUndo);
    }
    setToast(null);
  };

  const updateStock = (id: string, delta: number) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;

    const newStock = Math.max(0, target.stock + delta);
    const actualDelta = newStock - target.stock;
    if (actualDelta === 0) return;

    triggerHaptic();
    pulseProductCounter(id);
    const snapshot = [...products];

    setProducts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, stock: newStock } : item,
      ),
    );
    onQueueStockDelta(id, actualDelta);

    const saleId =
      actualDelta < 0 ? onRecordSale(target, Math.abs(actualDelta)) : undefined;
    const actionText =
      actualDelta < 0
        ? `Baixa salva: ${actualDelta} ${target.name}`
        : `Reposição salva: +${actualDelta} ${target.name}`;

    showUndoToast(actionText, snapshot, saleId);
  };

  const openExactStockModal = (product: Product) => {
    triggerHaptic();
    setEditingStockProduct(product);
    setCustomStockInput(String(product.stock));
  };

  const saveExactStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStockProduct) return;

    const parsed = Number.parseInt(customStockInput, 10);
    const finalStock = Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
    const diff = editingStockProduct.stock - finalStock;
    const snapshot = [...products];

    setProducts((prev) =>
      prev.map((item) =>
        item.id === editingStockProduct.id
          ? { ...item, stock: finalStock }
          : item,
      ),
    );
    pulseProductCounter(editingStockProduct.id);
    void onSetExactStockRemote(editingStockProduct.id, finalStock);

    const saleId =
      diff > 0 ? onRecordSale(editingStockProduct, diff) : undefined;
    showUndoToast(
      `Estoque ajustado: ${editingStockProduct.name} agora tem ${finalStock}`,
      snapshot,
      saleId,
    );
    setEditingStockProduct(null);
  };

  const handleSaveForm = (
    form: ProductFormState,
    editingProduct: Product | null,
  ) => {
    const snapshot = [...products];
    const nextProduct = productUseCases.buildProductFromForm(
      form,
      editingProduct,
    );

    if (editingProduct) {
      setProducts((prev) =>
        prev.map((item) => (item.id === nextProduct.id ? nextProduct : item)),
      );
      void onSaveProductRemote(nextProduct, editingProduct.imageUrl);
      showUndoToast(`Sabor atualizado: ${nextProduct.name}`, snapshot);
    } else {
      setProducts((prev) => [nextProduct, ...prev]);
      void onSaveProductRemote(nextProduct);
      showUndoToast(`Novo sabor adicionado: ${nextProduct.name}`, snapshot);
    }

    setFormModalState((prev) => ({ ...prev, open: false }));
  };

  const confirmDeleteProduct = () => {
    if (!productToDelete) return;
    const target = productToDelete;
    const snapshot = [...products];

    setProducts((prev) => prev.filter((p) => p.id !== target.id));
    void onDeleteProductRemote(target);
    setProductToDelete(null);
    showUndoToast(`Item removido: ${target.name}`, snapshot);
  };

  const handleShareWhatsApp = () => {
    triggerHaptic();
    const message = buildSellerWhatsAppMessage({
      products,
      storeName,
      publicUrl: `${window.location.origin}/`,
      promoBanner: settings.promoBanner,
    });
    openWhatsAppModal({
      title: 'Lista Pronta para Enviar no WhatsApp',
      message,
    });
  };

  const handleDownloadStatusArt = async () => {
    triggerHaptic();
    setIsGeneratingCard(true);
    try {
      const dataUrl = await generateStatusMenuImage(
        products,
        storeName,
        ownerName,
        `${window.location.origin}/`,
      );
      const link = document.createElement('a');
      link.download = `cardapio-dulka-${new Date().toISOString().slice(0, 10)}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Erro ao gerar imagem de Status:', err);
    } finally {
      setIsGeneratingCard(false);
    }
  };

  const lowStockCount = products.filter((p) => p.stock <= 5).length;
  const totalUnitsInStock = products.reduce((sum, p) => sum + p.stock, 0);

  const visibleProducts = useMemo(
    () => filterSellerProducts(products, selectedCategory, onlyLowStockSeller),
    [products, selectedCategory, onlyLowStockSeller],
  );

  return (
    <main
      key="seller-view"
      className="max-w-4xl mx-auto px-4 pt-5 animate-fade-in"
    >
      <header className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 shadow-sm border-2 border-slate-200 dark:border-slate-800 mb-5 transition-colors duration-200">
        {/* Linha superior: status de sincronização + ações rápidas */}
        <div className="flex items-center justify-between gap-2 mb-3.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap ${
              syncStatus === 'synced'
                ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
                : syncStatus === 'syncing'
                  ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                  : syncStatus === 'error'
                    ? 'bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {syncStatus === 'local' ? (
              <CloudOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Cloud className="w-3.5 h-3.5 shrink-0" />
            )}
            {syncStatus === 'synced'
              ? 'Salvo na nuvem'
              : syncStatus === 'syncing'
                ? 'Salvando...'
                : syncStatus === 'error'
                  ? 'Sem conexão'
                  : 'Salvo no aparelho'}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={() => setIsSettingsModalOpen(true)}
              title="Configurações (Pix, Promoção, Mensagem)"
              aria-label="Configurações da loja"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all active:scale-95 touch-manipulation"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic();
                onLogout();
              }}
              title="Sair do balcão e pedir senha novamente"
              className="min-h-[44px] inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/60 hover:border-red-200 dark:hover:border-red-800 hover:text-red-700 dark:hover:text-red-300 text-slate-700 dark:text-slate-200 font-bold text-sm sm:text-base transition-all active:scale-95 touch-manipulation"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>

        {/* Bloco da marca e resumo do freezer com largura total */}
        <div className="flex items-center gap-3.5 sm:gap-4 mb-4">
          <img
            src="/dulka-logo.svg"
            alt={`Logo ${storeName}`}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full shrink-0 shadow-xs"
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
              {storeName}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-0.5">
              Freezer da {ownerName}
            </p>
            <p className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-0.5 rounded-lg bg-[#4BBBC2]/15 text-slate-900 dark:text-white text-sm sm:text-base font-bold">
              Hoje:{' '}
              <strong className="text-[#23747C] dark:text-[#66D1D8]">
                {totalUnitsInStock}{' '}
                {totalUnitsInStock === 1 ? 'unidade' : 'unidades'}
              </strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic();
            onUpdateSettings({ isOpen: !settings.isOpen });
          }}
          className={`w-full mb-4 min-h-[52px] px-4 py-3 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all active:scale-[0.99] touch-manipulation ${
            settings.isOpen
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-900 dark:text-red-200'
          }`}
        >
          <div className="flex items-center gap-2.5 text-left">
            <span
              className={`w-3.5 h-3.5 rounded-full shrink-0 ${
                settings.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
              }`}
            />
            <div>
              <p className="font-extrabold text-sm sm:text-base leading-tight">
                {settings.isOpen
                  ? 'Loja Aberta — Recebendo pedidos'
                  : 'Loja Fechada — Pedidos pausados'}
              </p>
              <p className="text-xs opacity-80">
                Toque aqui para {settings.isOpen ? 'fechar' : 'abrir'} o
                catálogo
              </p>
            </div>
          </div>
          <span
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold ${
              settings.isOpen
                ? 'bg-emerald-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            <Power className="w-4 h-4" />
            {settings.isOpen ? 'Aberta' : 'Fechada'}
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2.5 mb-4 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setSellerTab('freezer')}
            className={`min-h-[48px] rounded-xl font-extrabold text-base flex items-center justify-center gap-2 transition-all active:scale-95 touch-manipulation ${
              sellerTab === 'freezer'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Snowflake className="w-5 h-5 text-[#4BBBC2]" />
            Freezer
          </button>
          <button
            type="button"
            onClick={() => setSellerTab('dashboard')}
            className={`min-h-[48px] rounded-xl font-extrabold text-base flex items-center justify-center gap-2 transition-all active:scale-95 touch-manipulation ${
              sellerTab === 'dashboard'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-5 h-5 text-[#F27B96]" />
            Vendas do Mês
          </button>
        </div>

        {sellerTab === 'freezer' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setFormModalState((prev) => ({
                    open: true,
                    product: null,
                    key: prev.key + 1,
                  }))
                }
                className="min-h-[56px] flex items-center justify-center gap-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white active:scale-95 text-white dark:text-slate-950 font-bold text-lg px-5 py-4 rounded-2xl shadow-sm transition-all touch-manipulation"
              >
                <Plus className="w-6 h-6" />
                Novo Sabor
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="min-h-[56px] flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1FB858] active:scale-95 text-white font-extrabold text-lg px-6 py-4 rounded-2xl shadow-md transition-all touch-manipulation"
              >
                <WhatsAppIcon className="w-6 h-6 shrink-0" />
                Mandar no WhatsApp
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-3">
              <button
                type="button"
                disabled={isGeneratingCard}
                onClick={() => void handleDownloadStatusArt()}
                className="min-h-[48px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl border-2 border-[#F27B96]/40 bg-[#F27B96]/10 hover:bg-[#F27B96]/20 text-rose-900 dark:text-rose-200 font-bold text-sm sm:text-base active:scale-95 transition-all touch-manipulation disabled:opacity-60"
              >
                <ImageDown className="w-5 h-5 shrink-0 text-[#F27B96]" />
                {isGeneratingCard ? 'Gerando...' : 'Arte p/ Status'}
              </button>

              <button
                type="button"
                onClick={() => setIsQrModalOpen(true)}
                className="min-h-[48px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl border-2 border-[#4BBBC2]/40 bg-[#4BBBC2]/10 hover:bg-[#4BBBC2]/20 text-teal-900 dark:text-teal-200 font-bold text-sm sm:text-base active:scale-95 transition-all touch-manipulation"
              >
                <QrCode className="w-5 h-5 shrink-0 text-[#4BBBC2]" />
                QR Code
              </button>
            </div>

            <nav
              aria-label="Categorias"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-5 border-t border-slate-200 dark:border-slate-800"
            >
              {FILTER_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[52px] py-3 px-3 rounded-2xl text-base sm:text-lg font-extrabold transition-all border-2 active:scale-95 touch-manipulation ${
                      isActive
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </nav>

            <div className="mt-3">
              <button
                type="button"
                onClick={() => setOnlyLowStockSeller(!onlyLowStockSeller)}
                className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl border-2 font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all active:scale-95 touch-manipulation ${
                  onlyLowStockSeller
                    ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                    : 'bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-300 border-amber-300/70 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-950/50'
                }`}
              >
                <AlertTriangle className="w-5 h-5 shrink-0" />
                {onlyLowStockSeller
                  ? `Mostrando só para produzir (${lowStockCount}) — Toque para ver todos`
                  : `Precisa Produzir (zerados ou acabando: ${lowStockCount})`}
              </button>
            </div>
          </>
        )}
      </header>

      {sellerTab === 'dashboard' ? (
        <SalesDashboard sales={sales} />
      ) : (
        <section
          aria-busy={isLoading}
          aria-label={
            isLoading ? 'Carregando estoque' : 'Lista de sabores no freezer'
          }
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {isLoading ? (
            ['s1', 's2', 's3', 's4'].map((id) => (
              <SellerCardSkeleton key={id} />
            ))
          ) : visibleProducts.length === 0 ? (
            <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-8 border-2 border-dashed border-slate-300 dark:border-slate-700 text-center">
              <p className="text-4xl mb-3">
                {onlyLowStockSeller ? '🎉' : '🍦'}
              </p>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {onlyLowStockSeller
                  ? 'Tudo abastecido por aqui!'
                  : 'Nenhum sabor cadastrado ainda'}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-400 mt-1 mb-5">
                {onlyLowStockSeller
                  ? 'Nenhum sabor está zerado ou com estoque baixo neste filtro.'
                  : 'Toque no botão abaixo para adicionar os sabores reais da Dulka Chup-Chup.'}
              </p>
              {onlyLowStockSeller ? (
                <button
                  type="button"
                  onClick={() => setOnlyLowStockSeller(false)}
                  className="min-h-[52px] inline-flex items-center justify-center gap-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 font-bold text-base px-6 py-3 rounded-2xl active:scale-95 transition-all touch-manipulation"
                >
                  Ver todos os sabores
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setFormModalState((prev) => ({
                      open: true,
                      product: null,
                      key: prev.key + 1,
                    }))
                  }
                  className="min-h-[56px] inline-flex items-center justify-center gap-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white active:scale-95 text-white dark:text-slate-950 font-bold text-lg px-6 py-3.5 rounded-2xl shadow-sm transition-all touch-manipulation"
                >
                  <Plus className="w-6 h-6" />
                  Cadastrar primeiro sabor
                </button>
              )}
            </div>
          ) : (
            visibleProducts.map((product, index) => (
              <SellerProductCard
                key={product.id}
                product={product}
                index={index}
                isHighlighted={highlightedId === product.id}
                onUpdateStock={updateStock}
                onOpenExactStock={openExactStockModal}
                onOpenEdit={(item) =>
                  setFormModalState((prev) => ({
                    open: true,
                    product: item,
                    key: prev.key + 1,
                  }))
                }
                onRequestDelete={setProductToDelete}
              />
            ))
          )}
        </section>
      )}

      {toast && (
        <div className="fixed bottom-4 left-4 right-4 z-50 max-w-xl mx-auto animate-bounce-in">
          <div className="bg-slate-900 dark:bg-slate-800 text-white p-4 rounded-2xl shadow-2xl border-2 border-slate-700 dark:border-slate-600 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Check className="w-6 h-6 text-emerald-400 shrink-0" />
              <p className="text-base sm:text-lg font-bold leading-snug">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={handleUndo}
              className="bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-base px-4 py-3 rounded-xl flex items-center gap-1.5 shrink-0 shadow transition-all touch-manipulation"
            >
              <RotateCcw className="w-5 h-5" />
              Desfazer
            </button>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(editingStockProduct)}
        onClose={() => setEditingStockProduct(null)}
        maxWidthClass="max-w-md"
      >
        {editingStockProduct && (
          <form
            onSubmit={saveExactStock}
            className="bg-white dark:bg-slate-900 rounded-3xl w-full p-6 shadow-2xl border-2 border-slate-200 dark:border-slate-800"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Alterar Quantidade
              </h3>
              <button
                type="button"
                onClick={() => setEditingStockProduct(null)}
                aria-label="Fechar modal"
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <p className="text-lg text-slate-700 dark:text-slate-300 mb-4">
              Quantos{' '}
              <strong className="text-slate-900 dark:text-white">
                {editingStockProduct.emoji} {editingStockProduct.name}
              </strong>{' '}
              têm agora no freezer?
            </p>

            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={customStockInput}
              onChange={(e) => setCustomStockInput(e.target.value)}
              className="w-full text-center text-5xl font-black py-5 rounded-2xl border-4 border-slate-300 dark:border-slate-700 focus:border-emerald-600 focus:outline-none bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors"
            />

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={() => setEditingStockProduct(null)}
                className="min-h-[56px] py-4 rounded-2xl font-bold text-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 active:scale-95 transition-all touch-manipulation"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[56px] py-4 rounded-2xl font-extrabold text-lg bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-md transition-all touch-manipulation"
              >
                Confirmar
              </button>
            </div>
          </form>
        )}
      </Modal>

      {formModalState.open && (
        <ProductFormModal
          key={formModalState.key}
          open={formModalState.open}
          editingProduct={formModalState.product}
          onClose={() =>
            setFormModalState((prev) => ({ ...prev, open: false }))
          }
          onSave={handleSaveForm}
        />
      )}

      <Modal
        open={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        maxWidthClass="max-w-md"
      >
        {productToDelete && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full p-6 shadow-2xl border-2 border-slate-200 dark:border-slate-800">
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Apagar este sabor?
            </h3>
            <p className="text-lg text-slate-700 dark:text-slate-300 mt-2">
              Tem certeza que deseja remover{' '}
              <strong className="text-slate-900 dark:text-white">
                {productToDelete.emoji} {productToDelete.name}
              </strong>{' '}
              da lista?
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="min-h-[56px] py-4 rounded-2xl font-bold text-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 active:scale-95 transition-all touch-manipulation"
              >
                Não, voltar
              </button>
              <button
                type="button"
                onClick={confirmDeleteProduct}
                className="min-h-[56px] py-4 rounded-2xl font-extrabold text-lg bg-red-600 text-white hover:bg-red-700 active:scale-95 transition-all touch-manipulation"
              >
                Sim, apagar
              </button>
            </div>
          </div>
        )}
      </Modal>

      <QrCodeModal
        open={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        storeName={storeName}
        ownerName={ownerName}
      />

      {isSettingsModalOpen && (
        <StoreSettingsModal
          open={isSettingsModalOpen}
          onClose={() => setIsSettingsModalOpen(false)}
          settings={settings}
          onSave={onUpdateSettings}
        />
      )}
    </main>
  );
}
