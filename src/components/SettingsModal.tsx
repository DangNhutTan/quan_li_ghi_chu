import {useEffect, useState} from 'react';
import type {User} from 'firebase/auth';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderDown,
  FolderUp,
  Mail,
  Moon,
  Palette,
  Settings,
  Smartphone,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import type {PaletteId, UserProfile} from '../types/note';
import {PALETTES} from '../utils/notes';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  palette: PaletteId;
  onSelectPalette: (p: PaletteId) => void;
  notificationPermission: NotificationPermission | 'unsupported';
  onEnableNotifications: () => void;
  onTestNotification: () => void;
  user: User | null;
  profile: UserProfile | null;
  hasGmailToken: boolean;
  isAuthBusy: boolean;
  onSaveProfile: (reminderEmail: string, emailRemindersEnabled: boolean) => Promise<void>;
  onOpenAuth: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onPwaInstalled?: () => void;
}

export function SettingsModal({
  open,
  onClose,
  isDark,
  onToggleTheme,
  palette,
  onSelectPalette,
  notificationPermission,
  onEnableNotifications,
  onTestNotification,
  user,
  profile,
  hasGmailToken,
  isAuthBusy,
  onSaveProfile,
  onOpenAuth,
  onExportJson,
  onTriggerImport,
  onPwaInstalled,
}: SettingsModalProps) {
  const {isInstallable, isInstalled, isIOS, isInIframe, install} = usePWAInstall();
  const [reminderEmailDraft, setReminderEmailDraft] = useState('');
  const [emailRemindersEnabled, setEmailRemindersEnabled] = useState(true);

  useEffect(() => {
    if (profile) {
      setReminderEmailDraft(profile.reminderEmail || profile.email);
      setEmailRemindersEnabled(profile.emailRemindersEnabled);
    } else if (user) {
      setReminderEmailDraft(user.email || '');
      setEmailRemindersEnabled(true);
    }
  }, [profile, user, open]);

  if (!open) return null;

  const isVerified = Boolean(user && user.emailVerified);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted && onPwaInstalled) {
        onPwaInstalled();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settingsModalTitle"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 space-y-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
              style={{backgroundImage: 'var(--accent-gradient)'}}
            >
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="settingsModalTitle"
                className="font-display font-bold text-lg text-slate-900 dark:text-white"
              >
                Cài đặt ứng dụng
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tùy chỉnh giao diện, cài đặt ứng dụng PWA, thông báo và sao lưu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cài đặt"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: Theme & Color Palette */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" />
              Giao diện & Bảng màu
            </h3>
            <button
              type="button"
              onClick={onToggleTheme}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 hover:border-[var(--accent)] cursor-pointer transition-colors"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  Chế độ Sáng
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-500" />
                  Chế độ Tối
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PALETTES.map((p) => {
              const selected = p.id === palette;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPalette(p.id)}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50 dark:bg-slate-800 ring-2 ring-[var(--accent)]/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                    <span
                      className="w-5 h-5 rounded-full shrink-0 shadow-sm"
                      style={{
                        background: `linear-gradient(135deg, ${p.swatch}, ${p.secondarySwatch})`,
                      }}
                    />
                    {p.name}
                  </span>
                  {selected && (
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 2: Install App (PWA) & Device Notifications */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5" />
            Cài đặt App & Thông báo nhắc nhở
          </h3>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3">
            {/* PWA Install Status */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Cài đặt ứng dụng lên thiết bị
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isInstalled
                    ? 'Bạn đang sử dụng phiên bản ứng dụng độc lập (PWA).'
                    : isInstallable
                      ? 'Trình duyệt đã sẵn sàng cài đặt ứng dụng lên màn hình chính.'
                      : isIOS
                        ? 'Trên iOS: mở Safari → Chia sẻ → Thêm vào Màn hình chính.'
                        : isInIframe
                          ? 'Hãy mở ứng dụng ở tab trình duyệt riêng để cài đặt nhanh.'
                          : 'Dùng biểu tượng Cài đặt trên thanh địa chỉ Chrome/Edge để cài app.'}
                </p>
              </div>

              {isInstalled ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Đã cài đặt
                </span>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="btn-accent-gradient px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Cài App ngay
                </button>
              ) : isInIframe ? (
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent-gradient px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Mở tab riêng để cài
                </a>
              ) : null}
            </div>

            <div className="border-t border-slate-200/80 dark:border-slate-800 pt-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Thông báo đẩy khi đến hạn
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {notificationPermission === 'granted'
                    ? 'Đã cấp quyền thông báo nhắc nhở tự động.'
                    : notificationPermission === 'denied'
                      ? 'Quyền thông báo đang bị chặn trong cài đặt trình duyệt.'
                      : notificationPermission === 'unsupported'
                        ? 'Trình duyệt không hỗ trợ Web Notification.'
                        : 'Bật quyền thông báo để nhận cảnh báo đúng giờ hẹn.'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {notificationPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={onEnableNotifications}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer border ${
                      notificationPermission === 'granted'
                        ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                        : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {notificationPermission === 'granted' ? (
                      <>
                        <BellRing className="w-3.5 h-3.5" />
                        Đã bật
                      </>
                    ) : (
                      <>
                        <Bell className="w-3.5 h-3.5" />
                        Bật thông báo
                      </>
                    )}
                  </button>
                )}

                {notificationPermission === 'granted' && (
                  <button
                    type="button"
                    onClick={onTestNotification}
                    className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[var(--accent)] cursor-pointer"
                  >
                    Thử thông báo
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Account & Email Reminders */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              Tài khoản & Nhắc nhở Email
            </h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <UserCheck className="w-3.5 h-3.5" />
              {user ? 'Quản lý tài khoản' : 'Đăng nhập / Đăng ký'}
            </button>
          </div>

          {isVerified ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  Tài khoản: <strong className="text-slate-900 dark:text-white">{user?.email}</strong>
                </span>
                <span
                  className={`font-semibold ${
                    hasGmailToken
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {hasGmailToken ? 'Đã kết nối Gmail' : 'Chưa kết nối Gmail'}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={reminderEmailDraft}
                  onChange={(e) => setReminderEmailDraft(e.target.value)}
                  placeholder="Email nhận nhắc nhở mặc định"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  disabled={isAuthBusy}
                  onClick={() => onSaveProfile(reminderEmailDraft, emailRemindersEnabled)}
                  className="btn-accent-gradient px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0"
                >
                  Lưu email
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailRemindersEnabled}
                  onChange={(e) => setEmailRemindersEnabled(e.target.checked)}
                  className="rounded accent-[var(--accent)]"
                />
                Ưu tiên dùng email này làm người nhận mặc định khi gửi nhắc nhở
              </label>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Đăng nhập để đồng bộ ghi chú lên đám mây và gửi thông báo nhắc nhở qua Gmail.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="btn-accent-gradient px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Đăng nhập ngay
              </button>
            </div>
          )}
        </section>

        {/* Section 4: Data Backup */}
        <section className="space-y-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Sao lưu & Khôi phục dữ liệu
          </h3>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onExportJson}
              className="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/50 hover:border-[var(--accent)] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <FolderDown className="w-4 h-4 text-emerald-500" />
              Xuất sao lưu JSON
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onTriggerImport();
              }}
              className="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/50 hover:border-[var(--accent)] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <FolderUp className="w-4 h-4 text-sky-500" />
              Nhập từ file JSON
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
