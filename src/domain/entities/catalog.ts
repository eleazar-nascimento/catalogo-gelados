export type ProductCategory = 'Chup-Chup' | 'Picolé' | 'Sorvete';
export type FilterCategory = 'Todos' | ProductCategory;
export type FlavorThemeKey =
  | 'rose'
  | 'sky'
  | 'amber'
  | 'stone'
  | 'emerald'
  | 'purple'
  | 'pink';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  stock: number;
  emoji: string;
  theme: FlavorThemeKey;
  description?: string;
  featured?: boolean;
  imageUrl?: string;
  sortOrder?: number;
}

export interface ProductFormState {
  name: string;
  category: ProductCategory;
  price: string;
  stock: string;
  emoji: string;
  theme: FlavorThemeKey;
  description: string;
  featured: boolean;
  imageUrl: string;
}

export interface StoreSettings {
  isOpen: boolean;
  closedMessage: string;
  pixKey: string;
  promoBanner: string;
}

export type DeliveryMethod = 'retirada' | 'entrega';
export type PaymentMethod = 'pix' | 'dinheiro' | 'cartao';

export interface CheckoutInfo {
  customerName: string;
  deliveryMethod: DeliveryMethod;
  address: string;
  paymentMethod: PaymentMethod;
  changeFor: string;
}

export interface CartItem extends Product {
  qty: number;
}

export interface ToastState {
  message: string;
  previousProducts: Product[];
  saleIdToUndo?: string;
}

export interface SaleRecord {
  id: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  emoji: string;
  quantity: number;
  unitPrice: number;
  soldAt: string;
}

export interface FlavorRankingItem {
  productId: string;
  name: string;
  emoji: string;
  category: ProductCategory;
  units: number;
  revenue: number;
}

export interface MonthlySalesStats {
  totalUnits: number;
  totalRevenue: number;
  ranking: FlavorRankingItem[];
  topFlavor: FlavorRankingItem | null;
  byCategory: Record<ProductCategory, { units: number; revenue: number }>;
}

export interface WhatsAppModalState {
  open: boolean;
  title: string;
  message: string;
  targetPhone?: string;
  showPixCopy?: boolean;
}
