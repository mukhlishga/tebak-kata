'use client';

import { useTranslation } from 'react-i18next';
import { Modal } from './components/Modal';
import { HowToPlayContent } from './components/HowToPlayContent';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="space-y-2">
        <div className="pb-1">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 text-center">
            {t('Instructions')}
          </h1>
        </div>
        <HowToPlayContent />

        <div className="border-t border-gray-200 pt-3">
          <button
            onClick={onClose}
            className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {t('okay')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
