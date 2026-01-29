'use client';

import { useCallback, useContext, useState } from 'react';
import { GameContext } from '@/contexts/GameContext';
import { useTranslation } from 'react-i18next';
import { Modal } from '@/components/modals/components/Modal';
import { ShareIcon } from '@/assets/icons/ShareIcon';
import { DownloadIcon } from '@/assets/icons/DownloadIcon';
import { downloadImage } from '@/utils/download';
import { shareResult } from '@/utils/share';
import { Toast } from '@/components/games/Toast';

interface CustomWordResultModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CustomWordResultModal({
  isOpen,
  onClose,
}: CustomWordResultModalProps) {
  const { globalGameState, customWord } = useContext(GameContext);
  const { t } = useTranslation();
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const showToastMessage = useCallback((msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 1000);
  }, []);

  if (!isOpen) return null;

  const showShareAndDownloadButton = () => {
    return true;
  };

  const buttons = () => {
    return (
      <div className="flex flex-col justify-center items-center gap-2 border-t border-gray-200 pt-3 mt-3">
        <div className="flex gap-2 w-full">
          <button
            onClick={() =>
              shareResult(
                globalGameState,
                'custom_word',
                null,
                customWord,
                () => showToastMessage(t('copiedToClipboard'))
              )
            }
            disabled={!showShareAndDownloadButton()}
            className={`flex-1 flex items-center justify-center gap-2 text-white text-sm py-2 px-3 rounded-lg transition-colors ${
              showShareAndDownloadButton()
                ? 'bg-green-700 hover:bg-green-800'
                : 'bg-gray-500 opacity-70 cursor-not-allowed'
            }`}
          >
            <ShareIcon size={4} />
            {t('share')}
          </button>
          <button
            onClick={() =>
              downloadImage(globalGameState, 'custom_word', null, customWord)
            }
            disabled={!showShareAndDownloadButton()}
            className={`flex-1 flex items-center justify-center gap-2 text-white text-sm py-2 px-3 rounded-lg transition-colors ${
              showShareAndDownloadButton()
                ? 'bg-green-700 hover:bg-green-800'
                : 'bg-gray-500 opacity-70 cursor-not-allowed'
            }`}
          >
            <DownloadIcon size={4} />
            {t('image')}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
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

          <div className="space-y-1 my-2">
            {globalGameState.gameStatus === 'won' ? (
              <div className="text-black text-lg font-bold text-center">
                {t('congratulations')}
              </div>
            ) : (
              <div className="text-red-700 text-lg font-bold text-center">
                {t('betterLuckNextTime')}
              </div>
            )}
            <div className="text-gray-700 text-lg text-center">
              {t('theSecretWordWas')}
            </div>
            <div className="text-green-700 text-2xl font-bold leading-tight text-center tracking-widest">
              {customWord.word}
            </div>
          </div>

          <div className="mt-auto">{buttons()}</div>
        </div>
      </Modal>
      <Toast toastMessage={toastMessage} showToast={showToast} />
    </>
  );
}
