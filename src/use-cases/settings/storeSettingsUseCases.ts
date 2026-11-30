import type { StoreSettings } from '../../domain/entities/catalog';
import { settingsRepository } from '../../infra/supabase/settingsRepository';

export const storeSettingsUseCases = {
  getSettings: () => settingsRepository.fetch(),
  saveSettings: (next: StoreSettings) => settingsRepository.save(next),
};
