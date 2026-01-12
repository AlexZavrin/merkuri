import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Shield, Lock, Eye, EyeOff, Check, X } from "lucide-react";
import { AgeRestriction } from "@/hooks/useParentalControl";

type FlowStep = "verify_password" | "create_password" | "settings";

interface ParentalControlDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEnabled: boolean;
  ageRestriction: AgeRestriction;
  onSetPassword: (password: string) => void;
  onSetAgeRestriction: (age: AgeRestriction) => void;
  onVerifyPassword: (password: string) => boolean;
}

const AGE_RESTRICTIONS: { value: AgeRestriction; label: string; description: string }[] = [
  { value: "0+", label: "0+", description: "Для всех возрастов" },
  { value: "6+", label: "6+", description: "Старше 6 лет" },
  { value: "9+", label: "9+", description: "Старше 9 лет" },
  { value: "12+", label: "12+", description: "Старше 12 лет" },
  { value: "16+", label: "16+", description: "Старше 16 лет" },
  { value: "18+", label: "18+", description: "Только для взрослых" },
];

export function ParentalControlDialog({
  open,
  onOpenChange,
  isEnabled,
  ageRestriction,
  onSetPassword,
  onSetAgeRestriction,
  onVerifyPassword,
}: ParentalControlDialogProps) {
  // No password required for 16+ and 18+
  const requiresPassword = isEnabled && ageRestriction !== "16+" && ageRestriction !== "18+";
  
  const [step, setStep] = useState<FlowStep>(() => {
    if (!isEnabled) return "create_password";
    if (!requiresPassword) return "settings";
    return "verify_password";
  });
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAge, setSelectedAge] = useState<AgeRestriction>(ageRestriction);

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // Reset state when closing
      setPassword("");
      setConfirmPassword("");
      setError(null);
      setShowPassword(false);
      // Determine initial step based on current settings
      const needsPassword = isEnabled && ageRestriction !== "16+" && ageRestriction !== "18+";
      if (!isEnabled) {
        setStep("create_password");
      } else if (!needsPassword) {
        setStep("settings");
      } else {
        setStep("verify_password");
      }
    }
    onOpenChange(newOpen);
  };

  const handleVerifyPassword = () => {
    if (onVerifyPassword(password)) {
      setError(null);
      setPassword("");
      setStep("settings");
    } else {
      setError("Неверный пароль");
    }
  };

  const handleCreatePassword = () => {
    if (password.length < 4) {
      setError("Пароль должен быть минимум 4 символа");
      return;
    }
    if (password !== confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }
    onSetPassword(password);
    setError(null);
    setPassword("");
    setConfirmPassword("");
    setStep("settings");
  };

  const handleSaveSettings = () => {
    onSetAgeRestriction(selectedAge);
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Родительский контроль
          </DialogTitle>
          <DialogDescription>
            {step === "verify_password" && "Введите пароль для доступа к настройкам"}
            {step === "create_password" && "Создайте пароль для защиты настроек"}
            {step === "settings" && "Выберите возрастное ограничение"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Verify Password Step */}
          {step === "verify_password" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="verify-password">Пароль</Label>
                <div className="relative">
                  <Input
                    id="verify-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Введите пароль"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && handleVerifyPassword()}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                {error && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <X className="w-4 h-4" /> {error}
                  </p>
                )}
              </div>
              <Button onClick={handleVerifyPassword} className="w-full">
                <Lock className="w-4 h-4 mr-2" />
                Войти
              </Button>
            </div>
          )}

          {/* Create Password Step */}
          {step === "create_password" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">Придумайте пароль</Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Минимум 4 символа"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Подтвердите пароль</Label>
                <Input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Повторите пароль"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError(null);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleCreatePassword()}
                />
              </div>
              {error && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <X className="w-4 h-4" /> {error}
                </p>
              )}
              <Button onClick={handleCreatePassword} className="w-full">
                <Check className="w-4 h-4 mr-2" />
                Создать пароль
              </Button>
            </div>
          )}

          {/* Settings Step */}
          {step === "settings" && (
            <div className="space-y-4">
              <div className="space-y-3">
                <Label className="text-base font-medium">Возрастное ограничение</Label>
                <RadioGroup
                  value={selectedAge}
                  onValueChange={(value) => setSelectedAge(value as AgeRestriction)}
                  className="grid grid-cols-3 gap-3"
                >
                  {AGE_RESTRICTIONS.map((age) => (
                    <div key={age.value}>
                      <RadioGroupItem
                        value={age.value}
                        id={`age-${age.value}`}
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor={`age-${age.value}`}
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-colors"
                      >
                        <span className="text-lg font-bold">{age.label}</span>
                        <span className="text-[10px] text-muted-foreground text-center mt-1">
                          {age.description}
                        </span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
              <Button onClick={handleSaveSettings} className="w-full merkuri-gradient">
                <Check className="w-4 h-4 mr-2" />
                Сохранить
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
