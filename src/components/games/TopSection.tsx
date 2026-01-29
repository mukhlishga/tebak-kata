import { useContext } from 'react';
import { GameContext } from '@/contexts/GameContext';
import { GameState, GameTypes } from '@/game/logics/gameLogic';
import { useTranslation } from 'react-i18next';
import { PlayButtons } from '@/components/buttons/playButton';
import { SettingButtons } from '@/components/buttons/settingButton';
import { AppTitle } from '@/components/texts/AppTitle';
import { RightSlideInMovingText } from '@/components/texts/components/RightSlideInMovingText';
import { TwoRightSlideInMovingText } from '@/components/texts/components/TwoRightSlideInMovingText';
import { getJakartaShortDateWithYear, getJakartaDateInYyyyDashMmDashDd, getTodayJakartaDateRaw,  } from '@/utils/date';

interface TopSectionProps {
  gameState: GameState;
  setShowPlayTodayWord: (show: boolean) => void;
  setShowPlayRandomWord: (show: boolean) => void;
  setShowCustomWord: (show: boolean) => void;
  setShowSettingModal: (show: boolean) => void;
  setShowStatisticsModal: (show: boolean) => void;
  setShowClueModal: (show: boolean) => void;
  setShowCustomWordResultModal: (show: boolean) => void;
  setShowLeaderboardModal: (show: boolean) => void;
  setShowDebugModal: (show: boolean) => void;
  setShowHowToPlayModal: (show: boolean) => void;
  classname?: string;
}

export function TopSection({
  gameState,
  setShowPlayTodayWord,
  setShowPlayRandomWord,
  setShowCustomWord,
  setShowSettingModal,
  setShowStatisticsModal,
  setShowClueModal,
  setShowCustomWordResultModal,
  setShowLeaderboardModal,
  setShowDebugModal,
  setShowHowToPlayModal,
  classname = '',
}: TopSectionProps) {
  const { t } = useTranslation();
  const { globalGameState, showAnswer } = useContext(GameContext);
  const text1Duration = 3000;
  const text2Duration = 3000;
  const delayBetweenWords = 500;
  const delayBetweenIteration = 10000;

  return (
    <div className={`w-full max-w-md mx-auto mt-1 mb-2 ${classname}`}>
      <div className="relative">
        <div className="absolute top-full left-0">
          <div className="relative">
            <PlayButtons
              onPlayTodayWord={() => setShowPlayTodayWord(true)}
              onPlayRandomWord={() => setShowPlayRandomWord(true)}
              onPlayCustomWord={() => setShowCustomWord(true)}
              className=""
            />
            <div className="absolute left-full top-0 h-full">
              {gameState.gameType === GameTypes.WORD_OF_THE_DAY ? (
                <TwoRightSlideInMovingText
                  text1={t('wordOfTheDay')}
                  text2={
                    showAnswer
                      ? `${t('answer')} ${globalGameState.answer}`
                      : getJakartaShortDateWithYear(getJakartaDateInYyyyDashMmDashDd(getTodayJakartaDateRaw()))
                  }
                  text1Duration={text1Duration}
                  text2Duration={text2Duration}
                  delayBetweenWords={delayBetweenWords}
                  delayBetweenIteration={delayBetweenIteration}
                  width="w-15"
                  textSize="text-[12px]"
                  className="ml-2"
                />
              ) : gameState.gameType === GameTypes.CUSTOM_WORD ? (
                <RightSlideInMovingText
                  text={t('customWord')}
                  width="w-12"
                  textSize="text-[12px]"
                  duration={text1Duration}
                  delay={delayBetweenIteration}
                  className="ml-2"
                />
              ) : gameState.gameType === GameTypes.RANDOM_WORD ? (
                showAnswer ? (
                  <TwoRightSlideInMovingText
                    text1={t('randomWord')}
                    text2={`${t('answer')} ${globalGameState.answer}`}
                    text1Duration={text1Duration}
                    text2Duration={text2Duration}
                    delayBetweenWords={delayBetweenWords}
                    delayBetweenIteration={delayBetweenIteration}
                    width="w-15"
                    textSize="text-[12px]"
                    className="ml-2"
                  />
                ) : (
                  <RightSlideInMovingText
                    text={t('randomWord')}
                    width="w-12"
                    textSize="text-[12px]"
                    duration={text1Duration}
                    delay={delayBetweenIteration}
                    className="ml-2"
                  />
                )
              ) : (
                <></>
              )}
            </div>
          </div>
        </div>

        <div className="absolute top-full left-1/2 transform -translate-x-1/2">
          <AppTitle />
        </div>

        <div className="absolute top-full right-0">
          <SettingButtons
            onShowSettingModal={() => setShowSettingModal(true)}
            onShowStatisticsModal={() => setShowStatisticsModal(true)}
            onShowLeaderboardModal={() => setShowLeaderboardModal(true)}
            onShowDebugModal={() => setShowDebugModal(true)}
            onShowHowToPlayModal={() => setShowHowToPlayModal(true)}
            className="absolute right-0"
          />
          {gameState.gameType === GameTypes.CUSTOM_WORD && (
            <div className="absolute right-9 sm:right-12">
              <button
                className="text-gray-600 hover:text-gray-800 text-sm sm:text-base font-semibold border-gray-500 hover:border-gray-700 rounded-full border-2 w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center ml-1 sm:ml-2"
                onClick={() => {
                  if (
                    gameState.gameStatus === 'won' ||
                    gameState.gameStatus === 'lost'
                  ) {
                    setShowCustomWordResultModal(true);
                  } else {
                    setShowClueModal(true);
                  }
                }}
              >
                ?
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
