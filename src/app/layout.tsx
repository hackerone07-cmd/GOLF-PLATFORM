import type { Metadata } from 'next';
import '../styles/globals.css';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'Golf Charity — Play. Win. Give.',
  description: 'A subscription golf platform combining performance tracking, monthly prize draws, and charitable giving.',
  openGraph: {
    title: 'Golf Charity — Play. Win. Give.',
    description: 'Enter your Stableford scores, compete in monthly draws, and support a charity you love.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
