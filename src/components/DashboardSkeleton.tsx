import React from 'react';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Top Stat Cards Skeleton Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-[20px] bg-[#0F1117] border border-white/[0.08] p-6 space-y-4 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 bg-white/10 rounded-md" />
              <div className="h-5 w-16 bg-amber-400/10 rounded-full" />
            </div>
            <div className="space-y-2 py-2">
              <div className="h-10 w-28 bg-white/15 rounded-lg" />
              <div className="h-3 w-36 bg-white/10 rounded-md" />
            </div>
            <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-amber-400/30 w-2/3 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Main Analytics Chart & Overview Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-[20px] bg-[#0F1117] border border-white/[0.08] p-6 space-y-5 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-40 bg-white/15 rounded-md" />
              <div className="h-3 w-60 bg-white/10 rounded-md" />
            </div>
            <div className="h-8 w-24 bg-white/10 rounded-xl" />
          </div>
          {/* Chart Shimmer Area */}
          <div className="h-56 w-full bg-white/[0.03] rounded-2xl border border-white/[0.05] flex items-end justify-between p-4 gap-3">
            {[40, 65, 80, 50, 90, 75, 85, 60, 95, 70, 80, 88].map((height, idx) => (
              <div
                key={idx}
                className="w-full bg-gradient-to-t from-amber-500/20 to-amber-400/40 rounded-t-lg transition-all duration-300"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>

        {/* Side Panel / Recommendations Skeleton */}
        <div className="rounded-[20px] bg-[#0F1117] border border-white/[0.08] p-6 space-y-4 shadow-lg">
          <div className="h-4 w-32 bg-white/15 rounded-md" />
          <div className="space-y-3 pt-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3 w-3/4 bg-white/15 rounded-md" />
                  <div className="h-2.5 w-1/2 bg-white/10 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Table / List Skeleton */}
      <div className="rounded-[20px] bg-[#0F1117] border border-white/[0.08] p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="h-4 w-48 bg-white/15 rounded-md" />
          <div className="h-6 w-20 bg-white/10 rounded-lg" />
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-32 bg-white/15 rounded-md" />
                  <div className="h-2.5 w-24 bg-white/10 rounded-md" />
                </div>
              </div>
              <div className="h-6 w-16 bg-emerald-400/10 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
