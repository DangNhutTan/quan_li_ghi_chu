import {useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent} from 'react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {AnimatePresence, motion} from 'motion/react';
import {AlertCircle, CheckCircle2, Info} from 'lucide-react';
import {AuthModal} from './components/AuthModal';
import {
  AiChatModal,
  ConfirmModal,
  ImportConfirmModal,
  NoteDetailModal,
} from './components/Modals';
import {NoteEditorView} from './components/NoteEditorView';
import {NoteListView} from './components/NoteListView';
import {OfflineIndicator, SendEmailConfirmModal} from './components/PWAControls';
import {SettingsModal} from './components/SettingsModal';
import {StatsView} from './components/StatsView';
import {TopBar} from './components/TopBar';
import {showNoteReminderNotification} from './hooks/usePWAInstall';
import {
  auth,
  batchDeleteAllUserNotes,
  clearGmailAccessToken,
  deleteNoteFromFirestore,
  getGmailAccessToken,
  loadUserProfile,
  registerWithEmail,
  resendVerificationEmail,
  saveNoteToFirestore,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  subscribeUserNotes,
  testFirestoreConnection,
  upsertUserProfile,
} from './lib/firebase';
import type {
  AppScreen,
  ChatMessage,
  Note,
  NoteColor,
  NoteType,
  PaletteId,
  QuizQuestion,
  SortOrder,
  ToastState,
  UserProfile,
} from './types/note';
import {
  CHAT_KEY,
  PALETTE_KEY,
  THEME_KEY,
  formatReminderLabel,
  getTodayDateString,
  isReminderDue,
  loadNotesFromStorage,
  normalizeNote,
  saveNotesToStorage,
} from './utils/notes';

