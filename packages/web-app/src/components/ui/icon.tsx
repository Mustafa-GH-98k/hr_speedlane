import React, { useMemo } from 'react';

import { IconName, icons } from '@/assets/icons';

const DEFAULT_ICON_SIZE = 16;

export interface IconProps extends Partial<React.SVGProps<SVGSVGElement>> {
  icon: IconName;
}

const Icon: React.FC<IconProps> = ({
  icon,
  width = DEFAULT_ICON_SIZE,
  height = DEFAULT_ICON_SIZE,
  ...props
}) => {
  const IconComponent = useMemo(() => icons[icon], [icon]);

  if (!IconComponent) {
    return null;
  }

  return <IconComponent width={width} height={height} {...props} />;
};
export { Icon };
