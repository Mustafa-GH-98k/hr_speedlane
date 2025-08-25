'use client';

import Link from 'next/link';

import { IconName } from '@/assets/icons';
import { Button } from '@/components/shadcn-ui/button';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

interface SettingsTab {
  key: string;
  label: string;
  icon: IconName;
  path: string;
}

interface SettingsNavProps {
  tabs: SettingsTab[];
  activeTab: string;
}

export const SettingsNav = ({ tabs, activeTab }: SettingsNavProps) => {
  const renderTabs = (isMobile = false) =>
    tabs.map((tab) => (
      <Link key={tab.key} href={tab.path} passHref>
        <Button
          variant={activeTab === tab.key ? 'secondary' : 'ghost'}
          className={cn(
            activeTab === tab.key && 'bg-secondary-foreground',
            'w-full justify-start text-foreground',
            isMobile && 'w-auto flex-shrink-0 px-4',
          )}
        >
          {!isMobile && <Icon icon={tab.icon} className='mr-3' />}
          {tab.label}
        </Button>
      </Link>
    ));

  return (
    <>
      {/* Mobile Tab Slider */}
      <div className='lg:hidden border-b'>
        <div className='flex items-center gap-2 overflow-x-auto scrollbar-hidden px-4'>
          {renderTabs(true)}
        </div>
      </div>

      {/* Desktop Vertical Nav */}
      <aside className='hidden lg:block bg-background p-4 rounded-lg border'>
        <div className='flex flex-col gap-1'>{renderTabs(false)}</div>
      </aside>
    </>
  );
};
