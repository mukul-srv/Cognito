import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  ToolType,
  Message,
  AnalysisResult,
  VideoRecommendation,
  VideoSummary,
  FocusSession,
  LibraryBackupPayload,
} from '../types';
import { isTopicStats, type TopicStat } from '../analyzer';
import { useApiStorageNamespace } from '../auth/ApiAuthContext';

interface AppContextType {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  messages: Message[];
  addMessage: (content: string, role: 'user' | 'assistant', attachment?: Message['attachment']) => void;
  clearMessages: () => void;
  isTyping: boolean;
  setIsTyping: (isTyping: boolean) => void;

  // Analyzer
  analysisResults: AnalysisResult[];
  addAnalysisResult: (fileName: string, fileType: string, fileSize: string, analysisData: string[], topicStats?: TopicStat[]) => void;

  // Video Recommender
  videoRecommendations: VideoRecommendation[];
  setVideoRecommendations: (recommendations: VideoRecommendation[]) => void;

  // Summarizer
  videoSummaries: VideoSummary[];
  addVideoSummary: (videoUrl: string, videoTitle: string, summary: string) => void;

  // Focus Flow
  focusSessions: FocusSession[];
  addFocusSession: (task: string, focusMinutes: number, breakMinutes: number) => void;
  clearFocusSessions: () => void;

  // Library sync metadata
  lastLibrarySyncAt: Date | null;
  setLastLibrarySyncAt: (timestamp: Date | null) => void;
  restoreFromLibraryBackup: (payload: LibraryBackupPayload, mode: 'merge' | 'replace') => void;

  // Cross-tool search
  prefilledTopic: string;
  setPrefilledTopic: (topic: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  content: "Hello! I'm Cognito, your AI study assistant. Ask me anything about your coursework, or try one of the tools in the sidebar.",
  role: 'assistant',
  timestamp: new Date(),
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const asDate = (value: unknown): Date | null => {
  const date = value instanceof Date ? value : new Date(String(value ?? ''));
  return Number.isNaN(date.getTime()) ? null : date;
};

const readStoredList = <T,>(key: string, isItem: (value: unknown) => value is T, normalize: (value: T) => T): T[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || 'null');
    return Array.isArray(value) ? value.filter(isItem).map(normalize) : [];
  } catch (error) {
    console.warn(`Ignoring invalid saved data for ${key}.`, error);
    return [];
  }
};

