"use client";

import { useCallback, useEffect, useState } from "react";

import { getAnalytics } from "@/actions/get-analytics";
import { DataCard } from "./data-card";
import { Chart } from "./chart";
import { DateFilter } from "./date-filter";
import { ComparisonCard } from "./comparison-card";
import { CompletionChart } from "./completion-chart";
import { ActiveStudentsCard } from "./active-students-card";

interface AnalyticsDashboardProps {
  userId: string;
}

type AnalyticsData = Awaited<ReturnType<typeof getAnalytics>>;

export const AnalyticsDashboard = ({ userId }: AnalyticsDashboardProps) => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async (dateRange?: { from?: Date; to?: Date }) => {
    try {
      setIsLoading(true);
      const analytics = await getAnalytics(userId, dateRange);
      setData(analytics);
    } catch (error) {
      console.log("[ANALYTICS_LOAD]", error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDateRangeChange = (range: { from?: Date; to?: Date }) => {
    loadData(range);
  };

  if (isLoading || !data) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <p className="text-slate-500">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const hasComparison = data.comparison.previousRevenue > 0 || data.comparison.previousSales > 0;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <DateFilter onDateRangeChange={handleDateRangeChange} />
      </div>

      {hasComparison && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <ComparisonCard
            label="Revenue"
            currentValue={data.totalRevenue}
            previousValue={data.comparison.previousRevenue}
            changePercent={data.comparison.revenueChange}
            shouldFormat
          />
          <ComparisonCard
            label="Sales"
            currentValue={data.totalSales}
            previousValue={data.comparison.previousSales}
            changePercent={data.comparison.salesChange}
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <DataCard
          label="Total Revenue"
          value={data.totalRevenue}
          shouldFormat
        />
        <DataCard
          label="Total Sales"
          value={data.totalSales}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <CompletionChart data={data.completionRates} />
        <ActiveStudentsCard data={data.activeStudents} />
      </div>

      <Chart data={data.data} />
    </div>
  );
};
