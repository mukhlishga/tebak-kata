'use client';

import { useEffect, useState } from 'react';

interface ToastProps {
  toastMessage?: string;
  showToast?: boolean;
  className?: string;
}

export function Toast({ toastMessage, showToast, className = '' }: ToastProps) {
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (showToast) {
      setShouldRender(true);
      // Small delay to ensure the element is in DOM before animation
      setTimeout(() => setIsVisible(true), 10);
    } else {
      setIsVisible(false);
      // Remove from DOM after animation completes
      setTimeout(() => setShouldRender(false), 500);
    }
  }, [showToast]);

  if (!shouldRender) return null;
  
  return (
    <div
      className={`${className} bg-gray-800 text-gray-200 px-4 py-2 rounded-lg shadow-lg fixed top-1/3 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-500 ease-out whitespace-nowrap ${
        isVisible 
          ? 'opacity-100 scale-100 translate-y-0' 
          : 'opacity-0 scale-95 -translate-y-10'
      }`}
    >
      {toastMessage}
    </div>
  );
}
