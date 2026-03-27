'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaHome, FaSearch, FaBook } from 'react-icons/fa';
import { useAuthStore } from '@/store/authStore';

const NAV_LINKS = [
  { href: '/', icon: FaHome, label: 'Home' },
  { href: '/search', icon: FaSearch, label: 'Search' },
  { href: '/library', icon: FaBook, label: 'Your Library' },
];

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());

  return (
    <aside className="shrink-0 border-b border-[#121212] bg-black px-3 py-4 md:flex md:h-[calc(100vh-90px)] md:w-60 md:flex-col md:gap-6 md:border-b-0 md:border-r md:py-6">
      {/* Logo */}
      <div className="hidden px-3 md:block">
        <span className="text-white font-bold text-xl tracking-tight">
          Spotify Clone
        </span>
      </div>

      {/* Nav links */}
      <nav className="flex gap-1 overflow-x-auto md:flex-col">
        {NAV_LINKS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'text-white'
                  : 'text-[#a7a7a7] hover:text-white'
              }`}
            >
              <Icon size={20} className={active ? 'text-white' : ''} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: auth */}
      <div className="hidden px-3 md:mt-auto md:block">
        {isAuthenticated && user ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm text-[#a7a7a7]">
              <div className="w-7 h-7 rounded-full bg-[#282828] flex items-center justify-center text-xs text-white font-bold shrink-0">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
              <span className="truncate text-white text-xs">{user.displayName}</span>
            </div>
            <button
              onClick={logout}
              className="text-xs text-[#a7a7a7] hover:text-white text-left transition-colors"
            >
              Log out
            </button>
          </div>
        ) : (
          <a
            href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/spotify`}
            className="block w-full text-center bg-[#1DB954] text-black text-sm font-semibold py-2 px-4 rounded-full hover:bg-[#1ed760] transition-colors"
          >
            Log in with Spotify
          </a>
        )}
      </div>
    </aside>
  );
}
