import type { StoreSettings } from '../../domain/entities/catalog';
import { supabase } from '../../lib/supabase';

const SETTINGS_STORAGE_KEY = 'dulka_store_settings_v1';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  isOpen: true,
  closedMessage: 'No momento estamos fechados. Voltamos em breve!',
  pixKey: (import.meta.env.VITE_PIX_KEY as string | undefined)?.trim() || '',
  promoBanner: '',
};

export interface DbSettingsRow {
  id: string;
  is_open: boolean;
  closed_message: string;
  pix_key: string;
  promo_banner: string;
}

export const mapRowToSettings = (row: DbSettingsRow): StoreSettings => ({
  isOpen: Boolean(row.is_open),
  closedMessage: row.closed_message || DEFAULT_STORE_SETTINGS.closedMessage,
  pixKey: row.pix_key || DEFAULT_STORE_SETTINGS.pixKey,
  promoBanner: row.promo_banner || '',
});

export const readLocalSettings = (): StoreSettings => {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!saved) return DEFAULT_STORE_SETTINGS;
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...(JSON.parse(saved) as Partial<StoreSettings>),
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
};

export const saveLocalSettings = (settings: StoreSettings): void => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignora erro de armazenamento privado
  }
};

export const settingsRepository = {
  async fetch(): Promise<StoreSettings> {
    if (!supabase) return readLocalSettings();

    const { data, error } = await supabase
      .from('store_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    if (error || !data) return readLocalSettings();
    const mapped = mapRowToSettings(data as DbSettingsRow);
    saveLocalSettings(mapped);
    return mapped;
  },

  async save(next: StoreSettings): Promise<void> {
    saveLocalSettings(next);
    if (!supabase) return;
    const { error } = await supabase.from('store_settings').upsert({
      id: 'default',
      is_open: next.isOpen,
      closed_message: next.closedMessage,
      pix_key: next.pixKey,
      promo_banner: next.promoBanner,
    });
    if (error) throw error;
  },
};
