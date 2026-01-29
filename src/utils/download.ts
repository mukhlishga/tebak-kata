import { t } from 'i18next';
import i18n from '@/utils/i18n';
import {
  availableWordLanguages,
  ValidWordLanguages,
} from '@/constants/languages/wordLanguages';
import {
  getTodayJakartaDateInYyyyDashMmDashDd,
  getTodayJakartaDateWithMonthAsText,
} from './date';
import { GameState, GameType, GameTypes } from '@/game/logics/gameLogic';
import { getTodayWordOfTheDayHistory } from '@/game/logics/historyLogic';
import { CustomWord } from '@/game/logics/gameLogic';

interface CanvasConfig {
  cellSize: number;
  gap: number;
  padding: number;
  headerHeight: number;
  footerHeight: number;
}

const defaultCanvasConfig: CanvasConfig = {
  cellSize: 60,
  gap: 8,
  padding: 40,
  headerHeight: 100,
  footerHeight: 60,
};

// Reusable text drawing function
function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    font?: string;
    fillStyle?: string;
    textAlign?: CanvasTextAlign;
    textBaseline?: CanvasTextBaseline;
  } = {}
) {
  const {
    font = '16px Arial',
    fillStyle = '#000000',
    textAlign = 'center',
    textBaseline = 'middle',
  } = options;

  ctx.font = font;
  ctx.fillStyle = fillStyle;
  ctx.textAlign = textAlign;
  ctx.textBaseline = textBaseline;
  ctx.fillText(text, x, y);
}

// Reusable Y position calculator
function getYPosition(
  config: CanvasConfig,
  canvasHeight: number,
  offset: number = 0
): number {
  // Calculate board dimensions and position
  const boardHeight = 6 * config.cellSize + 5 * config.gap;
  const availableSpace =
    canvasHeight - config.headerHeight - config.footerHeight;
  const boardStartY = config.headerHeight + (availableSpace - boardHeight) / 2;

  // Position elements after the board with reduced spacing
  return boardStartY + boardHeight + 20 + offset;
}

function setupCanvas(
  config: CanvasConfig
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  canvas.width = 5 * config.cellSize + 4 * config.gap + 2 * config.padding;
  canvas.height =
    6 * config.cellSize +
    5 * config.gap +
    2 * config.padding +
    config.headerHeight +
    config.footerHeight;

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  return { canvas, ctx };
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  gameType: GameType,
  boardWordLanguage: ValidWordLanguages | null
) {
  const centerX = canvas.width / 2;

  // Title - moved lower and increased size
  drawText(ctx, 'Tebak Kata', centerX, 55, {
    font: 'bold 28px Arial',
    fillStyle: '#1f2937',
  });

  // Subtitle based on game type
  const subtitle =
    gameType === GameTypes.WORD_OF_THE_DAY
      ? `${t('wordOfTheDay')} - ${getTodayJakartaDateWithMonthAsText()}`
      : gameType === GameTypes.RANDOM_WORD
        ? t('randomWord')
        : ``;

  drawText(ctx, subtitle, centerX, 90, {
    font: 'bold 16px Arial',
    fillStyle: '#6b7280',
  });

  // Board's word language
  const wordLanguageObject = Object.values(availableWordLanguages).find(
    lang => lang.code === boardWordLanguage
  );
  const languageLabel = wordLanguageObject
    ? wordLanguageObject.label[i18n.language as ValidWordLanguages]
    : '';

  drawText(ctx, languageLabel, centerX, 115, {
    font: '16px Arial',
    fillStyle: '#6b7280',
  });
}

function drawCustomWordHeader(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  gameType: GameType,
  boardWordLanguage: ValidWordLanguages | null,
  customWord: CustomWord
) {
  const centerX = canvas.width / 2;

  // Title - moved lower and increased size
  drawText(ctx, 'GoPay Tebak Kata', centerX, 55, {
    font: 'bold 28px Arial',
    fillStyle: '#1f2937',
  });

  // Subtitle based on game type
  const subtitle1 = `${t('customWordCode')}: ${customWord.id}`;

  drawText(ctx, subtitle1, centerX, 90, {
    font: 'bold 16px Arial',
    fillStyle: '#6b7280',
  });

  const subtitle2 = `${t('clue')}: ${customWord.clue}`;

  drawText(ctx, subtitle2, centerX, 115, {
    font: '12px Arial',
    fillStyle: '#1f2937',
  });
}

function drawDoNotRevealLine(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  config: CanvasConfig
) {
  const y = getYPosition(config, canvas.height);
  drawText(ctx, t('doNotRevealLine'), canvas.width / 2, y, {
    font: '12px Arial',
    fillStyle: '#6b7280',
  });
}

function thereIsNewWordEveryday(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  config: CanvasConfig
) {
  const y = getYPosition(config, canvas.height, 15);
  drawText(ctx, t('thereIsNewWordEveryday'), canvas.width / 2, y, {
    font: '12px Arial',
    fillStyle: '#6b7280',
  });
}

