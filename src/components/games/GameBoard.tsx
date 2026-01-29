import { Row } from './Row';
import { GameState } from '@/game/logics/gameLogic';

interface GameBoardProps {
  game: GameState;
  isRevealing?: boolean;
  revealingRowIndex?: number;
  revealingCellIndex?: number;
  shakingRowIndex?: number;
  classname?: string;
}

export function GameBoard({
  game,
  isRevealing = false,
  revealingRowIndex = -1,
  revealingCellIndex = -1,
  shakingRowIndex,
  classname = '',
}: GameBoardProps) {
  return (
    <div
      className={`flex flex-col gap-1 mb-4 w-full max-w-sm mx-auto px-1 sm:px-2 z-0 ${classname}`}
    >
      {game.board.map((row, index) => (
        <Row
          key={index}
          cells={row}
          isRevealing={isRevealing && index === revealingRowIndex}
          revealingCellIndex={revealingCellIndex}
          isShaking={shakingRowIndex === index}
        />
      ))}
    </div>
  );
}
