import React from 'react';

const SkeletonPulse = ({ className }) => (
  <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`}></div>
);

const DashboardSkeletons = () => {
  return (
    <div className="space-y-6 pb-10 w-full">
      {/* Header Skeleton */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <SkeletonPulse className="w-64 h-8 mb-2" />
          <SkeletonPulse className="w-96 h-4" />
        </div>
        <div className="flex gap-4">
          <SkeletonPulse className="w-32 h-10 rounded-xl" />
          <SkeletonPulse className="w-32 h-10 rounded-xl" />
        </div>
      </div>

      {/* KPI Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-32">
            <SkeletonPulse className="w-10 h-10 rounded-xl mb-4" />
            <SkeletonPulse className="w-24 h-6 mb-2" />
            <SkeletonPulse className="w-32 h-8" />
          </div>
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-96 flex flex-col">
          <SkeletonPulse className="w-48 h-6 mb-8" />
          <SkeletonPulse className="w-full flex-1" />
        </div>
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-96 flex flex-col">
          <SkeletonPulse className="w-48 h-6 mb-8" />
          <div className="space-y-4">
            <SkeletonPulse className="w-full h-16" />
            <SkeletonPulse className="w-full h-16" />
            <SkeletonPulse className="w-full h-16" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSkeletons;
