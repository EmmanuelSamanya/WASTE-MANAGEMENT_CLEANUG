import { useEffect, useState, useTransition } from "react";
import { Report } from "@/lib/types";
import { fetchReports } from "./actions";

export const useReports = () => {
  const [loading, startLoading] = useTransition();
  const [reports, setReports] = useState<Report[]>();
  const [error, setError] = useState<any>();

  useEffect(() => {
    startLoading(async () => {
      const { reports, error } = await fetchReports();
      setReports(reports);
      setError(error);
    });
  }, []);

  return { loading, reports, error };
};
