'use client';

import { useTranslation } from 'react-i18next';
import { Modal } from '@/components/modals/components/Modal';
import { useCallback, useContext, useEffect, useState } from 'react';
import { GameContext } from '@/contexts/GameContext';
import { Toast } from '@/components/games/Toast';
import {
  isInappropriateSentence,
  isInappropriateWord,
  getCustomWordById,
  createCustomWord,
} from '@/game/logics/wordLogic';

interface PlayCustomWordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClickPlayButton: () => void;
}

export function PlayCustomWordModal({
  isOpen,
  onClose,
  onClickPlayButton,
}: PlayCustomWordModalProps) {
  const [tab, setTab] = useState<'play' | 'create'>('play');
  const { userData, setCustomWord } = useContext(GameContext);
  const { t } = useTranslation();
  const [id, setId] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [isWordAvailable, setIsWordAvailable] = useState(false);
  const [createdCustomWord, setCreatedCustomWord] = useState('');
  const [createdClue, setCreatedClue] = useState('');
  const [createdId, setCreatedId] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [
    isCreatedCustomWordInappropriate,
    setIsCreatedCustomWordInappropriate,
  ] = useState(false);
  const [isCreatedClueInappropriate, setIsCreatedClueInappropriate] = useState<{
    isInappropriate: boolean;
    detectedWords: string[];
  }>({
    isInappropriate: false,
    detectedWords: [],
  });

  const showToastMessage = useCallback((msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 1000);
  }, []);

  useEffect(() => {
    if (id.length === 5) {
      setIsChecked(false);
      setIsWordAvailable(false);
    }
  }, [id]);

  useEffect(() => {
    setIsCreatedCustomWordInappropriate(isInappropriateWord(createdCustomWord));
  }, [createdCustomWord]);

  useEffect(() => {
    setIsCreatedClueInappropriate(isInappropriateSentence(createdClue));
  }, [createdClue]);

  if (!isOpen) return null;

  const onClickCheckButton = async () => {
    if (id.trim() === '') return;

    const customWord = await getCustomWordById(id);
    if (customWord && customWord.word.trim() !== '') {
      setIsWordAvailable(true);
      setCustomWord({
        id: customWord.id,
        word: customWord.word,
        clue: customWord.clue,
      });
      setIsChecked(true);
    } else {
      setIsWordAvailable(false);
      setIsChecked(true);
    }
  };

  const handleClose = () => {
    setTab('play');
    setId('');
    setIsWordAvailable(false);
    setIsChecked(false);
    setCreatedCustomWord('');
    setCreatedClue('');
    setCreatedId('');
    onClose();
  };

  const handlePlay = () => {
    onClickPlayButton();
    handleClose();
  };

  const disableCheckButton = id.length !== 5;
  const disablePlayButton = !isWordAvailable || id.length !== 5;

  const playCustomWordContent = () => {
    return (
      <div>
        <div className="space-y-2 my-3 mb-4">
          <label className="block text-sm font-semibold text-gray-800">
            {t('enterCustomWordId')}
          </label>
          <input
            type="text"
            value={id}
            onChange={e => {
              const value = e.target.value
                .replace(/[^0-9a-zA-Z\s]/g, '')
                .toUpperCase();
              if (value.length <= 5) {
                setId(value);
              }
            }}
            maxLength={5}
            className="text-center w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 text-gray-800 tracking-widest font-extrabold text-2xl uppercase"
          />
          {id.length == 0 ? (
            <></>
          ) : id.length !== 5 ? (
            <p className="text-center text-sm font-semibold text-red-600">
              {t('customWordIdLengthMissmatch')}
            </p>
          ) : !isChecked ? (
            <></>
          ) : isWordAvailable ? (
            <p className="text-center text-sm font-semibold text-green-700">
              {t('customWordFound')} ✅
            </p>
          ) : (
            <p className="text-center text-sm font-semibold text-red-600">
              {t('customWordNotFound')} ❌
            </p>
          )}
        </div>

        <div className="border-t border-gray-200 pt-3 space-y-2">
          <button
            onClick={onClickCheckButton}
            disabled={disableCheckButton}
            className={`w-full ${disableCheckButton ? 'bg-gray-500 opacity-70 cursor-not-allowed' : 'bg-green-700 hover:bg-green-800'} text-white font-semibold py-3 px-6 rounded-lg transition-colors`}
          >
            {t('checkCustomWord')}
          </button>
          <button
            onClick={handlePlay}
            disabled={disablePlayButton || disableCheckButton}
            className={`w-full ${disablePlayButton || disableCheckButton ? 'bg-gray-500 opacity-70 cursor-not-allowed' : 'bg-green-700 hover:bg-green-800'} text-white font-semibold py-3 px-6 rounded-lg transition-colors`}
          >
            {t('startPlayCustomWord')}
          </button>
        </div>
      </div>
    );
  };

  const disableCreateButton =
    createdCustomWord.length !== 5 ||
    isCreatedCustomWordInappropriate ||
    createdClue.trim() === '' ||
    isCreatedClueInappropriate.isInappropriate;

  const onClickCreateButton = async () => {
    if (createdCustomWord.trim() === '') return;

    const id = await createCustomWord(createdCustomWord, createdClue);
    if (id && id.trim() !== '') {
      setCreatedId(id);
    }
  };

  const createCustomWordContent = () => {
    return (
      <div>
        <div className="space-y-2 my-3 mb-4">
          <label className="block text-sm font-semibold text-gray-800">
            {t('customWordInputPlaceholder')}
          </label>
          <input
            type="text"
            value={createdCustomWord}
            onChange={e => {
              const value = e.target.value
                .replace(/[^a-zA-Z\s]/g, '')
                .toUpperCase();
              if (value.length <= 5) {
                setCreatedCustomWord(value);
              }
            }}
            maxLength={5}
            className="text-center w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 text-gray-800 tracking-widest font-extrabold text-2xl uppercase"
          />
          {createdCustomWord.length == 0 ? (
            <></>
          ) : createdCustomWord.length !== 5 ? (
            <p className="text-center text-sm font-semibold text-red-600">
              {t('customWordIdLengthMissmatch')}
            </p>
          ) : isCreatedCustomWordInappropriate ? (
            <p className="text-center text-sm font-semibold text-red-600">
              {t('inappropriateWord')}
            </p>
          ) : (
            <></>
          )}
        </div>

        <div className="space-y-2 my-3 mb-4">
          <label className="block text-sm font-semibold text-gray-800">
            {t('clueInputPlaceholder')}
          </label>
          <textarea
            value={createdClue}
            placeholder={t('clueDefaultValue')}
            onChange={e => {
              const value = e.target.value;
              if (value.length <= 64) {
                setCreatedClue(value);
              }
            }}
            maxLength={64}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 text-gray-800 font-semibold text-lg resize-none break-words"
          />
          {createdClue.length == 0 ? (
            <></>
          ) : createdClue.length >= 64 ? (
            <p className="text-center text-sm font-semibold text-red-600">
              {t('clueMaxLength')}
            </p>
          ) : isCreatedClueInappropriate.isInappropriate ? (
            <p className="text-center text-sm font-semibold text-red-600">
              {t('removeInappropriateWord')}
              {`${isCreatedClueInappropriate.detectedWords.join(', ')}`}
            </p>
          ) : (
            <></>
          )}
        </div>

        {createdId !== '' && createdCustomWord.length === 5 && (
          <div className="space-y-2 my-3 mb-4">
            <label className="block text-sm font-semibold text-gray-800">
              {t('theGameIdIs')}
            </label>
            <div className="relative flex justify-center items-center">
              <div className="text-green-800 tracking-widest font-extrabold text-2xl uppercase">
                {createdId}
              </div>
              <button
                onClick={() => {
                  const textArea = document.createElement('textarea');
                  textArea.value = createdId;
                  document.body.appendChild(textArea);
                  textArea.select();
                  document.execCommand('copy');
                  document.body.removeChild(textArea);
                  showToastMessage(t('copiedToClipboard'));
                }}
                className="absolute left-1/2 ml-12 text-gray-500 hover:text-green-700 transition-colors p-1"
                title="Salin kode"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-6 h-6"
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
        )}

        <div className="border-t border-gray-200 pt-3 space-y-2">
          <button
            onClick={onClickCreateButton}
            disabled={disableCreateButton}
            className={`w-full ${disableCreateButton ? 'bg-gray-500 opacity-70 cursor-not-allowed' : 'bg-green-700 hover:bg-green-800'} text-white font-semibold py-3 px-6 rounded-lg transition-colors`}
          >
            {t('createWord')}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleClose}>
        <div className="flex flex-col">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-1">
              {t('playCustomWord')}
            </h1>

            <div className="flex justify-around border-b border-gray-200">
              <button
                onClick={() => setTab('play')}
                className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors ${
                  tab === 'play'
                    ? 'border-green-600 text-green-800'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <p
                  className={`text-md font-bold ${
                    tab === 'play' ? 'text-green-800' : 'text-gray-500'
                  }`}
                >
                  {t('customWordPlayTab')}
                </p>
              </button>
              <button
                onClick={() => setTab('create')}
                className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors ${
                  tab === 'create'
                    ? 'border-green-600 text-green-800'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <p
                  className={`text-md font-bold ${
                    tab === 'create' ? 'text-green-800' : 'text-gray-500'
                  }`}
                >
                  {t('customWordCreateTab')}
                </p>
              </button>
            </div>
          </div>

          {tab === 'play' ? playCustomWordContent() : createCustomWordContent()}
        </div>
      </Modal>
      <Toast toastMessage={toastMessage} showToast={showToast} />
    </>
  );
}
