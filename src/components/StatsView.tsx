import {AlertTriangle, BookOpen, CalendarClock, FileStack, Hash} from 'lucide-react';
import type {Note, NoteType} from '../types/note';
import {NOTE_TYPES, TYPE_VISUALS, countWords} from '../utils/notes';

interface StatsViewProps {
  notes: Note[];
  onClearAllData: () => void;
}

export function StatsView({notes, onClearAllData}: StatsViewProps) {
  const totalNotes = notes.length;
  const totalWords = notes.reduce((sum, n) => sum + countWords(n.content), 0);
  const latestDate =
    notes.length > 0 ? [...notes].sort((a, b) => b.id - a.id)[0].date : '—';

  const typeCounts: Record<NoteType, number> = {
    PDF: 0,
    Video: 0,
    Link: 0,
    'Ghi chú': 0,
  };
  notes.forEach((n) => {
    typeCounts[n.type] += 1;
  });

  // Donut gradient segments
  const gradientStops: string[] = [];
  let angle = 0;
  NOTE_TYPES.forEach((t) => {
    const count = typeCounts[t];
    if (count > 0 && totalNotes > 0) {
      const deg = (count / totalNotes) * 360;
      gradientStops.push(`${TYPE_VISUALS[t].hex} ${angle}deg ${angle + deg}deg`);
      angle += deg;
    }
  });
  const pieBackground =
    gradientStops.length > 0
      ? `conic-gradient(${gradientStops.join(', ')})`
      : 'var(--surface-subtle)';

  // Last 7 days bar chart
  const last7Days = Array.from({length: 7}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  });

  const dayCounts = last7Days.map((dateStr) => ({
    dateStr,
    label: dateStr.split('-').slice(1).join('/'),
    count: notes.filter((n) => n.date === dateStr).length,
  }));
  const maxDayCount = Math.max(1, ...dayCounts.map((d) => d.count));

  // Top 5 tags
  const tagFreq: Record<string, number> = {};
  notes.forEach((n) => {
    n.tags.forEach((t) => {
      tagFreq[t] = (tagFreq[t] || 0) + 1;
    });
  });
  const topTags = Object.entries(tagFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxTagCount = topTags.length > 0 ? topTags[0][1] : 1;

  const tagGradients = [
    'from-rose-500 to-orange-500',
    'from-violet-500 to-fuchsia-500',
    'from-sky-500 to-cyan-500',
    'from-emerald-500 to-teal-500',
    'from-amber-500 to-yellow-500',
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white">
          Thống kê & Phân tích
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          Tổng quan trực quan về khối lượng ghi chú, xu hướng 7 ngày và các chủ đề nổi bật.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-gradient-to-br from-rose-50/90 to-white dark:from-rose-950/35 dark:to-slate-900 p-5 flex items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
              Tổng số ghi chú
            </div>
            <div className="font-display font-extrabold text-3xl font-mono-tabular text-slate-900 dark:text-white mt-1">
              {totalNotes}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-rose-500/20">
            <FileStack className="w-6 h-6" />
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-gradient-to-br from-indigo-50/90 to-white dark:from-indigo-950/35 dark:to-slate-900 p-5 flex items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              Tổng số từ đã viết
            </div>
            <div className="font-display font-extrabold text-3xl font-mono-tabular text-slate-900 dark:text-white mt-1">
              {totalWords}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-gradient-to-br from-emerald-50/90 to-white dark:from-emerald-950/35 dark:to-slate-900 p-5 flex items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Ngày tạo gần nhất
            </div>
            <div className="font-display font-bold text-2xl font-mono-tabular text-slate-900 dark:text-white mt-1">
              {latestDate}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
            <CalendarClock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Tỉ lệ các loại ghi chú
            </h3>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              4 danh mục
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-around gap-6 py-2">
            <div
              className="w-40 h-40 rounded-full relative flex items-center justify-center shadow-inner transition-all duration-300"
              style={{background: pieBackground}}
            >
              <div className="w-24 h-24 rounded-full bg-white dark:bg-slate-900 flex flex-col items-center justify-center shadow-sm">
                <span className="font-display font-extrabold text-2xl font-mono-tabular text-slate-900 dark:text-white">
                  {totalNotes}
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Ghi chú
                </span>
              </div>
            </div>

            <div className="space-y-3 min-w-[170px]">
              {NOTE_TYPES.map((t) => {
                const count = typeCounts[t];
                const pct = totalNotes > 0 ? Math.round((count / totalNotes) * 100) : 0;
                return (
                  <div key={t} className="flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{backgroundColor: TYPE_VISUALS[t].hex}}
                      />
                      <span className="font-medium text-slate-700 dark:text-slate-200">{t}</span>
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-slate-900 dark:text-white">
                      {count} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 7-Day Activity Bar Chart */}
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Hoạt động 7 ngày gần nhất
            </h3>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              Số lượng / ngày
            </span>
          </div>

          <div className="h-44 pt-4 flex items-end justify-between gap-2 sm:gap-3">
            {dayCounts.map((day, idx) => {
              const heightPct = day.count > 0 ? Math.max(14, (day.count / maxDayCount) * 100) : 6;
              return (
                <div
                  key={day.dateStr}
                  className="flex-1 flex flex-col items-center justify-end h-full gap-2"
                >
                  <span className="font-mono-tabular text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {day.count}
                  </span>
                  <div className="w-full max-w-[34px] h-28 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-end overflow-hidden p-0.5">
                    <div
                      className="w-full rounded-lg transition-all duration-300"
                      style={{
                        height: `${heightPct}%`,
                        backgroundImage:
                          day.count > 0
                            ? idx === dayCounts.length - 1
                              ? 'var(--accent-gradient)'
                              : 'var(--ai-gradient)'
                            : undefined,
                        backgroundColor: day.count === 0 ? 'transparent' : undefined,
                      }}
                    />
                  </div>
                  <span className="font-mono-tabular text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top 5 Tags */}
        <div className="lg:col-span-2 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-[var(--accent)]" />
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Top 5 thẻ được dùng nhiều nhất
              </h3>
            </div>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {Object.keys(tagFreq).length} thẻ duy nhất
            </span>
          </div>

          {topTags.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Chưa có dữ liệu thẻ. Hãy gắn thẻ cho ghi chú để xem thống kê chủ đề nổi bật.
            </p>
          ) : (
            <div className="space-y-3">
              {topTags.map(([tag, count], idx) => {
                const widthPct = Math.round((count / maxTagCount) * 100);
                return (
                  <div key={tag} className="flex items-center gap-4">
                    <span className="w-32 text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                      #{tag}
                    </span>
                    <div className="flex-1 h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${
                          tagGradients[idx % tagGradients.length]
                        } transition-all duration-300`}
                        style={{width: `${widthPct}%`}}
                      />
                    </div>
                    <span className="w-16 text-right font-mono-tabular text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {count} ghi chú
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/80 dark:bg-rose-950/30 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-bold text-base text-rose-900 dark:text-rose-200">
              Vùng nguy hiểm
            </h4>
            <p className="text-sm text-rose-700/90 dark:text-rose-300/80">
              Xóa vĩnh viễn toàn bộ ghi chú đã lưu trong trình duyệt. Hành động sẽ yêu cầu xác nhận 2 bước.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClearAllData}
          className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          Xóa toàn bộ dữ liệu
        </button>
      </div>
    </div>
  );
}
