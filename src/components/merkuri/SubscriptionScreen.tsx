import { motion } from "framer-motion";
import { Check, Star, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MerkuriLogo } from "./MerkuriLogo";

export type SubscriptionTier = "normal" | "pro";

interface SubscriptionScreenProps {
  onSelect: (tier: SubscriptionTier) => void;
  currentTier?: SubscriptionTier;
}

const TIERS = {
  normal: {
    name: "Normal",
    price: "Бесплатно",
    stars: 15,
    charLimit: 350,
    features: [
      "15 сообщений в день",
      "Базовый AI ассистент",
      "Голосовой ввод",
      "5 стикеров",
    ],
    icon: Star,
    gradient: "from-muted to-muted/50",
  },
  pro: {
    name: "PRO",
    price: "30₽/мес",
    stars: 150,
    charLimit: 5000,
    features: [
      "150 сообщений в день",
      "Расширенный AI ассистент",
      "Приоритетные ответы",
      "Голосовой ввод и вывод",
      "Все стикеры + эксклюзивные",
      "История чатов",
    ],
    icon: Sparkles,
    gradient: "from-primary to-secondary",
  },
};

export function SubscriptionScreen({ onSelect, currentTier }: SubscriptionScreenProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <MerkuriLogo size="md" animated />
        <h1 className="mt-4 text-3xl font-bold merkuri-gradient-text">
          Выберите тариф
        </h1>
        <p className="mt-2 text-muted-foreground">
          Разблокируйте возможности MERKURI
        </p>
      </motion.div>

      {/* Subscription Cards */}
      <div className="grid md:grid-cols-2 gap-6 max-w-3xl w-full">
        {(Object.entries(TIERS) as [SubscriptionTier, typeof TIERS.normal][]).map(
          ([tierId, tier], index) => {
            const Icon = tier.icon;
            const isSelected = currentTier === tierId;
            const isPro = tierId === "pro";

            return (
              <motion.div
                key={tierId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn(
                  "relative rounded-2xl border-2 p-6 transition-all",
                  isPro
                    ? "border-primary bg-gradient-to-br from-primary/10 to-secondary/10"
                    : "border-border bg-card",
                  isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                )}
              >
                {/* Pro Badge */}
                {isPro && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 text-xs font-semibold rounded-full merkuri-gradient text-primary-foreground">
                      Популярный
                    </span>
                  </div>
                )}

                {/* Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center",
                      isPro ? "merkuri-gradient" : "bg-muted"
                    )}
                  >
                    <Icon className={cn("w-6 h-6", isPro ? "text-primary-foreground" : "text-muted-foreground")} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{tier.name}</h2>
                    <p className={cn("text-2xl font-bold", isPro && "merkuri-gradient-text")}>
                      {tier.price}
                    </p>
                  </div>
                </div>

                {/* Stars indicator */}
                <div className="flex items-center gap-2 mb-4 p-3 rounded-xl bg-background/50">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "w-4 h-4",
                          isPro ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground fill-muted-foreground/30"
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium">
                    {tier.stars} сообщений/день
                  </span>
                </div>

                {/* Features */}
                <ul className="space-y-3 mb-6">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className={cn("w-4 h-4 flex-shrink-0", isPro ? "text-primary" : "text-muted-foreground")} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <Button
                  onClick={() => onSelect(tierId)}
                  className={cn(
                    "w-full",
                    isPro
                      ? "merkuri-gradient hover:opacity-90"
                      : "bg-muted text-foreground hover:bg-muted/80"
                  )}
                  size="lg"
                >
                  {isSelected ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Выбрано
                    </>
                  ) : isPro ? (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Выбрать PRO
                    </>
                  ) : (
                    "Начать бесплатно"
                  )}
                </Button>
              </motion.div>
            );
          }
        )}
      </div>

      {/* Footer note */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-8 text-xs text-muted-foreground text-center max-w-md"
      >
        Это демо-версия. Реальные платежи не обрабатываются.
        <br />
        Выберите любой тариф для продолжения.
      </motion.p>
    </div>
  );
}
