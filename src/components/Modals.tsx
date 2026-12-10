import {useEffect, useRef, useState, type FormEvent} from 'react';
import {
  AlertTriangle,
  BellRing,
  BrainCircuit,
  ExternalLink,
  Globe,
  HelpCircle,
  Mail,
  MessageSquareText,
  Pencil,
  Send,
  Share2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {ChatMessage, Note, QuizQuestion} from '../types/note';
import {
  NOTE_COLOR_THEMES,
  TYPE_VISUALS,
  countWords,
  formatReminderLabel,
  isReminderDue,
  sanitizeURL,
} from '../utils/notes';
import {MarkdownText} from './MarkdownText';
import {TypeIllustration} from './TypeIllustration';

/* =========================================================
   1. MODAL CHI TIẾT GHI CHÚ + TÓM TẮT AI + QUIZ TƯƠNG TÁC
   ========================================================= */
interface NoteDetailModalProps {
  note: Note | null;
  quizQuestions: QuizQuestion[];
  isGeneratingQuiz: boolean;
  isSummarizing: boolean;
  onClose: () => void;
  onShare: (note: Note) => void;
  onSendEmail: (note: Note) => void;
  onSummarize: (note: Note) => void;
  onGenerateQuiz: (note: Note) => void;
  onEdit: (noteId: number) => void;
  onDelete: (noteId: number) => void;
}

export function NoteDetailModal({
  note,
  quizQuestions,
  isGeneratingQuiz,
  isSummarizing,
  onClose,
  onShare,
  onSendEmail,
  onSummarize,
  onGenerateQuiz,
  onEdit,
  onDelete,
}: NoteDetailModalProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    setSelectedAnswers({});
  }, [note?.id, quizQuestions]);

  if (!note) return null;

  const colorTheme = NOTE_COLOR_THEMES[note.color];
  const typeVisual = TYPE_VISUALS[note.type];
  const words = countWords(note.content);
  const readMinutes = Math.max(1, Math.ceil(words / 200));
  const safeHref = sanitizeURL(note.url);
  const createdFormatted = note.createdAt
    ? new Date(note.createdAt).toLocaleString('vi-VN')
    : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detailModalTitle"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border shadow-2xl ${colorTheme.modalClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`h-2 w-full bg-gradient-to-r ${colorTheme.topBarClass}`} />

        <div className="p-6 sm:p-7 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <TypeIllustration type={note.type} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className={typeVisual.textClass}>{note.type}</span>
                  {note.isPinned && (
                    <>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-amber-600 dark:text-amber-400">Đã ghim</span>
                    </>
                  )}
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
                    {note.date}
                  </span>
                </div>
                <h3
                  id="detailModalTitle"
                  className="font-display font-bold text-xl sm:text-2xl text-slate-900 dark:text-white mt-1 break-words"
                >
                  {note.title}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng chi tiết"
              className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content Body */}
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/85 dark:bg-slate-950/60 p-4 sm:p-5 text-sm sm:text-[15px] text-slate-800 dark:text-slate-200">
            <MarkdownText content={note.content} />
          </div>

          {/* Meta stats */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
            <span>
              {words} từ · ~{readMinutes} phút đọc
            </span>
            {createdFormatted && <span>Lưu lúc: {createdFormatted}</span>}
          </div>

          {note.reminder && (
            <div
              className={`flex items-center gap-2 text-xs font-semibold font-mono-tabular ${
                isReminderDue(note)
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              <BellRing className="w-4 h-4" />
              <span>Nhắc nhở: {formatReminderLabel(note)}</span>
              {note.reminderEmailSent && (
                <span className="text-emerald-600 dark:text-emerald-400">· Đã gửi Email</span>
              )}
            </div>
          )}

          {/* URL */}
          {safeHref && (
            <div className="text-sm flex items-center gap-2 break-all">
              <ExternalLink className="w-4 h-4 text-sky-500 shrink-0" />
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-600 dark:text-sky-400 hover:underline font-medium"
              >
                {note.url}
              </a>
            </div>
          )}

          {/* Tags */}
          {note.tags.length > 0 && (
            <div className="flex flex-wrap gap-2.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              {note.tags.map((t) => (
                <span key={t}>#{t}</span>
              ))}
            </div>
          )}

          {/* AI Summary */}
          {note.aiSummary && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/80 dark:bg-indigo-950/40 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tóm tắt AI</span>
              </div>
              <div className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                <MarkdownText content={note.aiSummary} />
              </div>
            </div>
          )}

          {/* Interactive Quiz */}
          {quizQuestions.length > 0 && (
            <div className="rounded-xl border border-violet-200 dark:border-violet-800/70 bg-violet-50/70 dark:bg-violet-950/35 p-4 sm:p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-violet-800 dark:text-violet-200">
                <BrainCircuit className="w-4 h-4" />
                <span>Câu hỏi ôn tập từ ghi chú</span>
              </div>

              <div className="space-y-4">
                {quizQuestions.map((q, qIdx) => {
                  const chosen = selectedAnswers[qIdx];
                  const answered = typeof chosen === 'number';
                  return (
                    <div
                      key={qIdx}
                      className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-violet-200/70 dark:border-violet-800/50 p-4 space-y-3"
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {qIdx + 1}. {q.question}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isCorrect = oIdx === q.correctIndex;
                          const isChosen = chosen === oIdx;
                          let style =
                            'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-violet-400';

                          if (answered) {
                            if (isCorrect) {
                              style =
                                'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-semibold';
                            } else if (isChosen) {
                              style =
                                'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({...prev, [qIdx]: oIdx}))
                              }
                              className={`text-left text-xs sm:text-sm px-3 py-2 rounded-lg border transition-colors cursor-pointer ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && q.explanation && (
                        <div className="rounded-lg bg-violet-50/80 dark:bg-violet-950/40 border border-violet-200/70 dark:border-violet-800/50 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          <strong className="text-violet-700 dark:text-violet-300">Giải thích:</strong>{' '}
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onSendEmail(note)}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Gửi Email nhắc</span>
            </button>

            <button
              type="button"
              onClick={() => onShare(note)}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-sky-500" />
              <span>Chia sẻ</span>
            </button>

            <button
              type="button"
              onClick={() => onSummarize(note)}
              disabled={isSummarizing}
              className="btn-ai-gradient px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSummarizing ? 'Đang tóm tắt...' : 'Tóm tắt lại'}</span>
            </button>

            <button
              type="button"
              onClick={() => onGenerateQuiz(note)}
              disabled={isGeneratingQuiz}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{isGeneratingQuiz ? 'Đang tạo quiz...' : 'Ôn tập AI'}</span>
            </button>

            <button
              type="button"
              onClick={() => onEdit(note.id)}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-amber-400 hover:text-amber-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Sửa</span>
            </button>

            <button
              type="button"
              onClick={() => onDelete(note.id)}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   2. MODAL CHAT HỎI ĐÁP AI VỀ GHI CHÚ
   ========================================================= */
interface AiChatModalProps {
  open: boolean;
  messages: ChatMessage[];
  notes: Note[];
  isSending: boolean;
  onClose: () => void;
  onSend: (
    question: string,
    options: {deepThinking: boolean; useWebSearch: boolean},
  ) => void;
  onClearHistory: () => void;
  onSelectNote: (noteId: number) => void;
}

const QUICK_PROMPTS = [
  'Tổng hợp việc cần làm & lịch nhắc nhở sắp tới',
  'Rút ra các ý chính quan trọng từ toàn bộ ghi chú',
  'Lập kế hoạch hành động ưu tiên dựa trên ghi chú',
];

export function AiChatModal({
  open,
  messages,
  notes,
  isSending,
  onClose,
  onSend,
  onClearHistory,
  onSelectNote,
}: AiChatModalProps) {
  const [draft, setDraft] = useState('');
  const [deepThinking, setDeepThinking] = useState(true);
  const [useWebSearch, setUseWebSearch] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [open, messages, isSending]);

  if (!open) return null;

  const triggerSend = (text: string) => {
    const cleaned = text.trim();
    if (!cleaned || isSending) return;
    onSend(cleaned, {deepThinking, useWebSearch});
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || isSending) return;
    setDraft('');
    triggerSend(cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aiChatTitle"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-6 py-4 flex items-center justify-between text-white shrink-0"
          style={{backgroundImage: 'var(--ai-gradient)'}}
        >
          <div className="flex items-center gap-2.5">
            <MessageSquareText className="w-5 h-5" />
            <div>
              <h3 id="aiChatTitle" className="font-display font-bold text-lg leading-tight">
                Trợ lý AI suy luận chuyên sâu
              </h3>
              <p className="text-[11px] text-white/85">
                Phân tích {notes.length} ghi chú · Hội thoại đa lượt · Miễn phí
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chat"
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Toggles */}
        <div className="px-5 py-2.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDeepThinking((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
              deepThinking
                ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>Suy luận sâu {deepThinking ? '(Bật)' : '(Tắt)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setUseWebSearch((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
              useWebSearch
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Tra cứu Web {useWebSearch ? '(Bật)' : '(Tắt)'}</span>
          </button>
        </div>

        <div className="p-5 space-y-4 flex-1 min-h-0 flex flex-col">
          <div
            ref={listRef}
            className="flex-1 min-h-[260px] max-h-[380px] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 space-y-3"
          >
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="max-w-[90%] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-700 dark:text-slate-200 shadow-sm leading-relaxed">
                  Xin chào! Tôi có thể phân tích chéo, tổng hợp lịch nhắc nhở hoặc lập kế hoạch hành
                  động từ <strong>{notes.length}</strong> ghi chú của bạn. Bật{' '}
                  <strong>Tra cứu Web</strong> nếu bạn muốn kết hợp kiến thức thực tế mới nhất!
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp}
                      type="button"
                      onClick={() => triggerSend(qp)}
                      className="text-left text-xs font-medium px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-colors cursor-pointer"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'text-white shadow-sm whitespace-pre-wrap'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-sm'
                    }`}
                    style={msg.role === 'user' ? {backgroundImage: 'var(--accent-gradient)'} : undefined}
                  >
                    {msg.modeLabel && msg.role === 'ai' && (
                      <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mb-1.5">
                        {msg.modeLabel}
                      </div>
                    )}

                    {msg.role === 'ai' ? (
                      <MarkdownText content={msg.text} />
                    ) : (
                      msg.text
                    )}

                    {msg.matchedNoteIds && msg.matchedNoteIds.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Ghi chú liên quan:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.matchedNoteIds.map((nid) => {
                            const found = notes.find((n) => n.id === nid);
                            if (!found) return null;
                            return (
                              <button
                                key={nid}
                                type="button"
                                onClick={() => onSelectNote(nid)}
                                className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors cursor-pointer"
                              >
                                {found.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Nguồn tham khảo Web:
                        </div>
                        <div className="flex flex-col gap-1">
                          {msg.sources.map((src, idx) => (
                            <a
                              key={idx}
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 break-all"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>{src.title}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Gợi ý hỏi tiếp:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.followUpSuggestions.map((sug, idx) => (
                            <button
                              key={idx}
                              type="button"
                              disabled={isSending}
                              onClick={() => triggerSend(sug)}
                              className="text-left text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {sug}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {isSending && (
              <div className="max-w-[75%] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                {deepThinking
                  ? 'Đang suy luận sâu và đối chiếu dữ liệu...'
                  : 'Đang phân tích ghi chú...'}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 shrink-0">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Đặt câu hỏi hoặc yêu cầu AI lập kế hoạch..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={isSending || !draft.trim()}
              className="btn-accent-gradient px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Gửi</span>
            </button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs font-medium text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
            >
              Xóa lịch sử trò chuyện
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   3. MODAL XÁC NHẬN IMPORT JSON (GỘP / GHI ĐÈ)
   ========================================================= */
interface ImportConfirmModalProps {
  pendingCount: number | null;
  onCancel: () => void;
  onMerge: () => void;
  onOverwrite: () => void;
}

export function ImportConfirmModal({
  pendingCount,
  onCancel,
  onMerge,
  onOverwrite,
}: ImportConfirmModalProps) {
  if (pendingCount === null) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 text-center space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          Nhập dữ liệu JSON
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Tìm thấy <strong className="font-mono-tabular">{pendingCount}</strong> ghi chú trong
          file. Bạn muốn gộp thêm vào danh sách hiện tại hay ghi đè toàn bộ?
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onMerge}
            className="btn-ai-gradient px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
          >
            Gộp dữ liệu
          </button>
          <button
            type="button"
            onClick={onOverwrite}
            className="btn-accent-gradient px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
          >
            Ghi đè
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   4. MODAL XÁC NHẬN CHUNG (XÓA / XÓA TOÀN BỘ)
   ========================================================= */
interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 text-center space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">
          {title}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{message}</p>
        <div className="flex justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer transition-colors"
          >
            Xác nhận
          </button>
        </div>
      </div>
    </div>
  );
}
