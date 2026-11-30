import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { StoreSettings } from '../types';

const SETTINGS_STORAGE_KEY = 'dulka_store_settings_v1';

const DEFAULT_SETTINGS: StoreSettings = {
  isOpen: true,
  closedMessage: 'No momento estamos fechados. Voltamos em breve!',
  pixKey: (import.meta.env.VITE_PIX_KEY as string | undefined)?.trim() || '',
  promoBanner: '',
};

interface DbSettingsRow {
  id: string;
  is_open: boolean;
  closed_message: string;
  pix_key: string;
  promo_banner: string;
}

const mapRowToSettings = (row: DbSettingsRow): StoreSettings => ({
  isOpen: Boolean(row.is_open),
  closedMessage: row.closed_message || DEFAULT_SETTINGS.closedMessage,
  pixKey: row.pix_key || DEFAULT_SETTINGS.pixKey,
  promoBanner: row.promo_banner || '',
});

const readLocalSettings = (): StoreSettings => {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!saved) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(saved) as Partial<StoreSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export function useStoreSettings() {
  const [settings, setSettings] = useState<StoreSettings>(readLocalSettings);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignora erro de armazenamento privado
    }
  }, [settings]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const client = supabase;

    const loadInitial = async () => {
      const { data, error } = await client
        .from('store_settings')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();

      if (!active || error || !data) return;
      setSettings(mapRowToSettings(data as DbSettingsRow));
    };

    void loadInitial();

    const channel = client
      .channel('store-settings-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_settings' },
        (payload) => {
          if (!active) return;
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            setSettings(mapRowToSettings(payload.new as DbSettingsRow));
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (supabase) {
        void supabase.from('store_settings').upsert({
          id: 'default',
          is_open: next.isOpen,
          closed_message: next.closedMessage,
          pix_key: next.pixKey,
          promo_banner: next.promoBanner,
        });
      }
      return next;
    });
  }, []);

  return { settings, updateSettings };
}
