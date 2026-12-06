import { Terminal } from 'lucide-react';
import { useState } from 'react';

interface MediaFrameProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
}

export function MediaFrame({ src, alt, title, className = '', imgClassName = '' }: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/10 bg-[#11151D] ${className}`}
    >
      {hasError ? (
        <div className="flex h-full min-h-[240px] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#121722] via-[#0E121B] to-[#0A0D13] p-6 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#181F2C] text-blue-400">
            <Terminal className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-200">{title || alt}</p>
          <p className="text-xs text-slate-400">Interface preview container</p>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`block w-full object-cover ${imgClassName}`}
        />
      )}
    </div>
  );
}
