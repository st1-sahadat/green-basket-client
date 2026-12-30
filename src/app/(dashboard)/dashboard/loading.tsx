import { StatGridSkeleton, TableSkeleton } from "@/components/dashboard/DashboardStates";

const DashboardLoading = () => {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-2">
        <div className="h-3.5 w-24 animate-pulse rounded bg-green-100" />
        <div className="h-8 w-56 animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-full max-w-md animate-pulse rounded bg-gray-100" />
      </div>
      <StatGridSkeleton count={8} />
      <TableSkeleton rows={5} columns={5} />
    </div>
  );
};

export default DashboardLoading;
