'use client';

import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  availableI18nLanguages,
  ValidI18nLanguages,
} from '@/constants/languages/i18nLanguages';
import { ChevronDownArrowIcon } from '@/assets/icons/ChevronDownArrowIcon';

export function I18nSelector() {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentI18nLanguage =
    Object.values(availableI18nLanguages).find(
      lang => lang.code === i18n.language
    ) || availableI18nLanguages.id;

  const handleLanguageChange = async (langCode: string) => {
    try {
      await i18n.changeLanguage(langCode);
    } catch {
      console.warn('Language change failed');
    }
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-gray-900 text-sm font-semibold bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded border-2 border-gray-400 hover:border-gray-500 transition-colors whitespace-nowrap"
        aria-label="Select language"
        aria-expanded={isOpen}
      >
        <span>{currentI18nLanguage.flag}</span>
        <span>
          {currentI18nLanguage.label[i18n.language as ValidI18nLanguages]}
        </span>
        <ChevronDownArrowIcon isOpen={isOpen} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-1 bg-white border-gray-400 rounded border-2 shadow-lg z-50 w-max max-w-[300px]">
          {[
            currentI18nLanguage,
            ...Object.values(availableI18nLanguages).filter(
              lang => lang.code !== currentI18nLanguage.code
            ),
          ].map(lang => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm font-semibold text-gray-900 hover:bg-gray-100 first:rounded-t last:rounded-b transition-colors whitespace-nowrap ${lang.code === currentI18nLanguage.code ? 'bg-gray-100' : ''}`}
            >
              <span>{lang.flag}</span>
              <span>{lang.label[i18n.language as ValidI18nLanguages]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
