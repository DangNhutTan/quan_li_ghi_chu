import {useState, type FormEvent, type KeyboardEvent} from 'react';
import {
  BellRing,
  Calendar,
  Check,
  Clock,
  Copy,
  Globe,
  Link2,
  ListChecks,
  Maximize2,
  Minimize2,
  RotateCcw,
  Save,
  Sparkles,
  Tag,
  Wand2,
  X,
} from 'lucide-react';
import type {Note, NoteColor, NoteType} from '../types/note';
import {
  NOTE_COLOR_THEMES,
  NOTE_TYPES,
  TYPE_VISUALS,
  VALID_COLORS,
  countWords,
} from '../utils/notes';
import {MarkdownText} from './MarkdownText';
import {TypeIllustration} from './TypeIllustration';

interface NoteEditorViewProps {
  editingNoteId: number | null;
  editingTitlePreview: string;
  title: string;
  setTitle: (val: string) => void;
  date: string;
  setDate: (val: string) => void;
  reminder: string;
  setReminder: (val: string) => void;
  reminderTime: string;
  setReminderTime: (val: string) => void;
  selectedType: NoteType;
  setSelectedType: (val: NoteType) => void;
  url: string;
  setUrl: (val: string) => void;
  content: string;
  setContent: (val: string) => void;
  tags: string[];
  setTags: (val: string[]) => void;
  selectedColor: NoteColor;
  setSelectedColor: (val: NoteColor) => void;
  aiSummary: string;
  suggestedTags: string[];
  titleSuggestions: string[];
  isSuggestingTitles: boolean;
  isSummarizing: boolean;
  isEnhancing: boolean;
  lastSavedNote: Note | null;
  onDismissJson: () => void;
  onSuggestTitles: () => void;
  onSelectSuggestedTitle: (title: string) => void;
  onSummarize: () => void;
  onEnhanceContent: (mode: 'polish' | 'checklist' | 'url_extract') => void;
  onApplySuggestedTags: () => void;
  onSave: () => void;
  onReset: () => void;
  onCancelEdit: () => void;
  onCopyJson: (jsonStr: string) => void;
}

