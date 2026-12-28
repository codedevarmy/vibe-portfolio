import { cn } from '@/lib/utils';
import {
  Avatar as ShadcnAvatar,
  AvatarFallback,
  AvatarImage,
} from '@/src/components/ui/avatar';
import avatarImg from '../assets/images/avatar_abhijit_1798360397109.jpg';
import { PROFILE } from '../data/portfolioData';

interface AvatarProps {
  className?: string;
  alt?: string;
}

export function Avatar({
  className = 'w-20 h-20 rounded-xl',
  alt = PROFILE.name,
}: AvatarProps) {
  return (
    <ShadcnAvatar
      className={cn(
        'border border-border after:rounded-[inherit]',
        className
      )}
    >
      <AvatarImage
        src={avatarImg}
        alt={alt}
        referrerPolicy="no-referrer"
        className="rounded-[inherit] object-cover"
      />
      <AvatarFallback className="rounded-[inherit] font-heading font-bold text-foreground">
        AK
      </AvatarFallback>
    </ShadcnAvatar>
  );
}
