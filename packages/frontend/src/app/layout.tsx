import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/layout/Sidebar';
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
        <div className="min-h-screen pb-[90px] md:flex">
          <Sidebar />
          <main className="min-w-0 flex-1">{children}</main>
        </div>
        <NowPlayingBar />
      </body>
    </html>
  );
}
