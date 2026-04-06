import { useRef, useEffect, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Moon, Sun, Settings, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMerkuriChat } from "@/hooks/useMerkuriChat";
import { useVoiceChat } from "@/hooks/useVoiceChat";
import { useSubscription } from "@/hooks/useSubscription";
import { useAdminAccounts } from "@/hooks/useAdminAccounts";
import { useToast } from "@/hooks/use-toast";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { WelcomeScreen } from "./WelcomeScreen";
import { MerkuriLogo } from "./MerkuriLogo";
import { Sticker } from "./StickerPicker";
import { SettingsDialog, useVoiceSettings } from "./SettingsDialog";
import { SubscriptionScreen } from "./SubscriptionScreen";
import { StarsCounter } from "./StarsCounter";
import { useRegularMode } from "@/hooks/useRegularMode";

const STICKER_RESPONSES: Record<string, string[]> = {
  fire: [
    "🔥 Огонь! Рад, что вам понравилось! Чем ещё могу помочь?",
    "🔥 Жара! Это точно было круто!",
    "🔥 Горячо! Спасибо за поддержку!",
    "🔥 Пламя! Вы меня вдохновляете продолжать!",
    "🔥 Феерично! Давайте ещё что-нибудь зажжём!",
  ],
  cool: [
    "😎 Круто! Всегда рад быть полезным!",
    "😎 Класс! Приятно слышать!",
    "😎 Супер! Обращайтесь ещё!",
    "😎 Чётко! Рад, что попал в точку!",
    "😎 Отлично! Продолжаем в том же духе!",
  ],
  laugh: [
    "😂 Хаха! Приятно поднять вам настроение!",
    "😂 Ахаха! Смех — лучшее лекарство!",
    "😂 Рад, что рассмешил! Юмор — моя сильная сторона!",
    "😂 Хихи! Люблю, когда весело!",
    "😂 Ого, так смешно? Записываю в свои хиты!",
  ],
  sad: [
    "😢 Эх... Если что-то не так, расскажите — постараюсь помочь!",
    "😢 Что случилось? Я здесь, чтобы поддержать!",
    "😢 Не грустите! Давайте вместе найдём решение!",
    "😢 Мне жаль... Чем могу помочь?",
    "😢 Печально слышать... Рассказывайте, что произошло!",
  ],
  busy: [
    "📊 Понимаю, много дел! Обращайтесь, когда будет время.",
    "📊 Занят? Без проблем, я подожду!",
    "📊 Работа кипит! Удачи, возвращайтесь!",
    "📊 Понял, не отвлекаю! Буду на связи!",
    "📊 Вижу, дедлайны горят! Держитесь там!",
  ],
  heart: [
    "❤️ Спасибо за тепло! Мне очень приятно!",
    "❤️ Ой, как мило! Я тоже вас люблю!",
    "❤️ Сердечко! Вы делаете мой день лучше!",
    "❤️ Так трогательно! Спасибо вам!",
    "❤️ Взаимно! Вы замечательный собеседник!",
  ],
  newyear: [
    "🎄 С Новым Годом! Пусть всё сбудется!",
    "🎄 Праздничное настроение! Желаю счастья и радости!",
    "🎄 Ёлочка! Волшебного нового года вам!",
    "🎄 Новогоднее чудо! Пусть мечты становятся реальностью!",
    "🎄 Праздник приближается! Загадывайте желания!",
  ],
};

function getRandomResponse(stickerId: string): string {
  const responses = STICKER_RESPONSES[stickerId];
  if (!responses || responses.length === 0) {
    return "Спасибо за стикер!";
  }
  return responses[Math.floor(Math.random() * responses.length)];
}

const TASK_SUGGESTIONS = [
  "🧩 Хотите, задам классную задачку и расскажу как её решить?",
  "💡 У меня есть интересная головоломка! Хотите попробовать?",
  "🎯 Готовы к небольшой разминке для мозга?",
  "🔮 Могу предложить задачку на логику! Интересно?",
  "⚡ Есть крутая задачка! Хотите разобраться вместе?",
];

function getRandomTaskSuggestion(): string {
  return TASK_SUGGESTIONS[Math.floor(Math.random() * TASK_SUGGESTIONS.length)];
}

type CreatorFlowState = "idle" | "awaiting_login" | "awaiting_password" | "setadmin_login" | "setadmin_password" | "deladmin_login" | "deladmin_password";
type AdminFlowState = "idle" | "awaiting_login" | "awaiting_password";
type TaskFlowState = "idle" | "awaiting_response";

