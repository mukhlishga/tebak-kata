import { CloseButtonIcon } from '@/assets/icons/CloseButtonIcon';
import { useState, useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  showCloseButton?: boolean;
  onClose: () => void;
  children: React.ReactNode;
  closeByBackdropClick?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  children,
  showCloseButton = true,
  closeByBackdropClick = false,
}: ModalProps) {
  const [isBeating, setIsBeating] = useState(false);

  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen && event.isTrusted) {
        event.preventDefault();
        if (typeof onClose === 'function') {
          onClose();
        }
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isOpen) {
        // Allow Escape key to close modal
        if (event.key === 'Escape') {
          return;
        }
        // Stop all other keyboard events from reaching the game board
        event.stopPropagation();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
      document.addEventListener('keydown', handleKeyDown, true); // Capture phase
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      if (closeByBackdropClick) {
        onClose();
      } else {
        setIsBeating(true);
        setTimeout(() => setIsBeating(false), 200);
      }
    }
  };

  const handleModalBodyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsBeating(false);
  };

  return (
    <div
      className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={handleBackdropClick}
    >
      <div
        className={`bg-white rounded-lg p-3 sm:p-4 w-full max-w-xs sm:max-w-sm max-h-[85vh] sm:max-h-[75vh] overflow-y-auto shadow-2xl transition-transform duration-300 ${
          isBeating ? 'animate-pulse scale-103' : ''
        }`}
        onClick={handleModalBodyClick}
      >
        {showCloseButton && (
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-xl font-bold"
              aria-label="Close"
            >
              <CloseButtonIcon size={24} strokeWidth={3} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
