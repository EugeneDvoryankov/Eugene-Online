import { computed, readonly, ref } from 'vue';
import { messages } from './messages';

export type Language = 'en' | 'sv';
export type MessageKey = keyof typeof messages;

const storageKey = 'onlinenow-language';

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    return window.localStorage.getItem(storageKey) === 'sv' ? 'sv' : 'en';
  } catch {
    return 'en';
  }
}

const selectedLanguage = ref<Language>(getInitialLanguage());

export const language = readonly(selectedLanguage);
export const formatLocale = computed(() => language.value === 'sv' ? 'sv-SE' : 'en-GB');

export function t(key: MessageKey): string {
  return messages[key][language.value];
}

export function setLanguage(nextLanguage: Language): void {
  selectedLanguage.value = nextLanguage;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, nextLanguage);
  } catch {
    // The current tab can still change languages when storage is unavailable.
  }
}

export function toggleLanguage(): void {
  setLanguage(language.value === 'en' ? 'sv' : 'en');
}
