import { useState } from 'react';
import { ServerCog } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0A1628] via-[#112340] to-blue-900 text-white p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ServerCog className="w-10 h-10 text-blue-400 mb-3" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide text-blue-100 text-center">
          {fallbackTitle || 'Anprish Technology'}
        </span>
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
