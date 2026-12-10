import type {Note, NoteColor, NoteType, PaletteId} from '../types/note';

export const STORAGE_KEY = 'notes';
export const THEME_KEY = 'theme';
export const PALETTE_KEY = 'accent_palette';
export const CHAT_KEY = 'notes_ai_chat';

export const NOTE_TYPES: NoteType[] = ['PDF', 'Video', 'Link', 'Ghi chú'];

export const VALID_COLORS: NoteColor[] = [
  'default',
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'purple',
];

export const PALETTES: Array<{
  id: PaletteId;
  name: string;
  swatch: string;
  secondarySwatch: string;
}> = [
  {id: 'coral', name: 'San Hô Rạng Đông', swatch: '#e11d48', secondarySwatch: '#f59e0b'},
  {id: 'ocean', name: 'Lam Ngọc Đại Dương', swatch: '#2563eb', secondarySwatch: '#06b6d4'},
  {id: 'emerald', name: 'Thảo Nguyên Ngọc', swatch: '#059669', secondarySwatch: '#14b8a6'},
  {id: 'sunset', name: 'Hoàng Hôn Tím', swatch: '#7c3aed', secondarySwatch: '#ec4899'},
];

export const TYPE_VISUALS: Record<
  NoteType,
  {
    label: string;
    description: string;
    hex: string;
    textClass: string;
    surfaceClass: string;
    activeClass: string;
    dotClass: string;
  }
> = {
  PDF: {
    label: 'PDF',
    description: 'Tài liệu, sách & báo cáo',
    hex: '#e11d48',
    textClass: 'text-rose-600 dark:text-rose-400',
    surfaceClass: 'bg-rose-50/80 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-800/50',
    activeClass:
      'bg-gradient-to-br from-rose-50 to-orange-50 dark:from-rose-950/60 dark:to-orange-950/40 border-rose-500 dark:border-rose-400 ring-2 ring-rose-500/20',
    dotClass: 'bg-rose-500',
  },
  Video: {
    label: 'Video',
    description: 'Bài giảng & video hướng dẫn',
    hex: '#7c3aed',
    textClass: 'text-violet-600 dark:text-violet-400',
    surfaceClass:
      'bg-violet-50/80 dark:bg-violet-950/35 border-violet-200/80 dark:border-violet-800/50',
    activeClass:
      'bg-gradient-to-br from-violet-50 to-fuchsia-50 dark:from-violet-950/60 dark:to-fuchsia-950/40 border-violet-500 dark:border-violet-400 ring-2 ring-violet-500/20',
    dotClass: 'bg-violet-500',
  },
  Link: {
    label: 'Link',
    description: 'Bài viết web & tham khảo',
    hex: '#0284c7',
    textClass: 'text-sky-600 dark:text-sky-400',
    surfaceClass: 'bg-sky-50/80 dark:bg-sky-950/35 border-sky-200/80 dark:border-sky-800/50',
    activeClass:
      'bg-gradient-to-br from-sky-50 to-cyan-50 dark:from-sky-950/60 dark:to-cyan-950/40 border-sky-500 dark:border-sky-400 ring-2 ring-sky-500/20',
    dotClass: 'bg-sky-500',
  },
  'Ghi chú': {
    label: 'Ghi chú',
    description: 'Ý tưởng nhanh & nhật ký',
    hex: '#059669',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    surfaceClass:
      'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-800/50',
    activeClass:
      'bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/60 dark:to-teal-950/40 border-emerald-500 dark:border-emerald-400 ring-2 ring-emerald-500/20',
    dotClass: 'bg-emerald-500',
  },
};

export const NOTE_COLOR_THEMES: Record<
  NoteColor,
  {
    label: string;
    swatchHex: string;
    cardClass: string;
    modalClass: string;
    topBarClass: string;
    hoverShadow: string;
  }
