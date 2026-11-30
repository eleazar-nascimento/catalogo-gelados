import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Product } from '../domain/entities/catalog';
import type { DbProductRow } from '../infra/supabase/productRepository';
import {
  mapRowToProduct,
  readLocalProducts,
  saveLocalProducts,
} from '../infra/supabase/productRepository';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { productUseCases } from '../use-cases/products/productUseCases';

export const PRODUCTS_QUERY_KEY = ['products'] as const;

export function useProductsQuery() {
  const queryClient = useQueryClient();
  const [syncStatus, setSyncStatus] = useState<
    'local' | 'syncing' | 'synced' | 'error'
  >(isSupabaseConfigured ? 'syncing' : 'local');

  const pendingDeltasRef = useRef<Record<string, number>>({});
  const debounceTimersRef = useRef<
    Record<string, ReturnType<typeof setTimeout>>
  >({});

  const query = useQuery<Product[]>({
    queryKey: PRODUCTS_QUERY_KEY,
    queryFn: async () => {
      try {
        const list = await productUseCases.listProducts();
        setSyncStatus(isSupabaseConfigured ? 'synced' : 'local');
        return list;
      } catch (err) {
        console.error('Erro ao carregar produtos:', err);
        setSyncStatus('error');
        return readLocalProducts();
      }
    },
    staleTime: 1000 * 30,
  });

  const products = query.data ?? [];

  const updateCache = useCallback(
    (updater: (prev: Product[]) => Product[]) => {
      queryClient.setQueryData<Product[]>(PRODUCTS_QUERY_KEY, (prev) => {
        const next = updater(prev ?? []);
        saveLocalProducts(next);
        return next;
      });
    },
    [queryClient],
  );

  // Realtime do Supabase alimentando diretamente o cache do React Query
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const client = supabase;
    const debounceTimers = debounceTimersRef.current;

    const channel = client
      .channel('products-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        (payload) => {
          if (!active) return;

          if (
            payload.eventType === 'INSERT' ||
            payload.eventType === 'UPDATE'
          ) {
            const incoming = mapRowToProduct(payload.new as DbProductRow);
            updateCache((prev) => {
              const exists = prev.some((item) => item.id === incoming.id);
              if (!exists) return [incoming, ...prev];
              return prev.map((item) =>
                item.id === incoming.id ? incoming : item,
              );
            });
          } else if (payload.eventType === 'DELETE') {
            const deletedId = (payload.old as { id?: string }).id;
            if (deletedId) {
              updateCache((prev) =>
                prev.filter((item) => item.id !== deletedId),
              );
            }
          }
        },
      )
      .subscribe();

    return () => {
      active = false;
      void client.removeChannel(channel);
      Object.values(debounceTimers).forEach(clearTimeout);
    };
  }, [updateCache]);

  const flushDelta = useCallback(async (id: string) => {
    if (!isSupabaseConfigured) return;
    const delta = pendingDeltasRef.current[id] ?? 0;
    delete pendingDeltasRef.current[id];
    delete debounceTimersRef.current[id];

    if (delta === 0) return;

    setSyncStatus('syncing');
    try {
      await productUseCases.adjustStock(id, delta);
      setSyncStatus('synced');
    } catch (err) {
      console.error('Erro ao ajustar estoque:', err);
      setSyncStatus('error');
    }
  }, []);

  const queueStockDelta = useCallback(
    (id: string, delta: number) => {
      if (!isSupabaseConfigured || delta === 0) return;
      pendingDeltasRef.current[id] =
        (pendingDeltasRef.current[id] ?? 0) + delta;

      if (debounceTimersRef.current[id]) {
        clearTimeout(debounceTimersRef.current[id]);
      }

      setSyncStatus('syncing');
      debounceTimersRef.current[id] = setTimeout(() => {
        void flushDelta(id);
      }, 450);
    },
    [flushDelta],
  );

  const setExactStockRemote = useCallback(async (id: string, stock: number) => {
    if (!isSupabaseConfigured) return;
    if (debounceTimersRef.current[id]) {
      clearTimeout(debounceTimersRef.current[id]);
      delete debounceTimersRef.current[id];
      delete pendingDeltasRef.current[id];
    }

    setSyncStatus('syncing');
    try {
      await productUseCases.setExactStock(id, stock);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  }, []);

  const saveProductRemote = useCallback(
    async (product: Product, previousImageUrl?: string) => {
      if (!isSupabaseConfigured) return;
      setSyncStatus('syncing');
      try {
        await productUseCases.saveProduct(product, previousImageUrl);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    },
    [],
  );

  const deleteProductRemote = useCallback(async (product: Product) => {
    if (!isSupabaseConfigured) return;
    setSyncStatus('syncing');
    try {
      await productUseCases.deleteProduct(product);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  }, []);

  const restoreSnapshotRemote = useCallback(async (snapshot: Product[]) => {
    if (!isSupabaseConfigured) return;
    setSyncStatus('syncing');
    try {
      await productUseCases.restoreSnapshot(snapshot);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  }, []);

  return {
    products,
    setProducts: updateCache,
    isLoading: query.isLoading,
    syncStatus,
    queueStockDelta,
    setExactStockRemote,
    saveProductRemote,
    deleteProductRemote,
    restoreSnapshotRemote,
  };
}
