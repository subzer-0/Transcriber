import { useState, useEffect, useRef } from 'react';

// Fix: Add type definitions for the Web Speech API to resolve TypeScript errors.
interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
}

interface SpeechRecognitionStatic {
  new(): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionStatic;
    webkitSpeechRecognition: SpeechRecognitionStatic;
  }
}

interface SpeechRecognitionHook {
  transcript: string;
  interimTranscript: string;
  isListening: boolean;
  isPaused: boolean;
  startListening: () => void;
  stopListening: () => void;
  pauseListening: () => void;
  resumeListening: () => void;
  hasRecognitionSupport: boolean;
  error: string | null;
}

interface SpeechRecognitionOptions {
  lang: string;
}

const getSpeechRecognition = (): SpeechRecognitionStatic | null => {
  if (typeof window !== 'undefined') {
    return window.SpeechRecognition || window.webkitSpeechRecognition;
  }
  return null;
};

// Fix: Renamed to avoid name collision with the SpeechRecognition interface type.
const SpeechRecognitionAPI = getSpeechRecognition();

export const useSpeechRecognition = ({ lang }: SpeechRecognitionOptions): SpeechRecognitionHook => {
  const [isListening, setIsListening] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (!SpeechRecognitionAPI) {
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let currentInterimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptPart;
        } else {
          currentInterimTranscript += transcriptPart;
        }
      }
      if (finalTranscript) {
          setTranscript(prev => prev ? `${prev} ${finalTranscript.trim()}` : finalTranscript.trim());
      }
      setInterimTranscript(currentInterimTranscript);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (event.error === 'not-allowed') {
            setError("Microphone access was denied. Please allow microphone access in your browser settings.");
        } else {
            setError(`Speech recognition error: ${event.error}`);
        }
        setIsListening(false);
        setIsPaused(false);
    };
    
    recognition.onend = () => {
      if (!isPaused) {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [lang]); // Re-create the recognition instance when the language changes

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setTranscript('');
      setInterimTranscript('');
      setError(null);
      setIsPaused(false);
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        // This might happen if start() is called while it's already started.
        console.error("Error starting speech recognition:", err);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && (isListening || isPaused)) {
      recognitionRef.current.stop();
      setIsListening(false);
      setIsPaused(false);
    }
  };

  const pauseListening = () => {
    if (recognitionRef.current && isListening) {
      setIsPaused(true);
      setIsListening(false);
      recognitionRef.current.stop();
    }
  };

  const resumeListening = () => {
    if (recognitionRef.current && isPaused) {
       setError(null);
       try {
        recognitionRef.current.start();
        setIsListening(true);
        setIsPaused(false);
      } catch (err) {
        console.error("Error resuming speech recognition:", err);
      }
    }
  };

  return {
    transcript,
    interimTranscript,
    isListening,
    isPaused,
    startListening,
    stopListening,
    pauseListening,
    resumeListening,
    // Fix: Use the renamed constant.
    hasRecognitionSupport: !!SpeechRecognitionAPI,
    error,
  };
};
