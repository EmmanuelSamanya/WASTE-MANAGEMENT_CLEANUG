import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { User } from "../../context/auth-context";
import { Report, ReportCount } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getStatusVariant = (status: string) => {
  switch (status) {
    case "PENDING":
      return "destructive";
    case "IN PROGRESS":
      return "secondary";
    case "RESOLVED":
      return "default";
    default:
      return "outline";
  }
};

export const getReportsCountPerDay = (reports: Report[]) => {
  // Get the current date and calculate the date 7 days ago
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Start of today
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 6); // Include 7 days (today + last 6 days)

  // Initialize an array to store counts for each day
  const reportCounts: ReportCount[] = [];

  // Generate an array of dates for the last 7 days
  for (let d = new Date(sevenDaysAgo); d <= today; d.setDate(d.getDate() + 1)) {
    const dateStr = `${d.toDateString().split(" ")[1]} ${
      d.toDateString().split(" ")[2]
    }`;
    reportCounts.push({
      date: dateStr,
      count: reports.filter(
        (r) => new Date(r.created_at).toDateString() === d.toDateString()
      ).length,
    });
  }

  // Sort by date (ascending)
  reportCounts.sort((a, b) => a.date.localeCompare(b.date));
  return reportCounts;
};
