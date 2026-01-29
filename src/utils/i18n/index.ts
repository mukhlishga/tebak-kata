import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import id from './id.json';
import { availableI18nLanguages } from '@/constants/languages/i18nLanguages';

i18n.use(initReactI18next).init({
  fallbackLng: {
    en_US: ['en'],
    en_EN: ['en'],
    en_UK: ['en'],
    id_ID: ['id'],
    default: [
      process.env.NEXT_PUBLIC_DEFAULT_I18N_LANGUAGE ||
        availableI18nLanguages.id.code,
    ],
  },
  resources: {
    id: {
      translation: {
        ...id,
      },
    },
    en: {
      translation: {
        ...en,
      },
    },
  },
  debug: false,
});

export default i18n;
