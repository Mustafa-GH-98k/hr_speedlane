export const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

interface navbarItem {
  title: string;
  href: string;
}

export const navbarItems: navbarItem[] = [
  {
    title: 'Documents',
    href: '/documents',
  },
  {
    title: 'News',
    href: '/news',
  },
  {
    title: 'Payslip',
    href: '/payslip',
  },
  {
    title: 'Report',
    href: '/report',
  },
];
