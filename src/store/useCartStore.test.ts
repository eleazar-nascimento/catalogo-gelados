import { beforeEach, describe, expect, it } from 'vitest';
import type { Product } from '../domain/entities/catalog';
import { INITIAL_CHECKOUT, useCartStore } from './useCartStore';

const PRODUCT: Product = {
  id: 'p1',
  name: 'Chup-Chup de Coco',
  category: 'Chup-Chup',
  price: 3.0,
  stock: 3,
  emoji: '🥥',
  theme: 'sky',
};

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.setState({
      cart: {},
      isCartOpen: false,
      checkout: INITIAL_CHECKOUT,
      selectedCategory: 'Todos',
      clientSearch: '',
      onlyAvailableClient: false,
      sellerTab: 'freezer',
      onlyLowStockSeller: false,
    });
  });

  it('adiciona e limita quantidade do item ao estoque do produto', () => {
    const { updateCart } = useCartStore.getState();

    updateCart(PRODUCT, 1);
    expect(useCartStore.getState().cart[PRODUCT.id]).toBe(1);

    updateCart(PRODUCT, 10);
    expect(useCartStore.getState().cart[PRODUCT.id]).toBe(3);
  });

  it('remove item do carrinho quando quantidade chega a zero', () => {
    const { updateCart } = useCartStore.getState();

    updateCart(PRODUCT, 1);
    updateCart(PRODUCT, -1);
    expect(useCartStore.getState().cart[PRODUCT.id]).toBeUndefined();
  });

  it('atualiza parcialmente dados do checkout sem perder campos anteriores', () => {
    const { updateCheckout } = useCartStore.getState();

    updateCheckout({ customerName: 'Carlos', deliveryMethod: 'entrega' });
    updateCheckout({ address: 'Av. Central, 100' });

    const { checkout } = useCartStore.getState();
    expect(checkout.customerName).toBe('Carlos');
    expect(checkout.deliveryMethod).toBe('entrega');
    expect(checkout.address).toBe('Av. Central, 100');
  });
});
