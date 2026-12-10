import {useEffect, useState, type FormEvent} from 'react';
import type {User} from 'firebase/auth';
import {
  CheckCircle2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import type {UserProfile} from '../types/note';

interface AuthModalProps {
  open: boolean;
  user: User | null;
  profile: UserProfile | null;
  hasGmailToken: boolean;
  isBusy: boolean;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailRegister: (displayName: string, email: string, password: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onRefreshUser: () => Promise<void>;
  onSaveProfile: (reminderEmail: string, emailRemindersEnabled: boolean) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function AuthModal({
  open,
  user,
  profile,
  hasGmailToken,
  isBusy,
  onClose,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailRegister,
  onResendVerification,
  onRefreshUser,
  onSaveProfile,
  onSignOut,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [reminderEmailDraft, setReminderEmailDraft] = useState('');
  const [emailRemindersEnabled, setEmailRemindersEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (profile) {
      setReminderEmailDraft(profile.reminderEmail || profile.email);
      setEmailRemindersEnabled(profile.emailRemindersEnabled);
    } else if (user) {
      setReminderEmailDraft(user.email || '');
      setEmailRemindersEnabled(true);
    }
  }, [profile, user]);

  useEffect(() => {
    setErrorMsg('');
  }, [mode, open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      if (mode === 'login') {
        await onEmailSignIn(email, password);
      } else {
        if (!displayName.trim()) {
          setErrorMsg('Vui lòng nhập họ tên hiển thị.');
          return;
        }
        if (password.length < 6) {
          setErrorMsg('Mật khẩu cần tối thiểu 6 ký tự.');
          return;
        }
        await onEmailRegister(displayName, email, password);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setErrorMsg(
          'Phương thức Email/Mật khẩu chưa được bật trong Firebase Console (Authentication → Sign-in method → Email/Password). Bạn có thể bật tính năng này trong Firebase Console hoặc dùng ngay nút Đăng nhập bằng Google bên dưới.',
        );
      } else if (msg.includes('invalid-credential') || msg.includes('wrong-password')) {
        setErrorMsg('Email hoặc mật khẩu chưa chính xác.');
      } else if (msg.includes('email-already-in-use')) {
        setErrorMsg('Email này đã được đăng ký. Vui lòng chuyển sang tab Đăng nhập.');
      } else if (msg.includes('weak-password')) {
        setErrorMsg('Mật khẩu quá yếu (tối thiểu 6 ký tự).');
      } else {
        setErrorMsg(msg);
      }
    }
  };

  const handleGoogleClick = async () => {
    setErrorMsg('');
    try {
      await onGoogleSignIn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setErrorMsg(msg);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="authModalTitle"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gradient Header */}
        <div
          className="px-6 py-4 flex items-center justify-between text-white"
          style={{backgroundImage: 'var(--accent-gradient)'}}
        >
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-5 h-5" />
            <h3 id="authModalTitle" className="font-display font-bold text-lg">
              {user ? 'Tài khoản & Nhắc nhở Email' : 'Đăng nhập / Đăng ký'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ tài khoản"
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {user ? (
            <div className="space-y-5">
              {/* User Summary */}
              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-lg shrink-0"
                  style={{backgroundImage: 'var(--ai-gradient)'}}
                >
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                    {user.displayName || 'Người dùng'}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {user.email}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs">
                    {user.emailVerified ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đã xác minh · Đồng bộ đám mây
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400 font-semibold">
                        Chưa xác minh email
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Unverified Email Notice */}
              {!user.emailVerified && (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 space-y-3 text-xs text-amber-900 dark:text-amber-200">
                  <p className="leading-relaxed">
                    Vui lòng kiểm tra hộp thư <strong>{user.email}</strong> và nhấp vào liên kết xác
                    minh để kích hoạt đồng bộ đám mây an toàn.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onResendVerification}
                      disabled={isBusy}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                    >
                      Gửi lại email xác minh
                    </button>
                    <button
                      type="button"
                      onClick={onRefreshUser}
                      disabled={isBusy}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Tôi đã xác minh</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Gmail & Email Reminder Config */}
              {user.emailVerified && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                    <div className="flex items-center gap-2 text-xs">
                      <ShieldCheck
                        className={`w-4 h-4 ${
                          hasGmailToken ? 'text-emerald-500' : 'text-amber-500'
                        }`}
                      />
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {hasGmailToken
                          ? 'Gmail đã sẵn sàng gửi thông báo nhắc nhở'
                          : 'Kết nối Google để bật gửi email qua Gmail'}
                      </span>
                    </div>
                    {!hasGmailToken && (
                      <button
                        type="button"
                        onClick={handleGoogleClick}
                        disabled={isBusy}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer shrink-0"
                      >
                        Kết nối Gmail
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="reminderEmailInput"
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <Mail className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>Email nhận thông báo hạn nhắc nhở</span>
                    </label>
                    <input
                      id="reminderEmailInput"
                      type="email"
                      value={reminderEmailDraft}
                      onChange={(e) => setReminderEmailDraft(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emailRemindersEnabled}
                      onChange={(e) => setEmailRemindersEnabled(e.target.checked)}
                      className="rounded border-slate-300 text-[var(--accent)] focus:ring-[var(--accent)]"
                    />
                    <span>Hiển thị nhắc gửi email khi ghi chú đến hạn</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => onSaveProfile(reminderEmailDraft, emailRemindersEnabled)}
                    disabled={isBusy}
                    className="btn-accent-gradient w-full py-2.5 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Lưu cài đặt tài khoản
                  </button>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={isBusy}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Mode Switch */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Đăng ký tài khoản
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                {mode === 'register' && (
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Họ và tên
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent)]"
                      required
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent)]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Mật khẩu
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--accent)]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="btn-accent-gradient w-full py-2.5 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isBusy
                    ? 'Đang xử lý...'
                    : mode === 'login'
                      ? 'Đăng nhập bằng Email'
                      : 'Tạo tài khoản mới'}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-xs text-slate-400">hoặc</span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              {/* Official Google Sign-In Button */}
              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={isBusy}
                className="w-full h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-medium text-sm flex items-center justify-center gap-3 shadow-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>Sign in with Google (Kèm gửi Email nhắc nhở)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
