import { useEffect, useState } from 'react';
import {
  Atom,
  BookOpen,
  Compass,
  Cpu,
  Dna,
  FlaskConical,
  Globe2,
  PenTool,
} from 'lucide-react';
import type { SubjectIconKey } from '../types';
import { isSafeHttpUrl } from '../utils/youtube';

export function KnowledgeCrest({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Octagonal geometric academic star frame */}
      <rect
        x="10"
        y="10"
        width="28"
        height="28"
        rx="3"
        transform="rotate(45 24 24)"
        stroke="#C89B3C"
        strokeWidth="1.6"
        fill="#0B192C"
      />
      <rect
        x="12.5"
        y="12.5"
        width="23"
        height="23"
        rx="2"
        stroke="#C89B3C"
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />
      {/* Open book / ascending wing lines */}
      <path
        d="M16.5 29.5C19.2 28.2 21.8 28.4 24 30.2C26.2 28.4 28.8 28.2 31.5 29.5V20.5C28.8 19.2 26.2 19.4 24 21.2C21.8 19.4 19.2 19.2 16.5 20.5V29.5Z"
        stroke="#F4E3B2"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M24 21.2V30.2" stroke="#C89B3C" strokeWidth="1.3" />
      <circle cx="24" cy="15.2" r="1.7" fill="#C89B3C" />
    </svg>
  );
}

export function SubjectIcon({
  icon,
  className = 'w-5 h-5',
}: {
  icon: SubjectIconKey;
  className?: string;
}) {
  switch (icon) {
    case 'flask':
      return <FlaskConical className={className} />;
    case 'dna':
      return <Dna className={className} />;
    case 'atom':
      return <Atom className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'globe':
      return <Globe2 className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'pen':
    default:
      return <PenTool className={className} />;
  }
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackIcon = 'book',
  fallbackLabel,
  loading = 'lazy',
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackIcon?: SubjectIconKey;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const safeSrc = src && isSafeHttpUrl(src) ? src.trim() : undefined;

  if (!safeSrc || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#0B192C] via-[#11243E] to-[#1A3558] flex flex-col items-center justify-center gap-3 p-6 text-center select-none relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, #C89B3C 1px, transparent 1px), radial-gradient(circle at 75% 75%, #C89B3C 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative z-10 w-12 h-12 rounded-xl border border-[#C89B3C]/40 bg-[#C89B3C]/10 flex items-center justify-center text-[#DBB55F]">
          <SubjectIcon icon={fallbackIcon} className="w-6 h-6" />
        </div>
        {fallbackLabel && (
          <span className="relative z-10 font-display text-lg font-semibold text-[#F4E3B2]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading={loading}
      decoding="async"
    />
  );
}
