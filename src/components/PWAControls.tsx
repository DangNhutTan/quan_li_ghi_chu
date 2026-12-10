import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {Bell, BellRing, Download, Mail, Send, WifiOff, X} from 'lucide-react';
import {useOnlineStatus, usePWAInstall} from '../hooks/usePWAInstall';
import type {Note} from '../types/note';
import {formatReminderLabel} from '../utils/notes';

export function PWAInstallButton({onInstalled}: {onInstalled?: () => void}) {
  const {isInstallable, isInstalled, isIOS, isInIframe, install} = usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  useEffect(() => {
    if (!showInstallGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowInstallGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showInstallGuide]);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted && onInstalled) onInstalled();
      return;
    }
    setShowInstallGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="Cài đặt ứng dụng lên thiết bị"
        aria-label="Cài đặt ứng dụng"
        className="h-10 px-3 rounded-xl border border-indigo-200 dark:border-indigo-700 bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{isIOS ? 'Cài iOS' : 'Cài App'}</span>
      </button>

      {showInstallGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwaInstallGuideTitle"
            onClick={() => setShowInstallGuide(false)}
          >
            <div
              className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{backgroundImage: 'var(--accent-gradient)'}}
                  >
                    <Download className="w-4 h-4" />
                  </div>
                  <h3
                    id="pwaInstallGuideTitle"
                    className="font-display font-bold text-lg text-slate-900 dark:text-white"
                  >
                    {isIOS ? 'Cài đặt trên iPhone / iPad' : 'Cài đặt ứng dụng lên thiết bị'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInstallGuide(false)}
                  aria-label="Đóng"
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  1. Mở trang web bằng trình duyệt <strong>Safari</strong>.
                  <br />
                  2. Nhấn nút <strong>Chia sẻ (Share)</strong> trên thanh công cụ.
                  <br />
                  3. Cuộn xuống và chọn{' '}
                  <strong>Thêm vào Màn hình chính (Add to Home Screen)</strong>.
                </p>
              ) : isInIframe ? (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Ứng dụng đang chạy trong khung xem trước nên trình duyệt tạm ẩn hộp thoại cài
                    đặt trực tiếp. Hãy mở ứng dụng trong một tab trình duyệt độc lập rồi nhấn{' '}
                    <strong>Cài App</strong> hoặc biểu tượng cài đặt trên thanh địa chỉ.
                  </p>
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-accent-gradient w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Mở tab trình duyệt độc lập để cài đặt
                  </a>
                </div>
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  • Trên <strong>Chrome / Edge (máy tính)</strong>: Nhấn biểu tượng{' '}
                  <strong>Cài đặt (⊕)</strong> ở cuối thanh địa chỉ, hoặc mở menu{' '}
                  <strong>⋮ → Lưu và chia sẻ → Cài đặt ứng dụng</strong>.
                  <br />• Trên <strong>Chrome (Android)</strong>: Mở menu{' '}
                  <strong>⋮ → Thêm vào Màn hình chính / Cài đặt ứng dụng</strong>.
                </p>
              )}

              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="w-full py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export function NotificationToggleButton({
  permission,
  onEnable,
}: {
  permission: NotificationPermission | 'unsupported';
  onEnable: () => void;
}) {
  if (permission === 'unsupported') return null;

  const granted = permission === 'granted';
  return (
    <button
      type="button"
      onClick={onEnable}
      title={
        granted
          ? 'Thông báo ứng dụng đã bật'
          : 'Bật thông báo ứng dụng để nhận nhắc nhở đúng giờ'
      }
      aria-label={granted ? 'Thông báo ứng dụng đã bật' : 'Bật thông báo ứng dụng'}
      className={`h-10 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
        granted
          ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
          : 'border-amber-200 dark:border-amber-800 bg-amber-50/90 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60'
      }`}
    >
      {granted ? <BellRing className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
      <span className="hidden lg:inline">{granted ? 'Đã bật TB' : 'Bật thông báo'}</span>
    </button>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Chế độ ngoại tuyến — Đang dùng dữ liệu đã lưu</span>
    </div>
  );
}

interface SendEmailConfirmModalProps {
  note: Note | null;
  defaultRecipient: string;
  isSending: boolean;
  onCancel: () => void;
  onConfirmSend: (recipientEmail: string) => void;
}

export function SendEmailConfirmModal({
  note,
  defaultRecipient,
  isSending,
  onCancel,
  onConfirmSend,
}: SendEmailConfirmModalProps) {
  const [recipient, setRecipient] = useState(defaultRecipient);

  useEffect(() => {
    if (note) {
      setRecipient(defaultRecipient);
    }
  }, [defaultRecipient, note]);

  if (!note) return null;

  const schedule = formatReminderLabel(note) || 'Nhắc nhở ngay';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sendEmailTitle"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
            style={{backgroundImage: 'var(--ai-gradient)'}}
          >
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h3 id="sendEmailTitle" className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Xác nhận gửi email nhắc nhở
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Email sẽ được gửi qua tài khoản Gmail của bạn
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5 text-xs">
          <div className="font-semibold text-slate-900 dark:text-white">
            Ghi chú: {note.title}
          </div>
          <div className="font-mono-tabular text-slate-500 dark:text-slate-400">
            Thời hạn: {schedule}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="confirmRecipientInput"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Địa chỉ email người nhận
          </label>
          <input
            id="confirmRecipientInput"
            type="email"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={isSending || !recipient.trim()}
            onClick={() => onConfirmSend(recipient.trim())}
            className="btn-accent-gradient px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{isSending ? 'Đang gửi...' : 'Gửi Email'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
