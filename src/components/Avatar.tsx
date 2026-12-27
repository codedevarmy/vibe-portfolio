import { useState } from 'react';
import avatarImg from '../assets/images/avatar_abhijit_1798360397109.jpg';
import { PROFILE } from '../data/portfolioData';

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
      src={avatarImg}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover border theme-border shrink-0`}
    />
  );
}
