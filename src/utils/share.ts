import { t } from 'i18next';
import {
  availableWordLanguages,
  ValidWordLanguages,
} from '@/constants/languages/wordLanguages';
import {
  getJakartaDateInYyyyDashMmDashDd,
  getJakartaShortDateWithYear,
  getTodayJakartaDateRaw,
} from './date';
import {
  CustomWord,
  GameState,
  GameType,
  GameTypes,
} from '@/game/logics/gameLogic';
import { getTodayWordOfTheDayHistory } from '@/game/logics/historyLogic';

export const shareResult = (
  currentGameState: GameState,
  gameType: GameType,
  activeLanguage: ValidWordLanguages | null = 'id',
  customWord: CustomWord | null,
  handleDoneCopyClipboard: () => void
) => {
  let boardData: GameState | null = null;
  let gameTitle = '';

  if (gameType === GameTypes.WORD_OF_THE_DAY) {
    const todayHistory = getTodayWordOfTheDayHistory(activeLanguage || 'id');
    boardData = {
      board: todayHistory?.board,
      currentRow: todayHistory?.current_row,
      currentCol: todayHistory?.current_col,
      gameStatus: todayHistory?.game_status,
      gameType: todayHistory?.game_type,
      answer: todayHistory?.answer,
      wordLanguage: todayHistory?.word_language,
    } as GameState;
    gameTitle += `\n${t('wordOfTheDay')}`;
    gameTitle += ` - ${getJakartaShortDateWithYear(getJakartaDateInYyyyDashMmDashDd(getTodayJakartaDateRaw()))}`;
  } else if (gameType === GameTypes.RANDOM_WORD) {
    if (currentGameState.gameStatus === 'play') {
      console.log('Cannot share incomplete random word game');
      return;
    }
    boardData = currentGameState;
    gameTitle += `\n${t('randomWord')}`;
  } else if (gameType === GameTypes.CUSTOM_WORD) {
    if (currentGameState.gameStatus === 'play') {
      console.log('Cannot share incomplete custom word game');
      return;
    }
    boardData = currentGameState;
    gameTitle += `\n${t('customWordCode')}: ${customWord ? customWord.id : ''}`;
  }

  if (!boardData) {
    console.log('No game data available for sharing');
    return;
  }

  const generateTiles = () => {
    const tileMap = {
      correct: '🟩',
      present: '🟨',
      absent: '⬜',
      empty: '⬜',
      filled: '⬜',
    };

    const wordLanguageObject = Object.values(availableWordLanguages).find(
      lang => lang.code === activeLanguage
    );

    let result = `\n${gameTitle}\n`;

    for (let row = 0; row <= boardData!.currentRow; row++) {
      const rowCells = boardData!.board[row];
      let rowTiles = '';

      for (const cell of rowCells) {
        rowTiles += tileMap[cell.state] || '⬜';
      }

      result += rowTiles + '\n';
    }

    return result.trim();
  };

  const gameTypeLabel =
    gameType === GameTypes.WORD_OF_THE_DAY
      ? t('wordOfTheDay')
      : gameType === GameTypes.RANDOM_WORD
        ? t('randomWord')
        : t('customWord');
  const tries = currentGameState.currentRow + 1;
  const shareTextOpening = t('checkMyResult', { tries });
  const tiles = generateTiles();
  const shareTextLink = `${t('playHere')}${process.env.NEXT_PUBLIC_TEBAK_KATA_SHARE_LINK}`;
  const fullShareText =
    shareTextOpening + '\n\n' + tiles + '\n\n' + shareTextLink;

  if (navigator.share) {
    const shareOptions: { text: string } = {
      text: fullShareText,
    };

    navigator
      .share(shareOptions)
      .then(() => {})
      .catch(error => {
        if (error.name !== 'AbortError') {
          fallbackToClipboard(fullShareText);
        }
      });
  } else {
    fallbackToClipboard(fullShareText);
  }

  function fallbackToClipboard(text: string) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    handleDoneCopyClipboard();
  }
};
