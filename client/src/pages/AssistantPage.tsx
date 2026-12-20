import { useState, useRef, useEffect } from 'react';
import {
  Copy,
  Mic,
  Send,
  Trash2,
  Volume2,
  AlertTriangle,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { SaathiLogoMark } from '../components/brand/SaathiLogo';
import { Badge, Button, Card, Input } from '../components/ui/primitives';
import { api, getErrorMessage } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isEmergency?: boolean;
  isDemoMode?: boolean;
}

const SUGGESTED_PROMPTS = [
  'What could be causing my mild headache and fatigue?',
  'Explain how to read a medicine label safely.',
  'How can I find government hospitals near me?',
  'Help me plan a balanced Indian vegetarian dinner.',
];

export function AssistantPage() {
  const { language } = useLanguage();
  const { notify } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! I am Saathi AI Assistant, your multilingual healthcare companion. Ask me about symptoms, medicine safety, nutrition, or public healthcare services in English, తెలుగు, or हिन्दी.',
    },
  ]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content || loading) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: content,
        language,
        conversationId: conversationId || undefined,
      });
      if (data.data.conversationId) setConversationId(data.data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.data.reply,
          isEmergency: data.data.isEmergency,
          isDemoMode: data.data.isDemoMode,
        },
      ]);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'Sorry, I could not complete that request right now. Please try again in a moment.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SpeechRec) {
      notify('Voice input is not supported in this browser.', 'info');
      return;
    }
    const recognition = new SpeechRec() as {
      lang: string;
      start: () => void;
      onresult: (e: { results: Array<Array<{ transcript: string }>> }) => void;
    };
    recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript;
      if (transcript) setInput(transcript);
    };
    recognition.start();
    notify('Listening... speak your question.', 'info');
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      notify('Text-to-speech is not supported in this browser.', 'info');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[*`#]/g, ''));
    utter.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  return (
    <AppLayout
      title="Saathi AI Assistant"
      subtitle="Multilingual healthcare guidance in English, తెలుగు & हिन्दी"
    >
      <Card className="flex flex-col h-[calc(100vh-11rem)] min-h-[520px] overflow-hidden">
        {/* Chat Header */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-white to-mint/25">
          <div className="flex items-center gap-3">
            <SaathiLogoMark size={32} />
            <div>
              <p className="font-display font-bold text-sm text-navy">Saathi Companion</p>
              <p className="text-[11px] text-teal-700 font-medium">Educational guidance • Emergency-aware</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMessages([messages[0]]);
              setConversationId(null);
            }}
          >
            <Trash2 className="w-4 h-4" /> Clear
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-softwhite/60">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-soft ${
                  msg.role === 'user'
                    ? 'bg-navy text-white rounded-br-md'
                    : msg.isEmergency
                    ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-md'
                    : 'bg-white border border-slate-100 text-navy rounded-bl-md'
                }`}
              >
                {msg.isEmergency && (
                  <p className="flex items-center gap-1.5 font-bold text-rose-700 mb-1 text-xs">
                    <AlertTriangle className="w-4 h-4" /> Emergency Safety Alert
                  </p>
                )}
                <div className="whitespace-pre-wrap">{msg.content}</div>
                {msg.role === 'assistant' && msg.id !== 'welcome' && (
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(msg.content);
                          notify('Copied to clipboard.', 'success');
                        }}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                        aria-label="Copy response"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => speakText(msg.content)}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                        aria-label="Read aloud"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {msg.isDemoMode && <Badge variant="amber">Demo Fallback</Badge>}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <SaathiAIProcessing
                isLoading
                variant="chat"
                message="Saathi is thinking about your question..."
              />
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested prompts */}
        {messages.length <= 2 && (
          <div className="px-4 py-2.5 border-t border-slate-100 bg-white flex flex-wrap gap-2">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-mint/45 text-teal-900 hover:bg-mint transition"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3 sm:p-4 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <Button type="button" variant="outline" size="md" onClick={handleVoiceInput} aria-label="Voice input">
            <Mic className="w-4 h-4 text-teal-600" />
          </Button>
          <Input
            placeholder="Ask Saathi AI in English, తెలుగు, or हिन्दी..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <Button type="submit" variant="gradient" size="md" disabled={loading || !input.trim()}>
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </Card>
    </AppLayout>
  );
}
