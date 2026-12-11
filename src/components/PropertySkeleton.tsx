import React from 'react';

export const PropertySkeleton: React.FC = () => {
  return (
    <div className="glass-surface rounded-3xl overflow-hidden flex flex-col">
      <div className="h-52 w-full skeleton-shimmer" />
      <div className="p-5 space-y-4">
        <div className="space-y-2">
          <div className="h-5 w-3/4 rounded-lg skeleton-shimmer" />
          <div className="h-3.5 w-1/2 rounded-lg skeleton-shimmer" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-24 rounded-xl skeleton-shimmer" />
          <div className="h-8 w-24 rounded-xl skeleton-shimmer" />
          <div className="h-8 w-24 rounded-xl skeleton-shimmer" />
        </div>
        <div className="h-24 w-full rounded-2xl skeleton-shimmer" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-7 w-20 rounded-lg skeleton-shimmer" />
          <div className="h-11 w-36 rounded-xl skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
};
