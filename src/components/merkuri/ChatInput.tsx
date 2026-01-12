import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, Square, Loader2, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StickerPicker, Sticker } from "./StickerPicker";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  onCancel: () => void;
  isListening: boolean;
  isVoiceSupported: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  transcript: string;
  onStickerSelect?: (sticker: Sticker) => void;
  unlockedStickers?: string[];
}

export function ChatInput({
  onSend,
  isLoading,
  onCancel,
  isListening,
  isVoiceSupported,
  onStartListening,
  onStopListening,
  transcript,
  onStickerSelect,
  unlockedStickers,
}: ChatInputProps) {
  const [input, setInput] = useState("");
  const [isStickerOpen, setIsStickerOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Update input with voice transcript
  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = () => {
    if (input.trim() && !isLoading) {
      onSend(input.trim());
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleVoice = () => {
    if (isListening) {
      onStopListening();
    } else {
      onStartListening();
    }
  };

  const handleStickerSelect = (sticker: Sticker) => {
    if (onStickerSelect) {
      onStickerSelect(sticker);
    }
    setIsStickerOpen(false);
  };

  return (
    <div className="relative">
      {/* Sticker Picker */}
      <StickerPicker
        isOpen={isStickerOpen}
        onSelect={handleStickerSelect}
        onClose={() => setIsStickerOpen(false)}
        unlockedStickers={unlockedStickers}
      />

      {/* Listening indicator */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm"
          >
            <span className="voice-pulse w-2 h-2 rounded-full bg-primary-foreground" />
            Listening...
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-end gap-2 p-2 rounded-2xl bg-card border border-border shadow-lg">
        {/* Sticker button */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setIsStickerOpen(!isStickerOpen)}
          className={cn(
            "flex-shrink-0 rounded-xl transition-colors",
            isStickerOpen && "bg-muted"
          )}
        >
          <Paperclip className="w-5 h-5" />
        </Button>

        {/* Voice button */}
        {isVoiceSupported && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleVoice}
            className={cn(
              "flex-shrink-0 rounded-xl transition-colors",
              isListening && "bg-primary text-primary-foreground hover:bg-primary/90"
            )}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </Button>
        )}

        {/* Text input */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask MERKURI anything..."
          className="flex-1 resize-none bg-transparent border-0 outline-none text-foreground placeholder:text-muted-foreground py-2 px-2 max-h-[200px] min-h-[40px]"
          rows={1}
          disabled={isLoading}
        />

        {/* Send/Cancel button */}
        <Button
          type="button"
          size="icon"
          onClick={isLoading ? onCancel : handleSubmit}
          disabled={!isLoading && !input.trim()}
          className={cn(
            "flex-shrink-0 rounded-xl transition-all",
            isLoading
              ? "bg-destructive hover:bg-destructive/90"
              : "merkuri-gradient hover:opacity-90"
          )}
        >
          {isLoading ? (
            <Square className="w-4 h-4" />
          ) : input.trim() ? (
            <Send className="w-4 h-4" />
          ) : (
            <Loader2 className="w-4 h-4 opacity-50" />
          )}
        </Button>
      </div>
    </div>
  );
}
