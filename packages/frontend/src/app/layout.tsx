import type { Metadata } from 'next';
import './globals.css';
import { NowPlayingBar } from '@/components/player/NowPlayingBar';

export const metadata: Metadata = {
  title: 'Spotify Clone',
  description: 'A full-stack Spotify clone',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-black text-white">
        {/* Main content with bottom padding to avoid overlap with player bar */}
        <main className="pb-[90px]">{children}</main>
        <NowPlayingBar />
      </body>
    </html>
  );
}
