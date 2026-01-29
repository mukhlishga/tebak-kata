'use client';

import { useTranslation } from 'react-i18next';
import { Modal } from '@/components/modals/components/Modal';
import { useContext } from 'react';
import { GameContext } from '@/contexts/GameContext';

interface CustomWordClueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CustomWordClueModal({
  isOpen,
  onClose,
}: CustomWordClueModalProps) {
  const { t } = useTranslation();
  const { customWord } = useContext(GameContext);

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="space-y-2">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 text-center">
            {t('customWord')}
          </h1>
        </div>

        <div className="space-y-2 my-3 mb-4">
          <label className="block text-sm font-semibold text-gray-800">
            {t('customWordId')}
          </label>
          <div className="relative flex justify-center items-center">
            <div className="text-green-800 tracking-widest font-extrabold text-xl uppercase">
              {customWord.id}
            </div>
          </div>

          <label className="block text-sm font-semibold text-gray-800">
            {t('clue')}
          </label>
          <div className="text-center tracking-tighter bg-gray-100 p-5 rounded-lg">
            <div className="text-xl font-bold text-gray-700 italic break-words">
              <blockquote>{customWord.clue}</blockquote>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-3">
          <button
            onClick={onClose}
            className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {t('startPlayingCustomWord')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
