import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface Sticker {
  id: string;
  emoji: string;
  name: string;
}

export const STICKERS: Sticker[] = [
  { id: "fire", emoji: "🔥", name: "Fire" },
  { id: "cool", emoji: "😎", name: "Cool" },
  { id: "laugh", emoji: "😂", name: "Laugh" },
  { id: "sad", emoji: "😢", name: "Sad" },
  { id: "busy", emoji: "📊", name: "Busy" },
];

interface StickerPickerProps {
  isOpen: boolean;
  onSelect: (sticker: Sticker) => void;
  onClose: () => void;
}

export function StickerPicker({ isOpen, onSelect, onClose }: StickerPickerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            onClick={onClose}
          />
          
          {/* Sticker panel */}
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="absolute bottom-full left-0 mb-2 z-50"
          >
            <div className="bg-card border border-border rounded-2xl shadow-xl p-3">
              <div className="flex gap-1">
                {STICKERS.map((sticker, index) => (
                  <motion.button
                    key={sticker.id}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => {
                      onSelect(sticker);
                      onClose();
                    }}
                    className={cn(
                      "w-12 h-12 flex items-center justify-center text-2xl",
                      "rounded-xl hover:bg-muted transition-colors",
                      "focus:outline-none focus:ring-2 focus:ring-primary"
                    )}
                    title={sticker.name}
                  >
                    {sticker.emoji}
                  </motion.button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground text-center mt-2">
                Стикеры
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
