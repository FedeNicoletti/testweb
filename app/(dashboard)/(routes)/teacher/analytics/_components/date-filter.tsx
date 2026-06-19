"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DateFilterProps {
  onDateRangeChange: (range: { from?: Date; to?: Date }) => void;
}

export const DateFilter = ({ onDateRangeChange }: DateFilterProps) => {
  const [selectedRange, setSelectedRange] = useState<string>("all");
  const [customFrom, setCustomFrom] = useState<string>("");
  const [customTo, setCustomTo] = useState<string>("");

  const handleRangeChange = (value: string) => {
    setSelectedRange(value);

    const now = new Date();
    let from: Date | undefined;
    let to: Date | undefined;

    switch (value) {
      case "7days":
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        to = now;
        break;
      case "30days":
        from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        to = now;
        break;
      case "thisMonth":
        from = new Date(now.getFullYear(), now.getMonth(), 1);
        to = now;
        break;
      case "lastMonth":
        from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        to = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case "custom":
        return;
      case "all":
      default:
        from = undefined;
        to = undefined;
        break;
    }

    onDateRangeChange({ from, to });
  };

  const handleCustomApply = () => {
    if (!customFrom || !customTo) return;

    const from = new Date(customFrom);
    const to = new Date(customTo);
    to.setHours(23, 59, 59, 999);

    onDateRangeChange({ from, to });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-x-2">
        <Calendar className="h-4 w-4 text-slate-500" />
        <Select value={selectedRange} onValueChange={handleRangeChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All time</SelectItem>
            <SelectItem value="7days">Last 7 days</SelectItem>
            <SelectItem value="30days">Last 30 days</SelectItem>
            <SelectItem value="thisMonth">This month</SelectItem>
            <SelectItem value="lastMonth">Last month</SelectItem>
            <SelectItem value="custom">Custom range</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {selectedRange === "custom" && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={customFrom}
            onChange={(e) => setCustomFrom(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
          <span className="text-slate-500 text-sm">to</span>
          <input
            type="date"
            value={customTo}
            onChange={(e) => setCustomTo(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
          <Button
            onClick={handleCustomApply}
            disabled={!customFrom || !customTo}
            size="sm"
            variant="outline"
          >
            Apply
          </Button>
        </div>
      )}
    </div>
  );
};
