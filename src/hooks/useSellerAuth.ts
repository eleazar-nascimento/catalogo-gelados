import type { User } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const LOCAL_UNLOCK_KEY = 'gelados_balcao_unlocked_v1';
const LAST_EMAIL_KEY = 'dulka_last_seller_email_v1';
const FALLBACK_LOCAL_PASSWORD =
  (import.meta.env.VITE_SELLER_PASSWORD as string | undefined) ||
  (import.meta.env.VITE_SELLER_PIN as string | undefined) ||
  '1234';
const DEFAULT_SELLER_EMAIL =
  (import.meta.env.VITE_SELLER_EMAIL as string | undefined)?.trim() || '';

const translateAuthError = (message: string): string => {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos. Confira e tente novamente.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirme este e-mail no painel do Supabase (Auto Confirm User).';
  }
  if (lower.includes('too many requests')) {
    return 'Muitas tentativas seguidas. Aguarde um instante e tente novamente.';
  }
  return 'Não foi possível entrar agora. Verifique sua conexão e tente novamente.';
};

export function useSellerAuth() {
  const authMode: 'supabase' | 'local' = isSupabaseConfigured
    ? 'supabase'
    : 'local';

  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(isSupabaseConfigured);
  const [localUnlocked, setLocalUnlocked] = useState(() => {
    if (isSupabaseConfigured) return false;
    try {
      return localStorage.getItem(LOCAL_UNLOCK_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [savedEmail, setSavedEmail] = useState(() => {
    try {
      return localStorage.getItem(LAST_EMAIL_KEY) || DEFAULT_SELLER_EMAIL;
    } catch {
      return DEFAULT_SELLER_EMAIL;
    }
  });

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const client = supabase;

    void client.auth.getSession().then(({ data }) => {
      if (!active) return;
      setUser(data.session?.user ?? null);
      setIsAuthLoading(false);
    });

    const { data: listener } = client.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;
        setUser(session?.user ?? null);
        setIsAuthLoading(false);
      },
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(
    async (
      email: string,
      password: string,
    ): Promise<{ error: string | null }> => {
      if (!supabase) {
        if (password === FALLBACK_LOCAL_PASSWORD) {
          try {
            localStorage.setItem(LOCAL_UNLOCK_KEY, 'true');
          } catch {
            // Ignora erro de armazenamento privado
          }
          setLocalUnlocked(true);
          return { error: null };
        }
        return { error: 'Senha incorreta, tente novamente.' };
      }

      const trimmedEmail = email.trim();
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        return { error: translateAuthError(error.message) };
      }

      try {
        localStorage.setItem(LAST_EMAIL_KEY, trimmedEmail);
      } catch {
        // Ignora erro de armazenamento privado
      }
      setSavedEmail(trimmedEmail);
      return { error: null };
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
      setUser(null);
      return;
    }
    try {
      localStorage.removeItem(LOCAL_UNLOCK_KEY);
    } catch {
      // Ignora erro de armazenamento privado
    }
    setLocalUnlocked(false);
  }, []);

  const isAuthenticated =
    authMode === 'supabase' ? Boolean(user) : localUnlocked;

  return {
    authMode,
    user,
    savedEmail,
    isAuthenticated,
    isAuthLoading,
    signIn,
    signOut,
  };
}
