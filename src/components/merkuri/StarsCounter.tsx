import { Star, Infinity } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarsCounterProps {
  used: number;
  max: number;
  total: number;
  isInfinite?: boolean;
  className?: string;
}

export function StarsCounter({ used, max, total, isInfinite, className }: StarsCounterProps) {
  const remaining = total - used;
  const percentage = (remaining / total) * 100;
  const hasBonus = total > max;
  
  if (isInfinite) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Star className="w-4 h-4 text-purple-500 fill-purple-500" />
        <Infinity className="w-5 h-5 text-purple-500" />
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Star
        className={cn(
          "w-4 h-4",
          hasBonus
            ? "text-green-500 fill-green-500"
            : percentage > 20
              ? "text-yellow-500 fill-yellow-500"
              : "text-orange-500 fill-orange-500"
        )}
      />
      <span
        className={cn(
          "text-sm font-medium tabular-nums",
          hasBonus 
            ? "text-green-500" 
            : percentage > 20 
              ? "text-foreground" 
              : "text-orange-500"
        )}
      >
        {remaining}/{max}
      </span>
    </div>
  );
}
