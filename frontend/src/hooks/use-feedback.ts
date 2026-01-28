import { fetchFeedback } from "@/lib/actions";
import { Feedback } from "@/lib/types";
import { useEffect, useState, useTransition } from "react";

export const useFeedback = (reportID: string) => {
  const [loading, startLoading] = useTransition();
  const [feedback, setFeedback] = useState<Feedback[]>();

  useEffect(() => {
    startLoading(async () => {
      const { feedbacks } = await fetchFeedback(reportID);
      setFeedback(feedbacks);
    });
  }, [reportID]);

  return { feedback, loading };
};
