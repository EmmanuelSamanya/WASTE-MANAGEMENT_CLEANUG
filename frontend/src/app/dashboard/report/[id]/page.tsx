"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Calendar,
  User,
  MapPin,
  MessageSquare,
  Send,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useParams } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import React, { useEffect, useState, useTransition } from "react";
import { Feedback, Report, Status } from "@/lib/types";
import {
  fetchSpecificUsers,
  fetchReport,
  sendFeedback,
  updateReportStatus,
  createAsignment,
} from "@/lib/actions";
import { useFeedback } from "@/hooks/use-feedback";
import { useAuth, User as Profile } from "../../../../../context/auth-context";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { PopoverClose } from "@radix-ui/react-popover";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const statuses: Status[] = ["PENDING", "IN PROGRESS", "RESOLVED"];

export default function ReportDetailsPage() {
  const params = useParams();
  const reportId = params.id as string;
  const [report, setReport] = useState<Report>();
  const { feedback, loading } = useFeedback(reportId);
  const {
    state: { user },
  } = useAuth();

  useEffect(() => {
    setMessages(feedback ?? []);
  }, [feedback]);

  const [messages, setMessages] = useState<Feedback[]>();

  useEffect(() => {
    const getUser = async () => {
      const { report, error } = await fetchReport(reportId);
      setReport(report);
    };

    getUser();
  }, [reportId]);

  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${
    report?.coordinates.longitude - 0.005
  },${report?.coordinates.latitude - 0.005},${
    report?.coordinates.longitude + 0.005
  },${report?.coordinates.latitude + 0.005}&layer=mapnik&marker=${
    report?.coordinates.latitude
  },${report?.coordinates.longitude}`;

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
          </Button>
        </header>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-3xl font-bold">
                  Report Details
                </CardTitle>
                <CardDescription>Report ID: {report?.id}</CardDescription>
              </div>
              <div className="w-fit flex gap-3">
                <StatusButton report={report} onStatusChange={setReport} />

                {user?.role && ["STAFF", "ADMIN"].includes(user?.role) && report?.status === "PENDING" && (
                  <AsignmentButton report={report} onAsign={setReport} />
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            <div>
              {report?.photo && (
                <Image
                  src={report.photo}
                  alt={`Waste at ${report?.location}`}
                  width={800}
                  height={600}
                  className="rounded-lg object-cover w-full max-w-sm mx-auto"
                  data-ai-hint="waste garbage"
                />
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-4">
                <div className="flex items-start">
                  <MapPin className="mt-1 h-5 w-5 text-muted-foreground mr-3 flex-shrink-0" />
                  <div className="w-full">
                    <p className="font-semibold">Location</p>
                    <p className="text-muted-foreground">{report?.location}</p>
                    <div className="w-full h-[200px] overflow-hidden rounded-lg shadow-lg border border-gray-200">
                      <iframe
                        width="100%"
                        height="100%"
                        src={osmEmbedUrl}
                        title="OpenStreetMap"
                        style={{ border: "none" }}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="font-semibold text-lg">Description</h4>
                <p className="text-muted-foreground bg-muted/50 p-4 rounded-md">
                  {report?.description}
                </p>
                <div className="flex items-start">
                  <Calendar className="mt-1 h-5 w-5 text-muted-foreground mr-3 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">Date Reported</p>
                    <p className="text-muted-foreground">
                      {new Date(report?.created_at!).toDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <User className="mt-1 h-5 w-5 text-muted-foreground mr-3 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">Reported By</p>
                    <p className="text-muted-foreground">
                      {report?.name} ({report?.email})
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold text-lg flex items-center mb-4">
                <MessageSquare className="h-5 w-5 mr-2" />
                Discussion
              </h4>
              <div className="space-y-6">
                {(messages?.length ?? 0) > 0 ? (
                  messages?.map((comment, index) => (
                    <div
                      key={index}
                      className={`flex items-start gap-4 ${
                        user?.username === comment.sender.username
                          ? "justify-start"
                          : "justify-end"
                      }`}
                    >
                      <div
                        className={`flex flex-col ${
                          user?.username === comment.sender.username
                            ? "items-start"
                            : "items-end"
                        }`}
                      >
                        <div
                          className={`rounded-lg px-4 py-2 max-w-sm ${
                            user?.username === comment.sender.username
                              ? "bg-muted"
                              : "bg-primary text-primary-foreground"
                          }`}
                        >
                          <p className="text-sm">{comment.message}</p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {comment.sender.username} &middot;{" "}
                          {new Date(comment.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground italic text-center p-4 rounded-md bg-muted/50">
                    No discussion on this report yet. Start the conversation
                    below.
                  </p>
                )}
              </div>
            </div>
          </CardContent>
          <ChatForm
            rid={reportId}
            setMessages={setMessages}
            messages={messages ?? []}
          />
        </Card>
      </div>
    </div>
  );
}

const ChatForm = ({
  rid,
  setMessages,
  messages,
}: {
  rid: string;
  messages: Feedback[];
  setMessages: (ms: Feedback[]) => void;
}) => {
  const [newComment, setNewComment] = React.useState("");
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const { feedback } = await sendFeedback({
      message: newComment,
      report_id: rid,
    });

    setMessages([...(messages ?? []), feedback]);

    // For now, we just log it and clear the input
    setNewComment("");
  };
  return (
    <CardFooter className="pt-6 border-t">
      <form
        onSubmit={handleCommentSubmit}
        className="w-full flex items-start gap-4"
      >
        <Avatar className="w-10 h-10 border">
          <AvatarFallback>A</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-2">
          <Textarea
            placeholder="Type your comment here..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[80px]"
          />
          <Button type="submit" size="sm" disabled={!newComment.trim()}>
            <Send className="mr-2" />
            Post Comment
          </Button>
        </div>
      </form>
    </CardFooter>
  );
};

const StatusButton = ({
  report,
  onStatusChange,
}: {
  report?: Report;
  onStatusChange: (report: Report) => void;
}) => {
  const {
    state: { user },
  } = useAuth();

  const [statusText, setStatusText] = useState(report?.status);

  useEffect(() => {
    setStatusText(report?.status);
  }, [report]);

  const handleUpdateStatus = async (newStatus: Status) => {
    if (!report) {
      return;
    }
    const { id, coordinates, description, email, name, location } = report;
    const { report: newReport } = await updateReportStatus({
      id,
      coordinates,
      description,
      email,
      name,
      location,
      status: newStatus,
    });
    setStatusText(newReport.status);
    onStatusChange(newReport);
  };

  if (!report) {
    return null;
  }
  return (
    <>
      {user?.role === "RESIDENT" ? (
        <Badge
          variant={
            statusText === "PENDING"
              ? "destructive"
              : statusText === "IN PROGRESS"
              ? "secondary"
              : "default"
          }
          className="text-sm"
        >
          {statusText}
        </Badge>
      ) : (
        <Popover>
          <PopoverTrigger>
            <Badge
              variant={
                statusText === "PENDING"
                  ? "destructive"
                  : statusText === "IN PROGRESS"
                  ? "secondary"
                  : "default"
              }
              className="text-sm"
            >
              {statusText}
            </Badge>
          </PopoverTrigger>
          <PopoverContent className="space-y-2 flex flex-col">
            {statuses.map((s, i) => (
              <PopoverClose asChild key={i} className="w-full">
                <Button
                  onClick={() => {
                    handleUpdateStatus(s);
                  }}
                  variant={
                    s === "PENDING"
                      ? "destructive"
                      : s === "IN PROGRESS"
                      ? "secondary"
                      : "default"
                  }
                >
                  {s}
                </Button>
              </PopoverClose>
            ))}
          </PopoverContent>
        </Popover>
      )}
    </>
  );
};

const AsignmentButton = ({
  report,
  onAsign,
}: {
  report: Report;
  onAsign: (report: Report) => void;
}) => {
  const [drivers, setDrivers] = useState<Profile[]>([]);
  const [fetching, startFetching] = useTransition();

  useEffect(() => {
    startFetching(async () => {
      const { drivers } = await fetchSpecificUsers("DRIVER");
      if (drivers) {
        setDrivers(drivers);
      }
    });
  }, []);

  const handleAsignment = async (driver: Profile) => {
    if (!driver.profile?.id) {
      console.log("Missing profile id on the driver");
      return;
    }
    const { assignment } = await createAsignment({
      report: report.id,
      driver: driver.profile.id,
    });

    if (assignment) {
      const { photo, ...rest } = report;
      const { report: updatedReport } = await updateReportStatus({
        ...rest,
        status: "IN PROGRESS",
      });

      if (updatedReport) {
        onAsign(updatedReport);
      }
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          className="text-sm rounded-full px-5 py-1 h-fit text-white bg-gray-500"
          size="sm"
        >
          Asign driver
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby="" className="max-w-sm">
        <DialogTitle>Select a driver to asign</DialogTitle>
        {fetching ? (
          <></>
        ) : (
          <>
            <div className="space-y-3">
              {drivers.map((d, i) => (
                <DialogClose asChild key={i}>
                  <Button
                    variant="secondary"
                    className="text-sm w-full flex-col gap-0 items-start justify-start h-fit"
                    onClick={() => handleAsignment(d)}
                  >
                    <p className="text-gray-800">{d.username}</p>
                    <p className="text-gray-500 text-xs">{d.email}</p>
                  </Button>
                </DialogClose>
              ))}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
