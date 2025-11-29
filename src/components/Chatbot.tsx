import { useEffect, useRef, useState } from 'react';
import { useChatbot, ChatMessage } from '../contexts/ChatbotContext';
import { useLanguage } from '../contexts/LanguageContext';
import { MessageCircle, Send, Mic, X, Globe, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Chatbot = () => {
  const {
    isOpen, toggleChatbot, messages, addMessage,
    isListening, setIsListening, isThinking, setIsThinking
  } = useChatbot();

  const { language, setLanguage } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // --- AUDIO LOGIC ---
  const playServerAudio = (base64Audio: string) => {
    if (audioPlayerRef.current) audioPlayerRef.current.pause();
    if (window.speechSynthesis) window.speechSynthesis.cancel();

    try {
      const audioSrc = `data:audio/mp3;base64,${base64Audio}`;
      const audio = new Audio(audioSrc);
      audioPlayerRef.current = audio;
      audio.play().catch(e => console.error("Audio play error:", e));
    } catch (err) {
      console.error("Audio error", err);
    }
  };

  const processResponse = (data: any) => {
    const botResponse = data.response_text;
    const botMessage: ChatMessage = {
      id: `bot-${Date.now()}`,
      type: 'bot',
      content: botResponse,
      timestamp: new Date()
    };
    addMessage(botMessage);

    if (data.audio_base64) {
      playServerAudio(data.audio_base64);
    }
  };

  // --- API CALLS ---
  const sendTextToBackend = async (text: string) => {
    setIsThinking(true);
    try {
      const response = await fetch(`http://localhost:5000/ice-breaker`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) throw new Error('Network error');
      const data = await response.json();
      processResponse(data);
    } catch (error) {
      console.error(error);
      addMessage({ id: `err-${Date.now()}`, type: 'bot', content: "Connection failed.", timestamp: new Date() });
    } finally {
      setIsThinking(false);
    }
  };

  const sendAudioToBackend = async (audioBlob: Blob) => {
    setIsThinking(true);
    const formData = new FormData();
    formData.append('audio', audioBlob, 'input.mp3');

    try {
      const response = await fetch('http://localhost:5000/ice-breaker', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Network error');
      const data = await response.json();
      processResponse(data);
    } catch (error) {
      console.error(error);
      addMessage({ id: `err-${Date.now()}`, type: 'bot', content: "Connection failed.", timestamp: new Date() });
    } finally {
      setIsThinking(false);
    }
  };

  // --- RECORDING ---
  const startListening = async () => {
    if (audioPlayerRef.current) audioPlayerRef.current.pause();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        sendAudioToBackend(audioBlob);
        audioChunksRef.current = [];
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsListening(true);
    } catch (error) {
      console.error("Mic error:", error);
    }
  };

  const stopListening = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setIsListening(false);
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleSend = () => {
    const text = inputRef.current?.value;
    if (text) {
      addMessage({ id: `user-${Date.now()}`, type: 'user', content: text, timestamp: new Date() });
      if (inputRef.current) inputRef.current.value = '';
      sendTextToBackend(text);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed bottom-24 right-4 w-96 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-800 rounded-lg shadow-2xl z-40 flex flex-col h-[500px] border border-slate-200 dark:border-slate-700"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-lg text-white">
              <h3 className="font-semibold flex items-center gap-2"><MessageCircle size={20} /> Sahay</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')} className="p-1 hover:bg-blue-500 rounded"><Globe size={18} /></button>
                <button onClick={toggleChatbot} className="p-1 hover:bg-blue-500 rounded"><X size={18} /></button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-900/50">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-4 py-2 rounded-lg ${msg.type === 'user' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 border dark:border-slate-700'}`}>
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              ))}

              {isThinking && (
                <div className="flex items-center gap-2 text-slate-500 text-xs p-2">
                  <Loader2 size={14} className="animate-spin" /> Sahay is thinking...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-b-lg">
              <div className="flex gap-2 mb-2">
                <input ref={inputRef} type="text" disabled={isThinking} placeholder="Type..." onKeyPress={(e) => e.key === 'Enter' && handleSend()} className="flex-1 px-3 py-2 border rounded-lg text-sm dark:bg-slate-700 disabled:opacity-50" />
                <button onClick={handleSend} disabled={isThinking} className="p-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"><Send size={18} /></button>
              </div>
              <button onClick={isListening ? stopListening : startListening} disabled={isThinking} className={`w-full py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 dark:bg-slate-700'}`}>
                <Mic size={16} /> {isListening ? 'Recording...' : 'Speak'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Chatbot Button */}
      {!isOpen && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="fixed bottom-6 right-6 z-40 flex flex-col items-center gap-2"
        >
          {/* Pulsing Ring Animation */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute inset-0 bg-blue-500 rounded-full"
          />

          {/* Main Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            animate={{
              y: [0, -10, 0],
            }}
            transition={{
              y: {
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }
            }}
            onClick={toggleChatbot}
            className="relative p-4 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-full shadow-2xl hover:shadow-blue-500/50 transition-shadow"
          >
            {/* Custom Logo - Bot Icon */}
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="relative z-10"
            >
              <path
                d="M12 2C10.9 2 10 2.9 10 4H14C14 2.9 13.1 2 12 2Z"
                fill="currentColor"
              />
              <path
                d="M18 8H6C4.9 8 4 8.9 4 10V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V10C20 8.9 19.1 8 18 8ZM9 16C8.45 16 8 15.55 8 15C8 14.45 8.45 14 9 14C9.55 14 10 14.45 10 15C10 15.55 9.55 16 9 16ZM15 16C14.45 16 14 15.55 14 15C14 14.45 14.45 14 15 14C15.55 14 16 14.45 16 15C16 15.55 15.55 16 15 16ZM16 12H8V11H16V12Z"
                fill="currentColor"
              />
              <circle cx="12" cy="4" r="1" fill="currentColor" />
            </svg>

            {/* Notification Dot */}
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="absolute top-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white"
            />
          </motion.button>

          {/* Label */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white dark:bg-slate-800 px-3 py-1.5 rounded-full shadow-lg border border-slate-200 dark:border-slate-700"
          >
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
              💬 Sahay
            </p>
          </motion.div>
        </motion.div>
      )}

      {/* Close Button when open */}
      {isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          onClick={toggleChatbot}
          className="fixed bottom-6 right-6 p-4 bg-red-500 text-white rounded-full shadow-2xl z-40 hover:bg-red-600 transition-colors"
        >
          <X size={24} />
        </motion.button>
      )}
    </>
  );
};
