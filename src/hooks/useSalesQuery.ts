import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import type { Product, SaleRecord } from '../domain/entities/catalog';
import {
  readLocalSales,
  saveLocalSales,
} from '../infra/supabase/salesRepository';
import { salesUseCases } from '../use-cases/sales/salesUseCases';

export const SALES_QUERY_KEY = ['sales'] as const;

export function useSalesQuery(canReadRemote: boolean) {
  const queryClient = useQueryClient();

  const query = useQuery<SaleRecord[]>({
    queryKey: SALES_QUERY_KEY,
    queryFn: async () => {
      try {
        return await salesUseCases.listRecentSales(6);
      } catch (err) {
        console.error('Erro ao carregar vendas:', err);
        return readLocalSales();
      }
    },
    enabled: canReadRemote,
    initialData: readLocalSales,
    staleTime: 1000 * 60,
  });

  const recordSale = useCallback(
    (product: Product, quantity: number): string => {
      const sale = salesUseCases.createSaleRecord(product, quantity);

      queryClient.setQueryData<SaleRecord[]>(SALES_QUERY_KEY, (prev) => {
        const next = [sale, ...(prev ?? [])];
        saveLocalSales(next);
        return next;
      });

      void salesUseCases.recordSale(sale).catch((err) => {
        console.error('Erro ao registrar venda:', err);
      });

      return sale.id;
    },
    [queryClient],
  );

  const removeSale = useCallback(
    (saleId: string) => {
      queryClient.setQueryData<SaleRecord[]>(SALES_QUERY_KEY, (prev) => {
        const next = (prev ?? []).filter((item) => item.id !== saleId);
        saveLocalSales(next);
        return next;
      });

      void salesUseCases.removeSale(saleId).catch((err) => {
        console.error('Erro ao remover venda:', err);
      });
    },
    [queryClient],
  );

  return {
    sales: query.data ?? [],
    recordSale,
    removeSale,
  };
}
