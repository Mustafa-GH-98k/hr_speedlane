'use client'; // This layout must be a client component to manage active tab state

import { usePathname } from 'next/navigation';
import React from 'react';

import { IconName } from '@/assets/icons';

import { SettingsNav } from './settings-nav';

// We define the tabs here, so the layout knows about all possible settings pages.
const settingsTabs: {
  key: string;
  label: string;
  icon: IconName;
  path: string;
}[] = [
  {
    key: 'company-info',
    label: 'Company Info',
    icon: 'company',
    path: '/settings/company',
  },
  {
    key: 'offices',
    label: 'Offices',
    icon: 'briefcase',
    path: '/settings/offices',
  },
  {
    key: 'department',
    label: 'Departments',
    icon: 'users',
    path: '/settings/department',
  },
  {
    key: 'work-schedule',
    label: 'Work Schedules',
    icon: 'calendar',
    path: '/settings/work-schedule',
  },
  // ... add other tabs
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // The active tab is now derived directly from the URL path.
  const activeTab =
    settingsTabs.find((tab) => tab.path === pathname)?.key || 'company-info';

  return (
    <div className='p-4 sm:p-6 lg:p-8 space-y-6'>
      <div>
        <h1 className='text-2xl lg:text-3xl font-bold text-foreground'>
          Settings
        </h1>
        <p className='text-muted-foreground'>Manage your dashboard here</p>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start'>
        <SettingsNav tabs={settingsTabs} activeTab={activeTab} />
        {/* The `children` prop here will be the `page.tsx` of the current route */}
        <main>{children}</main>
      </div>
    </div>
  );
}
