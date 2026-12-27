import { useState } from 'react';
import { AVATAR_SRC, PROFILE } from '../data/portfolioData';

interface AvatarProps {
  className?: string;
  alt?: string;
}

export function Avatar({ className = 'w-20 h-20 rounded-xl', alt = PROFILE.name }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} theme-card-elevated border theme-border flex items-center justify-center font-display font-bold theme-primary-text select-none shrink-0`}
      >
        AK
      </div>
    );
  }

  return (
    <img
      src={AVATAR_SRC}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover border theme-border shrink-0`}
    />
  );
}
