import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "merkuri-regular-mode";

interface RegularModeState {
  isEnabled: boolean;
  streakCount: number;
  lastAcceptedDate: string | null; // ISO date string YYYY-MM-DD
}

const getDefaultState = (): RegularModeState => ({
  isEnabled: false,
  streakCount: 0,
  lastAcceptedDate: null,
});

const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split("T")[0];
};

const isYesterday = (dateStr: string) => {
  const date = new Date(dateStr);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return date.toISOString().split("T")[0] === yesterday.toISOString().split("T")[0];
};

const isToday = (dateStr: string) => {
  return dateStr === getTodayDate();
};

export function useRegularMode() {
  const [state, setState] = useState<RegularModeState>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as RegularModeState;
          // Check if streak should be reset (missed a day)
          if (parsed.lastAcceptedDate) {
            if (!isToday(parsed.lastAcceptedDate) && !isYesterday(parsed.lastAcceptedDate)) {
              // Streak broken - reset counter but keep enabled state
              return { ...parsed, streakCount: 0 };
            }
          }
          return parsed;
        }
      } catch {
        // ignore
      }
    }
    return getDefaultState();
  });

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const setEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, isEnabled: enabled }));
  }, []);

  const recordTaskAccepted = useCallback(() => {
    const today = getTodayDate();
    setState((prev) => {
      // Already accepted today
      if (prev.lastAcceptedDate === today) {
        return prev;
      }

      // Check if continuing streak or starting new
      let newStreak = 1;
      if (prev.lastAcceptedDate && isYesterday(prev.lastAcceptedDate)) {
        newStreak = prev.streakCount + 1;
      }

      return {
        ...prev,
        streakCount: newStreak,
        lastAcceptedDate: today,
      };
    });
  }, []);

  const hasAcceptedToday = state.lastAcceptedDate === getTodayDate();

  // Determine if we should show task suggestion
  // Only show if: enabled, haven't accepted today yet, and randomly (50% chance)
  const shouldSuggestTask = state.isEnabled && !hasAcceptedToday;

  return {
    isEnabled: state.isEnabled,
    streakCount: state.streakCount,
    setEnabled,
    recordTaskAccepted,
    shouldSuggestTask,
    hasAcceptedToday,
  };
}
