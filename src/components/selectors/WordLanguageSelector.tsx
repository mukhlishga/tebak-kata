'use client';

import { useState, useRef, useEffect, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import {
  availableWordLanguages,
  ValidWordLanguages,
} from '@/constants/languages/wordLanguages';
import { ChevronDownArrowIcon } from '@/assets/icons/ChevronDownArrowIcon';
import { GameContext } from '@/contexts/GameContext';

export function WordLanguageSelector() {
  const { globalGameState, setGlobalGameState } = useContext(GameContext);
  const [currentWordLanguage, setCurrentWordLanguage] = useState(
    Object.values(availableWordLanguages).find(
      lang => lang.code === globalGameState.wordLanguage
    ) || availableWordLanguages.id
  );
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLanguageChange = (langCode: ValidWordLanguages) => {
    setGlobalGameState(prevState => ({
      ...prevState,
      wordLanguage: langCode,
    }));
    setIsOpen(false);
  };

  useEffect(() => {
    setCurrentWordLanguage(
      Object.values(availableWordLanguages).find(
        lang => lang.code === globalGameState.wordLanguage
      ) || availableWordLanguages.id
    );
  }, [globalGameState.wordLanguage]);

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
        className="flex justify-start items-center gap-2 text-gray-900 text-sm font-semibold bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded border-2 border-gray-400 hover:border-gray-500 transition-colors whitespace-nowrap min-w-[175px] max-w-[300px] w-max"
        aria-label="Select language"
        aria-expanded={isOpen}
      >
        <span>{currentWordLanguage.flag}</span>
        <span>
          {currentWordLanguage.label[i18n.language as ValidWordLanguages]}
        </span>
        <ChevronDownArrowIcon className="ml-auto" isOpen={isOpen} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border-gray-400 rounded border-2 shadow-lg z-50 w-max">
          {[
            currentWordLanguage,
            ...Object.values(availableWordLanguages).filter(
              lang => lang.code !== currentWordLanguage.code
            ),
          ].map(lang => (
            <button
              key={lang.code}
              onClick={() =>
                handleLanguageChange(lang.code as ValidWordLanguages)
              }
              className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm font-semibold text-gray-900 hover:bg-gray-100 first:rounded-t last:rounded-b transition-colors whitespace-nowrap ${lang.code === currentWordLanguage.code ? 'bg-gray-100' : ''}`}
            >
              <span>{lang.flag}</span>
              <span>{lang.label[i18n.language as ValidWordLanguages]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
