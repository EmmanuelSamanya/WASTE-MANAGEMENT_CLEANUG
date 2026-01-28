import {
  Report,
  ReportCount,
  ReportStatusData,
  StatusCounts,
} from "@/lib/types";
import { getReportsCountPerDay } from "@/lib/utils";
import { useEffect, useState } from "react";

export const useReportsData = (reports: Report[]) => {
  const [statusCounts, setStatusCounts] = useState<StatusCounts>();
  const [reportsByDay, setReportsByDay] = useState<ReportCount[]>();
  const [reportStatusData, setReportStatusData] =
    useState<ReportStatusData[]>();

  useEffect(() => {
    if (!reports) {
      return;
    }
    const data = {
      pending: reports.filter((r) => r.status === "PENDING").length,
      inProgress: reports.filter((r) => r.status === "IN PROGRESS").length,
      resolved: reports.filter((r) => r.status === "RESOLVED").length,
    };
    setStatusCounts(data);
    setReportsByDay(getReportsCountPerDay(reports));
  }, [reports, getReportsCountPerDay]);

  useEffect(() => {
    if (statusCounts) {
      setReportStatusData([
        {
          status: "PENDING",
          count: statusCounts.pending ?? 0,
          fill: "hsl(var(--destructive))",
        },
        {
          status: "IN PROGRESS",
          count: statusCounts.inProgress ?? 0,
          fill: "hsl(var(--secondary-foreground))",
        },
        {
          status: "RESOLVED",
          count: statusCounts.resolved ?? 0,
          fill: "hsl(var(--primary))",
        },
      ]);
    }
  }, [statusCounts, reports]);

  return { statusCounts, reportStatusData, reportsByDay };
};
