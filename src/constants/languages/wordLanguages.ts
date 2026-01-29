export type ValidWordLanguages = 'id' | 'en';

export const availableWordLanguages = {
  id: {
    code: 'id',
    label: { id: 'Kata Indonesia', en: 'Indonesian Word' },
    flag: '🇮🇩',
  },
  en: {
    code: 'en',
    label: { id: 'Kata Inggris', en: 'English Word' },
    flag: '🇺🇸',
  },
};
