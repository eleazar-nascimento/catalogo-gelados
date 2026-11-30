import { createClient } from '@supabase/supabase-js';

const isOfflineTestMode = import.meta.env.VITE_E2E_OFFLINE === 'true';

const supabaseUrl = isOfflineTestMode
  ? undefined
  : (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();

const supabaseAnonKey = isOfflineTestMode
  ? undefined
  : (
      (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
      (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)
    )?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
