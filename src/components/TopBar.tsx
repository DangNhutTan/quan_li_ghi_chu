import {useEffect, useRef, useState} from 'react';
import type {User} from 'firebase/auth';
import {motion} from 'motion/react';
import {BarChart3, Layers, LogIn, Moon, Palette, PenSquare, Settings, Sun} from 'lucide-react';
import type {AppScreen, PaletteId} from '../types/note';
import {PALETTES} from '../utils/notes';
import {NotificationToggleButton, PWAInstallButton} from './PWAControls';

interface TopBarProps {
  currentScreen: AppScreen;
  onSelectScreen: (screen: AppScreen) => void;
  notesCount: number;
  isEditing: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  palette: PaletteId;
  onSelectPalette: (palette: PaletteId) => void;
  user: User | null;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  notificationPermission: NotificationPermission | 'unsupported';
  onEnableNotifications: () => void;
  onPwaInstalled?: () => void;
}

export function TopBar({
  currentScreen,
  onSelectScreen,
  notesCount,
  isEditing,
  isDark,
  onToggleTheme,
  palette,
  onSelectPalette,
  user,
  onOpenAuth,
  onOpenSettings,
  notificationPermission,
  onEnableNotifications,
  onPwaInstalled,
}: TopBarProps) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: Array<{id: AppScreen; label: string; count?: number; icon: typeof PenSquare}> = [
    {id: 'form', label: isEditing ? 'Chỉnh sửa' : 'Tạo ghi chú', icon: PenSquare},
    {id: 'list', label: 'Danh sách', count: notesCount, icon: Layers},
    {id: 'stats', label: 'Thống kê', icon: BarChart3},
  ];

  const activePalette = PALETTES.find((p) => p.id === palette) ?? PALETTES[0];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => onSelectScreen('form')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-lg"
        >
          <span
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-display font-bold text-base shadow-md transition-transform duration-200 group-hover:scale-105"
            style={{backgroundImage: 'var(--accent-gradient)'}}
            aria-hidden="true"
          >
            G
          </span>
          <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white">
            Ghi Chú Cá Nhân
          </span>
        </button>

        {/* Zone 2: Navigation Tabs */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-1.5 bg-slate-100/90 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200/70 dark:border-slate-800"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScreen(item.id)}
                className={`relative px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{type: 'spring', stiffness: 420, damping: 32}}
                    className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-200/80 dark:border-slate-700"
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{item.label}</span>
                {typeof item.count === 'number' && (
                  <span
                    className="relative z-10 font-mono-tabular text-xs font-semibold px-1.5 py-0.5 rounded-md text-white"
                    style={{backgroundImage: 'var(--accent-gradient)'}}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: PWA Install, Notifications, Theme & Account */}
        <div className="flex items-center gap-2 shrink-0" ref={menuRef}>
          <PWAInstallButton onInstalled={onPwaInstalled} />

          <NotificationToggleButton
            permission={notificationPermission}
            onEnable={onEnableNotifications}
          />

          <div className="relative">
            <button
              type="button"
              onClick={() => setPaletteOpen((prev) => !prev)}
              aria-label="Chọn bảng màu giao diện"
              aria-expanded={paletteOpen}
              className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span
                className="w-4 h-4 rounded-full shrink-0 shadow-inner"
                style={{
                  background: `linear-gradient(135deg, ${activePalette.swatch}, ${activePalette.secondarySwatch})`,
                }}
              />
              <Palette className="w-4 h-4 text-slate-500 dark:text-slate-400 xl:hidden" />
              <span className="hidden xl:inline">{activePalette.name}</span>
            </button>

            {paletteOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl p-2 z-50">
                <div className="px-2.5 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Bảng màu giao diện
                </div>
                <div className="space-y-1">
                  {PALETTES.map((p) => {
                    const selected = p.id === palette;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onSelectPalette(p.id);
                          setPaletteOpen(false);
                        }}
                        className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-xs font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className="w-4 h-4 rounded-full shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${p.swatch}, ${p.secondarySwatch})`,
                            }}
                          />
                          {p.name}
                        </span>
                        {selected && (
                          <span className="text-[11px] font-semibold text-[var(--accent)]">
                            Đang dùng
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'}
            title={isDark ? 'Chuyển sang chế độ Sáng' : 'Chuyển sang chế độ Tối'}
            className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 flex items-center justify-center text-slate-700 dark:text-amber-300 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Cài đặt ứng dụng"
            title="Cài đặt ứng dụng"
            className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[var(--accent)] flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span className="hidden xl:inline">Cài đặt</span>
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            className={`h-10 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              user
                ? 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white hover:border-[var(--accent)]'
                : 'btn-accent-gradient'
            }`}
          >
            {user ? (
              <>
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                  style={{backgroundImage: 'var(--ai-gradient)'}}
                >
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5" />
                <span>Đăng nhập</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden border-t border-slate-200/70 dark:border-slate-800/70 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = currentScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectScreen(item.id)}
              className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-900'
              }`}
              style={active ? {backgroundImage: 'var(--accent-gradient)'} : undefined}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="font-mono-tabular opacity-90">({item.count})</span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}
