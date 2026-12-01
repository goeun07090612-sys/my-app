import { useState } from 'react';
import { Package } from 'lucide-react';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF0FF] via-[#F4F6FB] to-[#E9ECF7] text-[#4F46E5] select-none ${className}`}
        aria-label={alt}
      >
        <Package className="w-7 h-7 opacity-60 mb-1" strokeWidth={1.75} />
        {fallbackLabel && (
          <span className="text-[11px] font-medium text-slate-500 px-2 text-center line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
