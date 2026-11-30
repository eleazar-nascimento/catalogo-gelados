import { create } from 'zustand';
import type {
  CheckoutInfo,
  FilterCategory,
  Product,
  WhatsAppModalState,
} from '../domain/entities/catalog';

export const INITIAL_CHECKOUT: CheckoutInfo = {
  customerName: '',
  deliveryMethod: 'retirada',
  address: '',
  paymentMethod: 'pix',
  changeFor: '',
};

interface CartAndUiState {
  // Estado do carrinho e checkout (Cliente)
  cart: Record<string, number>;
  isCartOpen: boolean;
  checkout: CheckoutInfo;

  // Filtros de visualização
  selectedCategory: FilterCategory;
  clientSearch: string;
  onlyAvailableClient: boolean;
  sellerTab: 'freezer' | 'dashboard';
  onlyLowStockSeller: boolean;

  // Modal de preview do WhatsApp
  whatsappModal: WhatsAppModalState;

  // Ações
  updateCart: (product: Product, delta: number) => void;
  clearCart: () => void;
  setCartOpen: (open: boolean) => void;
  updateCheckout: (patch: Partial<CheckoutInfo>) => void;
  setSelectedCategory: (category: FilterCategory) => void;
  setClientSearch: (query: string) => void;
  toggleOnlyAvailableClient: () => void;
  setSellerTab: (tab: 'freezer' | 'dashboard') => void;
  setOnlyLowStockSeller: (value: boolean) => void;
  openWhatsAppModal: (modal: Omit<WhatsAppModalState, 'open'>) => void;
  closeWhatsAppModal: () => void;
}

export const useCartStore = create<CartAndUiState>((set) => ({
  cart: {},
  isCartOpen: false,
  checkout: INITIAL_CHECKOUT,

  selectedCategory: 'Todos',
  clientSearch: '',
  onlyAvailableClient: false,
  sellerTab: 'freezer',
  onlyLowStockSeller: false,

  whatsappModal: {
    open: false,
    title: '',
    message: '',
  },

  updateCart: (product, delta) =>
    set((state) => {
      const currentQty = state.cart[product.id] || 0;
      const nextQty = Math.min(product.stock, Math.max(0, currentQty + delta));
      const nextCart = { ...state.cart };

      if (nextQty <= 0) {
        delete nextCart[product.id];
      } else {
        nextCart[product.id] = nextQty;
      }

      return { cart: nextCart };
    }),

  clearCart: () => set({ cart: {} }),
  setCartOpen: (open) => set({ isCartOpen: open }),
  updateCheckout: (patch) =>
    set((state) => ({ checkout: { ...state.checkout, ...patch } })),

  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setClientSearch: (clientSearch) => set({ clientSearch }),
  toggleOnlyAvailableClient: () =>
    set((state) => ({ onlyAvailableClient: !state.onlyAvailableClient })),
  setSellerTab: (sellerTab) => set({ sellerTab }),
  setOnlyLowStockSeller: (onlyLowStockSeller) => set({ onlyLowStockSeller }),

  openWhatsAppModal: (modal) =>
    set({ whatsappModal: { ...modal, open: true } }),
  closeWhatsAppModal: () =>
    set((state) => ({
      whatsappModal: { ...state.whatsappModal, open: false },
    })),
}));
