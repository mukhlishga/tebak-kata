import { Cell as CellType } from '@/game/logics/gameLogic';

interface CellProps {
  cell: CellType;
  isRevealing?: boolean;
}

export function Cell({ cell, isRevealing = false }: CellProps) {
  const getBackgroundColor = () => {
    switch (cell.state) {
      case 'correct':
        return 'bg-green-700';
      case 'present':
        return 'bg-yellow-600';
      case 'absent':
        return 'bg-gray-500';
      case 'filled':
        return 'bg-white border-gray-400';
      default:
        return 'bg-white border-gray-400';
    }
  };

  const getTextColor = () => {
    return cell.state === 'empty' || cell.state === 'filled'
      ? 'text-black'
      : 'text-white';
  };

  return (
    <div
      className={`
        flex-1 aspect-square max-w-16 border-1 flex items-center justify-center font-black text-xl sm:text-2xl
        ${getBackgroundColor()} ${getTextColor()}
        transition-all duration-200 ${isRevealing ? 'animate-pulse scale-110' : ''}
      `}
    >
      {cell.letter}
    </div>
  );
}