> = {
  default: {
    label: 'Mặc định',
    swatchHex: '#64748b',
    cardClass:
      'bg-white/95 dark:bg-slate-900/90 border-slate-200/90 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-500',
    modalClass: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700',
    topBarClass: 'from-slate-400/70 via-indigo-400/60 to-sky-400/70',
    hoverShadow: 'hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-black/30',
  },
  red: {
    label: 'Đỏ San Hô',
    swatchHex: '#e11d48',
    cardClass:
      'bg-gradient-to-br from-rose-50/95 via-white to-red-50/80 dark:from-rose-950/45 dark:via-slate-900 dark:to-red-950/30 border-rose-200 dark:border-rose-800/60 hover:border-rose-400 dark:hover:border-rose-500',
    modalClass:
      'bg-gradient-to-b from-rose-50/80 to-white dark:from-rose-950/40 dark:to-slate-900 border-rose-200 dark:border-rose-800/70',
    topBarClass: 'from-rose-500 via-red-500 to-orange-400',
    hoverShadow: 'hover:shadow-lg hover:shadow-rose-500/15',
  },
  orange: {
    label: 'Cam Rực Rỡ',
    swatchHex: '#f97316',
    cardClass:
      'bg-gradient-to-br from-orange-50/95 via-white to-amber-50/80 dark:from-orange-950/45 dark:via-slate-900 dark:to-amber-950/30 border-orange-200 dark:border-orange-800/60 hover:border-orange-400 dark:hover:border-orange-500',
    modalClass:
      'bg-gradient-to-b from-orange-50/80 to-white dark:from-orange-950/40 dark:to-slate-900 border-orange-200 dark:border-orange-800/70',
    topBarClass: 'from-orange-500 via-amber-500 to-yellow-400',
    hoverShadow: 'hover:shadow-lg hover:shadow-orange-500/15',
  },
  yellow: {
    label: 'Vàng Nắng',
    swatchHex: '#eab308',
    cardClass:
      'bg-gradient-to-br from-amber-50/95 via-white to-yellow-50/80 dark:from-amber-950/40 dark:via-slate-900 dark:to-yellow-950/25 border-amber-200 dark:border-amber-800/60 hover:border-amber-400 dark:hover:border-amber-500',
    modalClass:
      'bg-gradient-to-b from-amber-50/80 to-white dark:from-amber-950/40 dark:to-slate-900 border-amber-200 dark:border-amber-800/70',
    topBarClass: 'from-amber-400 via-yellow-400 to-lime-400',
    hoverShadow: 'hover:shadow-lg hover:shadow-amber-500/15',
  },
  green: {
    label: 'Xanh Ngọc',
    swatchHex: '#10b981',
    cardClass:
      'bg-gradient-to-br from-emerald-50/95 via-white to-teal-50/80 dark:from-emerald-950/45 dark:via-slate-900 dark:to-teal-950/30 border-emerald-200 dark:border-emerald-800/60 hover:border-emerald-400 dark:hover:border-emerald-500',
    modalClass:
      'bg-gradient-to-b from-emerald-50/80 to-white dark:from-emerald-950/40 dark:to-slate-900 border-emerald-200 dark:border-emerald-800/70',
    topBarClass: 'from-emerald-500 via-teal-500 to-cyan-400',
    hoverShadow: 'hover:shadow-lg hover:shadow-emerald-500/15',
  },
  blue: {
    label: 'Xanh Biển',
    swatchHex: '#2563eb',
    cardClass:
      'bg-gradient-to-br from-sky-50/95 via-white to-blue-50/80 dark:from-sky-950/45 dark:via-slate-900 dark:to-blue-950/30 border-sky-200 dark:border-sky-800/60 hover:border-sky-400 dark:hover:border-sky-500',
    modalClass:
      'bg-gradient-to-b from-sky-50/80 to-white dark:from-sky-950/40 dark:to-slate-900 border-sky-200 dark:border-sky-800/70',
    topBarClass: 'from-blue-500 via-sky-500 to-cyan-400',
    hoverShadow: 'hover:shadow-lg hover:shadow-sky-500/15',
  },
  purple: {
    label: 'Tím Lavender',
    swatchHex: '#8b5cf6',
    cardClass:
      'bg-gradient-to-br from-violet-50/95 via-white to-fuchsia-50/80 dark:from-violet-950/45 dark:via-slate-900 dark:to-fuchsia-950/30 border-violet-200 dark:border-violet-800/60 hover:border-violet-400 dark:hover:border-violet-500',
    modalClass:
      'bg-gradient-to-b from-violet-50/80 to-white dark:from-violet-950/40 dark:to-slate-900 border-violet-200 dark:border-violet-800/70',
    topBarClass: 'from-violet-500 via-purple-500 to-fuchsia-400',
    hoverShadow: 'hover:shadow-lg hover:shadow-violet-500/15',
  },
};

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function countWords(text: string): number {
  if (!text || typeof text !== 'string') return 0;
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function sanitizeURL(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  try {
    const parsed = new URL(
      trimmed.startsWith('http://') || trimmed.startsWith('https://')
        ? trimmed
        : `https://${trimmed}`,
    );
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function normalizeNote(raw: Partial<Note> | Record<string, unknown>): Note {
  const r = raw as Record<string, unknown>;
  const rawType = String(r.type || '');
  const type: NoteType = NOTE_TYPES.includes(rawType as NoteType)
    ? (rawType as NoteType)
    : 'Ghi chú';
  const rawColor = String(r.color || '');
  const color: NoteColor = VALID_COLORS.includes(rawColor as NoteColor)
    ? (rawColor as NoteColor)
    : 'default';

  return {
    id:
      typeof r.id === 'number' && !Number.isNaN(r.id)
        ? r.id
        : Date.now() + Math.floor(Math.random() * 1000),
    title: String(r.title || '').slice(0, 100),
    type,
    content: String(r.content || '').slice(0, 500),
    url: typeof r.url === 'string' ? r.url.slice(0, 500) : '',
    tags: Array.isArray(r.tags) ? r.tags.slice(0, 10).map((t) => String(t)) : [],
    date: typeof r.date === 'string' && r.date ? r.date : getTodayDateString(),
    reminder: typeof r.reminder === 'string' ? r.reminder : '',
    reminderTime: typeof r.reminderTime === 'string' ? r.reminderTime : '',
    reminderEmailSent: Boolean(r.reminderEmailSent),
    createdAt:
      typeof r.createdAt === 'string' && r.createdAt
        ? r.createdAt
        : new Date().toISOString(),
    aiSummary: typeof r.aiSummary === 'string' ? r.aiSummary.slice(0, 1000) : '',
    isPinned: Boolean(r.isPinned),
    color,
  };
}

export function isReminderDue(note: Note, now = new Date()): boolean {
  if (!note.reminder) return false;
  const timePart = note.reminderTime && /^\d{2}:\d{2}$/.test(note.reminderTime)
    ? note.reminderTime
    : '00:00';
  const target = new Date(`${note.reminder}T${timePart}:00`);
  if (Number.isNaN(target.getTime())) return false;
  return now.getTime() >= target.getTime();
}

export function formatReminderLabel(note: Note): string {
  if (!note.reminder) return '';
  return note.reminderTime ? `${note.reminder} · ${note.reminderTime}` : note.reminder;
}

export function loadNotesFromStorage(): Note[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeNote) : [];
  } catch {
    return [];
  }
}

export function saveNotesToStorage(notes: Note[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}
