import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Loader2, Sparkles, MessageSquare } from 'lucide-react';
import {
  ChatMessage,
  suggestedQuestions,
  generateResponse,
  createMessage,
  getTypingDelay,
} from '@/utils/chat-responses';

interface RecertificationAssistantProps {
  householdName?: string;
  isOpen: boolean;
  onClose: () => void;
}

// Trigger button component to be placed in header
export const RecertificationAssistantTrigger = ({ onClick }: { onClick: () => void }) => {
  return (
    <button
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded border border-border hover:bg-muted"
      title="Open Recertification Assistant"
    >
      <MessageSquare className="h-4 w-4 text-primary" />
    </button>
  );
};

const RecertificationAssistant = ({
  householdName = 'Garcia',
  isOpen,
  onClose
}: RecertificationAssistantProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage = createMessage('user', text);
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response delay
    const response = generateResponse(text);
    const delay = getTypingDelay(response.length);

    await new Promise(resolve => setTimeout(resolve, delay));

    // Add assistant response
    const assistantMessage = createMessage('assistant', response);
    setMessages(prev => [...prev, assistantMessage]);
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  const handleSuggestedQuestion = (questionText: string) => {
    handleSendMessage(questionText);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 transition-opacity"
          style={{ zIndex: 999 }}
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <div
        className={`fixed right-0 top-0 h-full w-[400px] transform bg-card shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ zIndex: 1000 }}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-violet-600 to-purple-700 px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Section 8 PBRA Assistant</h3>
                <p className="text-xs text-white/80">Ask about {householdName} household — TTP, HAP, EIV, TRACS</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/20 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                {/* Welcome message */}
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-purple-700">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                  <div className="rounded-lg rounded-tl-none bg-muted p-3">
                    <p className="text-sm text-foreground">
                      Hi! I can help with the {householdName} household Section 8 PBRA certification — including TTP/HAP calculations, EIV discrepancies, TRACS status, and HUD form details.
                    </p>
                  </div>
                </div>

                {/* Suggested questions */}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Suggested questions:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedQuestions.map((q) => (
                      <button
                        key={q.id}
                        onClick={() => handleSuggestedQuestion(q.text)}
                        className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-foreground transition-colors hover:border-primary hover:bg-primary/5"
                      >
                        {q.text}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-purple-700">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.role === 'user'
                          ? 'rounded-tr-none bg-primary text-primary-foreground'
                          : 'rounded-tl-none bg-muted'
                      }`}
                    >
                      <div
                        className={`text-sm ${message.role === 'user' ? '' : 'prose prose-sm max-w-none dark:prose-invert'}`}
                        dangerouslySetInnerHTML={{
                          __html: message.role === 'assistant'
                            ? formatMarkdown(message.content)
                            : message.content,
                        }}
                      />
                    </div>
                  </div>
                ))}

                {/* Typing indicator */}
                {isTyping && (
                  <div className="flex gap-3">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-purple-700">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="rounded-lg rounded-tl-none bg-muted p-3">
                      <div className="flex items-center gap-1">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input area */}
          <div className="border-t border-border p-4">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a question..."
                disabled={isTyping}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
              />
              <button
                onClick={() => handleSendMessage(inputValue)}
                disabled={!inputValue.trim() || isTyping}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Simple markdown formatter for assistant responses
function formatMarkdown(text: string): string {
  return text
    // Bold text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Line breaks
    .replace(/\n/g, '<br />')
    // Tables (basic support)
    .replace(/\|(.+)\|/g, (match) => {
      const cells = match.split('|').filter(c => c.trim());
      if (cells.length === 0) return match;
      const isHeader = cells.some(c => c.includes('---'));
      if (isHeader) return '';
      return `<div class="flex gap-4 text-xs my-1">${cells.map(c => `<span class="flex-1">${c.trim()}</span>`).join('')}</div>`;
    });
}

export default RecertificationAssistant;
