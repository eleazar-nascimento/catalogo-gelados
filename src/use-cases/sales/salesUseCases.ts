import type { Product, SaleRecord } from '../../domain/entities/catalog';
import { salesRepository } from '../../infra/supabase/salesRepository';

export const salesUseCases = {
  listRecentSales: (months = 6) => salesRepository.fetchRecent(months),

  createSaleRecord(product: Product, quantity: number): SaleRecord {
    return {
      id: `sale_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      emoji: product.emoji,
      quantity,
      unitPrice: product.price,
      soldAt: new Date().toISOString(),
    };
  },

  recordSale: (sale: SaleRecord) => salesRepository.insert(sale),

  removeSale: (saleId: string) => salesRepository.remove(saleId),
};
