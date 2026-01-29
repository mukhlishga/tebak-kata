import { BackspaceKeyIcon } from '@/assets/icons/BackspaceKeyIcon';
import { CellState } from '@/game/logics/gameLogic';

interface KeyboardProps {
  onKeyPress: (key: string) => void;
  onEnter: () => void;
  onBackspace: () => void;
  usedLetters?: { [key: string]: CellState };
  className?: string;
}

export function Keyboard({
  onKeyPress,
  onEnter,
  onBackspace,
  usedLetters = {},
  className = '',
}: KeyboardProps) {
  const topRow = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
  const middleRow = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
  const bottomRow = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

  const getKeyStyle = (letter: string) => {
    const status = usedLetters[letter];
    switch (status) {
      case 'correct':
        return 'bg-green-700 text-white';
      case 'present':
        return 'bg-yellow-600 text-white';
      case 'absent':
        return 'bg-gray-500 text-white';
      default:
        return 'bg-gray-300 text-black hover:bg-gray-400';
    }
  };

  const KeyButton = ({
    children,
    onClick,
    className = '',
  }: {
    children: React.ReactNode;
    onClick: () => void;
    className?: string;
  }) => (
    <button
      onClick={onClick}
      className={`min-w-[2rem] sm:min-w-[2.5rem] px-3 py-4 sm:py-4 rounded font-semibold transition-all duration-150 text-sm sm:text-base transform active:scale-95 active:shadow-inner active:brightness-75 active:bg-gray-400 hover:shadow-md ${className}`}
    >
      {children}
    </button>
  );

  return (
    <div
      className={`flex flex-col gap-2 w-full items-center mx-1 px-4 sm:px-2 ${className}`}
    >
      <div className="flex gap-1">
        {topRow.map(letter => (
          <KeyButton
            key={letter}
            onClick={() => onKeyPress(letter)}
            className={getKeyStyle(letter)}
          >
            {letter}
          </KeyButton>
        ))}
      </div>
      <div className="flex gap-1">
        {middleRow.map(letter => (
          <KeyButton
            key={letter}
            onClick={() => onKeyPress(letter)}
            className={getKeyStyle(letter)}
          >
            {letter}
          </KeyButton>
        ))}
      </div>
      <div className="flex gap-1">
        <KeyButton
          onClick={onEnter}
          className="text-white bg-blue-400 hover:bg-blue-500 px-0 sm:px-2 !min-w-[1.8rem] sm:!min-w-[2.5rem] text-[10px] sm:text-base"
        >
          ENTER
        </KeyButton>
        {bottomRow.map(letter => (
          <KeyButton
            key={letter}
            onClick={() => onKeyPress(letter)}
            className={getKeyStyle(letter)}
          >
            {letter}
          </KeyButton>
        ))}
        <KeyButton
          onClick={onBackspace}
          className="text-black bg-gray-300 hover:bg-gray-400 px-3 sm:px-4"
        >
          <BackspaceKeyIcon size={24} />
        </KeyButton>
      </div>
    </div>
  );
}
