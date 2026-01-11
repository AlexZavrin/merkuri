import { motion } from "framer-motion";
import { User, Volume2, VolumeX, Copy, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Message } from "@/hooks/useMerkuriChat";
import { MerkuriLogo } from "./MerkuriLogo";

interface ChatMessageProps {
  message: Message;
  onSpeak?: (text: string) => void;
  isSpeaking?: boolean;
  onStopSpeaking?: () => void;
}

export function ChatMessage({ message, onSpeak, isSpeaking, onStopSpeaking }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (isSpeaking) {
      onStopSpeaking?.();
    } else {
      onSpeak?.(message.content);
    }
  };

  // Simple markdown rendering
  const renderContent = (content: string) => {
    if (!content) {
      return (
        <div className="flex gap-1">
          <span className="typing-dot w-2 h-2 rounded-full bg-muted-foreground" />
          <span className="typing-dot w-2 h-2 rounded-full bg-muted-foreground" />
          <span className="typing-dot w-2 h-2 rounded-full bg-muted-foreground" />
        </div>
      );
    }

    // Process content for basic markdown
    const lines = content.split("\n");
    return lines.map((line, i) => {
      // Headers
      if (line.startsWith("### ")) {
        return (
          <h3 key={i} className="text-lg font-semibold mt-4 mb-2 text-foreground">
            {line.slice(4)}
          </h3>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h2 key={i} className="text-xl font-semibold mt-4 mb-2 text-foreground">
            {line.slice(3)}
          </h2>
        );
      }
      if (line.startsWith("# ")) {
        return (
          <h1 key={i} className="text-2xl font-bold mt-4 mb-2 text-foreground">
            {line.slice(2)}
          </h1>
        );
      }

      // Code blocks (simple inline)
      if (line.startsWith("```")) {
        return null; // Skip code block markers for now
      }

      // List items
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <li key={i} className="ml-4 list-disc">
            {formatInlineMarkdown(line.slice(2))}
          </li>
        );
      }

      // Numbered lists
      const numberedMatch = line.match(/^(\d+)\.\s/);
      if (numberedMatch) {
        return (
          <li key={i} className="ml-4 list-decimal">
            {formatInlineMarkdown(line.slice(numberedMatch[0].length))}
          </li>
        );
      }

      // Regular paragraph
      if (line.trim()) {
        return (
          <p key={i} className="mb-2">
            {formatInlineMarkdown(line)}
          </p>
        );
      }

      return <br key={i} />;
    });
  };

  const formatInlineMarkdown = (text: string) => {
    // Bold
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    // Italic
    text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    // Inline code
    text = text.replace(/`([^`]+)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm">$1</code>');
    
    return <span dangerouslySetInnerHTML={{ __html: text }} />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("flex gap-4 p-4", isUser ? "flex-row-reverse" : "flex-row")}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center",
          isUser ? "bg-muted" : ""
        )}
      >
        {isUser ? (
          <User className="w-5 h-5 text-muted-foreground" />
        ) : (
          <MerkuriLogo size="sm" animated={false} speaking={!message.content} />
        )}
      </div>

      {/* Message content */}
      <div
        className={cn(
          "flex-1 max-w-[80%] space-y-2",
          isUser ? "text-right" : "text-left"
        )}
      >
        <div
          className={cn(
            "inline-block rounded-2xl px-4 py-3 text-left",
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-card border border-border shadow-sm"
          )}
        >
          <div className="prose prose-sm max-w-none dark:prose-invert">
            {renderContent(message.content)}
          </div>
        </div>

        {/* Actions for assistant messages */}
        {!isUser && message.content && (
          <div className="flex gap-2 ml-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span className="ml-1">{copied ? "Copied" : "Copy"}</span>
            </Button>
            {onSpeak && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSpeak}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                {isSpeaking ? (
                  <VolumeX className="w-3 h-3" />
                ) : (
                  <Volume2 className="w-3 h-3" />
                )}
                <span className="ml-1">{isSpeaking ? "Stop" : "Read"}</span>
              </Button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
