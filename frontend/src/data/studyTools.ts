import {
  FileText,
  Film,
  MessageSquare,
  RefreshCw,
  Timer,
  Youtube,
  type LucideIcon,
} from 'lucide-react';
import type { ToolType } from '../types';

export interface StudyTool {
  tool: ToolType;
  number: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const STUDY_TOOLS: StudyTool[] = [
  { tool: 'brainstorm', number: '01', label: 'AI Brainstorm', description: 'Think out loud', icon: MessageSquare },
  { tool: 'focus-flow', number: '02', label: 'Focus Flow', description: 'Make time for deep work', icon: Timer },
  { tool: 'analyzer', number: '03', label: 'File Analyzer', description: 'Find what to practice', icon: FileText },
  { tool: 'video-recommender', number: '04', label: 'Video Recommender', description: 'Find your next lesson', icon: Youtube },
  { tool: 'summarizer', number: '05', label: 'Video Summarizer', description: 'Keep key ideas close', icon: Film },
  { tool: 'library-sync', number: '06', label: 'Backup & Restore', description: 'Move your study data', icon: RefreshCw },
];
