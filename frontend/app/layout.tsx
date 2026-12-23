import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CAB / — Move beautifully.',
  description: 'A smarter way to compare journeys. Live routes, clear estimates and a beautifully simple ride experience.',
  applicationName: 'CAB /',
  themeColor: '#08090c'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
