import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarsCounterProps {
  used: number;
  max: number;
  className?: string;
}

export function StarsCounter({ used, max, className }: StarsCounterProps) {
  const remaining = max - used;
  const percentage = (remaining / max) * 100;
  
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Star
        className={cn(
          "w-4 h-4",
          percentage > 20
            ? "text-yellow-500 fill-yellow-500"
            : "text-orange-500 fill-orange-500"
        )}
      />
      <span
        className={cn(
          "text-sm font-medium tabular-nums",
          percentage > 20 ? "text-foreground" : "text-orange-500"
        )}
      >
        {remaining}/{max}
      </span>
    </div>
  );
}
