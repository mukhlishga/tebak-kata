'use client';

import { useTranslation } from 'react-i18next';
import { Modal } from './components/Modal';
import { I18nSelector } from '../selectors/I18nSelector';
import packageJson from '@/../package.json';

interface SettingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingModal({ isOpen, onClose }: SettingModalProps) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col h-full min-h-[33vh]">
        <div className="border-b border-gray-200 pb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 text-center">
            {t('settingTitle')}
          </h1>
        </div>

        <div className="flex flex-col space-y-5 my-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800 whitespace-nowrap">
              {t('selectI18nLanguage')}
            </p>
            <I18nSelector />
          </div>
        </div>

        <div className="flex flex-col space-y-5 my-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800 whitespace-nowrap">
              {t('appVersion')}
            </p>
            <p className="text-sm font-semibold text-gray-800 whitespace-nowrap">
              {packageJson.version}
            </p>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-2 mt-auto">
          <h4 className="text-gray-700 text-sm font-bold text-center">
            Tebak Kata
          </h4>
          <h5 className="text-gray-700 text-xs text-center mt-1">
            {t('developedBy')}
          </h5>
        </div>
      </div>
    </Modal>
  );
}
