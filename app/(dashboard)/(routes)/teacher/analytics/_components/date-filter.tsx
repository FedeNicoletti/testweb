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
      case "all":
      default:
        from = undefined;
        to = undefined;
        break;
    }

    onDateRangeChange({ from, to });
  };

  return (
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
        </SelectContent>
      </Select>
    </div>
  );
};
