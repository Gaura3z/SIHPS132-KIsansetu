import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Send,
  X,
  Sparkles,
  Bot,
  User,
  ArrowRight,
  Volume2,
  CheckCircle2,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { parseFarmerQuery, createProduceLot } from '../../services/api.js';
import { FarmerAssistantExtraction } from '../../types.js';

interface FarmerAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLotCreated?: (lotId: string) => void;
  onNavigateToRecommendations?: (crop: string) => void;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  extraction?: FarmerAssistantExtraction;
  actionAvailable?: boolean;
}

export const FarmerAssistantModal: React.FC<FarmerAssistantModalProps> = ({
  isOpen,
  onClose,
  onLotCreated,
  onNavigateToRecommendations,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: 'नमस्कार! मी किसानसेतू सहायक आहे. तुम्हाला कोणता शेतमाल विकायचा आहे? तुम्ही मराठी किंवा इंग्रजीमध्ये बोलू किंवा लिहू शकता.\n\nHello! I am KisanSetu Assistant. Tell me what produce you want to sell (e.g., "I have 50 quintals of onion in Nashik").',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [accumulatedState, setAccumulatedState] = useState<Partial<FarmerAssistantExtraction>>({});
  const [latestExtraction, setLatestExtraction] = useState<FarmerAssistantExtraction | null>(null);

  // Real Web Audio API state for microphone intensity waveform
  const [isRecording, setIsRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Clean up audio on unmount or close
  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, []);

  const startRecording = async () => {
    setMicError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMicError('Audio recording is not supported in this browser environment.');
        return;
      }

      // Request real microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      setIsRecording(true);
      drawWaveform();

      // Browser Speech Recognition if supported
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'mr-IN'; // Marathi / Indian English

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          handleSendMessage(transcript);
        };

        recognition.onerror = (e: any) => {
          console.warn('Speech recognition error:', e);
        };

        recognition.onend = () => {
          stopRecording();
        };

        recognition.start();
        recognitionRef.current = recognition;
      }
    } catch (err: any) {
      console.error('Microphone error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicError('Microphone permission denied by user. Please enable microphone permissions in browser.');
      } else {
        setMicError(`Microphone unavailable: ${err.message || 'Device error'}`);
      }
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setIsRecording(false);
  };

  // Real-time canvas drawing reflecting actual microphone frequency intensity (No Fake Waves)
  const drawWaveform = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 1.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        ctx.fillStyle = `rgb(16, 185, 129)`; // Emerald-500
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }
    };

    render();
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isProcessing) return;

    setInput('');
    stopRecording();

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const extraction = await parseFarmerQuery(text, accumulatedState);
      setLatestExtraction(extraction);

      const updatedContext = {
        crop: extraction.crop || accumulatedState.crop,
        quantityQuintals: extraction.quantityQuintals || accumulatedState.quantityQuintals,
        district: extraction.district || accumulatedState.district,
        timeWindowDays: extraction.timeWindowDays || accumulatedState.timeWindowDays,
        requiresStorage: extraction.requiresStorage ?? accumulatedState.requiresStorage,
      };
      setAccumulatedState(updatedContext);

      let replyText = '';
      if (extraction.isReadyForPipeline) {
        replyText = `उत्कृष्ट! सर्व माहिती प्राप्त झाली आहे:\n• शेतमाल: ${extraction.crop}\n• प्रमाण: ${extraction.quantityQuintals} क्विंटल\n• जिल्हा: ${extraction.district}\n• विक्री कालावधी: ${extraction.timeWindowDays} दिवस\n\nआता मी थेट बाजारभाव, खरेदीदार मागणी आणि निव्वळ नफा (Net Realisation) विश्लेषण लोड करत आहे.`;
      } else if (extraction.clarificationQuestion) {
        replyText = extraction.clarificationQuestion;
      } else {
        replyText = 'कृपया तुमचा शेतमाल आणि प्रमाण सांगा (उदा. ५० क्विंटल कांदा नाशिक).';
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        extraction,
        actionAvailable: extraction.isReadyForPipeline,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: 'bot',
          text: 'माफ करा, विनंतीवर प्रक्रिया करताना अडचण आली. कृपया पुन्हा प्रयत्न करा किंवा थेट खालील पर्याय वापरा.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateLotAndProceed = async () => {
    if (!latestExtraction || !latestExtraction.crop || !latestExtraction.quantityQuintals) return;

    try {
      const newLot = await createProduceLot({
        crop: latestExtraction.crop,
        quantityQuintals: latestExtraction.quantityQuintals,
        district: latestExtraction.district || 'Nashik',
        expectedPricePerQtl: 2350,
        variety: 'Red Onion (Gavran) FAQ',
        grade: 'Grade A',
      });

      if (onLotCreated) onLotCreated(newLot.id);
      if (onNavigateToRecommendations) onNavigateToRecommendations(newLot.crop);
      onClose();
    } catch (err) {
      console.error('Failed to create lot from assistant:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl flex flex-col h-[640px] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">शेतकरी मित्र • KisanSetu Assistant</h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Bilingual Marathi / English
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Powered by Gemini Intent Extraction & Deterministic Fallback
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-200/70 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/30">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-slate-800 text-white'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-700 text-white shadow-xs rounded-tr-xs'
                    : 'bg-white border border-slate-200 text-slate-800 shadow-xs rounded-tl-xs whitespace-pre-line'
                }`}
              >
                <p>{msg.text}</p>

                {msg.extraction && msg.extraction.isReadyForPipeline && (
                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-800 mb-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Deterministic Verification Complete
                    </div>
                    <p className="text-slate-600">
                      Ready to execute market comparison and matching against real Maharashtra APMC mandis and verified buyers.
                    </p>
                    <button
                      onClick={handleCreateLotAndProceed}
                      className="mt-2.5 w-full py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs text-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      View Net Realisation & Verified Buyers
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <span
                  className={`text-[10px] block mt-1 ${
                    msg.sender === 'user' ? 'text-emerald-200 text-right' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isProcessing && (
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-200 rounded-xl px-3 py-2 w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Gemini & Deterministic Engine analyzing parameters...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-6 py-2 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-slate-400 shrink-0 font-medium">उदा. / Quick:</span>
          <button
            onClick={() => handleSendMessage('माझ्याकडे ५० क्विंटल कांदा आहे, नाशिक मध्ये विकायचा आहे')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors"
          >
            🧅 ५० क्विंटल कांदा (नाशिक)
          </button>
          <button
            onClick={() => handleSendMessage('I have 40 quintals of soybean in Latur')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors"
          >
            🌱 40 Qtl Soybean (Latur)
          </button>
          <button
            onClick={() => handleSendMessage('कांदा साठवणूक करायची आहे, वखार भाडे किती?')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors"
          >
            🏢 साठवणूक चौकशी
          </button>
        </div>

        {/* Real Microphone Waveform Box if active */}
        {isRecording && (
          <div className="px-6 py-2 bg-emerald-50 border-t border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" />
              <span className="text-xs font-semibold text-emerald-900">
                Listening to microphone... Speak in Marathi or English
              </span>
            </div>
            {/* Real Audio Intensity Canvas */}
            <canvas ref={canvasRef} width="160" height="28" className="rounded bg-emerald-100/60" />
          </div>
        )}

        {micError && (
          <div className="px-6 py-2 bg-amber-50 border-t border-amber-200 text-amber-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{micError}</span>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center gap-2">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              isRecording
                ? 'bg-rose-600 text-white ring-4 ring-rose-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
            title={isRecording ? 'Stop Recording' : 'Voice Input (Marathi / English)'}
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type your crop and quantity (उदा. माझ्याकडे २० क्विंटल टोमॅटो आहेत)..."
            className="flex-1 bg-slate-100/80 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600/30 focus:bg-white transition-all text-slate-900"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={!input.trim() || isProcessing}
            className="w-10 h-10 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white flex items-center justify-center transition-colors shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
