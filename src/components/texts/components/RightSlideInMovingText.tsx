'use client';

import { useState, useEffect } from 'react';

interface RightMovingTextProps {
  text: string;
  duration?: number;
  delay?: number;
  textSize?: string;
  width?: string;
  className?: string;
}

export function RightSlideInMovingText({
  text = '',
  duration = 3000,
  delay = 500,
  width = 'w-32',
  textSize = 'text-xs',
  className = '',
}: RightMovingTextProps) {
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationKey(prev => prev + 1);
    }, duration + delay);

    return () => clearInterval(interval);
  }, [duration, delay]);

  return (
    <span
      className={`inline-flex relative overflow-hidden ${width} h-full ${className}`}
    >
      <span
        key={animationKey}
        className={`absolute top-0 break-words leading-tight text-gray-900 font-medium ${textSize}`}
        style={{
          animation: `slideInStayOut ${duration}ms linear forwards`,
          width: '100%',
        }}
      >
        {text}
      </span>
      <style jsx>{`
        @keyframes slideInStayOut {
          0% {
            transform: translateX(-100%);
          }
          25% {
            transform: translateX(0);
          }
          75% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </span>
  );
}
