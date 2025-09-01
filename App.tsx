import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { GoogleGenAI } from "@google/genai";

// --- ICONS ---

const MicrophoneIcon = ({ className }: { className: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM11 5a1 1 0 0 1 2 0v6a1 1 0 0 1-2 0V5z"></path>
    <path d="M12 18.5a5.5 5.5 0 0 1-5.5-5.5H5a7 7 0 0 0 6 6.93V22h2v-2.07A7 7 0 0 0 19 13h-1.5a5.5 5.5 0 0 1-5.5 5.5z"></path>
  </svg>
);

const PauseIcon = ({ className }: { className: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"></path>
  </svg>
);

const ClearIcon = ({ className }: { className: string }) => (
 <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2zm4.707 6.293a1 1 0 0 0-1.414-1.414L12 10.586 8.707 7.293a1 1 0 0 0-1.414 1.414L10.586 12l-3.293 3.293a1 1 0 1 0 1.414 1.414L12 13.414l3.293 3.293a1 1 0 0 0 1.414-1.414L13.414 12l3.293-3.293z"></path>
  </svg>
);

const ExportIcon = ({ className }: { className: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"></path>
    </svg>
);

const SunIcon = ({ className }: { className: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V3a1 1 0 0 1 1-1zm0 18a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1zm8.707-15.293a1 1 0 0 1 0 1.414l-1.414 1.414a1 1 0 1 1-1.414-1.414l1.414-1.414a1 1 0 0 1 1.414 0zM5.707 18.293a1 1 0 0 1 0 1.414l-1.414 1.414a1 1 0 0 1-1.414-1.414l1.414-1.414a1 1 0 0 1 1.414 0zM22 12a1 1 0 0 1-1 1h-2a1 1 0 1 1 0-2h2a1 1 0 0 1 1 1zM5 12a1 1 0 0 1-1 1H2a1 1 0 1 1 0-2h2a1 1 0 0 1 1 1zm15.293 6.293a1 1 0 0 1-1.414 0l-1.414-1.414a1 1 0 1 1 1.414-1.414l1.414 1.414a1 1 0 0 1 0 1.414zM6.121 7.536a1 1 0 1 1 1.414-1.414l1.414 1.414a1 1 0 0 1-1.414 1.414L6.12 7.536zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"></path>
  </svg>
);

const MoonIcon = ({ className }: { className: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10c2.81 0 5.37-1.14 7.23-3A9.95 9.95 0 0 1 12 21a9.99 9.99 0 0 1-.22-19.98z"></path>
  </svg>
);

const SaveIcon = ({ className }: { className: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"></path>
    </svg>
);

const HistoryIcon = ({ className }: { className: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6a7 7 0 0 1 7-7 7 7 0 0 1 7 7 7 7 0 0 1-7 7v2a9 9 0 0 0 9-9 9 9 0 0 0-9-9zm-1 5v5l4.25 2.52.75-1.23-3.5-2.07V8z"></path>
    </svg>
);

const CloseIcon = ({ className }: { className: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"></path>
    </svg>
);

const TrashIcon = ({ className }: { className: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"></path>
    </svg>
);

const SparklesIcon = ({ className }: { className: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.5a.75.75 0 0 1 .75.75V5a.75.75 0 0 1-1.5 0V3.25a.75.75 0 0 1 .75-.75ZM5.636 5.636a.75.75 0 0 1 1.06 0l1.061 1.06a.75.75 0 0 1-1.06 1.061L5.636 6.7A.75.75 0 0 1 5.636 5.636ZM2.5 12a.75.75 0 0 1 .75-.75H5a.75.75 0 0 1 0 1.5H3.25a.75.75 0 0 1-.75-.75ZM5.636 18.364a.75.75 0 0 1 0-1.06l1.06-1.061a.75.75 0 1 1 1.061 1.06L6.7 18.364a.75.75 0 0 1-1.06 0ZM12 21.5a.75.75 0 0 1-.75-.75V19a.75.75 0 0 1 1.5 0v1.75a.75.75 0 0 1-.75.75ZM17.243 7.757a.75.75 0 0 1 1.06-1.06l1.061 1.06a.75.75 0 1 1-1.06 1.061l-1.061-1.06ZM19 12a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75ZM18.364 18.364a.75.75 0 0 1-1.06 0l-1.061-1.06a.75.75 0 1 1 1.06-1.061l1.061 1.06a.75.75 0 0 1 0 1.06Z"></path>
    </svg>
);

// --- TYPES & CONSTANTS ---

interface HistoryItem {
  id: number;
  date: string;
  transcript: string;
}

const LANGUAGES = [
  { value: 'en-US', label: 'English (United States)' },
  { value: 'en-GB', label: 'English (United Kingdom)' },
  { value: 'es-ES', label: 'Español (España)' },
  { value: 'es-MX', label: 'Español (México)' },
  { value: 'fr-FR', label: 'Français (France)' },
  { value: 'de-DE', label: 'Deutsch (Deutschland)' },
  { value: 'it-IT', label: 'Italiano (Italia)' },
  { value: 'ja-JP', label: '日本語 (日本)' },
  { value: 'ko-KR', label: '한국어 (대한민국)' },
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'ru-RU', label: 'Русский (Россия)' },
  { value: 'zh-CN', label: '中文 (Mandarin, China)' },
  { value: 'hi-IN', label: 'हिन्दी (भारत)' },
  { value: 'ar-EG', label: 'العربية (مصر)' },
];

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  const [language, setLanguage] = useState('en-US');
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        return 'dark';
      }
    }
    return 'light';
  });
  
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryPanelOpen, setIsHistoryPanelOpen] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [formattingError, setFormattingError] = useState<string | null>(null);

  const {
    transcript,
    interimTranscript,
    isListening,
    isPaused,
    startListening,
    stopListening,
    pauseListening,
    resumeListening,
    hasRecognitionSupport,
    error,
  } = useSpeechRecognition({ lang: language });
  
  const [finalTranscript, setFinalTranscript] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const prevIsListening = useRef(false);

  // --- Effects ---

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('transcriptHistory');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to parse history from localStorage", e);
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
    }
  }, [theme]);

  useEffect(() => {
    if(transcript){
        setFinalTranscript(prev => prev ? `${prev} ${transcript}`.trim() : transcript.trim());
    }
  }, [transcript]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [finalTranscript, interimTranscript]);
  
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsHistoryPanelOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  
  // Effect to trigger auto-formatting when listening stops
  useEffect(() => {
    if (prevIsListening.current && !isListening && !isPaused && finalTranscript.trim()) {
      handleAutoFormat(finalTranscript);
    }
    prevIsListening.current = isListening;
  }, [isListening, isPaused]); // finalTranscript is intentionally omitted to only trigger on state change


  // --- Handlers ---
  
  const handleAutoFormat = async (textToFormat: string) => {
    setIsFormatting(true);
    setFormattingError(null);
    try {
      const prompt = `Please add appropriate punctuation, capitalization, and paragraph breaks to the following text to make it more readable. Do not add any extra commentary, headers, or introductory text. Just return the formatted text. Here is the text: "${textToFormat}"`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const formattedText = response.text.trim();
      setFinalTranscript(formattedText);

    } catch (e) {
      console.error("Error formatting transcript:", e);
      setFormattingError("Could not format transcript. Please try again.");
      // The original finalTranscript remains unchanged
    } finally {
      setIsFormatting(false);
    }
  };
  
  const handleSaveToHistory = () => {
    if (!finalTranscript.trim()) return;

    const newItem: HistoryItem = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      transcript: finalTranscript.trim(),
    };

    setHistory(prevHistory => {
        const updatedHistory = [newItem, ...prevHistory];
        try {
            localStorage.setItem('transcriptHistory', JSON.stringify(updatedHistory));
        } catch (e) {
            console.error("Failed to save history to localStorage", e);
        }
        return updatedHistory;
    });
  };

  const handleDeleteHistoryItem = (id: number) => {
    setHistory(prevHistory => {
        const updatedHistory = prevHistory.filter(item => item.id !== id);
        try {
            localStorage.setItem('transcriptHistory', JSON.stringify(updatedHistory));
        } catch (e) {
            console.error("Failed to update history in localStorage", e);
        }
        return updatedHistory;
    });
  };
  
  const handleLoadHistoryItem = (transcriptToLoad: string) => {
    stopListening();
    setFinalTranscript(transcriptToLoad);
    setIsHistoryPanelOpen(false);
  };

  const handleClear = () => {
    stopListening();
    setFinalTranscript('');
    setFormattingError(null);
  }

  const handleExport = () => {
    if (!finalTranscript) return;

    const blob = new Blob([finalTranscript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.download = `transcript-${timestamp}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isListening || isPaused) {
      stopListening();
    }
    setLanguage(e.target.value);
    setFinalTranscript('');
    setFormattingError(null);
  };

  const handleMainButtonClick = () => {
    setFormattingError(null);
    if (isListening) {
      pauseListening();
    } else if (isPaused) {
      resumeListening();
    } else {
      startListening();
    }
  };
  
  const handleThemeToggle = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const getMainButtonTitle = () => {
    if (isListening) return "Pause Listening";
    if (isPaused) return "Resume Listening";
    return "Start Listening";
  };
  
  // --- Render methods ---

  const renderStatus = () => {
    if (isFormatting) {
       return (
        <div className="flex items-center justify-center text-purple-600 dark:text-purple-400">
          <SparklesIcon className="w-5 h-5 mr-2 animate-pulse" />
          Formatting transcript...
        </div>
      );
    }
    if (formattingError) {
        return <div className="text-red-500 dark:text-red-400 text-center">{formattingError}</div>;
    }
    if (!hasRecognitionSupport) {
      return <div className="text-red-500 dark:text-red-400 text-center">Your browser does not support speech recognition. Please try Chrome or Edge.</div>;
    }
    if (error) {
        return <div className="text-red-500 dark:text-red-400 text-center">{error}</div>;
    }
    if (isListening) {
      return (
        <div className="flex items-center justify-center text-cyan-600 dark:text-cyan-400">
          <span className="relative flex h-3 w-3 mr-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-500 dark:bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-600 dark:bg-cyan-500"></span>
          </span>
          Listening...
        </div>
      );
    }
    if (isPaused) {
        return <div className="text-yellow-600 dark:text-yellow-400 text-center">Paused. Press the microphone to resume.</div>;
    }
    return <div className="text-gray-500 dark:text-gray-400 text-center">Press the microphone to start transcribing.</div>;
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 flex flex-col items-center justify-center p-4 font-sans transition-colors duration-300">
      <div className="w-full max-w-4xl flex flex-col items-center relative">
        <div className="absolute -top-2 right-0 flex items-center space-x-2">
            <button
                onClick={() => setIsHistoryPanelOpen(true)}
                className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                title="View History"
                aria-label="View transcript history"
            >
                <HistoryIcon className="w-6 h-6" />
            </button>
            <button
              onClick={handleThemeToggle}
              className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              title="Toggle Theme"
              aria-label="Toggle color theme"
            >
              {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
            </button>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-500">
          Live Transcriber
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6">Real-time speech-to-text conversion in your browser.</p>

        <div className="mb-6 w-full max-w-sm">
          <label htmlFor="language-select" className="sr-only">
            Language
          </label>
          <select
            id="language-select"
            value={language}
            onChange={handleLanguageChange}
            disabled={isListening || isPaused || isFormatting}
            className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-md rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Select transcription language"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        <div className="w-full h-[50vh] bg-gray-100 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 overflow-y-auto">
          <p className="text-lg md:text-xl leading-relaxed">
            {finalTranscript}
            <span className="text-gray-500 dark:text-gray-400">{interimTranscript}</span>
          </p>
          <div ref={transcriptEndRef} />
        </div>

        <div className="mt-8 mb-6 h-10 flex items-center justify-center">{renderStatus()}</div>

        <div className="flex items-center space-x-4">
          <button
            onClick={handleClear}
            disabled={(!finalTranscript && !interimTranscript && !isPaused) || isFormatting}
            className="flex items-center justify-center w-16 h-16 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-gray-400 dark:focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Clear Transcript"
          >
            <ClearIcon className="w-8 h-8"/>
          </button>
          
          <button
            onClick={handleSaveToHistory}
            disabled={!finalTranscript || isFormatting}
            className="flex items-center justify-center w-16 h-16 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-gray-400 dark:focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Save Transcript"
          >
            <SaveIcon className="w-8 h-8"/>
          </button>
        
          <button
            onClick={handleMainButtonClick}
            disabled={!hasRecognitionSupport || isFormatting}
            className={`flex items-center justify-center w-24 h-24 rounded-full transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900
              ${isListening 
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30 hover:bg-red-700 focus:ring-red-500' 
                : 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 focus:ring-blue-500'}
              disabled:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed`}
            title={getMainButtonTitle()}
          >
            {isListening ? <PauseIcon className="w-10 h-10"/> : <MicrophoneIcon className="w-12 h-12"/>}
          </button>

          <button
            onClick={handleExport}
            disabled={!finalTranscript || isFormatting}
            className="flex items-center justify-center w-16 h-16 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-gray-400 dark:focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Export Transcript"
          >
            <ExportIcon className="w-8 h-8" />
          </button>
        </div>
      </div>
      
      {/* History Panel */}
      <div className={`fixed inset-0 z-40 transition-opacity duration-300 ${isHistoryPanelOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsHistoryPanelOpen(false)}></div>
          <div className={`relative z-50 h-full w-full max-w-md bg-white dark:bg-gray-800 shadow-xl ml-auto flex flex-col transition-transform duration-300 ${isHistoryPanelOpen ? 'translate-x-0' : 'translate-x-full'}`}>
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-xl font-semibold">Transcript History</h2>
                  <button onClick={() => setIsHistoryPanelOpen(false)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Close history panel">
                      <CloseIcon className="w-6 h-6" />
                  </button>
              </div>
              <div className="flex-grow overflow-y-auto p-4">
                  {history.length > 0 ? (
                      <ul className="space-y-4">
                          {history.map(item => (
                              <li key={item.id} className="group p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors" onClick={() => handleLoadHistoryItem(item.transcript)}>
                                  <div className="flex justify-between items-start">
                                      <div>
                                          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{item.date}</p>
                                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate max-w-xs">{item.transcript}</p>
                                      </div>
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleDeleteHistoryItem(item.id); }}
                                        className="p-1.5 rounded-full text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/50 dark:hover:text-red-400 transition-opacity" 
                                        aria-label="Delete transcript"
                                        title="Delete Transcript"
                                      >
                                          <TrashIcon className="w-5 h-5" />
                                      </button>
                                  </div>
                              </li>
                          ))}
                      </ul>
                  ) : (
                      <div className="text-center text-gray-500 dark:text-gray-400 py-10">
                          <p>No saved transcripts yet.</p>
                          <p className="text-sm mt-2">Click the save icon after a transcription to keep it here.</p>
                      </div>
                  )}
              </div>
          </div>
      </div>
    </div>
  );
};

export default App;
