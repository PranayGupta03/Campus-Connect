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

      <motion.button whileHover={{ scale: 1.05 }} onClick={toggleChatbot} className="fixed bottom-4 right-4 p-4 bg-blue-600 text-white rounded-full shadow-xl z-40">
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </motion.button>
    </>
  );
};