const persist = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save ${key} to browser storage.`, error);
  }
};

const mergeUnique = <T,>(current: T[], incoming: T[], keyOf: (value: T) => string): T[] => {
  const keys = new Set(current.map(keyOf));
  return [...current, ...incoming.filter((item) => {
    const key = keyOf(item);
    if (keys.has(key)) return false;
    keys.add(key);
    return true;
  })];
};

const isMessage = (value: unknown): value is Message => {
  if (!isRecord(value)) return false;
  const date = asDate(value.timestamp);
  const attachment = value.attachment;
  return typeof value.id === 'string' && typeof value.content === 'string' &&
    (value.role === 'user' || value.role === 'assistant') && date !== null &&
    (attachment === undefined || (isRecord(attachment) && typeof attachment.url === 'string' &&
      typeof attachment.name === 'string' && (attachment.type === 'image' || attachment.type === 'file') &&
      (attachment.textContent === undefined || typeof attachment.textContent === 'string')));
};

const isAnalysisResult = (value: unknown): value is AnalysisResult => isRecord(value) &&
  typeof value.id === 'string' && typeof value.fileName === 'string' && typeof value.fileType === 'string' &&
  typeof value.fileSize === 'string' && Array.isArray(value.analysisData) &&
  value.analysisData.every((topic) => typeof topic === 'string') && asDate(value.timestamp) !== null &&
  (value.topicStats === undefined || isTopicStats(value.topicStats));

const isVideoRecommendation = (value: unknown): value is VideoRecommendation => isRecord(value) &&
  typeof value.topic === 'string' && typeof value.subtopic === 'string' && Array.isArray(value.videos) &&
  value.videos.every((video) => isRecord(video) && typeof video.title === 'string' && typeof video.url === 'string' &&
    typeof video.thumbnail === 'string' && typeof video.description === 'string');

const isVideoSummary = (value: unknown): value is VideoSummary => isRecord(value) &&
  typeof value.id === 'string' && typeof value.videoUrl === 'string' && typeof value.summary === 'string' &&
  asDate(value.timestamp) !== null;

const isFocusSession = (value: unknown): value is FocusSession => isRecord(value) &&
  typeof value.id === 'string' && typeof value.task === 'string' && Number.isFinite(value.focusMinutes) &&
  Number.isFinite(value.breakMinutes) && asDate(value.completedAt) !== null;

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const storageNamespace = useApiStorageNamespace();
  const storageKey = useCallback((key: string) => storageNamespace === 'demo' ? key : `${key}:${storageNamespace}`, [storageNamespace]);
  const [activeTool, setActiveTool] = useState<ToolType>('brainstorm');
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = readStoredList(storageKey('cognito_messages'), isMessage, (message) => ({ ...message, timestamp: asDate(message.timestamp)! }));
    return saved.length ? saved : [WELCOME_MESSAGE];
  });
  const [isTyping, setIsTyping] = useState(false);
  const [prefilledTopic, setPrefilledTopic] = useState('');

  // Analyzer states
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>(() => {
    return readStoredList(storageKey('cognito_analysisResults'), isAnalysisResult, (result) => ({ ...result, timestamp: asDate(result.timestamp)! }));
  });

  // Video Recommender states
  const [videoRecommendations, setVideoRecommendations] = useState<VideoRecommendation[]>(() => {
    return readStoredList(storageKey('cognito_videoRecommendations'), isVideoRecommendation, (recommendation) => recommendation);
  });

  // Summarizer states
  const [videoSummaries, setVideoSummaries] = useState<VideoSummary[]>(() => {
    return readStoredList(storageKey('cognito_videoSummaries'), isVideoSummary, (summary) => ({ ...summary, timestamp: asDate(summary.timestamp)! }));
  });

  const [focusSessions, setFocusSessions] = useState<FocusSession[]>(() => {
    return readStoredList(storageKey('cognito_focusSessions'), isFocusSession, (session) => ({ ...session, completedAt: asDate(session.completedAt)! }));
  });

  const [lastLibrarySyncAt, setLastLibrarySyncAtState] = useState<Date | null>(() => {
    try {
      const saved = localStorage.getItem(storageKey('cognito_lastLibrarySyncAt'));
      if (!saved) return null;
      const parsed = new Date(saved);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    } catch (error) {
      console.warn('Could not read the library sync timestamp.', error);
      return null;
    }
  });

  useEffect(() => {
    persist(storageKey('cognito_messages'), messages);
  }, [messages, storageKey]);

  useEffect(() => {
    persist(storageKey('cognito_analysisResults'), analysisResults);
  }, [analysisResults, storageKey]);

  useEffect(() => {
    persist(storageKey('cognito_videoRecommendations'), videoRecommendations);
  }, [videoRecommendations, storageKey]);

  useEffect(() => {
    persist(storageKey('cognito_videoSummaries'), videoSummaries);
  }, [videoSummaries, storageKey]);

  useEffect(() => {
    persist(storageKey('cognito_focusSessions'), focusSessions);
  }, [focusSessions, storageKey]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== storageKey('cognito_focusSessions') || !event.newValue) return;

      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (Array.isArray(parsed)) {
          setFocusSessions(parsed.filter(isFocusSession).map((session) => ({ ...session, completedAt: asDate(session.completedAt)! })));
        }
      } catch (error) {
        console.warn('Ignoring invalid focus timer storage update.', error);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [storageKey]);

  useEffect(() => {
    if (lastLibrarySyncAt) {
      persist(storageKey('cognito_lastLibrarySyncAt'), lastLibrarySyncAt.toISOString());
      return;
    }
    try {
      localStorage.removeItem(storageKey('cognito_lastLibrarySyncAt'));
    } catch (error) {
      console.warn('Could not clear the library sync timestamp.', error);
    }
  }, [lastLibrarySyncAt, storageKey]);

  const addMessage = (content: string, role: 'user' | 'assistant', attachment?: Message['attachment']) => {
    const newMessage = {
      id: uuidv4(),
      content,
      role,
      timestamp: new Date(),
      attachment,
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  const clearMessages = () => {
    setMessages([{ ...WELCOME_MESSAGE, id: uuidv4(), timestamp: new Date() }]);
  };

  const addAnalysisResult = (fileName: string, fileType: string, fileSize: string, analysisData: string[], topicStats?: TopicStat[]) => {
    const newResult = {
      id: uuidv4(),
      fileName,
      fileType,
      fileSize,
      analysisData,
      topicStats,
      timestamp: new Date(),
    };
    setAnalysisResults((prev) => [...prev, newResult]);
  };

  const addVideoSummary = (videoUrl: string, videoTitle: string | undefined, summary: string) => {
    const newSummary = {
      id: uuidv4(),
      videoUrl,
      videoTitle,
      summary,
      timestamp: new Date(),
    };
    setVideoSummaries((prev) => [...prev, newSummary]);
  };

  const addFocusSession = (task: string, focusMinutes: number, breakMinutes: number) => {
    const session: FocusSession = {
      id: uuidv4(),
      task: task.trim() || 'Deep Work Session',
      focusMinutes,
      breakMinutes,
      completedAt: new Date(),
    };
    setFocusSessions((prev) => [session, ...prev]);
  };

  const clearFocusSessions = () => {
    setFocusSessions([]);
  };

  const setLastLibrarySyncAt = (timestamp: Date | null) => {
    setLastLibrarySyncAtState(timestamp);
  };

  const restoreFromLibraryBackup = (payload: LibraryBackupPayload, mode: 'merge' | 'replace') => {
    const normalizedMessages = (payload.data.messages || []).map((m) => ({
      ...m,
      timestamp: new Date(m.timestamp),
    }));
    const normalizedAnalysisResults = (payload.data.analysisResults || []).map((m) => ({
      ...m,
      timestamp: new Date(m.timestamp),
    }));
    const normalizedVideoSummaries = (payload.data.videoSummaries || []).map((m) => ({
      ...m,
      timestamp: new Date(m.timestamp),
    }));
    const normalizedFocusSessions = (payload.data.focusSessions || []).map((m) => ({
      ...m,
      completedAt: new Date(m.completedAt),
    }));

    if (mode === 'replace') {
      setMessages(normalizedMessages.length ? normalizedMessages : [WELCOME_MESSAGE]);
      setAnalysisResults(normalizedAnalysisResults);
      setVideoRecommendations(payload.data.videoRecommendations || []);
      setVideoSummaries(normalizedVideoSummaries);
      setFocusSessions(normalizedFocusSessions);
      setLastLibrarySyncAtState(new Date());
      return;
    }

    setMessages((prev) => mergeUnique(prev, normalizedMessages, (item) => item.id));
    setAnalysisResults((prev) => mergeUnique(prev, normalizedAnalysisResults, (item) => item.id));
    setVideoRecommendations((prev) => mergeUnique(prev, payload.data.videoRecommendations || [], (item) => `${item.topic}\0${item.subtopic}`));
    setVideoSummaries((prev) => mergeUnique(prev, normalizedVideoSummaries, (item) => item.id));
    setFocusSessions((prev) => mergeUnique(normalizedFocusSessions, prev, (item) => item.id));
    setLastLibrarySyncAtState(new Date());
  };

  return (
    <AppContext.Provider
      value={{
        activeTool,
        setActiveTool,
        messages,
        addMessage,
        clearMessages,
        isTyping,
        setIsTyping,
        analysisResults,
        addAnalysisResult,
        videoRecommendations,
        setVideoRecommendations,
        videoSummaries,
        addVideoSummary,
        focusSessions,
        addFocusSession,
        clearFocusSessions,
        lastLibrarySyncAt,
        setLastLibrarySyncAt,
        restoreFromLibraryBackup,
        prefilledTopic,
        setPrefilledTopic,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
