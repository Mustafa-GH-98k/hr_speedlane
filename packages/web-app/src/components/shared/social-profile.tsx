import Link from 'next/link';
import React from 'react';

import { Icon } from '@/components/ui/icon';

type SocialProfileProps = {
  linkedIn?: string;
  instagram?: string;
  facebook?: string;
  twitter?: string;
};

const SocialProfile = ({
  linkedIn,
  instagram,
  facebook,
}: SocialProfileProps) => {
  return (
    <div className=' flex h-10'>
      <Link href={`${linkedIn}`} target='_blank' rel='noopener noreferrer'>
        <Icon icon='linkedIn' width={40} height={40} />
      </Link>
      <Link href={`${instagram}`} target='_blank' rel='noopener noreferrer'>
        <Icon icon='instagram' width={40} height={40} />
      </Link>
      <Link href={`${facebook}`} target='_blank' rel='noopener noreferrer'>
        <Icon icon='facebook' width={40} height={40} />
      </Link>
    </div>
  );
};

export default SocialProfile;