export default function App() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotesFromStorage());
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('form');

  // Firebase Auth & Profile state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [hasGmailToken, setHasGmailToken] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isAuthBusy, setIsAuthBusy] = useState(false);

  // Notifications & Email reminder state
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });
  const [emailConfirmNote, setEmailConfirmNote] = useState<Note | null>(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Theme & Palette
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [palette, setPalette] = useState<PaletteId>(() => {
    try {
      const saved = localStorage.getItem(PALETTE_KEY) as PaletteId | null;
      return saved && ['coral', 'ocean', 'emerald', 'sunset'].includes(saved)
        ? saved
        : 'coral';
    } catch {
      return 'coral';
    }
  });

  // Editor state
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editingTitlePreview, setEditingTitlePreview] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => getTodayDateString());
  const [reminder, setReminder] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [selectedType, setSelectedType] = useState<NoteType>('PDF');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState<NoteColor>('default');
  const [aiSummary, setAiSummary] = useState('');
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [titleSuggestions, setTitleSuggestions] = useState<string[]>([]);
  const [lastSavedNote, setLastSavedNote] = useState<Note | null>(null);

  // Loading states for AI calls
  const [isSuggestingTitles, setIsSuggestingTitles] = useState(false);
  const [isSummarizingForm, setIsSummarizingForm] = useState(false);
  const [isEnhancingContent, setIsEnhancingContent] = useState(false);
  const [isSummarizingModal, setIsSummarizingModal] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);

  // List filter & sort state
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | NoteType>('ALL');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [filterTag, setFilterTag] = useState('ALL');

  // Modals & notifications
  const [detailNoteId, setDetailNoteId] = useState<number | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [pendingImportNotes, setPendingImportNotes] = useState<Note[] | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });
  const [toast, setToast] = useState<ToastState | null>(null);

  const importInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const notifiedRemindersRef = useRef<Set<string>>(new Set());

  const isCloudVerified = Boolean(user && isEmailVerified);

  const showToast = useCallback(
    (
      message: string,
      variant: ToastState['variant'] = 'success',
      options?: {duration?: number; actionLabel?: string; onAction?: () => void},
    ) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      const id = Date.now();
      setToast({
        id,
        message,
        variant,
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, options?.duration ?? 3200);
    },
    [],
  );

  // Sync theme & palette attributes
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [isDark]);

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', palette);
    try {
      localStorage.setItem(PALETTE_KEY, palette);
    } catch {
      // ignore
    }
  }, [palette]);

  // Persist guest notes to localStorage when not syncing with verified cloud account
  useEffect(() => {
    if (!isCloudVerified) {
      try {
        saveNotesToStorage(notes);
      } catch {
        // ignore
      }
    }
  }, [isCloudVerified, notes]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(chatMessages));
    } catch {
      // ignore
    }
  }, [chatMessages]);

  // Startup Firestore connection check & auth subscription
  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setIsEmailVerified(Boolean(nextUser?.emailVerified));
      setAuthReady(true);
      if (!nextUser) {
        clearGmailAccessToken();
        setHasGmailToken(false);
        setUserProfile(null);
        setNotes(loadNotesFromStorage());
        return;
      }

      if (nextUser.emailVerified) {
        try {
          let prof = await loadUserProfile(nextUser);
          if (!prof) {
            await upsertUserProfile(nextUser, {
              displayName:
                nextUser.displayName || nextUser.email?.split('@')[0] || 'Người dùng',
              reminderEmail: nextUser.email || '',
              emailRemindersEnabled: true,
            });
            prof = await loadUserProfile(nextUser);
          }
          setUserProfile(prof);
        } catch (err) {
          console.error('Lỗi tải hồ sơ người dùng:', err);
        }
      }
    });
    return unsub;
  }, []);

  // Subscribe to Firestore user notes when authenticated & verified
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified) return;
    const unsub = subscribeUserNotes(
      user.uid,
      (cloudNotes) => {
        setNotes(cloudNotes);
      },
      (error) => {
        showToast(`Lỗi đồng bộ dữ liệu: ${error.message}`, 'error');
      },
    );
    return unsub;
  }, [authReady, isEmailVerified, showToast, user]);

  // Check shared URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('share');
    if (shared) {
      try {
        const jsonStr = decodeURIComponent(atob(shared));
        const parsed = normalizeNote(JSON.parse(jsonStr));
        setNotes((prev) => {
          const exists = prev.some((n) => n.id === parsed.id);
          return exists ? prev : [parsed, ...prev];
        });
        setCurrentScreen('list');
        showToast('Đã tải ghi chú được chia sẻ!', 'success');
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch {
        showToast('Liên kết chia sẻ không hợp lệ.', 'error');
      }
    }
  }, [showToast]);

  // Periodic reminder scheduler (checks exact date + time every 15 seconds)
  useEffect(() => {
    const checkDueReminders = async () => {
      const now = new Date();
      for (const n of notes) {
        if (!n.reminder) continue;
        const scheduleKey = `${n.id}-${n.reminder}-${n.reminderTime || '00:00'}`;
        if (notifiedRemindersRef.current.has(scheduleKey)) continue;

        if (isReminderDue(n, now)) {
          notifiedRemindersRef.current.add(scheduleKey);
          await showNoteReminderNotification(n);

          const label = formatReminderLabel(n);
          showToast(`Đến hạn nhắc nhở: "${n.title}" (${label})`, 'info', {
            duration: 6500,
            actionLabel: n.reminderEmailSent ? 'Xem' : 'Gửi Email',
            onAction: () => {
              if (n.reminderEmailSent) {
                setDetailNoteId(n.id);
              } else {
                setEmailConfirmNote(n);
              }
            },
          });
        }
      }
    };

    const initialTimer = window.setTimeout(checkDueReminders, 900);
    const interval = window.setInterval(checkDueReminders, 15000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [notes, showToast]);

  const handleEnableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('Trình duyệt này chưa hỗ trợ thông báo ứng dụng.', 'error');
      return;
    }
    if (Notification.permission === 'granted') {
      showToast('Thông báo ứng dụng đã được bật sẵn!', 'success');
      return;
    }
    const result = await Notification.requestPermission();
    setNotificationPermission(result);
    if (result === 'granted') {
      showToast('Đã bật thông báo ứng dụng cho các lịch nhắc nhở!', 'success');
    } else {
      showToast('Bạn đã từ chối quyền thông báo trên trình duyệt.', 'error');
    }
  };

  const handleTestNotification = async () => {
    const sampleNote: Note = {
      id: Date.now(),
      title: 'Thông báo thử nghiệm',
      type: 'Ghi chú',
      content: 'Hệ thống nhắc nhở ứng dụng đang hoạt động bình thường.',
      url: '',
      tags: [],
      date: getTodayDateString(),
      reminder: getTodayDateString(),
      reminderTime: '',
      reminderEmailSent: false,
      createdAt: new Date().toISOString(),
      aiSummary: '',
      isPinned: false,
      color: 'default',
    };
    const ok = await showNoteReminderNotification(sampleNote);
    if (ok) {
      showToast('Đã gửi thông báo thử nghiệm lên thiết bị!', 'success');
    } else {
      showToast('Vui lòng bật quyền thông báo trước khi thử nghiệm.', 'error');
    }
  };

  const resetForm = useCallback((clearJson = true) => {
    setEditingNoteId(null);
    setEditingTitlePreview('');
    setTitle('');
    setDate(getTodayDateString());
    setReminder('');
    setReminderTime('');
    setSelectedType('PDF');
    setUrl('');
    setContent('');
    setTags([]);
    setSelectedColor('default');
    setAiSummary('');
    setSuggestedTags([]);
    setTitleSuggestions([]);
    if (clearJson) setLastSavedNote(null);
  }, []);

  const persistSingleNote = useCallback(
    async (record: Note, isUpdate: boolean) => {
      if (isCloudVerified && user) {
        await saveNoteToFirestore(user.uid, record);
      } else {
        setNotes((prev) =>
          isUpdate
            ? prev.map((n) => (n.id === record.id ? record : n))
            : [record, ...prev],
        );
      }
    },
    [isCloudVerified, user],
  );

  const handleSaveNote = useCallback(async () => {
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle) {
      showToast('Vui lòng nhập tiêu đề ghi chú!', 'error');
      return;
    }
    if (!cleanContent) {
      showToast('Vui lòng nhập nội dung ghi chú!', 'error');
      return;
    }

    const cleanUrl = selectedType === 'Link' || selectedType === 'Video' ? url.trim() : '';
    const existing = editingNoteId !== null ? notes.find((n) => n.id === editingNoteId) : null;
    const scheduleChanged =
      existing &&
      (existing.reminder !== reminder || existing.reminderTime !== reminderTime);

    const record: Note = existing
      ? {
          ...existing,
          title: cleanTitle,
          type: selectedType,
          content: cleanContent,
          url: cleanUrl,
          tags: [...tags],
          date: date || getTodayDateString(),
          reminder,
          reminderTime,
          reminderEmailSent: scheduleChanged ? false : existing.reminderEmailSent,
          aiSummary: aiSummary || existing.aiSummary,
          color: selectedColor,
        }
      : {
          id: Date.now(),
          title: cleanTitle,
          type: selectedType,
          content: cleanContent,
          url: cleanUrl,
          tags: [...tags],
          date: date || getTodayDateString(),
          reminder,
          reminderTime,
          reminderEmailSent: false,
          createdAt: new Date().toISOString(),
          aiSummary,
          isPinned: false,
          color: selectedColor,
        };

    try {
      await persistSingleNote(record, Boolean(existing));
      setLastSavedNote(record);
      const wasEditing = Boolean(existing);
      resetForm(false);
      setCurrentScreen('list');
      showToast(wasEditing ? 'Đã cập nhật ghi chú!' : 'Đã lưu ghi chú mới!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi khi lưu ghi chú.', 'error');
    }
  }, [
    aiSummary,
    content,
    date,
    editingNoteId,
    notes,
    persistSingleNote,
    reminder,
    reminderTime,
    resetForm,
    selectedColor,
    selectedType,
    showToast,
    tags,
    title,
    url,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmState((prev) => ({...prev, open: false}));
        setDetailNoteId(null);
        setAiChatOpen(false);
        setAuthModalOpen(false);
        setSettingsOpen(false);
        setEmailConfirmNote(null);
        setPendingImportNotes(null);
      }
      if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (key === 'n') {
          e.preventDefault();
          resetForm();
          setCurrentScreen('form');
        } else if (key === 's' && currentScreen === 'form') {
          e.preventDefault();
          handleSaveNote();
        } else if (key === 'f' && currentScreen === 'list') {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentScreen, handleSaveNote, resetForm]);

  const handleEditNote = (noteId: number) => {
    const target = notes.find((n) => n.id === noteId);
    if (!target) return;
    setEditingNoteId(target.id);
    setEditingTitlePreview(target.title);
    setTitle(target.title);
    setDate(target.date);
    setReminder(target.reminder || '');
    setReminderTime(target.reminderTime || '');
    setSelectedType(target.type);
    setUrl(target.url || '');
    setContent(target.content);
    setTags([...target.tags]);
    setSelectedColor(target.color);
    setAiSummary(target.aiSummary || '');
    setSuggestedTags([]);
    setTitleSuggestions([]);
    setDetailNoteId(null);
    setCurrentScreen('form');
  };

  const handleRequestDeleteNote = (noteId: number) => {
    const target = notes.find((n) => n.id === noteId);
    if (!target) return;
    setConfirmState({
      open: true,
      title: 'Xác nhận xóa ghi chú',
      message: `Bạn có chắc muốn xóa ghi chú "${target.title}"?`,
      onConfirm: async () => {
        const deletedCopy = {...target};
        try {
          if (isCloudVerified && user) {
            await deleteNoteFromFirestore(user.uid, noteId);
          } else {
            setNotes((prev) => prev.filter((n) => n.id !== noteId));
          }
          if (editingNoteId === noteId) resetForm();
          if (detailNoteId === noteId) setDetailNoteId(null);
          setConfirmState((prev) => ({...prev, open: false}));
          showToast('Đã xóa ghi chú!', 'success', {
            duration: 5000,
            actionLabel: 'Hoàn tác',
            onAction: async () => {
              await persistSingleNote(deletedCopy, false);
              showToast('Đã khôi phục ghi chú!', 'success');
            },
          });
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Lỗi khi xóa ghi chú.', 'error');
        }
      },
    });
  };

  const handleTogglePin = async (noteId: number) => {
    const target = notes.find((n) => n.id === noteId);
    if (!target) return;
    const updated = {...target, isPinned: !target.isPinned};
    await persistSingleNote(updated, true);
  };

  // Auth actions
  const handleGoogleSignIn = async () => {
    setIsAuthBusy(true);
    try {
      const {accessToken} = await signInWithGoogle();
      setHasGmailToken(Boolean(accessToken));
      showToast('Đăng nhập Google & kết nối Gmail thành công!', 'success');
      setAuthModalOpen(false);
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleEmailSignIn = async (emailVal: string, passwordVal: string) => {
    setIsAuthBusy(true);
    try {
      await signInWithEmail(emailVal, passwordVal);
      showToast('Đăng nhập thành công!', 'success');
      setAuthModalOpen(false);
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleEmailRegister = async (
    displayNameVal: string,
    emailVal: string,
    passwordVal: string,
  ) => {
    setIsAuthBusy(true);
    try {
      await registerWithEmail(displayNameVal, emailVal, passwordVal);
      showToast('Đăng ký thành công! Hãy kiểm tra email để xác minh tài khoản.', 'info', {
        duration: 6000,
      });
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setIsAuthBusy(true);
    try {
      await resendVerificationEmail();
      showToast('Đã gửi lại email xác minh!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể gửi email.', 'error');
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleRefreshUser = async () => {
    if (!auth.currentUser) return;
    setIsAuthBusy(true);
    try {
      await auth.currentUser.reload();
      const refreshed = auth.currentUser;
      setUser(refreshed);
      setIsEmailVerified(Boolean(refreshed.emailVerified));
      if (refreshed.emailVerified) {
        await upsertUserProfile(refreshed, {
          displayName:
            refreshed.displayName || refreshed.email?.split('@')[0] || 'Người dùng',
          reminderEmail: refreshed.email || '',
          emailRemindersEnabled: true,
        });
        const prof = await loadUserProfile(refreshed);
        setUserProfile(prof);
        showToast('Email đã được xác minh! Đã bật đồng bộ đám mây.', 'success');
      } else {
        showToast('Tài khoản vẫn chưa xác minh. Vui lòng kiểm tra hộp thư.', 'error');
      }
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleSaveProfile = async (
    reminderEmailDraft: string,
    emailRemindersEnabled: boolean,
  ) => {
    if (!user) return;
    setIsAuthBusy(true);
    try {
      await upsertUserProfile(user, {
        reminderEmail: reminderEmailDraft.trim(),
        emailRemindersEnabled,
      });
      const updated = await loadUserProfile(user);
      setUserProfile(updated);
      showToast('Đã lưu cài đặt nhắc nhở Email!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi lưu cài đặt.', 'error');
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setIsAuthBusy(true);
    try {
      await signOutUser();
      setHasGmailToken(false);
      setUserProfile(null);
      setAuthModalOpen(false);
      showToast('Đã đăng xuất tài khoản.', 'info');
    } finally {
      setIsAuthBusy(false);
    }
  };

  // Send reminder email flow (requires explicit confirmation modal)
  const handleRequestSendReminderEmail = (note: Note) => {
    if (!getGmailAccessToken()) {
      showToast(
        'Vui lòng đăng nhập bằng Google để cấp quyền gửi thông báo qua Gmail.',
        'info',
        {
          duration: 5000,
          actionLabel: 'Kết nối Gmail',
          onAction: () => setAuthModalOpen(true),
        },
      );
      return;
    }
    setEmailConfirmNote(note);
  };

  const handleConfirmSendEmail = async (recipientEmail: string) => {
    if (!emailConfirmNote) return;
    const token = getGmailAccessToken();
    if (!token) {
      setEmailConfirmNote(null);
      setAuthModalOpen(true);
      showToast('Phiên Gmail đã hết hạn. Vui lòng kết nối lại Google.', 'error');
      return;
    }

    setIsSendingEmail(true);
    try {
      const res = await fetch('/api/reminders/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          to: recipientEmail,
          noteTitle: emailConfirmNote.title,
          noteContent: emailConfirmNote.content,
          noteType: emailConfirmNote.type,
          reminderDate: emailConfirmNote.reminder,
          reminderTime: emailConfirmNote.reminderTime,
          noteUrl: emailConfirmNote.url,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Không thể gửi email nhắc nhở.');
      }

      const updated: Note = {...emailConfirmNote, reminderEmailSent: true};
      await persistSingleNote(updated, true);
      setEmailConfirmNote(null);
      showToast(`Đã gửi email nhắc nhở tới ${recipientEmail}!`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi khi gửi email.', 'error');
    } finally {
      setIsSendingEmail(false);
    }
  };

  // AI handlers calling server endpoints
  const handleSuggestTitles = async () => {
    if (!content.trim()) {
      showToast('Vui lòng nhập nội dung trước khi gợi ý tiêu đề!', 'error');
      return;
    }
    setIsSuggestingTitles(true);
    try {
      const res = await fetch('/api/ai/suggest-titles', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({content, type: selectedType}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể gợi ý tiêu đề.');
      setTitleSuggestions(Array.isArray(data.titles) ? data.titles : []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi kết nối AI.', 'error');
    } finally {
      setIsSuggestingTitles(false);
    }
  };

  const handleEnhanceContent = async (mode: 'polish' | 'checklist' | 'url_extract') => {
    if (mode === 'url_extract' && !url.trim()) {
      showToast('Vui lòng nhập đường dẫn URL trước khi đọc nội dung!', 'error');
      return;
    }
    if (mode !== 'url_extract' && !content.trim()) {
      showToast('Vui lòng nhập nội dung trước khi tối ưu bằng AI!', 'error');
      return;
    }

    setIsEnhancingContent(true);
    try {
      const res = await fetch('/api/ai/enhance', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({title, content, url, type: selectedType, mode}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể xử lý nội dung bằng AI.');
      if (typeof data.enhancedContent === 'string' && data.enhancedContent.trim()) {
        setContent(data.enhancedContent.trim().slice(0, 500));
        showToast(
          mode === 'url_extract'
            ? 'Đã trích xuất nội dung từ URL!'
            : mode === 'checklist'
              ? 'Đã chuyển thành checklist hành động!'
              : 'Đã chuẩn hóa nội dung bằng AI!',
          'success',
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi kết nối AI.', 'error');
    } finally {
      setIsEnhancingContent(false);
    }
  };

  const handleSummarizeForm = async () => {
    if (!content.trim()) {
      showToast('Vui lòng nhập nội dung trước khi tóm tắt!', 'error');
      return;
    }
    setIsSummarizingForm(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({title, content}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể tóm tắt nội dung.');
      setAiSummary(data.summary || '');
      setSuggestedTags(Array.isArray(data.tags) ? data.tags : []);
      showToast('Đã tóm tắt nội dung bằng AI!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi kết nối AI.', 'error');
    } finally {
      setIsSummarizingForm(false);
    }
  };

  const handleSummarizeInModal = async (note: Note) => {
    setIsSummarizingModal(true);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({title: note.title, content: note.content}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể tóm tắt.');
      const nextSummary = data.summary || '';
      await persistSingleNote({...note, aiSummary: nextSummary}, true);
      showToast('Đã cập nhật tóm tắt AI!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi kết nối AI.', 'error');
    } finally {
      setIsSummarizingModal(false);
    }
  };

  const handleGenerateQuiz = async (note: Note) => {
    setIsGeneratingQuiz(true);
    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({title: note.title, content: note.content}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể tạo câu hỏi ôn tập.');
      setQuizQuestions(Array.isArray(data.questions) ? data.questions : []);
      showToast('Đã tạo câu hỏi ôn tập!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Lỗi kết nối AI.', 'error');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSendChat = async (
    question: string,
    options: {deepThinking: boolean; useWebSearch: boolean},
  ) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setIsSendingChat(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          question,
          notes,
          history: chatMessages.slice(-6),
          deepThinking: options.deepThinking,
          useWebSearch: options.useWebSearch,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể phản hồi.');
      const modeBadges = [
        options.deepThinking ? 'Suy luận sâu' : 'Cân bằng',
        options.useWebSearch ? 'Kèm tra cứu Web' : 'Dữ liệu ghi chú',
      ];
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'ai',
        text: data.answer || 'Tôi chưa tìm thấy thông tin phù hợp.',
        matchedNoteIds: Array.isArray(data.matchedNoteIds) ? data.matchedNoteIds : [],
        sources: Array.isArray(data.sources) ? data.sources : [],
        followUpSuggestions: Array.isArray(data.followUpSuggestions)
          ? data.followUpSuggestions
          : [],
        modeLabel: modeBadges.join(' · '),
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errorText = err instanceof Error ? err.message : 'Lỗi kết nối AI.';
      setChatMessages((prev) => [
        ...prev,
        {id: `e-${Date.now()}`, role: 'ai', text: errorText},
      ]);
      showToast(errorText, 'error');
    } finally {
      setIsSendingChat(false);
    }
  };

  // Export & Import JSON
  const handleExportJson = () => {
    if (notes.length === 0) {
      showToast('Chưa có ghi chú nào để xuất!', 'error');
      return;
    }
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(notes, null, 2));
    const anchor = document.createElement('a');
    anchor.href = dataStr;
    anchor.download = `notes_backup_${getTodayDateString()}.json`;
    anchor.click();
    showToast('Đã tải xuống file sao lưu JSON!', 'success');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        if (!Array.isArray(parsed)) throw new Error('Invalid');
        setPendingImportNotes(parsed.map(normalizeNote));
      } catch {
        showToast('File JSON không đúng định dạng!', 'error');
      }
      if (importInputRef.current) importInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleShareNote = (note: Note) => {
    try {
      const base64 = btoa(encodeURIComponent(JSON.stringify(note)));
      const shareUrl = `${window.location.origin}${window.location.pathname}?share=${base64}`;
      navigator.clipboard.writeText(shareUrl).then(() => {
        showToast('Đã sao chép liên kết chia sẻ!', 'success');
      });
    } catch {
      showToast('Không thể tạo liên kết chia sẻ.', 'error');
    }
  };

  const handleClearAllData = () => {
    setConfirmState({
      open: true,
      title: 'Cảnh báo xóa toàn bộ',
      message:
        'Bạn có chắc chắn muốn xóa TOÀN BỘ ghi chú? Dữ liệu sẽ không thể tự khôi phục.',
      onConfirm: () => {
        setConfirmState({
          open: true,
          title: 'Xác nhận lần cuối',
          message: 'Tất cả ghi chú sẽ bị xóa vĩnh viễn. Tiếp tục?',
          onConfirm: async () => {
            try {
              if (isCloudVerified && user) {
                await batchDeleteAllUserNotes(
                  user.uid,
                  notes.map((n) => n.id),
                );
              } else {
                setNotes([]);
              }
              resetForm();
              setConfirmState((prev) => ({...prev, open: false}));
              showToast('Đã xóa toàn bộ dữ liệu!', 'success');
            } catch (err) {
              showToast(
                err instanceof Error ? err.message : 'Lỗi khi xóa toàn bộ.',
                'error',
              );
            }
          },
        });
      },
    });
  };

  // Computed lists
  const allTags = useMemo(() => {
    const set = new Set<string>();
    notes.forEach((n) => n.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    const result = notes.filter((n) => {
      const matchKw =
        !kw ||
        n.title.toLowerCase().includes(kw) ||
        n.content.toLowerCase().includes(kw) ||
        n.tags.some((t) => t.toLowerCase().includes(kw));
      const matchType = filterType === 'ALL' || n.type === filterType;
      const matchTag = filterTag === 'ALL' || n.tags.includes(filterTag);
      return matchKw && matchType && matchTag;
    });

    return result.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sortOrder === 'newest') return b.id - a.id;
      if (sortOrder === 'oldest') return a.id - b.id;
      if (sortOrder === 'az') return a.title.localeCompare(b.title, 'vi');
      if (sortOrder === 'type') return a.type.localeCompare(b.type, 'vi');
      return 0;
    });
  }, [filterTag, filterType, notes, searchKeyword, sortOrder]);

  const activeDetailNote = useMemo(
    () => notes.find((n) => n.id === detailNoteId) ?? null,
    [detailNoteId, notes],
  );

  const defaultReminderRecipient =
    userProfile?.reminderEmail || user?.email || '';

  return (
    <div className="min-h-screen ambient-canvas flex flex-col">
      {/* Hidden Import File Input */}
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportFile}
        className="hidden"
      />

      {/* Offline indicator */}
      <OfflineIndicator />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{opacity: 0, y: -12, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: -12, scale: 0.96}}
            transition={{duration: 0.18}}
            role="alert"
            className={`fixed top-5 right-5 z-[60] max-w-sm rounded-2xl px-4 py-3 shadow-xl border flex items-center justify-between gap-3 text-sm font-medium ${
              toast.variant === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : toast.variant === 'info'
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-800 dark:border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.variant === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : toast.variant === 'info' ? (
                <Info className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={toast.onAction}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-slate-900 dark:bg-slate-900 dark:text-white hover:opacity-90 cursor-pointer shrink-0"
              >
                {toast.actionLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation Bar */}
      <TopBar
        currentScreen={currentScreen}
        onSelectScreen={setCurrentScreen}
        notesCount={notes.length}
        isEditing={editingNoteId !== null}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        palette={palette}
        onSelectPalette={(p) => {
          setPalette(p);
          showToast('Đã đổi bảng màu giao diện!', 'success');
        }}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        notificationPermission={notificationPermission}
        onEnableNotifications={handleEnableNotifications}
        onPwaInstalled={() =>
          showToast('Đã cài đặt ứng dụng lên thiết bị của bạn!', 'success')
        }
      />

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          {currentScreen === 'form' && (
            <motion.div
              key="screen-form"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.16}}
            >
              <NoteEditorView
                editingNoteId={editingNoteId}
                editingTitlePreview={editingTitlePreview}
                title={title}
                setTitle={setTitle}
                date={date}
                setDate={setDate}
                reminder={reminder}
                setReminder={setReminder}
                reminderTime={reminderTime}
                setReminderTime={setReminderTime}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
                url={url}
                setUrl={setUrl}
                content={content}
                setContent={setContent}
                tags={tags}
                setTags={setTags}
                selectedColor={selectedColor}
                setSelectedColor={setSelectedColor}
                aiSummary={aiSummary}
                suggestedTags={suggestedTags}
                titleSuggestions={titleSuggestions}
                isSuggestingTitles={isSuggestingTitles}
                isSummarizing={isSummarizingForm}
                isEnhancing={isEnhancingContent}
                lastSavedNote={lastSavedNote}
                onDismissJson={() => setLastSavedNote(null)}
                onSuggestTitles={handleSuggestTitles}
                onSelectSuggestedTitle={(chosen) => {
                  setTitle(chosen);
                  setTitleSuggestions([]);
                }}
                onSummarize={handleSummarizeForm}
                onEnhanceContent={handleEnhanceContent}
                onApplySuggestedTags={() => {
                  const merged = Array.from(new Set([...tags, ...suggestedTags]));
                  setTags(merged);
                  showToast('Đã áp dụng thẻ gợi ý!', 'success');
                }}
                onSave={handleSaveNote}
                onReset={() => resetForm()}
                onCancelEdit={() => resetForm()}
                onCopyJson={(str) =>
                  navigator.clipboard
                    .writeText(str)
                    .then(() => showToast('Đã sao chép JSON!', 'success'))
                }
              />
            </motion.div>
          )}

          {currentScreen === 'list' && (
            <motion.div
              key="screen-list"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.16}}
            >
              <NoteListView
                ref={searchInputRef}
                notes={notes}
                filteredNotes={filteredNotes}
                searchKeyword={searchKeyword}
                onSearchChange={setSearchKeyword}
                filterType={filterType}
                onFilterTypeChange={setFilterType}
                sortOrder={sortOrder}
                onSortOrderChange={setSortOrder}
                filterTag={filterTag}
                onFilterTagChange={setFilterTag}
                allTags={allTags}
                onExportJson={handleExportJson}
                onTriggerImport={() => importInputRef.current?.click()}
                onOpenAiChat={() => setAiChatOpen(true)}
                onAddNew={() => {
                  resetForm();
                  setCurrentScreen('form');
                }}
                onOpenDetail={(nid) => {
                  setQuizQuestions([]);
                  setDetailNoteId(nid);
                }}
                onEditNote={handleEditNote}
                onDeleteNote={handleRequestDeleteNote}
                onTogglePin={handleTogglePin}
                onSendReminderEmail={handleRequestSendReminderEmail}
              />
            </motion.div>
          )}

          {currentScreen === 'stats' && (
            <motion.div
              key="screen-stats"
              initial={{opacity: 0, y: 8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.16}}
            >
              <StatsView notes={notes} onClearAllData={handleClearAllData} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Keyboard Shortcuts Footer */}
      <footer className="border-t border-slate-200/70 dark:border-slate-800/70 py-4 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
              Ctrl
            </kbd>{' '}
            +{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
              N
            </kbd>{' '}
            Tạo mới
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
              Ctrl
            </kbd>{' '}
            +{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
              S
            </kbd>{' '}
            Lưu ghi chú
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
              Ctrl
            </kbd>{' '}
            +{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
              F
            </kbd>{' '}
            Tìm kiếm
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-tabular font-semibold text-slate-700 dark:text-slate-200">
              Esc
            </kbd>{' '}
            Đóng hộp thoại
          </span>
        </div>
      </footer>

      {/* Modals */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        palette={palette}
        onSelectPalette={(p) => {
          setPalette(p);
          showToast('Đã đổi bảng màu giao diện!', 'success');
        }}
        notificationPermission={notificationPermission}
        onEnableNotifications={handleEnableNotifications}
        onTestNotification={handleTestNotification}
        user={user}
        profile={userProfile}
        hasGmailToken={hasGmailToken}
        isAuthBusy={isAuthBusy}
        onSaveProfile={handleSaveProfile}
        onOpenAuth={() => setAuthModalOpen(true)}
        onExportJson={handleExportJson}
        onTriggerImport={() => importInputRef.current?.click()}
        onPwaInstalled={() =>
          showToast('Đã cài đặt ứng dụng lên thiết bị của bạn!', 'success')
        }
      />

      <AuthModal
        open={authModalOpen}
        user={user}
        profile={userProfile}
        hasGmailToken={hasGmailToken}
        isBusy={isAuthBusy}
        onClose={() => setAuthModalOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        onEmailSignIn={handleEmailSignIn}
        onEmailRegister={handleEmailRegister}
        onResendVerification={handleResendVerification}
        onRefreshUser={handleRefreshUser}
        onSaveProfile={handleSaveProfile}
        onSignOut={handleSignOut}
      />

      <SendEmailConfirmModal
        note={emailConfirmNote}
        defaultRecipient={defaultReminderRecipient}
        isSending={isSendingEmail}
        onCancel={() => setEmailConfirmNote(null)}
        onConfirmSend={handleConfirmSendEmail}
      />

      <NoteDetailModal
        note={activeDetailNote}
        quizQuestions={quizQuestions}
        isGeneratingQuiz={isGeneratingQuiz}
        isSummarizing={isSummarizingModal}
        onClose={() => setDetailNoteId(null)}
        onShare={handleShareNote}
        onSendEmail={handleRequestSendReminderEmail}
        onSummarize={handleSummarizeInModal}
        onGenerateQuiz={handleGenerateQuiz}
        onEdit={handleEditNote}
        onDelete={handleRequestDeleteNote}
      />

      <AiChatModal
        open={aiChatOpen}
        messages={chatMessages}
        notes={notes}
        isSending={isSendingChat}
        onClose={() => setAiChatOpen(false)}
        onSend={handleSendChat}
        onClearHistory={() => setChatMessages([])}
        onSelectNote={(nid) => {
          setAiChatOpen(false);
          setQuizQuestions([]);
          setDetailNoteId(nid);
        }}
      />

      <ImportConfirmModal
        pendingCount={pendingImportNotes ? pendingImportNotes.length : null}
        onCancel={() => setPendingImportNotes(null)}
        onMerge={async () => {
          if (pendingImportNotes) {
            if (isCloudVerified && user) {
              for (const n of pendingImportNotes) {
                await saveNoteToFirestore(user.uid, n);
              }
            } else {
              setNotes((prev) => [...pendingImportNotes, ...prev]);
            }
            setCurrentScreen('list');
            showToast('Đã gộp dữ liệu ghi chú!', 'success');
          }
          setPendingImportNotes(null);
        }}
        onOverwrite={async () => {
          if (pendingImportNotes) {
            if (isCloudVerified && user) {
              await batchDeleteAllUserNotes(
                user.uid,
                notes.map((n) => n.id),
              );
              for (const n of pendingImportNotes) {
                await saveNoteToFirestore(user.uid, n);
              }
            } else {
              setNotes([...pendingImportNotes]);
            }
            setCurrentScreen('list');
            showToast('Đã ghi đè dữ liệu ghi chú!', 'success');
          }
          setPendingImportNotes(null);
        }}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        onCancel={() => setConfirmState((prev) => ({...prev, open: false}))}
        onConfirm={confirmState.onConfirm}
      />
    </div>
  );
}
