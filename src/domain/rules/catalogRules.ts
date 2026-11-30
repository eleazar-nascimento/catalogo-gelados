import type {
  CartItem,
  CheckoutInfo,
  FilterCategory,
  FlavorRankingItem,
  FlavorThemeKey,
  MonthlySalesStats,
  PaymentMethod,
  Product,
  ProductCategory,
  SaleRecord,
} from '../entities/catalog';

export const normalizeText = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const normalizeCategory = (category: string): ProductCategory =>
  category === 'Chupa-chupa' ? 'Chup-Chup' : (category as ProductCategory);

export const formatBRL = (value: number): string =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const parseBRLInput = (raw: string): number => {
  const normalized = raw.trim().replace(/\./g, '').replace(',', '.');
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
};

export const isMultiIcon = (emoji: string): boolean => {
  const trimmed = emoji.trim();
  if (!trimmed) return false;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('pt-BR', { granularity: 'grapheme' });
    let count = 0;
    for (const _ of segmenter.segment(trimmed)) {
      void _;
      count += 1;
      if (count > 1) return true;
    }
    return false;
  }
  return Array.from(trimmed).length > 2;
};

export function suggestIconAndTheme(
  flavorName: string,
): { emoji: string; theme: FlavorThemeKey } | null {
  const text = normalizeText(flavorName);
  if (text.trim().length < 3) return null;

  if (text.includes('floresta negra')) return { emoji: '🍒🍫', theme: 'stone' };
  if (
    text.includes('prestigio') ||
    (text.includes('coco') && text.includes('choc'))
  )
    return { emoji: '🥥🍫', theme: 'stone' };
  if (
    text.includes('sensacao') ||
    (text.includes('morango') && text.includes('choc'))
  )
    return { emoji: '🍓🍫', theme: 'rose' };
  if (
    text.includes('morango') &&
    (text.includes('ninho') || text.includes('leite'))
  )
    return { emoji: '🍓🥛', theme: 'rose' };
  if (
    (text.includes('ninho') || text.includes('leite')) &&
    (text.includes('nutella') ||
      text.includes('avela') ||
      text.includes('choc'))
  )
    return { emoji: '🥛🍫', theme: 'stone' };
  if (
    text.includes('cookie') ||
    text.includes('oreo') ||
    text.includes('negresco')
  )
    return { emoji: '🍪🥛', theme: 'stone' };
  if (text.includes('menta') && text.includes('choc'))
    return { emoji: '🌿🍫', theme: 'emerald' };
  if (
    text.includes('banana') &&
    (text.includes('choc') || text.includes('nutella'))
  )
    return { emoji: '🍌🍫', theme: 'amber' };
  if (text.includes('mousse') && text.includes('limao'))
    return { emoji: '🍋🥛', theme: 'emerald' };
  if (text.includes('mousse') && text.includes('maracuja'))
    return { emoji: '🥭🥛', theme: 'amber' };

  if (text.includes('morango') || text.includes('framboesa'))
    return { emoji: '🍓', theme: 'rose' };
  if (
    text.includes('laranja') ||
    text.includes('tangerina') ||
    text.includes('mexerica')
  )
    return { emoji: '🍊', theme: 'amber' };
  if (text.includes('coco')) return { emoji: '🥥', theme: 'sky' };
  if (text.includes('limao')) return { emoji: '🍋', theme: 'emerald' };
  if (text.includes('maracuja') || text.includes('manga'))
    return { emoji: '🥭', theme: 'amber' };
  if (text.includes('uva')) return { emoji: '🍇', theme: 'purple' };
  if (text.includes('acai') || text.includes('mirtilo'))
    return { emoji: '🫐', theme: 'purple' };
  if (text.includes('abacaxi')) return { emoji: '🍍', theme: 'amber' };
  if (text.includes('melancia')) return { emoji: '🍉', theme: 'rose' };
  if (text.includes('banana')) return { emoji: '🍌', theme: 'amber' };
  if (text.includes('cereja')) return { emoji: '🍒', theme: 'rose' };
  if (text.includes('kiwi')) return { emoji: '🥝', theme: 'emerald' };
  if (text.includes('pessego')) return { emoji: '🍑', theme: 'amber' };
  if (text.includes('maca')) return { emoji: '🍏', theme: 'emerald' };
  if (text.includes('pacoca') || text.includes('amendoim'))
    return { emoji: '🥜', theme: 'amber' };
  if (
    text.includes('doce de leite') ||
    text.includes('caramelo') ||
    text.includes('pudim')
  )
    return { emoji: '🍯', theme: 'amber' };
  if (
    text.includes('cafe') ||
    text.includes('capuccino') ||
    text.includes('cappuccino')
  )
    return { emoji: '☕', theme: 'stone' };
  if (text.includes('menta') || text.includes('pistache'))
    return { emoji: '🌿', theme: 'emerald' };
  if (
    text.includes('napolitano') ||
    text.includes('tutti') ||
    text.includes('chiclete')
  )
    return { emoji: '🍨', theme: 'pink' };
  if (text.includes('flocos')) return { emoji: '🍧', theme: 'sky' };
  if (
    text.includes('chocolate') ||
    text.includes('nutella') ||
    text.includes('brigadeiro') ||
    text.includes('cacau')
  )
    return { emoji: '🍫', theme: 'stone' };
  if (
    text.includes('ninho') ||
    text.includes('leite') ||
    text.includes('creme')
  )
    return { emoji: '🥛', theme: 'sky' };

  return null;
}

export function filterSellerProducts(
  products: Product[],
  category: FilterCategory,
  onlyLowStock: boolean,
): Product[] {
  return products.filter((p) => {
    const matchesCat = category === 'Todos' || p.category === category;
    const matchesLow = !onlyLowStock || p.stock <= 5;
    return matchesCat && matchesLow;
  });
}

