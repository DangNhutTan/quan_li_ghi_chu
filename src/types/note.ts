export type NoteType = 'PDF' | 'Video' | 'Link' | 'Ghi chú';

export type NoteColor =
  | 'default'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'purple';

export type PaletteId = 'coral' | 'ocean' | 'emerald' | 'sunset';

export type AppScreen = 'form' | 'list' | 'stats';

export type SortOrder = 'newest' | 'oldest' | 'az' | 'type';

export interface Note {
  id: number;
  title: string;
  type: NoteType;
  content: string;
  url: string;
  tags: string[];
  date: string;
  reminder: string;
  reminderTime: string;
  reminderEmailSent: boolean;
  createdAt: string;
  aiSummary: string;
  isPinned: boolean;
  color: NoteColor;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  reminderEmail: string;
  emailRemindersEnabled: boolean;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface ChatSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  matchedNoteIds?: number[];
  sources?: ChatSource[];
  followUpSuggestions?: string[];
  modeLabel?: string;
}

export interface ToastState {
  id: number;
  message: string;
  variant: 'success' | 'error' | 'info';
  actionLabel?: string;
  onAction?: () => void;
}
