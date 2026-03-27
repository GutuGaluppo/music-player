'use client';

import Image from 'next/image';
import Link from 'next/link';

interface ArtistCardProps {
  id: string;
  name: string;
  imageUrl?: string;
}

export function ArtistCard({ id, name, imageUrl }: ArtistCardProps) {
  return (
    <Link
      href={`/artists/${id}`}
      className="group flex flex-col gap-3 p-4 bg-[#181818] hover:bg-[#282828] rounded-lg transition-colors cursor-pointer"
    >
      <div className="relative w-full aspect-square">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            className="object-cover rounded-full"
            sizes="(max-width: 768px) 40vw, 160px"
          />
        ) : (
          <div className="w-full h-full bg-[#282828] rounded-full" />
        )}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white truncate">{name}</p>
        <p className="text-xs text-[#a7a7a7] mt-0.5">Artist</p>
      </div>
    </Link>
  );
}