export function filterAndSortClientProducts(
  products: Product[],
  category: FilterCategory,
  onlyAvailable: boolean,
  searchQuery: string,
): Product[] {
  const query = normalizeText(searchQuery.trim());

  return products
    .filter((p) => {
      if (category !== 'Todos' && p.category !== category) return false;
      if (onlyAvailable && p.stock === 0) return false;
      if (!query) return true;
      const haystack = normalizeText(
        `${p.name} ${p.description ?? ''} ${p.category}`,
      );
      return haystack.includes(query);
    })
    .sort((a, b) => {
      if (a.stock === 0 && b.stock > 0) return 1;
      if (a.stock > 0 && b.stock === 0) return -1;
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
}

export function buildCartItems(
  cart: Record<string, number>,
  products: Product[],
): CartItem[] {
  return Object.entries(cart)
    .map(([id, qty]) => {
      const product = products.find((p) => p.id === id);
      if (!product || product.stock <= 0) return null;
      const clampedQty = Math.min(qty, product.stock);
      return clampedQty > 0 ? { ...product, qty: clampedQty } : null;
    })
    .filter((item): item is CartItem => item !== null);
}

export function buildSellerWhatsAppMessage(params: {
  products: Product[];
  storeName: string;
  publicUrl: string;
  promoBanner?: string;
}): string {
  const { products, storeName, publicUrl, promoBanner } = params;
  const available = products.filter((p) => p.stock > 0);
  const grouped: Partial<Record<ProductCategory, Product[]>> = {};

  available.forEach((item) => {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category]?.push(item);
  });

  let msg = `🍦 *${storeName.toUpperCase()} — DISPONÍVEIS HOJE* ❄️\n`;
  msg += `_Atualizado agora! Veja ao vivo em:_ ${publicUrl}\n\n`;

  if (available.length === 0) {
    msg += `No momento estamos sem estoque. Em breve teremos novidades!`;
    return msg;
  }

  (Object.entries(grouped) as [ProductCategory, Product[]][]).forEach(
    ([cat, items]) => {
      msg += `*${cat.toUpperCase()}*\n`;
      items.forEach((item) => {
        const star = item.featured ? '⭐ ' : '';
        msg += `${item.emoji} ${star}${item.name} — *${formatBRL(item.price)}* _(restam ${item.stock} un.)_\n`;
      });
      msg += `\n`;
    },
  );

  if (promoBanner) {
    msg += `📢 ${promoBanner}\n\n`;
  }
  msg += `💬 Me diga quais sabores e quantidades você quer!`;
  return msg;
}

export function buildClientOrderWhatsAppMessage(params: {
  items: CartItem[];
  checkout: CheckoutInfo;
  storeName: string;
}): string {
  const { items, checkout, storeName } = params;
  const totalPrice = items.reduce(
    (acc, item) => acc + item.price * item.qty,
    0,
  );

  const paymentLabels: Record<PaymentMethod, string> = {
    pix: 'Pix',
    dinheiro: 'Dinheiro',
    cartao: 'Cartão',
  };

  let msg = `Olá! Gostaria de fazer um pedido de *${storeName}*:\n`;
  if (checkout.customerName.trim()) {
    msg += `👤 *Cliente:* ${checkout.customerName.trim()}\n`;
  }
  msg += `\n`;

  items.forEach((item) => {
    msg += `• *${item.qty}x* ${item.name} (${formatBRL(item.price * item.qty)})\n`;
  });

  msg += `\n💰 *Total estimado:* ${formatBRL(totalPrice)}\n`;
  msg += `📦 *Recebimento:* ${
    checkout.deliveryMethod === 'entrega' ? 'Entrega' : 'Retirar no local'
  }\n`;
  if (checkout.deliveryMethod === 'entrega' && checkout.address.trim()) {
    msg += `📍 *Endereço:* ${checkout.address.trim()}\n`;
  }
  msg += `💳 *Pagamento:* ${paymentLabels[checkout.paymentMethod]}`;
  if (checkout.paymentMethod === 'dinheiro' && checkout.changeFor.trim()) {
    msg += ` (troco para ${checkout.changeFor.trim()})`;
  }
  msg += `\n\nPode separar para mim, por favor? 😊`;
  return msg;
}

export function calculateMonthlySalesStats(
  monthlySales: SaleRecord[],
): MonthlySalesStats {
  let totalUnits = 0;
  let totalRevenue = 0;

  const byFlavor = new Map<string, FlavorRankingItem>();
  const byCategory: Record<
    ProductCategory,
    { units: number; revenue: number }
  > = {
    'Chup-Chup': { units: 0, revenue: 0 },
    Picolé: { units: 0, revenue: 0 },
    Sorvete: { units: 0, revenue: 0 },
  };

  for (const sale of monthlySales) {
    const revenue = sale.quantity * sale.unitPrice;
    totalUnits += sale.quantity;
    totalRevenue += revenue;

    const catEntry = byCategory[sale.category];
    if (catEntry) {
      catEntry.units += sale.quantity;
      catEntry.revenue += revenue;
    }

    const key = `${sale.productId}::${sale.productName}`;
    const existing = byFlavor.get(key);
    if (existing) {
      existing.units += sale.quantity;
      existing.revenue += revenue;
    } else {
      byFlavor.set(key, {
        productId: sale.productId,
        name: sale.productName,
        emoji: sale.emoji,
        category: sale.category,
        units: sale.quantity,
        revenue,
      });
    }
  }

  const ranking = Array.from(byFlavor.values()).sort(
    (a, b) => b.units - a.units,
  );
  return {
    totalUnits,
    totalRevenue,
    ranking,
    topFlavor: ranking[0] ?? null,
    byCategory,
  };
}
