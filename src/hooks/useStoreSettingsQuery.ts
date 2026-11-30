import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';
import type { StoreSettings } from '../domain/entities/catalog';
import type { DbSettingsRow } from '../infra/supabase/settingsRepository';
import {
  DEFAULT_STORE_SETTINGS,
  mapRowToSettings,
  readLocalSettings,
  saveLocalSettings,
} from '../infra/supabase/settingsRepository';
import { supabase } from '../lib/supabase';
import { storeSettingsUseCases } from '../use-cases/settings/storeSettingsUseCases';

export const STORE_SETTINGS_QUERY_KEY = ['store-settings'] as const;

export function useStoreSettingsQuery() {
  const queryClient = useQueryClient();

  const query = useQuery<StoreSettings>({
    queryKey: STORE_SETTINGS_QUERY_KEY,
    queryFn: () => storeSettingsUseCases.getSettings(),
    initialData: readLocalSettings,
    staleTime: 1000 * 60,
  });

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const client = supabase;

    const channel = client
      .channel('store-settings-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_settings' },
        (payload) => {
          if (!active) return;
          if (
            payload.eventType === 'INSERT' ||
            payload.eventType === 'UPDATE'
          ) {
            const incoming = mapRowToSettings(payload.new as DbSettingsRow);
            saveLocalSettings(incoming);
            queryClient.setQueryData<StoreSettings>(
              STORE_SETTINGS_QUERY_KEY,
              incoming,
            );
          }
        },
      )
      .subscribe();

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [queryClient]);

  const updateSettings = useCallback(
    (patch: Partial<StoreSettings>) => {
      const current =
        queryClient.getQueryData<StoreSettings>(STORE_SETTINGS_QUERY_KEY) ??
        DEFAULT_STORE_SETTINGS;
      const next: StoreSettings = { ...current, ...patch };

      queryClient.setQueryData<StoreSettings>(STORE_SETTINGS_QUERY_KEY, next);
      void storeSettingsUseCases.saveSettings(next).catch((err) => {
        console.error('Erro ao salvar configurações:', err);
      });
    },
    [queryClient],
  );

  return {
    settings: query.data ?? DEFAULT_STORE_SETTINGS,
    updateSettings,
  };
}
