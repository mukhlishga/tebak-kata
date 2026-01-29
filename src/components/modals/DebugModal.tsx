'use client';

import { useContext } from 'react';
import { GameContext } from '@/contexts/GameContext';
import { useTranslation } from 'react-i18next';
import { Modal } from './components/Modal';
import { mockHistoryData, resetHistory } from '@/game/logics/historyLogic';
import {
  mockStatisticsData,
  resetStatistics,
} from '@/game/logics/statisticsLogic';

interface DebugModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DebugModal({ isOpen, onClose }: DebugModalProps) {
  const { t } = useTranslation();
  const { showAnswer, setShowAnswer, userData, setUserData } =
    useContext(GameContext);

  if (!isOpen) return null;

  const handleToggleAnswer = () => {
    setShowAnswer(!showAnswer);
  };

  const handleResetStatisticsAndHistory = async () => {
    await resetStatistics(userData, setUserData);
    resetHistory();
    onClose();
  };

  const handleMockStatisticsAndHistory = async () => {
    await mockStatisticsData(userData, setUserData);
    mockHistoryData();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col h-full min-h-[33vh]">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 text-center">
            Debug
          </h1>
        </div>

        <div className="flex flex-col space-y-5 my-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800">
              {t('showAnswer')}
            </p>
            <button
              onClick={handleToggleAnswer}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                showAnswer ? 'bg-green-600' : 'bg-gray-200'
              }`}
              aria-label={t('toggleShowAnswer')}
              aria-pressed={showAnswer}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showAnswer ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800">Reset Data</p>
            <button
              onClick={handleResetStatisticsAndHistory}
              className="bg-gray-500 hover:bg-gray-700 text-white text-sm font-semibold py-2 px-3 rounded-lg transition-colors"
            >
              Reset
            </button>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800">Mock Data</p>
            <button
              onClick={handleMockStatisticsAndHistory}
              className="bg-gray-500 hover:bg-gray-700 text-white text-sm font-semibold py-2 px-3 rounded-lg transition-colors"
            >
              Mock
            </button>
          </div>
        </div>

        <div className="mt-4 border-t border-b border-gray-200 py-2">
          <p className="text-sm font-semibold text-gray-800 mb-2">User Data</p>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {Object.entries(userData).map(([key, value]) => (
              <div
                key={key}
                className="flex flex-col sm:flex-row sm:justify-between gap-1 text-xs mt-2"
              >
                <span className="font-semibold text-gray-700 min-w-fit">
                  {key}:
                </span>
                <div className="flex items-center">
                  <div className="text-gray-600 break-words break-all sm:text-right flex-1">
                    {typeof value === 'object'
                      ? JSON.stringify(value, null, 2)
                      : String(value || '-')}
                  </div>
                  <div>
                    <button
                      onClick={() => {
                        const textArea = document.createElement('textarea');
                        textArea.value = String(value || '');
                        document.body.appendChild(textArea);
                        textArea.select();
                        document.execCommand('copy');
                        document.body.removeChild(textArea);
                      }}
                      className="ml-1 text-gray-500 hover:text-green-700 transition-colors"
                      title="Salin kode"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
