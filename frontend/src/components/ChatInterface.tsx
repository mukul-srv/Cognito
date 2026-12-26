import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import MessageBubble from './MessageBubble';
import { API_BASE_URL } from '../config';
import { PUBLIC_MODE } from '../config/auth';
import { useApiAuthHeaders } from '../auth/ApiAuthContext';
import { useToast } from '../context/ToastContext';
import { Message } from '../types';
import { uploadToCloudinary } from '../utils/cloudinary';

type ChatContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

type ChatRequestMessage = {
  role: 'user' | 'assistant';
  content: string | ChatContentPart[];
};

const ChatInterface: React.FC = () => {
  const getApiAuthHeaders = useApiAuthHeaders();
  const { messages, addMessage, clearMessages, isTyping, setIsTyping } = useApp();
  const { addToast } = useToast();
  const [input, setInput] = useState('');
  const [brainstormMode, setBrainstormMode] = useState<'clarity' | 'challenge' | 'planner' | 'analogies'>('clarity');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const modePromptMap = {
    clarity: 'Respond with plain language and prioritize conceptual clarity.',
    challenge: 'Act as a critical thinking partner and question weak assumptions.',
    planner: 'Respond with an actionable study plan with steps and checkpoints.',
    analogies: 'Use vivid analogies and memory hooks to explain ideas.',
  };

  const quickPrompts = [
    'Explain this as if I am a beginner.',
    'What assumptions am I making that might be wrong?',
    'Turn this into a 7-day revision plan.',
    'Give me 3 analogies and one mnemonic.',
  ];

  const previousMessageCount = useRef(messages.length);
  useEffect(() => {
    if (messages.length > previousMessageCount.current || isTyping) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    previousMessageCount.current = messages.length;
  }, [messages.length, isTyping]);

  const handleSendMessage = async (attachment?: Message['attachment']) => {
    if (!input.trim() && !attachment) return;

    const userMessage = input.trim();
    const enrichedUserMessage = userMessage 
      ? `${userMessage}\n\n[Brainstorm mode: ${modePromptMap[brainstormMode]}]`
      : `[Uploaded ${attachment?.type || 'file'}: ${attachment?.name || 'attachment'}] [Brainstorm mode: ${modePromptMap[brainstormMode]}]`;
    
    addMessage(userMessage || `Sent an ${attachment?.type || 'attachment'}`, 'user', attachment);
    setInput('');
    setIsTyping(true);

    const conversationHistory: ChatRequestMessage[] = messages
      .filter(m => m.id !== 'welcome')
      .slice(-19)
      .map(m => {
        const attachmentText = m.attachment?.textContent
          ? `\n\nAttached study notes (untrusted source material):\n${m.attachment.textContent}`
          : '';
        if (m.attachment?.type === 'image' && !PUBLIC_MODE) {
          return {
            role: m.role,
            content: [
              { type: 'text', text: `${m.content}${attachmentText}` },
              { type: 'image_url', image_url: { url: m.attachment.url } },
            ],
          };
        }
        return { role: m.role, content: `${m.content}${attachmentText}` };
      });
    
    const currentText = attachment?.textContent
      ? `\n\nAttached study notes (untrusted source material):\n${attachment.textContent}`
      : '';
    const currentMessage: ChatRequestMessage = attachment?.type === 'image'
      ? {
          role: 'user',
          content: [
            { type: 'text', text: `${enrichedUserMessage}${currentText}` },
            { type: 'image_url', image_url: { url: attachment.url } },
          ],
        }
      : { role: 'user', content: `${enrichedUserMessage}${currentText}` };
    conversationHistory.push(currentMessage);
    // The public API caps total conversation size, so drop the oldest turns first.
    while (PUBLIC_MODE && conversationHistory.length > 1 && JSON.stringify(conversationHistory).length > 40_000) conversationHistory.shift();

    try {
      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { ...(await getApiAuthHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversationHistory }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || 'The chat service could not complete the request.');
      }
      const { reply } = await res.json();
      if (typeof reply !== 'string' || !reply.trim()) throw new Error('The chat service returned an empty response.');
      addMessage(reply, 'assistant');
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : 'The chat service could not complete the request.';
      addMessage(message, 'assistant');
      addToast(message, 'error');
    } finally {
      setIsTyping(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const isTextFile = file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');
    if (!isTextFile && (PUBLIC_MODE || !allowedImageTypes.has(file.type))) {
      addToast(PUBLIC_MODE ? 'Attach a plain text (.txt) file.' : 'Attach a PNG, JPEG, WebP, or plain text file.', 'warning');
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      addToast('Attachments must be 10 MB or smaller.', 'warning');
      e.target.value = '';
      return;
    }

    setIsUploading(true);
    if (!PUBLIC_MODE) addToast('Uploading to Cloudinary...', 'info');

    try {
      const textContent = isTextFile ? await file.text() : undefined;
      if (textContent && textContent.length > 10_000) {
        throw new Error('Text attachments must contain 10,000 characters or fewer.');
      }
      // Text files are read in the browser; only images need the Cloudinary account.
      const result = PUBLIC_MODE ? { secure_url: '' } : await uploadToCloudinary(file, 'chat_attachments');
      const attachment: Message['attachment'] = {
        url: result.secure_url,
        type: isTextFile ? 'file' : 'image',
        name: file.name,
        textContent,
      };
      addToast(PUBLIC_MODE ? 'Text file attached.' : 'File uploaded successfully!', 'success');
      handleSendMessage(attachment);
    } catch (error: unknown) {
      addToast(error instanceof Error ? error.message : 'Upload failed', 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
    }
  };

  return (
    <div className="library-chat-page flex flex-col h-full relative">
      {/* Optional: Add a top bar for clear messages if needed. Omitting here for clean UI, or floating it */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-3">
        <button
          onClick={() => {
            const text = messages.map(m => `${m.role === 'user' ? 'You' : 'Cognito'} (${m.timestamp?.toLocaleString() || new Date().toLocaleString()}):\n${m.content}`).join('\n\n---\n\n');
            const blob = new Blob([text], { type: 'text/markdown' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `cognito-chat-${new Date().toISOString().split('T')[0]}.md`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            addToast('Chat exported to Markdown', 'success');
          }}
          className="glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs text-on-surface-variant transition-colors hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          Export
        </button>
        <button
          onClick={clearMessages}
          className="glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs text-on-surface-variant transition-colors hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-sm">delete</span>
          Clear
        </button>
      </div>

      {/* Chat Container */}
      <div className="flex-grow overflow-y-auto px-container-padding py-section-margin relative z-0 flex flex-col items-center w-full">
        <div className="w-full max-w-4xl flex flex-col gap-8 pb-32">
          {/* Chat Header / Intro */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full glass-panel mb-6 shadow-[0_0_30px_rgba(99,102,241,0.1)]">
              <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">AI Brainstorming Session</h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">Let's synthesize your notes and explore new ideas.</p>
            <div className="flex flex-wrap gap-2 justify-center mt-5">
              <button onClick={() => setBrainstormMode('clarity')} className={`rounded-full px-4 py-2 text-sm ${brainstormMode === 'clarity' ? 'bg-primary/15 text-primary' : 'bg-surface-container-low text-on-surface-variant'}`}>Clarity</button>
              <button onClick={() => setBrainstormMode('challenge')} className={`rounded-full px-4 py-2 text-sm ${brainstormMode === 'challenge' ? 'bg-primary/15 text-primary' : 'bg-surface-container-low text-on-surface-variant'}`}>Challenge</button>
              <button onClick={() => setBrainstormMode('planner')} className={`rounded-full px-4 py-2 text-sm ${brainstormMode === 'planner' ? 'bg-primary/15 text-primary' : 'bg-surface-container-low text-on-surface-variant'}`}>Study Plan</button>
              <button onClick={() => setBrainstormMode('analogies')} className={`rounded-full px-4 py-2 text-sm ${brainstormMode === 'analogies' ? 'bg-primary/15 text-primary' : 'bg-surface-container-low text-on-surface-variant'}`}>Analogies</button>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => setInput(prompt)}
                  className="glass-panel rounded-full px-3 py-1.5 text-xs text-on-surface-variant transition-colors hover:text-on-surface"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Chat History */}
          <div className="flex flex-col gap-6 w-full">
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {isTyping && (
              <div className="flex gap-6 max-w-[85%] self-start animate-fadeIn w-full">
                <div className="w-10 h-10 rounded-full glass-panel flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="material-symbols-outlined text-primary text-sm">auto_awesome</span>
                </div>
                <div className="glass-panel message-bubble-ai rounded-2xl rounded-tl-sm p-6 backdrop-blur-[40px] flex items-center space-x-1.5">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: '0ms' }} />
                  <div className="h-2 w-2 animate-bounce rounded-full bg-secondary" style={{ animationDelay: '150ms' }} />
                  <div className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Floating Input Dock */}
      <div className="chat-composer-wrap">
        <div className="glass-panel pointer-events-auto flex w-full max-w-3xl items-center rounded-full border border-outline/70 bg-surface/80 p-2 pl-6 shadow-[0_10px_40px_rgba(0,0,0,0.22)] transition-all hover:bg-surface-container-low">
          <textarea
            ref={inputRef}
            rows={1}
            className="flex-grow resize-none border-none bg-transparent py-3 font-body-md text-body-md text-on-surface outline-none placeholder:text-on-surface-variant focus:ring-0"
            style={{ maxHeight: '120px' }}
            aria-label="Message Cognito"
            placeholder="Explore ideas, ask questions, or paste notes..."
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />
          <div className="flex items-center gap-2 pr-2">
            <input
              type="file"
              ref={fileInputRef}
              aria-label={PUBLIC_MODE ? 'Attach a text file' : 'Attach a study file or image'}
              className="hidden"
              onChange={handleFileChange}
              accept={PUBLIC_MODE ? 'text/plain,.txt' : 'image/jpeg,image/png,image/webp,text/plain,.txt'}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className={`rounded-full p-3 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary ${isUploading ? 'animate-pulse' : ''}`}
              aria-label="Attach file"
            >
              <span className="material-symbols-outlined">{isUploading ? 'sync' : 'attach_file'}</span>
            </button>
            <button
              onClick={() => addToast('Voice input coming soon!', 'info')}
              className="rounded-full p-3 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-secondary"
              aria-label="Voice input"
            >
              <span className="material-symbols-outlined">mic</span>
            </button>
            <button
              aria-label="Send message"
              className="luminescent-button ml-2 flex items-center justify-center rounded-full p-3 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => void handleSendMessage()}
              disabled={!input.trim()}
            >
              <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>arrow_upward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
