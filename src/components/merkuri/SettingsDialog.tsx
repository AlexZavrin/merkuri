import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Settings } from "lucide-react";

export type VoiceGender = "male" | "female";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  voiceGender: VoiceGender;
  onVoiceGenderChange: (gender: VoiceGender) => void;
}

export function SettingsDialog({
  open,
  onOpenChange,
  voiceGender,
  onVoiceGenderChange,
}: SettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Настройки
          </DialogTitle>
          <DialogDescription>
            Настройте голос и поведение MERKURI
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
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
        </div>
      </DialogContent>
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
