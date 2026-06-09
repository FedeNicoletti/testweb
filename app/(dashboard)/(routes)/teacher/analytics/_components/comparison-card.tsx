import { TrendingDown, TrendingUp } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ComparisonCardProps {
  label: string;
  currentValue: number;
  previousValue: number;
  changePercent: number;
  shouldFormat?: boolean;
}

export const ComparisonCard = ({
  label,
  currentValue,
  previousValue,
  changePercent,
  shouldFormat,
}: ComparisonCardProps) => {
  const isPositive = changePercent >= 0;
  const Icon = isPositive ? TrendingUp : TrendingDown;

  const formatValue = (value: number) => {
    if (shouldFormat) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(value);
    }
    return value.toString();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        <Icon
          className={cn(
            "h-4 w-4",
            isPositive ? "text-emerald-500" : "text-red-500"
          )}
        />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatValue(currentValue)}</div>
        <p className="text-xs text-slate-500">
          vs {formatValue(previousValue)} previous period
        </p>
        <p
          className={cn(
            "text-xs font-medium mt-1",
            isPositive ? "text-emerald-500" : "text-red-500"
          )}
        >
          {isPositive ? "+" : ""}
          {changePercent.toFixed(1)}%
        </p>
      </CardContent>
    </Card>
  );
};
