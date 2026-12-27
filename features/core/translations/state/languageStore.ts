import { createSelectors, createStore } from '@/features/core/state';
import type { Language } from '@/features/core/translations/translate';

interface LanguageState {
  readonly language: Language;
  readonly setLanguage: (language: Language) => void;
}

/**
 * The language copy renders in. The settings store owns the preference and mirrors it here
 * through {@link setLanguagePreference}, so translations read no feature above them.
 */
export const useLanguageStore = createStore<LanguageState>(set => ({
  language: 'system',
  setLanguage: language => set({ language }),
}));

export const languageSelectors = createSelectors(useLanguageStore);

/** Mirrors the user's language preference into the translator. */
export function setLanguagePreference(language: Language): void {
  if (useLanguageStore.getState().language !== language) useLanguageStore.getState().setLanguage(language);
}
