import React from 'react';

import {
  Avatar as ShadcnAvatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/shadcn-ui/avatar';
import { cn } from '@/lib/utils';

interface AvatarsProps {
  src: string;
  alt: string;
  fallback?: string;
  className?: string;
}

const Avatar = ({ src, alt, fallback = 'NF', className }: AvatarsProps) => {
  return (
    <ShadcnAvatar className={cn('h-8 w-8', className)}>
      <AvatarImage src={src} alt={alt} />
      <AvatarFallback>{fallback}</AvatarFallback>
    </ShadcnAvatar>
  );
};

export default Avatar;
