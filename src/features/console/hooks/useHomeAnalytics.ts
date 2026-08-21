import { useState, useRef, useEffect, useCallback } from 'react';
import { consoleApi } from '../services/consoleApi';
import type { GenieAnswerState } from '../types';

export function useCountUp(targetStr: string, duration: number = 1000) {
  const [displayValue, setDisplayValue] = useState(targetStr);

  useEffect(() => {
    const match = targetStr.match(/^([^0-9.-]*)([0-9.]+)(.*)$/);
    if (!match) {
      setDisplayValue(targetStr);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const targetNum = parseFloat(numStr);
    if (isNaN(targetNum)) {
      setDisplayValue(targetStr);
      return;
    }

    let startTime: number | null = null;
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 2);
      const currentNum = (targetNum * easeProgress).toFixed(1);

      setDisplayValue(`${prefix}${currentNum}${suffix}`);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [targetStr, duration]);

  return displayValue;
}

/**
 * Logic hook managing API queries, typing animations, and card state.
 */
export function useHomeAnalytics(
  queryInput: string,
  setQueryInput: (v: string) => void,
  selectedMarket: string,
  selectedCategory: string,
  selectedWeek: string
) {
  const [isLoading, setIsLoading] = useState(false);
  const [activeAnswer, setActiveAnswer] = useState<GenieAnswerState | null>(null);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Handle character-by-character typewriter effect
  useEffect(() => {
    if (!activeAnswer) {
      setDisplayedText('');
      setIsTyping(false);
      return;
    }

    setDisplayedText('');
    setIsTyping(true);
    let index = 0;
    const fullText = activeAnswer.fullText;

    clearTimer();

    timerRef.current = setInterval(() => {
      if (index < fullText.length) {
        setDisplayedText((prev) => prev + fullText.charAt(index));
        index++;
      } else {
        clearTimer();
        setIsTyping(false);
      }
    }, 12);

    return () => clearTimer();
  }, [activeAnswer, clearTimer]);

  // Click handler for "Ask Genie" button or Enter key
  const handleAskGenie = async () => {
    const text = queryInput.trim();
    if (!text || isLoading) return;

    clearTimer();
    setActiveAnswer(null);
    setDisplayedText('');
    setIsLoading(true);

    try {
      const response = await consoleApi.ask({
        question: text,
        market: selectedMarket,
        category: selectedCategory,
        week: selectedWeek,
      });

      setActiveAnswer({
        question: text,
        fullText: response.answer_text,
        contextTag: response.contextTag,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Click handler for prompt pills (updates input and hides active answer tab)
  const handlePromptClick = (promptText: string) => {
    clearTimer();
    setActiveAnswer(null);
    setDisplayedText('');
    setQueryInput(promptText);
  };

  return {
    isLoading,
    activeAnswer,
    displayedText,
    isTyping,
    handleAskGenie,
    handlePromptClick,
  };
}