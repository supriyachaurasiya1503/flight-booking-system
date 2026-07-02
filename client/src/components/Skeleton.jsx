import React from 'react';

export function SkeletonLine({ className = '' }) {
  return <div className={`skeleton h-4 w-full ${className}`} />;
}

export function FlightCardSkeleton() {
  return (
    <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <div className="skeleton h-12 w-12 rounded-full" />
        <div className="space-y-2">
          <SkeletonLine className="w-40" />
          <SkeletonLine className="w-24" />
        </div>
      </div>
      <div className="flex gap-6">
        <SkeletonLine className="w-16" />
        <SkeletonLine className="w-16" />
        <SkeletonLine className="w-16" />
      </div>
      <div className="skeleton h-10 w-28 rounded-xl" />
    </div>
  );
}
