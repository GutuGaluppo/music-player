'use client';

import { useEffect } from 'react';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useLikesStore } from '@/store/likesStore';
import { useAuthStore } from '@/store/authStore';

interface LikeButtonProps {
  trackId: string;
  size?: number;
}

export function LikeButton({ trackId, size = 16 }: LikeButtonProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const isLiked = useLikesStore((s) => s.isLiked(trackId));
  const isLoaded = useLikesStore((s) => s.isLoaded);
  const loadLikes = useLikesStore((s) => s.loadLikes);
  const toggleLike = useLikesStore((s) => s.toggleLike);

  // Load likes on first render if authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoaded) {
      void loadLikes();
    }
  }, [isAuthenticated, isLoaded, loadLikes]);

  if (!isAuthenticated) return null;

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        void toggleLike(trackId);
      }}
      className={`transition-colors ${
        isLiked
          ? 'text-[#1DB954] hover:text-[#1ed760]'
          : 'text-[#a7a7a7] hover:text-white'
      }`}
      aria-label={isLiked ? 'Remove from liked songs' : 'Save to liked songs'}
    >
      {isLiked ? <FaHeart size={size} /> : <FaRegHeart size={size} />}
    </button>
  );
}
