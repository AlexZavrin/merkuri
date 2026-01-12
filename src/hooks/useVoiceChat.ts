import { useState, useCallback, useRef, useEffect } from "react";

export type VoiceGender = "male" | "female";

interface UseVoiceChatOptions {
  onTranscript: (text: string) => void;
  onSpeakingChange?: (speaking: boolean) => void;
  voiceGender?: VoiceGender;
}

export function useVoiceChat({ onTranscript, onSpeakingChange, voiceGender = "male" }: UseVoiceChatOptions) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [transcript, setTranscript] = useState("");
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    // Check for SpeechRecognition support (including Android Chrome)
    const SpeechRecognition = (window as any).SpeechRecognition || 
                               (window as any).webkitSpeechRecognition ||
                               (window as any).mozSpeechRecognition ||
                               (window as any).msSpeechRecognition;
    const speechSynthesis = window.speechSynthesis;

    if (!SpeechRecognition) {
      console.warn("SpeechRecognition not supported on this device");
      setIsSupported(false);
      return;
    }

    if (!speechSynthesis) {
      console.warn("SpeechSynthesis not supported, but recognition is available");
    }

    synthRef.current = speechSynthesis;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "ru-RU";

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const result = event.results[current];
      const transcriptText = result[0].transcript;
      
      setTranscript(transcriptText);
      
      if (result.isFinal) {
        onTranscript(transcriptText);
        setTranscript("");
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
      speechSynthesis.cancel();
    };
  }, [onTranscript]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error("Failed to start speech recognition:", error);
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  const speak = useCallback((text: string) => {
    if (!synthRef.current) return;

    // Cancel any ongoing speech
    synthRef.current.cancel();

    // Clean up markdown for speech
    const cleanText = text
      .replace(/#{1,6}\s/g, "")
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/`{1,3}[^`]*`{1,3}/g, "code snippet")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\n+/g, ". ");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "ru-RU";
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Get Russian voice based on gender preference
    const voices = synthRef.current.getVoices();
    let selectedVoice;
    
    if (voiceGender === "female") {
      selectedVoice = voices.find(
        (v) => v.lang.startsWith("ru") && (v.name.includes("Milena") || v.name.includes("Katya") || v.name.toLowerCase().includes("female"))
      ) || voices.find(
        (v) => v.lang.startsWith("ru") && !v.name.includes("Yuri") && !v.name.includes("Dmitri") && !v.name.toLowerCase().includes("male")
      ) || voices.find((v) => v.lang.startsWith("ru"));
    } else {
      selectedVoice = voices.find(
        (v) => v.lang.startsWith("ru") && (v.name.includes("Yuri") || v.name.includes("Dmitri") || v.name.toLowerCase().includes("male"))
      ) || voices.find(
        (v) => v.lang.startsWith("ru") && !v.name.includes("Milena") && !v.name.includes("Katya") && !v.name.toLowerCase().includes("female")
      ) || voices.find((v) => v.lang.startsWith("ru"));
    }
    
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      onSpeakingChange?.(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      onSpeakingChange?.(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      onSpeakingChange?.(false);
    };

    synthRef.current.speak(utterance);
  }, [onSpeakingChange, voiceGender]);

  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
      onSpeakingChange?.(false);
    }
  }, [onSpeakingChange]);

  return {
    isListening,
    isSpeaking,
    isSupported,
    transcript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}

// Type declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
