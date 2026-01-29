'use client';

import { useState, useEffect } from 'react';

interface SlidingTextProps {
  text: string;
  duration?: number;
  initialDelay?: number;
  delayBetweenIteration?: number;
  textSize?: string;
  width?: string;
  className?: string;
}

export function SlidingText({
  text = '',
  duration = 3000,
  initialDelay = 500,
  delayBetweenIteration = 2000,
  width = 'w-14',
  textSize = 'text-xs',
  className = '',
}: SlidingTextProps) {
  const [animationKey, setAnimationKey] = useState(0);
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    const initialTimeout = setTimeout(() => {
      setShowAnimation(true);

      const interval = setInterval(() => {
        setAnimationKey(prev => prev + 1);
      }, duration + delayBetweenIteration);

      return () => clearInterval(interval);
    }, initialDelay);

    return () => clearTimeout(initialTimeout);
  }, [duration, initialDelay, delayBetweenIteration]);

  return (
    <span
      className={`inline-block relative overflow-hidden ${width} h-4 ${className}`}
    >
      {showAnimation && (
        <span
          key={animationKey}
          className={`absolute whitespace-nowrap text-gray-900 font-medium ${textSize}`}
          style={{
            animation: `slideLeft ${duration}ms linear forwards`,
          }}
        >
          {text}
        </span>
      )}
      <style jsx>{`
        @keyframes slideLeft {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-200%);
          }
        }
      `}</style>
    </span>
  );
}
