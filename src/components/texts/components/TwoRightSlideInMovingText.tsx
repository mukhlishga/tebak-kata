'use client';

import { useState, useEffect } from 'react';

interface TwoRightMovingTextProps {
  text1: string;
  text2: string;
  text1Duration?: number;
  text2Duration?: number;
  delayBetweenWords?: number;
  delayBetweenIteration?: number;
  textSize?: string;
  width?: string;
  className?: string;
}

export function TwoRightSlideInMovingText({
  text1 = '',
  text2 = '',
  text1Duration = 3000,
  text2Duration = 3000,
  delayBetweenWords = 1000,
  delayBetweenIteration = 2000,
  width = 'w-32',
  textSize = 'text-xs',
  className = '',
}: TwoRightMovingTextProps) {
  const [animationKey, setAnimationKey] = useState(0);
  const [showFirst, setShowFirst] = useState(true);

  useEffect(() => {
    let timeout1: NodeJS.Timeout;
    let timeout2: NodeJS.Timeout;
    let iterationTimeout: NodeJS.Timeout;

    const cycle = () => {
      setShowFirst(true);
      setAnimationKey(prev => prev + 1);

      timeout1 = setTimeout(() => {
        setShowFirst(false);
        setAnimationKey(prev => prev + 1);

        timeout2 = setTimeout(() => {
          iterationTimeout = setTimeout(() => {
            cycle();
          }, delayBetweenIteration);
        }, text2Duration);
      }, text1Duration + delayBetweenWords);
    };

    cycle();

    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
      clearTimeout(iterationTimeout);
    };
  }, [text1Duration, text2Duration, delayBetweenWords, delayBetweenIteration]);

  const currentDuration = showFirst ? text1Duration : text2Duration;

  return (
    <span
      className={`inline-flex relative overflow-hidden ${width} h-full ${className}`}
    >
      <span
        key={animationKey}
        className={`absolute top-0 break-words leading-tight text-gray-900 font-medium ${textSize}`}
        style={{
          animation: `slideInStayOut ${currentDuration}ms linear forwards`,
          width: '100%',
        }}
      >
        {showFirst ? text1 : text2}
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