export function MerkuriChat() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [creatorFlow, setCreatorFlow] = useState<CreatorFlowState>("idle");
  const [adminFlow, setAdminFlow] = useState<AdminFlowState>("idle");
  const [taskFlow, setTaskFlow] = useState<TaskFlowState>("idle");
  const [hasShownTaskSuggestion, setHasShownTaskSuggestion] = useState(false);
  const creatorLoginRef = useRef<string>("");
  const adminLoginRef = useRef<string>("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { voiceGender, setVoiceGender } = useVoiceSettings();
  const { tier, starsUsed, maxStars, totalStars, canSendMessage, selectTier, useMessage, activateCreatorMode, isCreatorModeActive, activateAdminMode, isAdminModeActive, applyPromoCode, unlockedStickers } = useSubscription();
  const { adminAccounts, verifyAdmin, addAdmin, removeAdmin } = useAdminAccounts();
  const [showAdminList, setShowAdminList] = useState(false);
  const { isEnabled: regularModeEnabled, streakCount, setEnabled: setRegularModeEnabled, recordTaskAccepted, shouldSuggestTask } = useRegularMode();

  const {
    messages,
    isLoading,
    error,
    sendMessage: sendChatMessage,
    cancelRequest,
    clearMessages,
    addMessage,
  } = useMerkuriChat();

  // Wrapper to track message usage with creator mode support
  const sendMessage = useCallback((content: string) => {
    const trimmed = content.trim();
    const lowerTrimmed = trimmed.toLowerCase();

    // Handle task flow response
    if (taskFlow === "awaiting_response") {
      addMessage({
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
        timestamp: new Date(),
      });

      if (lowerTrimmed === "да" || lowerTrimmed === "хочу" || lowerTrimmed === "давай" || lowerTrimmed === "конечно" || lowerTrimmed === "ок" || lowerTrimmed === "окей") {
        // User accepted the task - record streak and send actual task request
        recordTaskAccepted();
        setTaskFlow("idle");
        setHasShownTaskSuggestion(true);
        
        // Send request for a task to the AI
        if (!isCreatorModeActive) {
          useMessage();
        }
        sendChatMessage("Задай мне интересную задачку и объясни как её решить!");
      } else {
        // User declined
        setTaskFlow("idle");
        setHasShownTaskSuggestion(true);
        setTimeout(() => {
          addMessage({
            id: crypto.randomUUID(),
            role: "assistant",
            content: "Хорошо, без проблем! Обращайтесь, когда будете готовы 😊",
            timestamp: new Date(),
          });
        }, 300);
      }
      return;
    }

    // Handle admin flow
    if (trimmed === "/admin") {
      addMessage({ id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() });
      setTimeout(() => {
        addMessage({ id: crypto.randomUUID(), role: "assistant", content: "🔐 Введите логин администратора:", timestamp: new Date() });
        setAdminFlow("awaiting_login");
      }, 300);
      return;
    }

    if (adminFlow === "awaiting_login") {
      adminLoginRef.current = trimmed;
      addMessage({ id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() });
      setTimeout(() => {
        addMessage({ id: crypto.randomUUID(), role: "assistant", content: "🔑 Введите пароль:", timestamp: new Date() });
        setAdminFlow("awaiting_password");
      }, 300);
      return;
    }

    if (adminFlow === "awaiting_password") {
      addMessage({ id: crypto.randomUUID(), role: "user", content: "••••••", timestamp: new Date() });
      const login = adminLoginRef.current;
      const password = trimmed;
      setTimeout(() => {
        if (verifyAdmin(login, password)) {
          activateAdminMode();
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: "🛡️ Режим администратора активирован! 500 звёзд до конца дня.", timestamp: new Date() });
        } else {
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: "❌ Неверный логин или пароль.", timestamp: new Date() });
        }
        setAdminFlow("idle");
        adminLoginRef.current = "";
      }, 300);
      return;
    }

    // Handle creator flow
    if (trimmed === "/creator") {
      addMessage({ id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() });
      setTimeout(() => {
        addMessage({ id: crypto.randomUUID(), role: "assistant", content: "🔐 Введите логин:", timestamp: new Date() });
        setCreatorFlow("awaiting_login");
      }, 300);
      return;
    }

    // Handle /setadmin and /deladmin in creator mode
    if (trimmed === "/setadmin" && isCreatorModeActive) {
      addMessage({ id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() });
      setTimeout(() => {
        addMessage({ id: crypto.randomUUID(), role: "assistant", content: "👤 Придумайте логин для нового администратора:", timestamp: new Date() });
        setCreatorFlow("setadmin_login");
      }, 300);
      return;
    }

    if (trimmed === "/deladmin" && isCreatorModeActive) {
      addMessage({ id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() });
      setTimeout(() => {
        addMessage({ id: crypto.randomUUID(), role: "assistant", content: "👤 Введите логин администратора для удаления:", timestamp: new Date() });
        setCreatorFlow("deladmin_login");
      }, 300);
      return;
    }

    if (trimmed === "/adminlist" && isCreatorModeActive) {
      addMessage({ id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() });
      setTimeout(() => {
        if (adminAccounts.length === 0) {
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: "📋 Список администраторов пуст.", timestamp: new Date() });
        } else {
          setShowAdminList(true);
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: "📋 Список администраторов открыт.", timestamp: new Date() });
        }
      }, 300);
      return;
    }

    if (creatorFlow === "setadmin_login") {
      creatorLoginRef.current = trimmed;
      addMessage({ id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() });
      setTimeout(() => {
        addMessage({ id: crypto.randomUUID(), role: "assistant", content: "🔑 Придумайте пароль:", timestamp: new Date() });
        setCreatorFlow("setadmin_password");
      }, 300);
      return;
    }

    if (creatorFlow === "setadmin_password") {
      addMessage({ id: crypto.randomUUID(), role: "user", content: "••••••", timestamp: new Date() });
      const login = creatorLoginRef.current;
      const password = trimmed;
      setTimeout(() => {
        if (addAdmin(login, password)) {
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: `✅ Администратор "${login}" успешно создан!`, timestamp: new Date() });
        } else {
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: `❌ Администратор с логином "${login}" уже существует.`, timestamp: new Date() });
        }
        setCreatorFlow("idle");
        creatorLoginRef.current = "";
      }, 300);
      return;
    }

    if (creatorFlow === "deladmin_login") {
      creatorLoginRef.current = trimmed;
      addMessage({ id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() });
      setTimeout(() => {
        addMessage({ id: crypto.randomUUID(), role: "assistant", content: "🔑 Введите пароль администратора:", timestamp: new Date() });
        setCreatorFlow("deladmin_password");
      }, 300);
      return;
    }

    if (creatorFlow === "deladmin_password") {
      addMessage({ id: crypto.randomUUID(), role: "user", content: "••••••", timestamp: new Date() });
      const login = creatorLoginRef.current;
      const password = trimmed;
      setTimeout(() => {
        if (removeAdmin(login, password)) {
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: `✅ Администратор "${login}" удалён.`, timestamp: new Date() });
        } else {
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: "❌ Администратор с такими данными не найден.", timestamp: new Date() });
        }
        setCreatorFlow("idle");
        creatorLoginRef.current = "";
      }, 300);
      return;
    }

    if (creatorFlow === "awaiting_login") {
      creatorLoginRef.current = trimmed;
      addMessage({ id: crypto.randomUUID(), role: "user", content: trimmed, timestamp: new Date() });
      setTimeout(() => {
        addMessage({ id: crypto.randomUUID(), role: "assistant", content: "🔑 Введите пароль:", timestamp: new Date() });
        setCreatorFlow("awaiting_password");
      }, 300);
      return;
    }

    if (creatorFlow === "awaiting_password") {
      addMessage({ id: crypto.randomUUID(), role: "user", content: "••••••", timestamp: new Date() });
      const login = creatorLoginRef.current;
      const password = trimmed;
      setTimeout(() => {
        if (login === "Artem_aZ" && password === "160581") {
          activateCreatorMode();
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: "✨ Добро пожаловать, создатель! Режим безлимитных звёзд активирован до конца дня.", timestamp: new Date() });
        } else {
          addMessage({ id: crypto.randomUUID(), role: "assistant", content: "❌ Неверный логин или пароль.", timestamp: new Date() });
        }
        setCreatorFlow("idle");
        creatorLoginRef.current = "";
      }, 300);
      return;
    }

    // Normal message flow
    if (!canSendMessage) {
      toast({
        title: "Лимит исчерпан",
        description: "Вы достигли лимита сообщений на сегодня. Попробуйте завтра или перейдите на PRO.",
        variant: "destructive",
      });
      return;
    }
    if (!isCreatorModeActive && !isAdminModeActive) {
      useMessage();
    }
    sendChatMessage(content);
  }, [canSendMessage, useMessage, sendChatMessage, toast, creatorFlow, adminFlow, taskFlow, addMessage, activateCreatorMode, isCreatorModeActive, isAdminModeActive, activateAdminMode, verifyAdmin, addAdmin, removeAdmin, recordTaskAccepted]);

  // Show task suggestion when regular mode is enabled and conditions are met
  useEffect(() => {
    if (shouldSuggestTask && !hasShownTaskSuggestion && messages.length === 0 && tier) {
      const timer = setTimeout(() => {
        addMessage({
          id: crypto.randomUUID(),
          role: "assistant",
          content: getRandomTaskSuggestion(),
          timestamp: new Date(),
        });
        setTaskFlow("awaiting_response");
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [shouldSuggestTask, hasShownTaskSuggestion, messages.length, tier, addMessage]);

  const handleVoiceTranscript = useCallback((text: string) => {
    if (text.trim()) {
      sendMessage(text);
    }
  }, [sendMessage]);

  const {
    isListening,
    isSpeaking,
    isSupported: isVoiceSupported,
    transcript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useVoiceChat({
    onTranscript: handleVoiceTranscript,
    onSpeakingChange: (speaking) => {
      if (!speaking) {
        setSpeakingMessageId(null);
      }
    },
    voiceGender,
  });

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  // Toggle dark mode
  const toggleTheme = () => {
    setIsDark((prev) => {
      const newValue = !prev;
      document.documentElement.classList.toggle("dark", newValue);
      return newValue;
    });
  };

  const handleSpeak = (messageId: string, text: string) => {
    setSpeakingMessageId(messageId);
    speak(text);
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
    setSpeakingMessageId(null);
  };

  const handleStickerSelect = useCallback((sticker: Sticker) => {
    // Add sticker as user message
    const userMessage = {
      id: crypto.randomUUID(),
      role: "user" as const,
      content: sticker.emoji,
      timestamp: new Date(),
    };
    addMessage(userMessage);

    // Add bot response
    setTimeout(() => {
      const botMessage = {
        id: crypto.randomUUID(),
        role: "assistant" as const,
        content: getRandomResponse(sticker.id),
        timestamp: new Date(),
      };
      addMessage(botMessage);
    }, 500);
  }, [addMessage]);

  // Show subscription screen if no tier selected
  if (!tier) {
    return <SubscriptionScreen onSelect={selectTier} currentTier={tier ?? undefined} />;
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <MerkuriLogo size="sm" animated={false} speaking={isLoading} />
          <div>
            <h1 className="font-display font-bold text-lg merkuri-gradient-text">MERKURI</h1>
            <p className="text-xs text-muted-foreground">AI Research Assistant</p>
          </div>
        </div>

        {/* Stars Counter */}
        <StarsCounter used={starsUsed} max={maxStars} total={totalStars} isInfinite={isCreatorModeActive} className="hidden sm:flex" />

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearMessages}
              className="text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              New Chat
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSettingsOpen(true)}
            className="rounded-lg"
          >
            <Settings className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-lg"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>
        </div>
      </header>

      {/* Settings Dialog */}
      <SettingsDialog
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        voiceGender={voiceGender}
        onVoiceGenderChange={setVoiceGender}
        currentTier={tier}
        onTierChange={selectTier}
        onApplyPromoCode={applyPromoCode}
        regularModeEnabled={regularModeEnabled}
        onRegularModeChange={setRegularModeEnabled}
        streakCount={streakCount}
      />

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            {messages.length === 0 ? (
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <WelcomeScreen onSuggestionClick={sendMessage} />
              </motion.div>
            ) : (
              <motion.div
                key="messages"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-4"
              >
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    onSpeak={
                      isVoiceSupported && message.role === "assistant"
                        ? (text) => handleSpeak(message.id, text)
                        : undefined
                    }
                    isSpeaking={speakingMessageId === message.id && isSpeaking}
                    onStopSpeaking={handleStopSpeaking}
                  />
                ))}
                <div ref={messagesEndRef} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Input Area */}
      <footer className="p-4 border-t border-border bg-card/50 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto">
          {/* Mobile stars counter */}
          <div className="flex justify-center mb-2 sm:hidden">
            <StarsCounter used={starsUsed} max={maxStars} total={totalStars} isInfinite={isCreatorModeActive} />
          </div>
          
          <ChatInput
            onSend={sendMessage}
            isLoading={isLoading}
            onCancel={cancelRequest}
            isListening={isListening}
            isVoiceSupported={isVoiceSupported}
            onStartListening={startListening}
            onStopListening={stopListening}
            transcript={transcript}
            onStickerSelect={handleStickerSelect}
            unlockedStickers={unlockedStickers}
          />
          <p className="mt-2 text-xs text-center text-muted-foreground">
            MERKURI может ошибаться. Проверяйте важную информацию.
          </p>
        </div>
      </footer>

      {/* Admin List Modal */}
      <AnimatePresence>
        {showAdminList && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowAdminList(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card border border-border rounded-2xl shadow-xl w-[90vw] max-w-lg max-h-[70vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h2 className="text-lg font-bold text-foreground">📋 Администраторы</h2>
                <button
                  onClick={() => setShowAdminList(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <div className="overflow-y-auto flex-1 p-4 space-y-3">
                {[...adminAccounts].reverse().map((admin, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                        {admin.login.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-foreground">{admin.login}</span>
                    </div>
                    <span className="text-sm text-muted-foreground font-mono">{admin.password}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
