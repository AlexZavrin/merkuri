import { useState, useEffect, useCallback } from "react";

export type SubscriptionTier = "normal" | "pro";

interface PromoCode {
  bonusStars: number;
  expiresAt?: string; // ISO date string, undefined = never expires
  seasonalPeriod?: { startMonth: number; startDay: number; endMonth: number; endDay: number }; // For yearly recurring promos
  oncePerDay: boolean;
  unlockSticker?: string; // Sticker ID to unlock permanently
  permanent?: boolean; // If true, can only be used once ever
}

const PROMO_CODES: Record<string, PromoCode> = {
  star: { bonusStars: 5, oncePerDay: true },
  alex: { bonusStars: 50, oncePerDay: true },
  "new year": { 
    bonusStars: 0, 
    oncePerDay: false, 
    permanent: true,
    unlockSticker: "newyear",
    seasonalPeriod: { startMonth: 1, startDay: 1, endMonth: 1, endDay: 31 },
  },
};

interface AdminAccount {
  login: string;
  password: string;
}

interface SubscriptionState {
  tier: SubscriptionTier | null;
  starsUsed: number;
  bonusStars: number;
  lastResetDate: string;
  creatorModeDate?: string;
  adminModeDate?: string;
  usedPromoCodes: Record<string, string>; // code -> last used date
  unlockedStickers: string[]; // permanently unlocked sticker IDs
  adminAccounts: AdminAccount[];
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
    return { tier: null, starsUsed: 0, bonusStars: 0, lastResetDate: getTodayString(), usedPromoCodes: {}, unlockedStickers: [], adminAccounts: [] };
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const state = JSON.parse(stored) as SubscriptionState;
      const today = getTodayString();
      if (state.lastResetDate !== today) {
        return { 
          ...state, 
          starsUsed: 0, 
          bonusStars: 0,
          lastResetDate: today, 
          creatorModeDate: undefined,
          adminModeDate: undefined,
          usedPromoCodes: state.usedPromoCodes || {},
          unlockedStickers: state.unlockedStickers || [],
          adminAccounts: state.adminAccounts || [],
        };
      }
      return { 
        ...state, 
        usedPromoCodes: state.usedPromoCodes || {}, 
        bonusStars: state.bonusStars || 0,
        unlockedStickers: state.unlockedStickers || [],
        adminAccounts: state.adminAccounts || [],
      };
    }
  } catch {
    // Ignore parse errors
  }
  
  return { tier: null, starsUsed: 0, bonusStars: 0, lastResetDate: getTodayString(), usedPromoCodes: {}, unlockedStickers: [], adminAccounts: [] };
}

function saveState(state: SubscriptionState): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

function isInSeasonalPeriod(period: { startMonth: number; startDay: number; endMonth: number; endDay: number }): boolean {
  const now = new Date();
  const month = now.getMonth() + 1; // 1-12
  const day = now.getDate();
  
  if (month === period.startMonth && day >= period.startDay) return true;
  if (month === period.endMonth && day <= period.endDay) return true;
  if (month > period.startMonth && month < period.endMonth) return true;
  
  return false;
}

export type PromoResult = "success" | "invalid" | "expired" | "already_used" | "sticker_unlocked";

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

  const activateAdminMode = useCallback(() => {
    setState((prev) => ({ ...prev, adminModeDate: getTodayString(), bonusStars: 0, starsUsed: 0 }));
  }, []);

  const verifyAdmin = useCallback((login: string, password: string): boolean => {
    return state.adminAccounts.some(a => a.login === login && a.password === password);
  }, [state.adminAccounts]);

  const addAdmin = useCallback((login: string, password: string): boolean => {
    if (state.adminAccounts.some(a => a.login === login)) return false;
    setState((prev) => ({
      ...prev,
      adminAccounts: [...prev.adminAccounts, { login, password }],
    }));
    return true;
  }, [state.adminAccounts]);

  const removeAdmin = useCallback((login: string, password: string): boolean => {
    const idx = state.adminAccounts.findIndex(a => a.login === login && a.password === password);
    if (idx === -1) return false;
    setState((prev) => ({
      ...prev,
      adminAccounts: prev.adminAccounts.filter((_, i) => i !== idx),
    }));
    return true;
  }, [state.adminAccounts]);

  const applyPromoCode = useCallback((code: string): PromoResult => {
    const normalizedCode = code.toLowerCase().trim();
    const promo = PROMO_CODES[normalizedCode];
    
    if (!promo) {
      return "invalid";
    }

    // Check fixed expiration date
    if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) {
      return "expired";
    }

    // Check seasonal period (works every year)
    if (promo.seasonalPeriod && !isInSeasonalPeriod(promo.seasonalPeriod)) {
      return "expired";
    }

    const today = getTodayString();
    const lastUsed = state.usedPromoCodes[normalizedCode];

    // Check if already used (permanent codes can only be used once ever)
    if (promo.permanent && lastUsed) {
      return "already_used";
    }

    // Check if already used today (for once per day codes)
    if (promo.oncePerDay && lastUsed === today) {
      return "already_used";
    }

    // Handle sticker unlock
    if (promo.unlockSticker) {
      if (state.unlockedStickers.includes(promo.unlockSticker)) {
        return "already_used";
      }
      
      setState((prev) => ({
        ...prev,
        unlockedStickers: [...prev.unlockedStickers, promo.unlockSticker!],
        usedPromoCodes: {
          ...prev.usedPromoCodes,
          [normalizedCode]: today,
        },
      }));
      
      return "sticker_unlocked";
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
  }, [state.usedPromoCodes, state.unlockedStickers]);

  const isCreatorModeActive = state.creatorModeDate === getTodayString();
  const isAdminModeActive = state.adminModeDate === getTodayString();
  const ADMIN_STARS = 500;
  const maxStars = state.tier ? TIER_LIMITS[state.tier] : 0;
  const totalStars = isAdminModeActive ? ADMIN_STARS : maxStars + state.bonusStars;
  const starsRemaining = isCreatorModeActive ? Infinity : Math.max(0, totalStars - state.starsUsed);
  const canSendMessage = state.tier !== null && (isCreatorModeActive || starsRemaining > 0);

  return {
    tier: state.tier,
    starsUsed: state.starsUsed,
    maxStars: isAdminModeActive ? ADMIN_STARS : maxStars,
    totalStars,
    bonusStars: state.bonusStars,
    starsRemaining,
    canSendMessage,
    selectTier,
    useMessage,
    activateCreatorMode,
    isCreatorModeActive,
    activateAdminMode,
    isAdminModeActive,
    verifyAdmin,
    addAdmin,
    removeAdmin,
    applyPromoCode,
    unlockedStickers: state.unlockedStickers,
    adminAccounts: state.adminAccounts,
  };
}
