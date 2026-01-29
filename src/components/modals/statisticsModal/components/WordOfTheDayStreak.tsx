'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getAllWordOfTheDayHistory } from '@/game/logics/historyLogic';
import { ValidWordLanguages } from '@/constants/languages/wordLanguages';
import {
  getJakartaShortDate,
  getTodayJakartaDateRaw,
  getTodayJakartaDateInYyyyDashMmDashDd,
  getJakartaDateInYyyyDashMmDashDd,
} from '@/utils/date';
import { ChevronRightArrowIcon } from '@/assets/icons/ChevronRightArrowIcon';

interface WordOfTheDayStreakProps {
  language: ValidWordLanguages;
}

export function WordOfTheDayStreak({ language }: WordOfTheDayStreakProps) {
  const { t } = useTranslation();
  const [hasScrolledToToday, setHasScrolledToToday] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const dayBeforeToday = parseInt(
    process.env.NEXT_PUBLIC_STREAK_DAY_BEFORE_TODAY || '7'
  );
  const dayAfterToday = parseInt(
    process.env.NEXT_PUBLIC_STREAK_DAY_AFTER_TODAY || '3'
  );

  useEffect(() => {
    setHasScrolledToToday(false);
  }, [language]);

  const checkScrollBounds = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } =
        scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth);
    }
  };

  const streak = getAllWordOfTheDayHistory(language);

  const generateDateRange = () => {
    const dates = [];
    const todayJakartaDate = getTodayJakartaDateRaw();
    const todayJakartaStr = getTodayJakartaDateInYyyyDashMmDashDd();

    for (let i = -dayBeforeToday; i <= dayAfterToday; i++) {
      const targetDate = new Date(todayJakartaDate);
      targetDate.setDate(targetDate.getDate() + i);
      const dateStr = getJakartaDateInYyyyDashMmDashDd(targetDate);

      dates.push({
        date: dateStr,
        history: streak[dateStr] || null,
        isToday: dateStr === todayJakartaStr,
        isMoretThanToday: dateStr > todayJakartaStr,
      });
    }
    return dates;
  };

  const dateRange = generateDateRange();
  const todayIndex = dateRange.findIndex(item => item.isToday);

  // Handle initial scroll to today
  useEffect(() => {
    if (scrollContainerRef.current && todayIndex >= 0 && !hasScrolledToToday) {
      setTimeout(() => {
        if (scrollContainerRef.current) {
          const itemWidth = 86; // min-w-[70px] + gap + padding ≈ 86px
          const containerWidth = scrollContainerRef.current.clientWidth;
          const scrollPosition = todayIndex * itemWidth - containerWidth / 3; // Position today in first third
          scrollContainerRef.current.scrollLeft = Math.max(0, scrollPosition);
          setHasScrolledToToday(true); // Mark as scrolled
          checkScrollBounds(); // Check bounds after scrolling
        }
      }, 100); // Small delay to ensure rendering is complete
    }
  }, [todayIndex, hasScrolledToToday]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      checkScrollBounds();
    }
  }, []);

  const scrollLeft = () => {
    if (scrollContainerRef.current && canScrollLeft) {
      scrollContainerRef.current.scrollBy({
        left: -200,
        behavior: 'smooth',
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current && canScrollRight) {
      scrollContainerRef.current.scrollBy({
        left: 200,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="w-full rounded-lg mt-3 relative">
      <button
        onClick={scrollLeft}
        disabled={!canScrollLeft}
        className={`absolute left-1 top-1/2 transform -translate-y-1/2 z-10 border border-gray-300 rounded-full p-1 shadow-sm transition-all duration-200 ${
          canScrollLeft
            ? 'bg-white/90 hover:bg-white text-gray-400 hover:shadow-md cursor-pointer'
            : 'bg-gray-100 text-gray-300 cursor-not-allowed'
        }`}
        aria-label="Scroll left"
      >
        <div style={{ transform: 'rotate(180deg)' }}>
          <ChevronRightArrowIcon size={16} />
        </div>
      </button>

      <button
        onClick={scrollRight}
        disabled={!canScrollRight}
        className={`absolute right-1 top-1/2 transform -translate-y-1/2 z-10 border border-gray-300 rounded-full p-1 shadow-sm transition-all duration-200 ${
          canScrollRight
            ? 'bg-white/90 hover:bg-white text-gray-400 hover:shadow-md cursor-pointer'
            : 'bg-gray-100 text-gray-300 cursor-not-allowed'
        }`}
        aria-label="Scroll right"
      >
        <ChevronRightArrowIcon size={16} />
      </button>

      <div
        ref={scrollContainerRef}
        className="flex gap-3 px-4 overflow-x-auto scrollbar-hide"
        style={{
          scrollSnapType: 'x mandatory',
          scrollBehavior: 'smooth',
        }}
        onScroll={checkScrollBounds}
        onLoad={checkScrollBounds}
      >
        {dateRange.map(({ date, history, isToday, isMoretThanToday }) => (
          <div
            key={date}
            className={`flex flex-col items-center min-w-[70px] p-2 rounded-lg transition-all ${
              isMoretThanToday
                ? 'bg-gray-100 opacity-50'
                : history?.game_status === 'won'
                  ? 'bg-green-50 border-2 border-green-200'
                  : history?.game_status === 'lost'
                    ? 'bg-red-50 border-2 border-red-200'
                    : isToday
                      ? 'bg-green-50 border-2 border-green-200'
                      : 'bg-gray-200 opacity-75 border-2 border-gray-300'
            }`}
            style={{ scrollSnapAlign: 'center' }}
          >
            <span className={`text-xs font-medium text-gray-700`}>
              {getJakartaShortDate(date)}
            </span>

            {history ? (
              <div className="flex flex-col items-center text-sm mt-1">
                {process.env.NEXT_PUBLIC_SHOW_ANSWER_IN_STREAK === 'true' ? (
                  <span className={`font-bold text-gray-800`}>
                    {history.answer}
                  </span>
                ) : (
                  <span className={`font-semibold text-gray-800`}>
                    {history.game_status === 'won' ? t('won') : t('lost')}
                  </span>
                )}
                <span className="mt-1">
                  {history.game_status === 'won' ? (
                    <>
                      {history.current_row >= 0 && history.current_row <= 1
                        ? '⭐⭐⭐'
                        : history.current_row >= 2 && history.current_row <= 3
                          ? '⭐⭐'
                          : history.current_row >= 4 && history.current_row <= 5
                            ? '⭐'
                            : ''}
                    </>
                  ) : (
                    <span>{'❌'}</span>
                  )}
                </span>
              </div>
            ) : isToday ? (
              <div className="flex flex-col items-center justify-center text-center text-gray-700 text-xs flex-1 mt-1">
                <span>{t('nowPlaying')}</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center text-gray-700 text-xs flex-1 mt-1">
                <span>{isMoretThanToday ? t('notStarted') : t('missed')} </span>
                <span className="mt-1" style={{ filter: 'grayscale(100%)' }}>
                  {isMoretThanToday ? '' : '🚫'}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
