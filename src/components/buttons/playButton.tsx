'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { NewGameButtonIcon } from '@/assets/icons/NewGameButtonIcon';
import { ChevronRightArrowIcon } from '@/assets/icons/ChevronRightArrowIcon';

interface PlayButtonsProps {
  onPlayTodayWord: () => void;
  onPlayRandomWord: () => void;
  onPlayCustomWord: () => void;
  className?: string;
}

export function PlayButtons({
  onPlayTodayWord,
  onPlayRandomWord,
  onPlayCustomWord,
  className,
}: PlayButtonsProps) {
  const playButtonRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();
  const [showMenuOptions, setShowMenuOptions] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        playButtonRef.current &&
        !playButtonRef.current.contains(event.target as Node)
      ) {
        setShowMenuOptions(false);
      }
    };

    if (showMenuOptions) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenuOptions]);

  const menuOptions = [
    {
      label: t('playTodayWord'),
      action: () => {
        onPlayTodayWord();
        setShowMenuOptions(false);
      },
    },
    {
      label: t('playRandomWord'),
      action: () => {
        onPlayRandomWord();
        setShowMenuOptions(false);
      },
    },
    {
      label: t('playCustomWord'),
      action: () => {
        onPlayCustomWord();
        setShowMenuOptions(false);
      },
    },
  ];

  return (
    <div className={className}>
      <div className="relative" ref={playButtonRef}>
        <button
          className="text-gray-600 hover:text-gray-800 text-sm sm:text-base font-semibold border-gray-500 hover:border-gray-700 rounded-full border-2 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center ml-1 sm:ml-2"
          onClick={() => setShowMenuOptions(!showMenuOptions)}
          aria-label="Menu"
          aria-expanded={showMenuOptions}
        >
          <NewGameButtonIcon size={16} />
        </button>

        {showMenuOptions && (
          <div className="absolute top-full left-0 mt-2 py-1 bg-white border-2 border-gray-400 rounded-lg shadow-lg z-50 min-w-[180px] max-w-[300px] w-max">
            {menuOptions.map((option, index) => (
              <div key={index} className="relative">
                <button
                  onClick={option.action}
                  className="font-bold w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 first:rounded-t-lg last:rounded-b-lg transition-colors flex items-center space-x-1 whitespace-nowrap"
                >
                  <ChevronRightArrowIcon size={16} />
                  <span>{option.label}</span>
                </button>
                {index < menuOptions.length - 1 && (
                  <div className="border-b border-gray-300 mx-3"></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
