import {forwardRef} from 'react';
import {motion} from 'motion/react';
import {
  BellRing,
  Download,
  Eye,
  FileText,
  Mail,
  MessageSquareText,
  Pencil,
  Pin,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {Note, NoteType, SortOrder} from '../types/note';
import {
  NOTE_COLOR_THEMES,
  NOTE_TYPES,
  TYPE_VISUALS,
  formatReminderLabel,
  isReminderDue,
} from '../utils/notes';
import {TypeIllustration} from './TypeIllustration';

interface NoteListViewProps {
  notes: Note[];
  filteredNotes: Note[];
  searchKeyword: string;
  onSearchChange: (val: string) => void;
  filterType: 'ALL' | NoteType;
  onFilterTypeChange: (val: 'ALL' | NoteType) => void;
  sortOrder: SortOrder;
  onSortOrderChange: (val: SortOrder) => void;
  filterTag: string;
  onFilterTagChange: (val: string) => void;
  allTags: string[];
  onExportJson: () => void;
  onTriggerImport: () => void;
  onOpenAiChat: () => void;
  onAddNew: () => void;
  onOpenDetail: (noteId: number) => void;
  onEditNote: (noteId: number) => void;
  onDeleteNote: (noteId: number) => void;
  onTogglePin: (noteId: number) => void;
  onSendReminderEmail: (note: Note) => void;
}

export const NoteListView = forwardRef<HTMLInputElement, NoteListViewProps>(
  function NoteListView(
    {
      notes,
      filteredNotes,
      searchKeyword,
      onSearchChange,
      filterType,
      onFilterTypeChange,
      sortOrder,
      onSortOrderChange,
      filterTag,
      onFilterTagChange,
      allTags,
      onExportJson,
      onTriggerImport,
      onOpenAiChat,
      onAddNew,
      onOpenDetail,
      onEditNote,
      onDeleteNote,
      onTogglePin,
      onSendReminderEmail,
    },
    searchInputRef,
  ) {
    const typeCounts: Record<NoteType, number> = {
      PDF: 0,
      Video: 0,
      Link: 0,
      'Ghi chú': 0,
    };
    notes.forEach((n) => {
      typeCounts[n.type] += 1;
    });

    return (
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white">
              Kho ghi chú của bạn
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Tìm kiếm nhanh, ghim ghi chú quan trọng và trao đổi cùng trợ lý AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportJson}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4 text-sky-500" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={onTriggerImport}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4 text-emerald-500" />
              <span>Import JSON</span>
            </button>

            <button
              type="button"
              onClick={onOpenAiChat}
              className="btn-ai-gradient px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4" />
              <span>Hỏi đáp AI</span>
            </button>

            <button
              type="button"
              onClick={onAddNew}
              className="btn-accent-gradient px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm ghi chú</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchKeyword}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm theo tiêu đề, nội dung hoặc thẻ..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)] transition-all"
              />
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Lọc theo loại tài liệu"
                value={filterType}
                onChange={(e) => onFilterTypeChange(e.target.value as 'ALL' | NoteType)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="ALL">Loại: Tất cả</option>
                {NOTE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Sắp xếp ghi chú"
                value={sortOrder}
                onChange={(e) => onSortOrderChange(e.target.value as SortOrder)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="newest">Sắp xếp: Mới nhất</option>
                <option value="oldest">Sắp xếp: Cũ nhất</option>
                <option value="az">Sắp xếp: Theo tên A-Z</option>
                <option value="type">Sắp xếp: Theo loại</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Lọc theo thẻ"
                value={filterTag}
                onChange={(e) => onFilterTagChange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="ALL">Thẻ: Tất cả</option>
                {allTags.map((t) => (
                  <option key={t} value={t}>
                    #{t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Segmented Type Strip + Tabular Summary */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onFilterTypeChange('ALL')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  filterType === 'ALL'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Tất cả ({notes.length})
              </button>
              {NOTE_TYPES.map((t) => {
                const visual = TYPE_VISUALS[t];
                const active = filterType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onFilterTypeChange(active ? 'ALL' : t)}
                    className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'text-white shadow-sm'
                        : 'bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                    }`}
                    style={active ? {backgroundColor: visual.hex} : undefined}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${active ? 'bg-white' : visual.dotClass}`}
                    />
                    <span>{t}</span>
                    <span className="font-mono-tabular opacity-85">({typeCounts[t]})</span>
                  </button>
                );
              })}
            </div>

            <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
              Hiển thị {filteredNotes.length}/{notes.length} ghi chú
            </span>
          </div>
        </div>

        {/* Notes Grid or Empty State */}
        {filteredNotes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 py-16 px-6 text-center space-y-4">
            <div
              className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-white shadow-lg"
              style={{backgroundImage: 'var(--accent-gradient)'}}
            >
              <FileText className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {notes.length === 0
                  ? 'Chưa có ghi chú nào'
                  : 'Không tìm thấy ghi chú phù hợp'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {notes.length === 0
                  ? 'Hãy tạo ghi chú đầu tiên với sắc màu riêng và tóm tắt thông minh bằng AI.'
                  : 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc để xem các ghi chú khác.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onAddNew}
              className="btn-accent-gradient px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm ghi chú đầu tiên</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredNotes.map((note, idx) => {
              const colorTheme = NOTE_COLOR_THEMES[note.color];
              const typeVisual = TYPE_VISUALS[note.type];
              const isDueNow = isReminderDue(note);
              const reminderLabel = formatReminderLabel(note);
              const excerpt =
                note.content.length > 130 ? `${note.content.slice(0, 130)}...` : note.content;

              return (
                <motion.article
                  key={note.id}
                  layout
                  initial={{opacity: 0, y: 10}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.2, delay: Math.min(idx * 0.03, 0.18)}}
                  onClick={() => onOpenDetail(note.id)}
                  className={`group rounded-2xl border overflow-hidden flex flex-col justify-between cursor-pointer transition-all duration-200 hover:-translate-y-0.5 ${
                    colorTheme.cardClass
                  } ${colorTheme.hoverShadow} ${
                    isDueNow ? 'ring-2 ring-rose-500/75' : ''
                  }`}
                >
                  <div>
                    {/* Vibrant Top Chromatic Accent Strip */}
                    <div className={`h-1.5 w-full bg-gradient-to-r ${colorTheme.topBarClass}`} />

                    <div className="p-5 space-y-3">
                      {/* Clean Metadata Line + Pin Button */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <TypeIllustration type={note.type} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs font-semibold">
                              <span className={typeVisual.textClass}>{note.type}</span>
                              {note.isPinned && (
                                <>
                                  <span className="text-slate-300 dark:text-slate-600">·</span>
                                  <span className="text-amber-600 dark:text-amber-400">
                                    Đã ghim
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                              {note.date}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTogglePin(note.id);
                          }}
                          title={note.isPinned ? 'Bỏ ghim' : 'Ghim ghi chú'}
                          aria-label={note.isPinned ? 'Bỏ ghim' : 'Ghim ghi chú'}
                          className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                            note.isPinned
                              ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                              : 'bg-white/80 dark:bg-slate-800/80 text-slate-400 border-slate-200 dark:border-slate-700 hover:text-amber-500 hover:border-amber-300'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Reminder schedule or due alert */}
                      {reminderLabel && (
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold font-mono-tabular ${
                              isDueNow
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            <BellRing className="w-3.5 h-3.5" />
                            <span>
                              {isDueNow ? `Đến hạn: ${reminderLabel}` : `Nhắc: ${reminderLabel}`}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSendReminderEmail(note);
                            }}
                            title="Gửi nhắc nhở qua Email"
                            className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>{note.reminderEmailSent ? 'Đã gửi' : 'Gửi Email'}</span>
                          </button>
                        </div>
                      )}

                      {/* Title */}
                      <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white leading-snug line-clamp-2 break-words">
                        {note.title}
                      </h3>

                      {/* Excerpt */}
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 break-words">
                        {excerpt}
                      </p>

                      {/* Unboxed clean typographic tags */}
                      {note.tags.length > 0 && (
                        <div className="pt-1 flex flex-wrap gap-x-2.5 gap-y-1 text-xs font-medium text-indigo-600 dark:text-indigo-300">
                          {note.tags.map((t) => (
                            <span key={t}>#{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="px-5 py-3 border-t border-slate-200/70 dark:border-slate-800/70 bg-white/50 dark:bg-slate-950/30 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetail(note.id);
                      }}
                      className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 hover:border-sky-400 hover:text-sky-600 dark:hover:text-sky-300 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Xem</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditNote(note.id);
                      }}
                      className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-300 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Sửa</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNote(note.id);
                      }}
                      className="flex-1 py-1.5 px-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 hover:border-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    );
  },
);
