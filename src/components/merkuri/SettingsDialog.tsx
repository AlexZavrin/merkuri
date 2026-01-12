import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Settings, Gift, Check, X, Shield, Flame } from "lucide-react";
import { SubscriptionTier, PromoResult } from "@/hooks/useSubscription";
import { useParentalControl, AgeRestriction } from "@/hooks/useParentalControl";
import { ParentalControlDialog } from "./ParentalControlDialog";

export type VoiceGender = "male" | "female";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  voiceGender: VoiceGender;
  onVoiceGenderChange: (gender: VoiceGender) => void;
  currentTier: SubscriptionTier | null;
  onTierChange: (tier: SubscriptionTier) => void;
  onApplyPromoCode: (code: string) => PromoResult;
  regularModeEnabled: boolean;
  onRegularModeChange: (enabled: boolean) => void;
  streakCount: number;
}

export function SettingsDialog({
  open,
  onOpenChange,
  voiceGender,
  onVoiceGenderChange,
  currentTier,
  onTierChange,
  onApplyPromoCode,
  regularModeEnabled,
  onRegularModeChange,
  streakCount,
}: SettingsDialogProps) {
  const [promoCode, setPromoCode] = useState("");
  const [promoResult, setPromoResult] = useState<{ type: PromoResult; message: string } | null>(null);
  const [isParentalControlOpen, setIsParentalControlOpen] = useState(false);
  
  const {
    isEnabled: isParentalEnabled,
    ageRestriction,
    setPassword,
    setAgeRestriction,
    verifyPassword,
  } = useParentalControl();

  const handleApplyPromo = () => {
    if (!promoCode.trim()) return;
    
    const result = onApplyPromoCode(promoCode);
    
    const messages: Record<PromoResult, string> = {
      success: "Промокод активирован! +5 ⭐",
      invalid: "Неверный промокод",
      expired: "Промокод истёк",
      already_used: "Промокод уже использован",
      sticker_unlocked: "🎉 Новый стикер разблокирован!",
    };
    
    setPromoResult({ type: result, message: messages[result] });
    
    if (result === "success" || result === "sticker_unlocked") {
      setPromoCode("");
    }
    
    // Clear message after 3 seconds
    setTimeout(() => setPromoResult(null), 3000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[85vh] overflow-hidden">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Настройки
          </DialogTitle>
          <DialogDescription>
            Настройте голос и поведение MERKURI
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto max-h-[calc(85vh-100px)] pr-2 -mr-2">
          <div className="space-y-6 py-4">
            {/* Promo Code Section */}
            <div className="space-y-3">
              <Label className="text-base font-medium flex items-center gap-2">
                <Gift className="w-4 h-4" />
                Промокод
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Введите промокод"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleApplyPromo()}
                  className="flex-1"
                />
                <Button onClick={handleApplyPromo} size="sm">
                  Применить
                </Button>
              </div>
              {promoResult && (
                <div
                  className={`flex items-center gap-2 text-sm ${
                    promoResult.type === "success" || promoResult.type === "sticker_unlocked" ? "text-green-500" : "text-destructive"
                  }`}
                >
                  {promoResult.type === "success" || promoResult.type === "sticker_unlocked" ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  {promoResult.message}
                </div>
              )}
            </div>

            {/* Subscription Tier Selection */}
            <div className="space-y-3">
              <Label className="text-base font-medium">Тариф</Label>
              <RadioGroup
                value={currentTier || ""}
                onValueChange={(value) => onTierChange(value as SubscriptionTier)}
                className="grid grid-cols-2 gap-4"
              >
                <div>
                  <RadioGroupItem
                    value="normal"
                    id="tier-normal"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="tier-normal"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-colors"
                  >
                    <span className="text-3xl mb-2">⭐</span>
                    <span className="font-medium">Normal</span>
                    <span className="text-xs text-muted-foreground">15 сообщ/день</span>
                    <span className="text-xs text-green-500 font-medium mt-1">Бесплатно</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value="pro"
                    id="tier-pro"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="tier-pro"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-colors"
                  >
                    <span className="text-3xl mb-2">🚀</span>
                    <span className="font-medium">PRO</span>
                    <span className="text-xs text-muted-foreground">150 сообщ/день</span>
                    <span className="text-xs text-primary font-medium mt-1">30₽/мес</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Voice Gender Selection */}
            <div className="space-y-3">
              <Label className="text-base font-medium">Голос ассистента</Label>
              <RadioGroup
                value={voiceGender}
                onValueChange={(value) => onVoiceGenderChange(value as VoiceGender)}
                className="grid grid-cols-2 gap-4"
              >
                <div>
                  <RadioGroupItem
                    value="male"
                    id="voice-male"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="voice-male"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-colors"
                  >
                    <span className="text-3xl mb-2">👨</span>
                    <span className="font-medium">Мужской</span>
                    <span className="text-xs text-muted-foreground">Yuri / Dmitri</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value="female"
                    id="voice-female"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="voice-female"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-colors"
                  >
                    <span className="text-3xl mb-2">👩</span>
                    <span className="font-medium">Женский</span>
                    <span className="text-xs text-muted-foreground">Milena / Katya</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Parental Control Section */}
            <div className="space-y-3">
              <Label className="text-base font-medium flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Родительский контроль
              </Label>
              <Button
                variant="outline"
                className="w-full justify-between"
                onClick={() => setIsParentalControlOpen(true)}
              >
                <span>Настроить ограничения</span>
                <span className="text-muted-foreground">
                  {isParentalEnabled ? ageRestriction : "Не настроено"}
                </span>
              </Button>
            </div>

            {/* Regular Mode Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-500" />
                  Режим регулярности
                </Label>
                <Switch
                  checked={regularModeEnabled}
                  onCheckedChange={onRegularModeChange}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Меркури будет предлагать интересные задачки для решения
              </p>
              
              {/* Streak Counter */}
              {regularModeEnabled && (
                <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-xl border border-orange-500/20">
                  <Flame className="w-6 h-6 text-orange-500" />
                  <div>
                    <div className="font-bold text-lg text-orange-500">{streakCount}</div>
                    <div className="text-xs text-muted-foreground">
                      {streakCount === 1 ? "день подряд" : streakCount >= 2 && streakCount <= 4 ? "дня подряд" : "дней подряд"}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>

      {/* Parental Control Dialog */}
      <ParentalControlDialog
        open={isParentalControlOpen}
        onOpenChange={setIsParentalControlOpen}
        isEnabled={isParentalEnabled}
        ageRestriction={ageRestriction}
        onSetPassword={setPassword}
        onSetAgeRestriction={setAgeRestriction}
        onVerifyPassword={verifyPassword}
      />
    </Dialog>
  );
}

// Hook to manage voice settings
export function useVoiceSettings() {
  const [voiceGender, setVoiceGender] = useState<VoiceGender>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("merkuri-voice-gender") as VoiceGender) || "male";
    }
    return "male";
  });

  useEffect(() => {
    localStorage.setItem("merkuri-voice-gender", voiceGender);
  }, [voiceGender]);

  return { voiceGender, setVoiceGender };
}
