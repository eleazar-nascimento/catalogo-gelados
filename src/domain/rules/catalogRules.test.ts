import { describe, expect, it } from 'vitest';
import type { CheckoutInfo, Product, SaleRecord } from '../entities/catalog';
import {
  buildCartItems,
  buildClientOrderWhatsAppMessage,
  buildSellerWhatsAppMessage,
  calculateMonthlySalesStats,
  filterAndSortClientProducts,
  filterSellerProducts,
  isMultiIcon,
  normalizeCategory,
  parseBRLInput,
  suggestIconAndTheme,
} from './catalogRules';

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Chup-Chup de Morango',
    category: 'Chup-Chup',
    price: 3.5,
    stock: 10,
    emoji: '🍓',
    theme: 'rose',
  },
  {
    id: '2',
    name: 'Chup-Chup Ninho c/ Nutella',
    category: 'Chup-Chup',
    price: 5.0,
    stock: 4,
    emoji: '🥛🍫',
    theme: 'stone',
    featured: true,
    description: 'Cremoso com Nutella original',
  },
  {
    id: '3',
    name: 'Picolé de Limão',
    category: 'Picolé',
    price: 4.0,
    stock: 0,
    emoji: '🍋',
    theme: 'emerald',
    featured: true,
  },
];

describe('catalogRules', () => {
  it('converte preços em formato brasileiro corretamente', () => {
    expect(parseBRLInput('3,50')).toBe(3.5);
    expect(parseBRLInput('1.250,75')).toBe(1250.75);
    expect(parseBRLInput('abc')).toBe(0);
    expect(parseBRLInput('-5')).toBe(0);
  });

  it('normaliza categoria legada Chupa-chupa para Chup-Chup', () => {
    expect(normalizeCategory('Chupa-chupa')).toBe('Chup-Chup');
    expect(normalizeCategory('Picolé')).toBe('Picolé');
  });

  it('sugere ícones e cores para sabores simples e combinações gourmet', () => {
    expect(suggestIconAndTheme('Chup-Chup Morango com Ninho')).toEqual({
      emoji: '🍓🥛',
      theme: 'rose',
    });
    expect(suggestIconAndTheme('Floresta Negra')).toEqual({
      emoji: '🍒🍫',
      theme: 'stone',
    });
    expect(suggestIconAndTheme('Picolé de Laranja')).toEqual({
      emoji: '🍊',
      theme: 'amber',
    });
    expect(suggestIconAndTheme('ab')).toBeNull();
  });

  it('identifica ícones simples versus combinações de 2 emojis', () => {
    expect(isMultiIcon('🍓')).toBe(false);
    expect(isMultiIcon('🍓🥛')).toBe(true);
  });

  it('ordena destaques disponíveis primeiro e esgotados por último no catálogo', () => {
    const sorted = filterAndSortClientProducts(
      SAMPLE_PRODUCTS,
      'Todos',
      false,
      '',
    );
    expect(sorted.map((p) => p.id)).toEqual(['2', '1', '3']);
  });

  it('filtra catálogo por busca sem acento e por disponibilidade', () => {
    const bySearch = filterAndSortClientProducts(
      SAMPLE_PRODUCTS,
      'Todos',
      false,
      'limao',
    );
    expect(bySearch.map((p) => p.id)).toEqual(['3']);

    const onlyAvailable = filterAndSortClientProducts(
      SAMPLE_PRODUCTS,
      'Todos',
      true,
      '',
    );
    expect(onlyAvailable.map((p) => p.id)).toEqual(['2', '1']);
  });

  it('filtra itens com estoque baixo para produção no balcão', () => {
    const lowStock = filterSellerProducts(SAMPLE_PRODUCTS, 'Todos', true);
    expect(lowStock.map((p) => p.id)).toEqual(['2', '3']);
  });

  it('limita quantidades do carrinho ao estoque real disponível', () => {
    const items = buildCartItems({ '1': 2, '2': 99, '3': 5 }, SAMPLE_PRODUCTS);
    expect(items).toHaveLength(2);
    expect(items.find((i) => i.id === '2')?.qty).toBe(4);
    expect(items.find((i) => i.id === '3')).toBeUndefined();
  });

  it('formata mensagem de pedido do cliente com retirada no local e pagamento', () => {
    const items = buildCartItems({ '2': 2 }, SAMPLE_PRODUCTS);
    const checkout: CheckoutInfo = {
      customerName: 'Ana',
      paymentMethod: 'dinheiro',
      changeFor: 'R$ 50',
    };

    const msg = buildClientOrderWhatsAppMessage({
      items,
      checkout,
      storeName: 'Dulka Chup-Chup',
    });

    expect(msg).toContain('*Dulka Chup-Chup*');
    expect(msg).toContain('Ana');
    expect(msg).toContain('2x* Chup-Chup Ninho c/ Nutella');
    expect(msg).toContain('Retirar no local');
    expect(msg).toContain('troco para R$ 50');

    const picpayMsg = buildClientOrderWhatsAppMessage({
      items,
      checkout: { customerName: 'Ana', paymentMethod: 'picpay', changeFor: '' },
      storeName: 'Dulka Chup-Chup',
    });
    expect(picpayMsg).toContain('PicPay');
  });

  it('gera mensagem de lista disponível do balcão ignorando itens zerados', () => {
    const msg = buildSellerWhatsAppMessage({
      products: SAMPLE_PRODUCTS,
      storeName: 'Dulka Chup-Chup',
      publicUrl: 'https://dulka.vercel.app/',
      promoBanner: 'Leve 5 por R$ 22',
    });

    expect(msg).toContain('DULKA CHUP-CHUP');
    expect(msg).toContain('⭐ Chup-Chup Ninho c/ Nutella');
    expect(msg).not.toContain('Picolé de Limão');
    expect(msg).toContain('Leve 5 por R$ 22');
  });

  it('calcula métricas, ranking e campeão do mês corretamente', () => {
    const sales: SaleRecord[] = [
      {
        id: 's1',
        productId: '2',
        productName: 'Ninho c/ Nutella',
        category: 'Chup-Chup',
        emoji: '🥛🍫',
        quantity: 6,
        unitPrice: 5,
        soldAt: '2026-11-10T14:00:00.000Z',
      },
      {
        id: 's2',
        productId: '1',
        productName: 'Morango',
        category: 'Chup-Chup',
        emoji: '🍓',
        quantity: 4,
        unitPrice: 3.5,
        soldAt: '2026-11-11T15:00:00.000Z',
      },
      {
        id: 's3',
        productId: '2',
        productName: 'Ninho c/ Nutella',
        category: 'Chup-Chup',
        emoji: '🥛🍫',
        quantity: 3,
        unitPrice: 5,
        soldAt: '2026-11-12T16:00:00.000Z',
      },
    ];

    const stats = calculateMonthlySalesStats(sales);
    expect(stats.totalUnits).toBe(13);
    expect(stats.totalRevenue).toBe(59);
    expect(stats.topFlavor?.name).toBe('Ninho c/ Nutella');
    expect(stats.topFlavor?.units).toBe(9);
    expect(stats.byCategory['Chup-Chup'].units).toBe(13);
  });
});
