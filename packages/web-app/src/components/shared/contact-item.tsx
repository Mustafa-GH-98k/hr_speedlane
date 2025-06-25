import React from 'react';

import { IconName } from '@/assets/icons';
import { Icon } from '@/components/ui/icon';

type ContactItemProps = {
  icon: IconName;
  value?: string;
  classes?: string;
};

const ContactItem = ({ icon, value, classes }: ContactItemProps) => {
  return (
    <div className='flex items-center gap-2.5'>
      <Icon icon={icon} width={20} height={20} className={classes} />
      <span className='text-secondary text-md font-semibold'>{value}</span>
    </div>
  );
};

export default ContactItem;
