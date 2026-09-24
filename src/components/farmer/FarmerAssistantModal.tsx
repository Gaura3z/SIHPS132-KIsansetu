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
  TrendingUp,
  Scale,
  PackageCheck,
  FileCheck2,
  Warehouse,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Compass,
  ArrowUp,
} from 'lucide-react';
import { parseFarmerQuery, createProduceLot } from '../../services/api.js';
import { FarmerAssistantExtraction } from '../../types.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';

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
  navigationTarget?: {
    tabId: string;
    label: string;
  };
}

export const FarmerAssistantModal: React.FC<FarmerAssistantModalProps> = ({
  isOpen,
  onClose,
  onLotCreated,
  onNavigateToRecommendations,
}) => {
  const { setActiveTab } = useAuth();
  const { language } = useLanguage();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text:
        language === 'mr'
          ? 'नमस्कार! मी तुमचा किसानसेतू मार्गदर्शक आहे.\n\nतुम्हाला शेतमाल विकायचा आहे, बाजारभाव तपासायचे आहेत, की नफा मोजायचा आहे? खालील पायऱ्या पहा किंवा थेट बोला किंवा लिहा.'
          : 'Hello! I am your KisanSetu Guide & Assistant.\n\nWhether you want to check live mandi rates, calculate take-home profits, or connect with verified buyers, I can guide you to the right step immediately. Ask a question or speak below!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [accumulatedState, setAccumulatedState] = useState<Partial<FarmerAssistantExtraction>>({});
  const [latestExtraction, setLatestExtraction] = useState<FarmerAssistantExtraction | null>(null);

  // Audio Recording & Dynamic Waveform Animation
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

  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, []);

  const startRecording = async () => {
    setMicError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMicError('Audio recording is not supported in this browser.');
        return;
      }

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

      // Native SpeechRecognition
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = language === 'mr' ? 'mr-IN' : 'en-IN';

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          handleSendMessage(transcript);
        };

        recognition.onerror = (e: any) => {
          console.warn('Speech recognition warning:', e);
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
        setMicError('Microphone permission was denied. Please allow microphone access in browser.');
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

  // Dynamic Multi-Bar Waveform Canvas (Glow visualizer)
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

      const numBars = 20;
      const barWidth = 4;
      const gap = (canvas.width - numBars * barWidth) / (numBars - 1);

      for (let i = 0; i < numBars; i++) {
        const dataIndex = Math.floor((i / numBars) * bufferLength);
        const val = dataArray[dataIndex] || 0;
        const normalized = Math.max(0.15, val / 255);
        const barHeight = normalized * (canvas.height - 4);
        const x = i * (barWidth + gap);
        const y = (canvas.height - barHeight) / 2;

        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        gradient.addColorStop(0, '#10b981'); // Emerald
        gradient.addColorStop(0.5, '#34d399');
        gradient.addColorStop(1, '#06b6d4'); // Cyan

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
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
      const lower = text.toLowerCase();
      let navigationTarget: { tabId: string; label: string } | undefined = undefined;
      let replyText = '';

      // Direct intent mapping for fast guidance without unnecessary friction
      if (lower.includes('rate') || lower.includes('bhav') || lower.includes('भाव') || lower.includes('mandi') || lower.includes('बाजारभाव') || lower.includes('apmc') || lower.includes('market')) {
        replyText =
          language === 'mr'
            ? 'पायरी १: महाराष्ट्रभरातील थेट APMC बाजारभाव, शासकीय हमीभाव (MSP) व पावसाचा अंदाज पाहण्यासाठी "बाजारभाव" पृष्ठावर जा.'
            : 'Step 1: Check live Agmarknet APMC mandi prices, statutory MSP benchmarks, and rain alerts on the Market Rates page.';
        navigationTarget = { tabId: 'market', label: language === 'mr' ? 'बाजारभाव पहा' : 'Go to Market Rates' };
      } else if (lower.includes('profit') || lower.includes('nafa') || lower.includes('नफा') || lower.includes('realis') || lower.includes('cut') || lower.includes('खर्च') || lower.includes('बँक')) {
        replyText =
          language === 'mr'
            ? 'पायरी २: वाहतूक, सेस व हमाली वजा जाता प्रत्यक्षात बँक खात्यात किती रक्कम जमा होईल हे तपासण्यासाठी "निव्वळ नफा तुलना" वापरा.'
            : 'Step 2: We calculate your in-pocket bank payout after deducting freight, cess, and handling on the Net Profit Comparison page.';
        navigationTarget = { tabId: 'net-realisation', label: language === 'mr' ? 'निव्वळ नफा मोजा' : 'Compare Real Profits' };
      } else if (lower.includes('lot') || lower.includes('sell') || lower.includes('vikaycha') || lower.includes('विकायचा') || lower.includes('buyer') || lower.includes('खरेदीदार') || lower.includes('माल')) {
        replyText =
          language === 'mr'
            ? 'पायरी ३: तुमचा शेतमाल जोडा आणि १००% एस्क्रो हमी देणाऱ्या पडताळणीकृत खरेदीदारांच्या थेट मागण्या व ऑफर्स तपासा.'
            : 'Step 3: Declare your produce lot and match directly with 100% escrow-verified corporate buyers and processors.';
        navigationTarget = { tabId: 'lots', label: language === 'mr' ? 'शेतमाल व खरेदीदार' : 'View Produce & Buyers' };
      } else if (lower.includes('deal') || lower.includes('sauda') || lower.includes('सौदा') || lower.includes('gadi') || lower.includes('गाडी') || lower.includes('truck') || lower.includes('payment') || lower.includes('पैसे')) {
        replyText =
          language === 'mr'
            ? 'पायरी ४: सौदा पक्का करा, जीपीएस ट्रॅकिंगसह वाहतूक जोडा आणि थेट बँक खात्यात १००% सुरक्षित पेमेंट मिळवा.'
            : 'Step 4: Lock digital contracts, track GPS transport dispatch, and receive instant 100% escrow bank transfer upon delivery.';
        navigationTarget = { tabId: 'deals', label: language === 'mr' ? 'सौदा व पेमेंट ट्रॅक करा' : 'Track Deals & Payment' };
      } else if (lower.includes('storage') || lower.includes('warehouse') || lower.includes('godown') || lower.includes('साठवणूक') || lower.includes('वखार') || lower.includes('कर्ज') || lower.includes('loan')) {
        replyText =
          language === 'mr'
            ? 'शास्त्रीय वखार (MSWC): शेतमाल ४५ ते ९० दिवस सुरक्षित साठवून पुढील हंगामातील भाववाढ (+२०%) मिळवा आणि e-NWR पावतीवर ७०% तात्काळ कर्ज मिळवा.'
            : 'Scientific Warehousing: Store produce in accredited MSWC hubs for 45-90 days for seasonal price recovery (+20%) and get instant 70% pledge loans.';
        navigationTarget = { tabId: 'storage', label: language === 'mr' ? 'वखार व साठवणूक पहा' : 'Check Warehouses' };
      } else {
        // Fallback to extraction service if user specifies produce parameters
        const extraction = await parseFarmerQuery(text, accumulatedState);
        setLatestExtraction(extraction);

        if (extraction.crop || extraction.quantityQuintals) {
          replyText =
            language === 'mr'
              ? `उत्कृष्ट! ${extraction.crop || 'शेतमाल'} ${extraction.quantityQuintals ? `(${extraction.quantityQuintals} क्विंटल)` : ''} साठी मी थेट बाजारभाव आणि खरेदीदार शोधले आहेत. खालील बटनावर क्लिक करा.`
              : `Found options for ${extraction.crop || 'your produce'} ${extraction.quantityQuintals ? `(${extraction.quantityQuintals} Qtl)` : ''}! Click below to compare real take-home profits.`;
          navigationTarget = { tabId: 'net-realisation', label: language === 'mr' ? 'नफा व खरेदीदार पहा' : 'View Real Profits' };
        } else {
          replyText =
            language === 'mr'
              ? 'किसानसेतूवर ४ सोप्या पायऱ्या आहेत: १. बाजारभाव, २. प्रत्यक्ष नफा तुलना, ३. शेतमाल व खरेदीदार, आणि ४. सौदा व बँक पेमेंट. तुम्हाला कोणत्या पायरीवर जायचे आहे?'
              : 'KisanSetu has 4 simple steps: 1. Market Rates, 2. Net Take-Home Pay, 3. Produce & Buyers, and 4. Deals & Payment. Where would you like to go?';
        }
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        navigationTarget,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: 'bot',
          text:
            language === 'mr'
              ? 'माफ करा, विनंती समजण्यास अडचण आली. कृपया खालील थेट पर्यायांवर क्लिक करा.'
              : 'I could not process that request. You can use the quick navigation buttons below.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNavigateToTab = (tabId: string) => {
    setActiveTab(tabId);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-xl flex flex-col h-[600px] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base font-serif">
                  {language === 'mr' ? 'शेतकरी मार्गदर्शक' : 'KisanSetu Guide & Assistant'}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {language === 'mr' ? 'मराठी / इंग्रजी' : 'Voice & Chat'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {language === 'mr' ? 'कोणत्या पानावर काय मिळते व कसे वापरावे ते विचारा' : 'Short guidance on what each step helps you do'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick 4-Step Navigation Shortcut Bar */}
        <div className="px-4 py-2.5 bg-emerald-950 text-white flex items-center gap-2 overflow-x-auto text-[11px]">
          <span className="text-emerald-300 font-bold shrink-0 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5" />
            {language === 'mr' ? 'थेट जा:' : 'Jump to:'}
          </span>
          <button
            onClick={() => handleNavigateToTab('market')}
            className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer font-medium"
          >
            <TrendingUp className="w-3 h-3 text-emerald-400" />
            <span>१. बाजारभाव</span>
          </button>
          <button
            onClick={() => handleNavigateToTab('net-realisation')}
            className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer font-medium"
          >
            <Scale className="w-3 h-3 text-emerald-400" />
            <span>२. निव्वळ नफा</span>
          </button>
          <button
            onClick={() => handleNavigateToTab('lots')}
            className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer font-medium"
          >
            <PackageCheck className="w-3 h-3 text-emerald-400" />
            <span>३. शेतमाल व खरेदीदार</span>
          </button>
          <button
            onClick={() => handleNavigateToTab('deals')}
            className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer font-medium"
          >
            <FileCheck2 className="w-3 h-3 text-emerald-400" />
            <span>४. सौदा व पेमेंट</span>
          </button>
          <button
            onClick={() => handleNavigateToTab('storage')}
            className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer font-medium"
          >
            <Warehouse className="w-3 h-3 text-emerald-400" />
            <span>वखार (Storage)</span>
          </button>
        </div>

        {/* Chat Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-slate-800 text-white'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-emerald-700 text-white rounded-tr-xs'
                    : 'bg-white border border-slate-200 text-slate-800 shadow-2xs rounded-tl-xs whitespace-pre-line'
                }`}
              >
                <p>{msg.text}</p>

                {/* Direct Action Button to navigate */}
                {msg.navigationTarget && (
                  <button
                    onClick={() => handleNavigateToTab(msg.navigationTarget!.tabId)}
                    className="mt-2.5 w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs text-xs cursor-pointer"
                  >
                    <span>{msg.navigationTarget.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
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
              <span>{language === 'mr' ? 'उत्तर तयार करत आहे...' : 'Analyzing guidance...'}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Query Suggestion Pills */}
        <div className="px-4 py-1.5 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-slate-400 shrink-0 font-medium text-[11px]">उदा:</span>
          <button
            onClick={() => handleSendMessage(language === 'mr' ? 'कांद्याचा आजचा बाजारभाव काय आहे?' : 'What is onion price today?')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors text-[11px] cursor-pointer"
          >
            🧅 {language === 'mr' ? 'कांदा बाजारभाव' : 'Onion Rates'}
          </button>
          <button
            onClick={() => handleSendMessage(language === 'mr' ? 'प्रत्यक्ष हातात किती नफा येईल?' : 'How to compare net take-home profits?')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors text-[11px] cursor-pointer"
          >
            ⚖️ {language === 'mr' ? 'खरे नफा विश्लेषण' : 'Real Bank Payout'}
          </button>
          <button
            onClick={() => handleSendMessage(language === 'mr' ? 'सोयाबीनसाठी थेट खरेदीदार कोण आहेत?' : 'Show direct buyers for soybean')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors text-[11px] cursor-pointer"
          >
            🌱 {language === 'mr' ? 'सोयाबीन खरेदीदार' : 'Soybean Buyers'}
          </button>
          <button
            onClick={() => handleSendMessage(language === 'mr' ? 'वखार साठवणूक भाडे किती आहे?' : 'What are warehouse storage charges?')}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition-colors text-[11px] cursor-pointer"
          >
            🏢 {language === 'mr' ? 'वखार भाडे' : 'Warehouse Rent'}
          </button>
        </div>

        {/* Vibrant Animated Audio Waveform Bar (When recording) */}
        {isRecording && (
          <div className="px-4 py-2.5 bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 border-t border-emerald-500/30 flex items-center justify-between animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
              <span className="text-xs font-bold text-emerald-300">
                {language === 'mr' ? 'ऐकत आहे... मराठी किंवा इंग्रजीत बोला' : 'Listening... Speak in Marathi or English'}
              </span>
            </div>

            {/* Glowing Soundwave Canvas */}
            <canvas ref={canvasRef} width="160" height="30" className="rounded-lg bg-black/40 px-1" />
          </div>
        )}

        {micError && (
          <div className="px-4 py-1.5 bg-amber-50 border-t border-amber-200 text-amber-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{micError}</span>
          </div>
        )}

        {/* Input Bar / Image 1 Voice Visualizer */}
        <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
          {isRecording ? (
            <div className="flex items-center justify-between w-full h-14 px-4 py-2 bg-slate-900 border border-indigo-500/40 rounded-2xl shadow-xl shadow-indigo-950/50">
              {/* Waveform Canvas */}
              <div className="flex items-center gap-1.5 flex-1 overflow-hidden justify-center px-2">
                <span className="w-1 h-1 rounded-full bg-slate-700/50" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-900/80" />
                <span className="w-2 h-2 rounded-full bg-indigo-500/80" />
                <canvas ref={canvasRef} width="180" height="28" className="bg-transparent" />
                <span className="w-2 h-2 rounded-full bg-indigo-500/80" />
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-900/80" />
                <span className="w-1 h-1 rounded-full bg-slate-700/50" />
              </div>

              {/* Stop & Send Buttons matching Image 1 */}
              <div className="flex items-center gap-2 shrink-0 ml-2">
                <button
                  type="button"
                  onClick={stopRecording}
                  title="Stop recording"
                  className="w-8 h-8 rounded-full bg-slate-700/90 hover:bg-slate-600 flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <span className="w-2.5 h-2.5 bg-white rounded-xs" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const query = input.trim();
                    stopRecording();
                    if (query) handleSendMessage(query);
                  }}
                  title="Send"
                  className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition-all cursor-pointer shadow-md shadow-blue-500/40 active:scale-95"
                >
                  <ArrowUp className="w-4 h-4 text-white stroke-[2.5]" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                onClick={startRecording}
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200"
                title={language === 'mr' ? 'आवाजाने बोला' : 'Voice Input'}
              >
                <Mic className="w-5 h-5 text-emerald-700" />
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={
                  language === 'mr'
                    ? 'काहीही विचारा (उदा. कांदा कुठे विकू, प्रत्यक्ष नफा कसा मोजू)...'
                    : 'Ask anything (e.g. how to check prices, where to sell)...'
                }
                className="flex-1 bg-slate-100/90 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600/30 focus:bg-white text-slate-900"
              />

              <button
                onClick={() => handleSendMessage()}
                disabled={!input.trim() || isProcessing}
                className="w-10 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