function thereIsInfinityRandomWord(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  config: CanvasConfig
) {
  const y = getYPosition(config, canvas.height, 10);
  drawText(ctx, t('thereIsInfinityRandomWord'), canvas.width / 2, y, {
    font: '12px Arial',
    fillStyle: '#6b7280',
  });
}

function createCustomWordAndShare(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  config: CanvasConfig
) {
  const y = getYPosition(config, canvas.height, 10);
  drawText(ctx, t('createCustomWordAndShare'), canvas.width / 2, y, {
    font: '12px Arial',
    fillStyle: '#6b7280',
  });
}

// Function to load and draw SVG icon
async function loadSvgAsImage(svgText: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;

    const svgBlob = new Blob([svgText], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);
    img.src = url;
  });
}

async function drawFooter(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  config: CanvasConfig
) {
  const footerY = getYPosition(config, canvas.height, 40);
  const centerX = canvas.width / 2;
  const text = '';

  // Measure text to calculate total width including icon
  ctx.font = 'semibold 16px Arial';
  const textMetrics = ctx.measureText(text);
  const textWidth = textMetrics.width;
  const iconSize = 16;
  const spacing = 2;
  const totalWidth = textWidth + spacing + iconSize;

  // Center the entire text+icon combination
  const startX = centerX - totalWidth / 2;

  // Draw text
  drawText(ctx, text, startX, footerY, {
    font: 'semibold 16px Arial',
    fillStyle: '#1f2937',
    textAlign: 'left',
  });

  // Draw icon to the right of text
  const iconX = startX + textWidth + spacing;
  const iconY = footerY - 8; // Center icon with text

  try {
    // Load SVG as image
    const svgContent = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M16.8281 13.7068V14.2037C16.8281 14.5098 16.5771 14.7613 16.2704 14.7613C15.9637 14.7613 15.7127 14.5098 15.7127 14.2037V13.7068C15.5398 13.5562 15.4339 13.3331 15.4339 13.0883C15.4339 12.6254 15.8075 12.2518 16.2704 12.2518C16.7333 12.2518 17.1069 12.6254 17.1069 13.0883C17.1069 13.3331 17.0015 13.5562 16.8281 13.7068ZM19.6053 11.8335C19.4887 10.1265 18.0945 8.84939 16.3596 8.90571H7.90515C7.59843 8.90571 7.34747 8.6542 7.34747 8.34803C7.34747 8.04075 7.59843 7.79035 7.90515 7.79035H16.4711C16.4154 6.69116 15.5788 5.49773 14.5192 5.33043C12.0047 4.88986 9.48897 4.88986 6.97383 5.33043C5.57963 5.5535 4.52004 6.93152 4.29696 8.30844C3.90101 10.9524 3.90101 13.5952 4.29696 16.2331C4.52004 17.6669 5.89751 19.0494 7.34747 19.2111C10.4761 19.5964 13.6046 19.5964 16.6775 19.2111C18.0717 19.0494 18.9863 17.7778 19.2651 16.4004C19.5439 14.8612 19.661 13.3164 19.6053 11.8335Z" fill="#00AED6"/>
    </svg>`;

    const img = await loadSvgAsImage(svgContent);
    // ctx.drawImage(img, iconX, iconY, iconSize, iconSize);
  } catch (error) {
    console.error('Error loading icon:', error);
    ctx.fillStyle = '#00AED6';
    ctx.beginPath();
    ctx.arc(
      iconX + iconSize / 2,
      iconY + iconSize / 2,
      iconSize / 2,
      0,
      2 * Math.PI
    );
    ctx.fill();
  }
}
function drawGameBoard(
  ctx: CanvasRenderingContext2D,
  gameState: GameState,
  config: CanvasConfig,
  showLetters: boolean = true
) {
  const startX = config.padding;

  // Calculate board dimensions
  const boardHeight = 6 * config.cellSize + 5 * config.gap;
  const availableSpace =
    ctx.canvas.height - config.headerHeight - config.footerHeight;

  // Center the board vertically in the available space
  const startY = config.headerHeight + (availableSpace - boardHeight) / 2;

  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 5; col++) {
      const x = startX + col * (config.cellSize + config.gap);
      const y = startY + row * (config.cellSize + config.gap);

      const cell = gameState.board[row][col];

      let bgColor = '#ffffff';
      let textColor = '#000000';
      let borderColor = '#d1d5db';

      switch (cell.state) {
        case 'correct':
          bgColor = '#15803d'; // green-700
          textColor = '#ffffff';
          borderColor = '#15803d';
          break;
        case 'present':
          bgColor = '#ca8a04'; // yellow-600
          textColor = '#ffffff';
          borderColor = '#ca8a04';
          break;
        case 'absent':
          bgColor = '#6b7280'; // gray-500
          textColor = '#ffffff';
          borderColor = '#6b7280';
          break;
        case 'filled':
          bgColor = '#f3f4f6';
          borderColor = '#9ca3af';
          break;
        default: // empty
          bgColor = '#ffffff';
          borderColor = '#9ca3af'; // gray-400
      }

      // Draw cell background
      ctx.fillStyle = bgColor;
      ctx.fillRect(x, y, config.cellSize, config.cellSize);

      // Draw cell border
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, config.cellSize, config.cellSize);

      if (cell.letter && showLetters) {
        drawText(
          ctx,
          cell.letter,
          x + config.cellSize / 2,
          y + config.cellSize / 2,
          {
            font: 'bold 24px Arial',
            fillStyle: textColor,
          }
        );
      }
    }
  }
}

async function fillCanvasForWordOfTheDay(
  activeLanguage: ValidWordLanguages
): Promise<HTMLCanvasElement | null> {
  const todayHistory = getTodayWordOfTheDayHistory(activeLanguage);
  const gameState = {
    board: todayHistory?.board,
    currentRow: todayHistory?.current_row,
    currentCol: todayHistory?.current_col,
    gameStatus: todayHistory?.game_status,
    gameType: todayHistory?.game_type,
    answer: todayHistory?.answer,
    wordLanguage: todayHistory?.word_language,
  } as GameState;
  if (!todayHistory) return null;

  const config = defaultCanvasConfig;
  const canvasSetup = setupCanvas(config);
  if (!canvasSetup) return null;

  const { canvas, ctx } = canvasSetup;

  drawHeader(
    ctx,
    canvas,
    GameTypes.WORD_OF_THE_DAY,
    todayHistory.word_language
  );
  drawGameBoard(ctx, gameState, config, false);
  drawDoNotRevealLine(ctx, canvas, config);
  thereIsNewWordEveryday(ctx, canvas, config);
  await drawFooter(ctx, canvas, config);

  return canvas;
}

async function fillCanvasForRandomWord(
  currentGameState: GameState
): Promise<HTMLCanvasElement | null> {
  const config = defaultCanvasConfig;
  const canvasSetup = setupCanvas(config);
  if (!canvasSetup) return null;

  const { canvas, ctx } = canvasSetup;

  drawHeader(ctx, canvas, GameTypes.RANDOM_WORD, currentGameState.wordLanguage);
  drawGameBoard(ctx, currentGameState, config, true);
  thereIsInfinityRandomWord(ctx, canvas, config);
  await drawFooter(ctx, canvas, config);

  return canvas;
}

async function fillCanvasForCustomWord(
  currentGameState: GameState,
  customWord: CustomWord
): Promise<HTMLCanvasElement | null> {
  const config = defaultCanvasConfig;
  const canvasSetup = setupCanvas(config);
  if (!canvasSetup) return null;

  const { canvas, ctx } = canvasSetup;

  drawCustomWordHeader(ctx, canvas, GameTypes.CUSTOM_WORD, null, customWord);
  drawGameBoard(ctx, currentGameState, config, false);
  createCustomWordAndShare(ctx, canvas, config);
  await drawFooter(ctx, canvas, config);

  return canvas;
}

export const downloadImage = async (
  currentGameState: GameState,
  gameType: GameType,
  activeLanguage: ValidWordLanguages | null = 'id',
  customWord: CustomWord | null
) => {
  let canvas: HTMLCanvasElement | null = null;
  let fileName = '';
  let title = '';

  if (gameType === GameTypes.RANDOM_WORD) {
    if (!currentGameState || currentGameState.gameStatus === 'play') {
      console.log('No completed random word game available for image download');
      return;
    }
    canvas = await fillCanvasForRandomWord(currentGameState);
    fileName = `tebak-kata-random-word-${getTodayJakartaDateInYyyyDashMmDashDd()}.png`;
    title = `Tebak Kata - ${t('randomWord')}`;
  } else if (gameType === GameTypes.WORD_OF_THE_DAY) {
    canvas = await fillCanvasForWordOfTheDay(activeLanguage || 'id');
    fileName = `tebak-kata-word-of-the-day-${getTodayJakartaDateInYyyyDashMmDashDd()}.png`;
    title = `Tebak Kata - ${t('wordOfTheDay')}`;
  } else if (gameType === GameTypes.CUSTOM_WORD) {
    canvas = await fillCanvasForCustomWord(
      currentGameState,
      customWord || ({} as CustomWord)
    );
    fileName = `tebak-kata-custom-word-${getTodayJakartaDateInYyyyDashMmDashDd()}.png`;
    title = `Tebak Kata - ${t('customWord')}`;
  }

  if (!canvas) {
    console.log('No game data available for image generation');
    return;
  }

  canvas.toBlob(blob => {
    if (blob) {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        const tries = currentGameState.currentRow + 1;
        const shareTextOpening = t('checkMyResult', { tries });
        const shareTextLink = `${t('playHere')}${process.env.NEXT_PUBLIC_TEBAK_KATA_SHARE_LINK}`;
        const fullShareText = shareTextOpening + '\n\n' + shareTextLink;

        const shareOptions: {
          text: string;
          files: File[];
        } = {
          text: fullShareText,
          files: [file],
        };

        navigator
          .share(shareOptions)
          .then(() => {
            console.log('Image shared successfully');
          })
          .catch(error => {
            if (error.name !== 'AbortError') {
              fallbackToDownload(blob, fileName);
            }
          });
      } else {
        fallbackToDownload(blob, fileName);
      }
    }
  }, 'image/png');
};

function fallbackToDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
