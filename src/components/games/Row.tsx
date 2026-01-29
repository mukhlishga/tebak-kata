import { Cell } from './Cell';
import { Cell as CellType } from '@/game/logics/gameLogic';

interface RowProps {
  cells: CellType[];
  isRevealing?: boolean;
  revealingCellIndex?: number;
  isShaking?: boolean;
}

export function Row({
  cells,
  isRevealing = false,
  revealingCellIndex = -1,
  isShaking = false,
}: RowProps) {
  return (
    <div
      className={`flex gap-1 w-full justify-center transition-all duration-150`}
      style={
        isShaking
          ? {
              animation: 'shake 0.5s ease-in-out',
            }
          : {}
      }
    >
      {cells.map((cell, index) => (
        <Cell
          key={index}
          cell={cell}
          isRevealing={isRevealing && index === revealingCellIndex}
        />
      ))}
    </div>
  );
}
