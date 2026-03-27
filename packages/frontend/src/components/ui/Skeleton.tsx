interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`bg-[#282828] animate-pulse rounded ${className}`}
    />
  );
}
