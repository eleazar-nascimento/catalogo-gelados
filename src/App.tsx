import { useEffect, useMemo, useState } from 'react';
import { PasswordGate } from './components/PasswordGate';
import { useProductsQuery } from './hooks/useProductsQuery';
import { useSalesQuery } from './hooks/useSalesQuery';
import { useSellerAuth } from './hooks/useSellerAuth';
import { useStoreSettingsQuery } from './hooks/useStoreSettingsQuery';
import { useTheme } from './hooks/useTheme';
import { ClientCatalogView } from './views/client/ClientCatalogView';
import { SellerPanelView } from './views/seller/SellerPanelView';
import { DemoRouteBar } from './views/shared/DemoRouteBar';
import { WhatsAppPreviewModal } from './views/shared/WhatsAppPreviewModal';

const SELLER_PATH = '/balcao';
const STORE_NAME =
  (import.meta.env.VITE_STORE_NAME as string | undefined) || 'Dulka Chup-Chup';
const OWNER_NAME = 'Dona Dulcineia';
const WHATSAPP_PHONE =
  (import.meta.env.VITE_WHATSAPP_PHONE as string | undefined)?.replace(
    /\D/g,
    '',
  ) || '';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [pathname, setPathname] = useState(() => window.location.pathname);

  const isDemoMode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return import.meta.env.DEV || params.get('demo') === '1';
  }, []);

  const viewMode: 'seller' | 'client' = pathname.startsWith(SELLER_PATH)
    ? 'seller'
    : 'client';

  const {
    authMode,
    savedEmail,
    isAuthenticated,
    isAuthLoading,
    signIn,
    signOut,
  } = useSellerAuth();

  const {
    products,
    setProducts,
    isLoading,
    syncStatus,
    queueStockDelta,
    setExactStockRemote,
    saveProductRemote,
    deleteProductRemote,
    restoreSnapshotRemote,
  } = useProductsQuery();

  const { sales, recordSale, removeSale } = useSalesQuery(isAuthenticated);
  const { settings, updateSettings } = useStoreSettingsQuery();

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (path: string) => {
    if (window.location.pathname === path) return;
    window.history.pushState({}, '', path + window.location.search);
    setPathname(path);
  };

  if (viewMode === 'seller' && isAuthLoading) {
    return (
      <main className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-slate-600 dark:text-slate-300">
          <img
            src="/dulka-logo.svg"
            alt={`Logo ${STORE_NAME}`}
            className="w-20 h-20 rounded-full shadow-md animate-pulse"
          />
          <p className="font-bold text-base">Verificando acesso ao balcão...</p>
        </div>
      </main>
    );
  }

  if (viewMode === 'seller' && !isAuthenticated) {
    return (
      <PasswordGate
        authMode={authMode}
        defaultEmail={savedEmail}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSignIn={signIn}
        onBackToCatalog={() => navigateTo('/')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans pb-28 transition-colors duration-200">
      {isDemoMode && (
        <DemoRouteBar
          viewMode={viewMode}
          sellerPath={SELLER_PATH}
          onNavigate={navigateTo}
        />
      )}

      {viewMode === 'seller' ? (
        <SellerPanelView
          products={products}
          setProducts={setProducts}
          isLoading={isLoading}
          syncStatus={syncStatus}
          sales={sales}
          settings={settings}
          storeName={STORE_NAME}
          ownerName={OWNER_NAME}
          theme={theme}
          onToggleTheme={toggleTheme}
          onLogout={() => void signOut()}
          onUpdateSettings={updateSettings}
          onQueueStockDelta={queueStockDelta}
          onSetExactStockRemote={setExactStockRemote}
          onSaveProductRemote={saveProductRemote}
          onDeleteProductRemote={deleteProductRemote}
          onRestoreSnapshotRemote={restoreSnapshotRemote}
          onRecordSale={recordSale}
          onRemoveSale={removeSale}
        />
      ) : (
        <ClientCatalogView
          products={products}
          isLoading={isLoading}
          settings={settings}
          storeName={STORE_NAME}
          ownerName={OWNER_NAME}
          whatsappPhone={WHATSAPP_PHONE}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}

      <WhatsAppPreviewModal pixKey={settings.pixKey} />
    </div>
  );
}
