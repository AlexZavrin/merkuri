import { motion } from "framer-motion";
import { Search, Lightbulb, BookOpen, Sparkles } from "lucide-react";
import { MerkuriLogo } from "./MerkuriLogo";

interface WelcomeScreenProps {
  onSuggestionClick: (suggestion: string) => void;
}

const suggestions = [
  {
    icon: Search,
    title: "Research",
    prompt: "Explain quantum computing in simple terms",
  },
  {
    icon: Lightbulb,
    title: "Problem Solve",
    prompt: "Help me brainstorm startup ideas for sustainability",
  },
  {
    icon: BookOpen,
    title: "Learn",
    prompt: "Teach me the basics of machine learning",
  },
  {
    icon: Sparkles,
    title: "Create",
    prompt: "Write a compelling product description for an AI assistant",
  },
];

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <MerkuriLogo size="lg" animated />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mt-8 text-4xl md:text-5xl font-display font-bold merkuri-gradient-text"
      >
        MERKURI
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-3 text-lg text-muted-foreground max-w-md"
      >
        Your intelligent research assistant. Ask anything, explore ideas, and unlock knowledge.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl"
      >
        {suggestions.map((suggestion, index) => (
          <motion.button
            key={suggestion.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 + index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSuggestionClick(suggestion.prompt)}
            className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-lg transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-lg merkuri-gradient flex items-center justify-center flex-shrink-0 group-hover:merkuri-glow transition-shadow">
              <suggestion.icon className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">{suggestion.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-1">{suggestion.prompt}</p>
            </div>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
