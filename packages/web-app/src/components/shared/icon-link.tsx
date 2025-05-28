import Link from 'next/link';
import React from 'react';

import { IconName } from '@/assets/icons';

import IconButton from './icon-button';

type IconLinkPropTypes = {
  icon: IconName;
  alt: string;
  navigateTo: string;
  width?: number;
  height?: number;
  text?: string;
  onClick?: () => void;
  classes?: string;
};

const IconLink: React.FC<IconLinkPropTypes> = ({
  icon,
  width,
  height,
  alt,
  text,
  navigateTo,
  onClick,
  classes,
}) => {
  return (
    <div className='flex items-center'>
      <Link href={navigateTo} className={classes}>
        <IconButton
          icon={icon}
          width={width}
          height={height}
          alt={alt}
          text={text}
          onClick={onClick}
        />
      </Link>
    </div>
  );
};

export default IconLink;
