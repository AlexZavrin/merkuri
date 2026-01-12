import { useState, useEffect } from "react";

export type AgeRestriction = "0+" | "6+" | "9+" | "12+" | "16+" | "18+";

interface ParentalControlState {
  password: string | null;
  ageRestriction: AgeRestriction;
}

const STORAGE_KEY = "merkuri-parental-control";

export function useParentalControl() {
  const [state, setState] = useState<ParentalControlState>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return { password: null, ageRestriction: "18+" };
        }
      }
    }
    return { password: null, ageRestriction: "18+" };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const isEnabled = state.password !== null;

  const setPassword = (password: string) => {
    setState((prev) => ({ ...prev, password }));
  };

  const setAgeRestriction = (ageRestriction: AgeRestriction) => {
    setState((prev) => ({ ...prev, ageRestriction }));
  };

  const verifyPassword = (inputPassword: string): boolean => {
    return state.password === inputPassword;
  };

  const resetParentalControl = () => {
    setState({ password: null, ageRestriction: "18+" });
  };

  return {
    isEnabled,
    ageRestriction: state.ageRestriction,
    setPassword,
    setAgeRestriction,
    verifyPassword,
    resetParentalControl,
  };
}
