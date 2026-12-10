import type {NoteType} from '../types/note';

interface TypeIllustrationProps {
  type: NoteType;
  size?: 'sm' | 'md';
}

export function TypeIllustration({type, size = 'md'}: TypeIllustrationProps) {
  const dim = size === 'sm' ? 'w-8 h-8' : 'w-11 h-11';

  switch (type) {
    case 'PDF':
      return (
        <div
          className={`${dim} rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 p-0.5 shadow-sm shadow-rose-500/25 flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 32 32" className="w-full h-full">
            <rect x="4" y="2" width="24" height="28" rx="4" fill="white" fillOpacity="0.96" />
            <path d="M19 2 L28 11 L21 11 C19.8 11 19 10.2 19 9 Z" fill="#FECDD3" />
            <rect x="8" y="10" width="9" height="2.2" rx="1.1" fill="#FDA4AF" />
            <rect x="8" y="14.5" width="15" height="2.2" rx="1.1" fill="#FB7185" />
            <rect x="7" y="20" width="18" height="6.5" rx="2" fill="#E11D48" />
            <text
              x="16"
              y="24.8"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="4.8"
              fontWeight="800"
              fontFamily="Outfit, sans-serif"
            >
              PDF
            </text>
          </svg>
        </div>
      );

    case 'Video':
      return (
        <div
          className={`${dim} rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 p-0.5 shadow-sm shadow-violet-500/25 flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 32 32" className="w-full h-full">
            <rect x="2" y="5" width="28" height="22" rx="5" fill="white" fillOpacity="0.96" />
            <circle cx="16" cy="15" r="6" fill="#7C3AED" />
            <path d="M14.3 12.4 L19.4 15 L14.3 17.6 Z" fill="#FFFFFF" />
            <rect x="6" y="23.2" width="20" height="1.8" rx="0.9" fill="#DDD6FE" />
            <rect x="6" y="23.2" width="11" height="1.8" rx="0.9" fill="#EC4899" />
          </svg>
        </div>
      );

    case 'Link':
      return (
        <div
          className={`${dim} rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 p-0.5 shadow-sm shadow-sky-500/25 flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 32 32" className="w-full h-full">
            <rect x="3" y="3" width="26" height="26" rx="6" fill="white" fillOpacity="0.96" />
            <path
              d="M13.5 18.5 L18.5 13.5"
              stroke="#0284C7"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M14.5 11.5 L17 9 C18.9 7.1 22 7.1 23.9 9 C25.8 10.9 25.8 14 23.9 15.9 L21.4 18.4"
              fill="none"
              stroke="#0EA5E9"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M17.5 20.5 L15 23 C13.1 24.9 10 24.9 8.1 23 C6.2 21.1 6.2 18 8.1 16.1 L10.6 13.6"
              fill="none"
              stroke="#06B6D4"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    case 'Ghi chú':
      return (
        <div
          className={`${dim} rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 p-0.5 shadow-sm shadow-emerald-500/25 flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 32 32" className="w-full h-full">
            <rect x="4" y="2.5" width="24" height="27" rx="4.5" fill="white" fillOpacity="0.96" />
            <rect x="4" y="2.5" width="24" height="6.5" rx="3" fill="#10B981" />
            <rect x="8.5" y="13" width="11" height="2.2" rx="1.1" fill="#059669" />
            <rect x="8.5" y="17.8" width="15" height="2.2" rx="1.1" fill="#6EE7B7" />
            <rect x="8.5" y="22.6" width="12.5" height="2.2" rx="1.1" fill="#A7F3D0" />
          </svg>
        </div>
      );
  }
}
