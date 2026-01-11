import { useState, useEffect, useCallback } from "react";

export type SubscriptionTier = "normal" | "pro";

interface PromoCode {
  bonusStars: number;
  expiresAt?: string; // ISO date string, undefined = never expires
  oncePerDay: boolean;
}

const PROMO_CODES: Record<string, PromoCode> = {
  star: { bonusStars: 5, oncePerDay: true },
};

interface SubscriptionState {
  tier: SubscriptionTier | null;
  starsUsed: number;
  bonusStars: number;
  lastResetDate: string;
  creatorModeDate?: string;
  usedPromoCodes: Record<string, string>; // code -> last used date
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
    return { tier: null, starsUsed: 0, bonusStars: 0, lastResetDate: getTodayString(), usedPromoCodes: {} };
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const state = JSON.parse(stored) as SubscriptionState;
      const today = getTodayString();
      // Reset stars and bonus if it's a new day
      if (state.lastResetDate !== today) {
        return { 
          ...state, 
          starsUsed: 0, 
          bonusStars: 0,
          lastResetDate: today, 
          creatorModeDate: undefined,
          usedPromoCodes: state.usedPromoCodes || {},
        };
      }
      return { ...state, usedPromoCodes: state.usedPromoCodes || {}, bonusStars: state.bonusStars || 0 };
    }
  } catch {
    // Ignore parse errors
  }
  
  return { tier: null, starsUsed: 0, bonusStars: 0, lastResetDate: getTodayString(), usedPromoCodes: {} };
}

function saveState(state: SubscriptionState): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

export type PromoResult = "success" | "invalid" | "expired" | "already_used";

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

  const applyPromoCode = useCallback((code: string): PromoResult => {
    const normalizedCode = code.toLowerCase().trim();
    const promo = PROMO_CODES[normalizedCode];
    
    if (!promo) {
      return "invalid";
    }

    // Check expiration
    if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) {
      return "expired";
    }

    const today = getTodayString();
    const lastUsed = state.usedPromoCodes[normalizedCode];

    // Check if already used today (for once per day codes)
    if (promo.oncePerDay && lastUsed === today) {
      return "already_used";
    }

    setState((prev) => ({
      ...prev,
      bonusStars: prev.bonusStars + promo.bonusStars,
      usedPromoCodes: {
        ...prev.usedPromoCodes,
        [normalizedCode]: today,
      },
    }));

    return "success";
  }, [state.usedPromoCodes]);

  const isCreatorModeActive = state.creatorModeDate === getTodayString();
  const maxStars = state.tier ? TIER_LIMITS[state.tier] : 0;
  const totalStars = maxStars + state.bonusStars;
  const starsRemaining = isCreatorModeActive ? Infinity : Math.max(0, totalStars - state.starsUsed);
  const canSendMessage = state.tier !== null && (isCreatorModeActive || starsRemaining > 0);

  return {
    tier: state.tier,
    starsUsed: state.starsUsed,
    maxStars,
    totalStars,
    bonusStars: state.bonusStars,
    starsRemaining,
    canSendMessage,
    selectTier,
    useMessage,
    activateCreatorMode,
    isCreatorModeActive,
    applyPromoCode,
  };
}
