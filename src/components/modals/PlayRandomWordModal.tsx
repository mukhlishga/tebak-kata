'use client';

import { useTranslation } from 'react-i18next';
import { Modal } from './components/Modal';
import { WordLanguageSelector } from '../selectors/WordLanguageSelector';
import { HowToPlayContent } from './components/HowToPlayContent';

interface PlayRandomWordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClickPlayButton: () => void;
}

export function PlayRandomWordModal({
  isOpen,
  onClose,
  onClickPlayButton,
}: PlayRandomWordModalProps) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="space-y-2">
        <div className="flex flex-col">
          <h3 className="font-semibold text-gray-800 mb-2">
            {t('selectGameLanguage')}
          </h3>
          <div className="flex flex-col items-center mb-2">
            <WordLanguageSelector />
          </div>
        </div>
        
        <HowToPlayContent />

        <div className="border-t border-gray-200 pt-3">
          <button
            onClick={onClickPlayButton}
            className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {t('startPlayRandomWord')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