export function NoteEditorView({
  editingNoteId,
  editingTitlePreview,
  title,
  setTitle,
  date,
  setDate,
  reminder,
  setReminder,
  reminderTime,
  setReminderTime,
  selectedType,
  setSelectedType,
  url,
  setUrl,
  content,
  setContent,
  tags,
  setTags,
  selectedColor,
  setSelectedColor,
  aiSummary,
  suggestedTags,
  titleSuggestions,
  isSuggestingTitles,
  isSummarizing,
  isEnhancing,
  lastSavedNote,
  onDismissJson,
  onSuggestTitles,
  onSelectSuggestedTitle,
  onSummarize,
  onEnhanceContent,
  onApplySuggestedTags,
  onSave,
  onReset,
  onCancelEdit,
  onCopyJson,
}: NoteEditorViewProps) {
  const [tagDraft, setTagDraft] = useState('');
  const [isFocusMode, setIsFocusMode] = useState(false);

  const hasTitle = title.trim().length > 0;
  const hasContent = content.trim().length > 0;
  const hasTags = tags.length > 0;
  const stepStates = [hasTitle, hasContent, hasTags];
  const firstIncompleteIdx = stepStates.findIndex((done) => !done);

  const steps = [
    {label: 'Thông tin cơ bản', color: 'from-rose-500 to-orange-500'},
    {label: 'Nội dung chi tiết', color: 'from-violet-500 to-indigo-500'},
    {label: 'Phân loại & Màu sắc', color: 'from-emerald-500 to-teal-500'},
  ];

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const cleaned = tagDraft.trim();
      if (cleaned && !tags.includes(cleaned)) {
        setTags([...tags, cleaned]);
      }
      setTagDraft('');
    } else if (e.key === 'Backspace' && tagDraft === '' && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave();
  };

  const previewTheme = NOTE_COLOR_THEMES[selectedColor];
  const wordCount = countWords(content);
  const charCount = content.length;

  return (
    <div className="space-y-6">
      {/* Banner when editing */}
      {editingNoteId !== null && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 dark:from-amber-950/50 dark:via-orange-950/40 dark:to-rose-950/40 border border-amber-300/80 dark:border-amber-700/60">
          <div className="flex items-center gap-2.5 text-sm font-medium text-amber-950 dark:text-amber-100">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
            <span>
              Đang chỉnh sửa: <strong className="font-semibold">{editingTitlePreview}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            Hủy chỉnh sửa
          </button>
        </div>
      )}

      {/* 3-Step Vibrant Progress Bar */}
      <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 sm:px-6 shadow-sm">
        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          {steps.map((step, index) => {
            const done = stepStates[index];
            const active = !done && index === firstIncompleteIdx;
            return (
              <div key={step.label} className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-all duration-200 ${
                    done
                      ? `bg-gradient-to-br ${step.color} text-white shadow-sm`
                      : active
                        ? 'text-white shadow-sm ring-4 ring-[var(--accent-glow)]'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                  }`}
                  style={active ? {backgroundImage: 'var(--accent-gradient)'} : undefined}
                >
                  {done ? <Check className="w-4 h-4" /> : index + 1}
                </div>
                <div className="min-w-0">
                  <div
                    className={`text-xs sm:text-sm font-semibold truncate ${
                      done || active
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {step.label}
                  </div>
                  <div className="hidden sm:block h-1 mt-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${step.color}`}
                      style={{width: done ? '100%' : active ? '45%' : '0%'}}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Balanced 2-Column Workspace */}
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Primary Writing & Type Selection */}
        <div className="lg:col-span-7 space-y-5 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
          {/* Title & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8 space-y-2">
              <label
                htmlFor="noteTitle"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                Tiêu đề ghi chú <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="noteTitle"
                  type="text"
                  maxLength={100}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nhập tiêu đề ngắn gọn, súc tích..."
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)] transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={onSuggestTitles}
                  disabled={isSuggestingTitles}
                  className="btn-ai-gradient px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{isSuggestingTitles ? 'Đang tạo...' : 'Gợi ý AI'}</span>
                </button>
              </div>

              {titleSuggestions.length > 0 && (
                <div className="p-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 space-y-2">
                  <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    Chọn nhanh tiêu đề gợi ý từ AI:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {titleSuggestions.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSelectSuggestedTitle(item)}
                        className="text-left text-xs font-medium px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-indigo-200 dark:border-indigo-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="sm:col-span-4 space-y-2">
              <label
                htmlFor="noteDate"
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                <Calendar className="w-4 h-4 text-[var(--accent)]" />
                <span>Ngày tạo</span>
              </label>
              <input
                id="noteDate"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm font-mono-tabular text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)] transition-all"
              />
            </div>
          </div>

          {/* 4 Colorful Document Type Cards */}
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
              Loại tài liệu
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {NOTE_TYPES.map((type) => {
                const visual = TYPE_VISUALS[type];
                const isSelected = selectedType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`group p-3.5 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex flex-col items-center text-center gap-2.5 hover:-translate-y-0.5 ${
                      isSelected
                        ? visual.activeClass
                        : 'bg-slate-50/70 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <TypeIllustration type={type} />
                    <div>
                      <div
                        className={`text-sm font-semibold ${
                          isSelected ? visual.textClass : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {visual.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                        {visual.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conditional URL Input + AI URL Reader */}
          {(selectedType === 'Link' || selectedType === 'Video') && (
            <div className="space-y-2">
              <label
                htmlFor="noteUrl"
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                <Link2 className="w-4 h-4 text-sky-500" />
                <span>Đường dẫn URL ({selectedType})</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="noteUrl"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/tai-lieu"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => onEnhanceContent('url_extract')}
                  disabled={isEnhancing || !url.trim()}
                  className="btn-ai-gradient px-3.5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{isEnhancing ? 'Đang đọc...' : 'AI Đọc URL'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Content Area (supports Focus Mode overlay) */}
          <div
            className={
              isFocusMode
                ? 'fixed inset-0 z-50 bg-white dark:bg-slate-950 p-6 sm:p-10 flex flex-col gap-4'
                : 'space-y-2'
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="noteContent"
                className="text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                Nội dung <span className="text-rose-500">*</span>
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEnhanceContent('polish')}
                  disabled={isEnhancing || !content.trim()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{isEnhancing ? 'Đang xử lý...' : 'AI Chuẩn hóa'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onEnhanceContent('checklist')}
                  disabled={isEnhancing || !content.trim()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <ListChecks className="w-3 h-3" />
                  <span>Tạo Checklist</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFocusMode((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  {isFocusMode ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>Thu nhỏ</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Mở rộng</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <textarea
              id="noteContent"
              maxLength={500}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập nội dung ghi chú... (Hỗ trợ Markdown: **in đậm**, *in nghiêng*, - gạch đầu dòng)"
              className={`w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm sm:text-[15px] leading-relaxed text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)] transition-all resize-y ${
                isFocusMode ? 'flex-1 text-base' : 'min-h-[168px]'
              }`}
              required
            />

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Hỗ trợ **in đậm**, *in nghiêng*, - danh sách
              </span>
              <span
                className={`font-mono-tabular font-semibold ${
                  charCount >= 450
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {charCount}/500 ký tự · {wordCount} từ
              </span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onReset}
              className="px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm mới</span>
            </button>

            <button
              type="button"
              onClick={onSummarize}
              disabled={isSummarizing}
              className="btn-ai-gradient px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSummarizing ? 'Đang tóm tắt...' : 'Tóm tắt bằng AI'}</span>
            </button>

            <button
              type="submit"
              className="btn-accent-gradient px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{editingNoteId !== null ? 'Cập nhật ghi chú' : 'Lưu ghi chú'}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Tags, Color, Reminder, Live Preview & AI Summary */}
        <div className="lg:col-span-5 space-y-5">
          {/* Classification & Styling Card */}
          <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
            {/* Tags Input */}
            <div className="space-y-2">
              <label
                htmlFor="tagInput"
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                <Tag className="w-4 h-4 text-[var(--accent)]" />
                <span>Thẻ phân loại</span>
              </label>
              <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 focus-within:bg-white dark:focus-within:bg-slate-950 focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent-glow)] transition-all">
                {tags.map((tag, idx) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-200 border border-indigo-200/80 dark:border-indigo-700/60"
                  >
                    <span>#{tag}</span>
                    <button
                      type="button"
                      onClick={() => setTags(tags.filter((_, i) => i !== idx))}
                      aria-label={`Xóa thẻ ${tag}`}
                      className="hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <input
                  id="tagInput"
                  type="text"
                  value={tagDraft}
                  onChange={(e) => setTagDraft(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder={tags.length === 0 ? 'Nhập thẻ rồi nhấn Enter...' : 'Thêm thẻ...'}
                  className="flex-1 min-w-[120px] bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none py-1"
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nhấn Enter để thêm thẻ, Backspace để xóa nhanh.
              </p>
            </div>

            {/* Reminder Date & Time */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="noteReminder"
                  className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100"
                >
                  <BellRing className="w-4 h-4 text-amber-500" />
                  <span>Ngày & Hạn giờ nhắc nhở</span>
                </label>
                {(reminder || reminderTime) && (
                  <button
                    type="button"
                    onClick={() => {
                      setReminder('');
                      setReminderTime('');
                    }}
                    className="text-[11px] font-medium text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    Xóa hẹn giờ
                  </button>
                )}
              </div>
              <div className="grid grid-cols-12 gap-2">
                <input
                  id="noteReminder"
                  type="date"
                  value={reminder}
                  onChange={(e) => {
                    setReminder(e.target.value);
                    if (e.target.value && !reminderTime) {
                      setReminderTime('09:00');
                    }
                  }}
                  className="col-span-7 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm font-mono-tabular text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all"
                />
                <div className="col-span-5 relative flex items-center">
                  <Clock className="w-3.5 h-3.5 text-amber-500 absolute left-2.5 pointer-events-none" />
                  <input
                    id="noteReminderTime"
                    type="time"
                    aria-label="Hạn giờ nhắc nhở"
                    title="Chọn hạn giờ nhắc nhở"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="w-full pl-8 pr-2 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-amber-50/60 dark:bg-amber-950/30 text-sm font-mono-tabular text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-1">
                  Hạn giờ nhanh:
                </span>
                {['08:00', '12:00', '17:30', '20:00'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setReminderTime(preset)}
                    className={`px-2 py-0.5 rounded-md font-mono-tabular text-[11px] font-semibold border transition-colors cursor-pointer ${
                      reminderTime === preset
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* 7 Color Swatches */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  Sắc thái thẻ ghi chú
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {NOTE_COLOR_THEMES[selectedColor].label}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {VALID_COLORS.map((colorKey) => {
                  const theme = NOTE_COLOR_THEMES[colorKey];
                  const active = selectedColor === colorKey;
                  return (
                    <button
                      key={colorKey}
                      type="button"
                      onClick={() => setSelectedColor(colorKey)}
                      title={theme.label}
                      aria-label={`Chọn màu ${theme.label}`}
                      className={`w-9 h-9 rounded-xl border transition-all duration-150 flex items-center justify-center cursor-pointer hover:scale-105 ${
                        active
                          ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-105'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                      style={{
                        backgroundColor:
                          colorKey === 'default' ? 'var(--surface-subtle)' : theme.swatchHex,
                      }}
                    >
                      {active && (
                        <Check
                          className={`w-4 h-4 ${
                            colorKey === 'default'
                              ? 'text-slate-800 dark:text-white'
                              : 'text-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Preview Card */}
          <div
            className={`rounded-2xl border overflow-hidden transition-all duration-200 ${previewTheme.cardClass}`}
          >
            <div className={`h-1.5 w-full bg-gradient-to-r ${previewTheme.topBarClass}`} />
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Xem trước trực tiếp
                </span>
                <span className="font-mono-tabular">
                  {selectedType} · {wordCount} từ
                  {reminder ? ` · Hẹn ${reminder}${reminderTime ? ` ${reminderTime}` : ''}` : ''}
                </span>
              </div>

              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white break-words">
                {title.trim() || 'Tiêu đề ghi chú sẽ hiển thị ở đây'}
              </h3>

              <div className="text-sm text-slate-700 dark:text-slate-300">
                {content.trim() ? (
                  <MarkdownText
                    content={content.length > 180 ? `${content.slice(0, 180)}...` : content}
                  />
                ) : (
                  <p className="italic text-slate-400 dark:text-slate-500">
                    Nội dung xem trước được cập nhật theo thời gian thực khi bạn gõ.
                  </p>
                )}
              </div>

              {tags.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-300">
                  {tags.map((t) => (
                    <span key={t}>#{t}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AI Summary Box */}
          {aiSummary && (
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/70 bg-gradient-to-br from-indigo-50/90 via-violet-50/70 to-fuchsia-50/70 dark:from-indigo-950/50 dark:via-violet-950/40 dark:to-fuchsia-950/30 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                <Sparkles className="w-4 h-4" />
                <span>Tóm tắt thông minh bởi AI</span>
              </div>
              <div className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                <MarkdownText content={aiSummary} />
              </div>
              {suggestedTags.length > 0 && (
                <div className="pt-3 border-t border-indigo-200/70 dark:border-indigo-800/60 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2 text-xs font-semibold text-violet-700 dark:text-violet-300">
                    {suggestedTags.map((t) => (
                      <span key={t}>#{t}</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={onApplySuggestedTags}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Áp dụng thẻ gợi ý
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </form>

      {/* JSON Output Panel after saving */}
      {lastSavedNote && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 p-5 space-y-3 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Dữ liệu JSON của ghi chú vừa lưu
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onCopyJson(JSON.stringify(lastSavedNote, null, 2))}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép JSON</span>
              </button>
              <button
                type="button"
                onClick={onDismissJson}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
          <pre className="font-mono-tabular text-xs text-slate-300 overflow-x-auto leading-relaxed">
            {JSON.stringify(lastSavedNote, null, 2)}
          </pre>
        </section>
      )}
    </div>
  );
}
