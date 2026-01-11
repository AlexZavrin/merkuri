import { useState, useEffect, useCallback } from "react";

export type SubscriptionTier = "normal" | "pro";

interface SubscriptionState {
  tier: SubscriptionTier | null;
  starsUsed: number;
  lastResetDate: string;
  creatorModeDate?: string;
}

const TIER_LIMITS = {
  normal: 15,
  pro: 150,
};

const STORAGE_KEY = "merkuri-subscription";

function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

function loadState(): SubscriptionState {
  if (typeof window === "undefined") {
    return { tier: null, starsUsed: 0, lastResetDate: getTodayString() };
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const state = JSON.parse(stored) as SubscriptionState;
      const today = getTodayString();
      // Reset stars if it's a new day
      if (state.lastResetDate !== today) {
        return { ...state, starsUsed: 0, lastResetDate: today, creatorModeDate: undefined };
      }
      return state;
    }
  } catch {
    // Ignore parse errors
  }
  
  return { tier: null, starsUsed: 0, lastResetDate: getTodayString() };
}

function saveState(state: SubscriptionState): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

export function useSubscription() {
  const [state, setState] = useState<SubscriptionState>(loadState);

  // Persist state changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  const selectTier = useCallback((tier: SubscriptionTier) => {
    setState((prev) => ({ ...prev, tier }));
  }, []);

  const useMessage = useCallback(() => {
    setState((prev) => ({
      ...prev,
      starsUsed: prev.starsUsed + 1,
    }));
  }, []);

  const activateCreatorMode = useCallback(() => {
    setState((prev) => ({ ...prev, creatorModeDate: getTodayString() }));
  }, []);

  const isCreatorModeActive = state.creatorModeDate === getTodayString();
  const maxStars = state.tier ? TIER_LIMITS[state.tier] : 0;
  const starsRemaining = isCreatorModeActive ? Infinity : Math.max(0, maxStars - state.starsUsed);
  const canSendMessage = state.tier !== null && (isCreatorModeActive || starsRemaining > 0);

  return {
    tier: state.tier,
    starsUsed: state.starsUsed,
    maxStars,
    starsRemaining,
    canSendMessage,
    selectTier,
    useMessage,
    activateCreatorMode,
    isCreatorModeActive,
  };
}
