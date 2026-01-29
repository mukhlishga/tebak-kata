'use client';

import { useState, useEffect, useRef } from 'react';
import { SettingButtonIcon } from '@/assets/icons/SettingButtonIcon';

interface ClueButtonProps {
  className?: string;
}

export function ClueButton({ className }: ClueButtonProps) {
  const settingButtonRef = useRef<HTMLDivElement>(null);
  const [showSettingModal, setShowSettingModal] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        settingButtonRef.current &&
        !settingButtonRef.current.contains(event.target as Node)
      ) {
        setShowSettingModal(false);
      }
    };

    if (showSettingModal) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSettingModal]);

  return (
    <div className={className}>
      <div className="relative" ref={settingButtonRef}>
        <button
          className="text-gray-600 hover:text-gray-800 text-sm sm:text-base font-semibold border-gray-500 hover:border-gray-700 rounded-full border-2 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center mr-1 sm:mr-2"
          onClick={() => setShowSettingModal(true)}
          aria-label="Settings"
        >
          <SettingButtonIcon size={16} />
        </button>

        {showSettingModal && (
          <div className="absolute top-full right-0 mt-2 py-1 px-1 bg-white border-2 border-gray-400 rounded-lg shadow-lg z-50 min-w-[100px] max-w-[300px] w-max">
            <div className="relative">
              <button className="font-bold w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 first:rounded-t-lg last:rounded-b-lg transition-colors flex items-center space-x-2 whitespace-nowrap">
                ?
              </button>
              <div className="border-b border-gray-300 mx-3"></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
