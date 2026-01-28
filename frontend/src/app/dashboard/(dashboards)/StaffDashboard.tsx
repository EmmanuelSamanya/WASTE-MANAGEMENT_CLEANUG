"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Home,
  BarChart,
  LineChart,
  PieChart,
  AlertTriangle,
  CheckCircle,
  Hourglass,
  Trash2,
  Eye,
} from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Line,
  LineChart as RechartsLineChart,
} from "recharts";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useReports } from "@/lib/hooks";
import { getStatusVariant } from "@/lib/utils";
import { useReportsData } from "@/hooks/use-reports-data";
import { Report, Role } from "@/lib/types";
import {
  acceptOrReject,
  fetchAsignmentsReports,
  fetchReports,
} from "@/lib/actions";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function StaffDashboard({role}: {role: Role}) {
  const { loading, reports, error } = useReports();
  const { reportStatusData, reportsByDay, statusCounts } = useReportsData(
    reports ?? []
  );

   if(!["ADMIN", "STAFF"].includes(role)){
    return null
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">
              Manage and track all waste disposal reports.
            </p>
          </div>
          <div className="flex gap-5">

          <Button asChild variant="outline">
            <Link href="/">
              <Home className="mr-2" />
              Back to Home
            </Link>
          </Button>
          {
            role === "ADMIN" &&
          <Button asChild variant="outline">
            <Link href="/dashboard/admin">
              <Home className="mr-2" />
              Admin Dashboard
            </Link>
          </Button>
          }
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pending Reports
              </CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statusCounts?.pending}</div>
              <p className="text-xs text-muted-foreground">
                Reports needing immediate attention.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                In Progress Reports
              </CardTitle>
              <Hourglass className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statusCounts?.inProgress}
              </div>
              <p className="text-xs text-muted-foreground">
                Reports currently being actioned.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Resolved Reports
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statusCounts?.resolved}</div>
              <p className="text-xs text-muted-foreground">
                Successfully resolved reports.
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 md:grid-cols-2 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Reports by Status</CardTitle>
              <CardDescription>
                Distribution of reports across different statuses.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-64 w-full">
                <RechartsBarChart data={reportStatusData} accessibilityLayer>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="status"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <YAxis />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent />}
                  />
                  <Bar dataKey="count" radius={8} />
                </RechartsBarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Daily Report Volume</CardTitle>
              <CardDescription>
                Number of new reports submitted per day.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-64 w-full">
                <RechartsLineChart data={reportsByDay} accessibilityLayer>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <YAxis />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent />}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={true}
                  />
                </RechartsLineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>All Reports</CardTitle>
            <CardDescription>
              A list of all reports submitted by residents.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Photo</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Reporter</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports?.map((r, i) => (
                  <ReportRow report={r} key={i} />
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const ReportRow = ({ report }: { report: Report }) => {
  const [aReport, setAReports] = useState<any>();
  const [rep, setRep] = useState(report);

  useEffect(() => {
    const getReports = async () => {
      const { a_reports } = await fetchAsignmentsReports(report.id);
      console.log({ a_reports });

      if (a_reports) {
        setAReports(a_reports[0]);
      }
    };

    getReports();
  }, []);

  const handleDelete = (e: React.MouseEvent, reportId: string) => {
    e.stopPropagation(); // Prevent row click event from firing
    // Implement delete logic here
    console.log("Deleting report:", reportId);
  };

  const handleAcceptOrReject = async (status: "ACCEPTED" | "REJECTED") => {
    const { photo, created_at, ...rest } = aReport;

    const { a_report, report: updatedReport } = await acceptOrReject(
      { ...rest, status },
      report
    );

    if (a_report) {
      setAReports(a_report);
    }

    if (updatedReport) {
      setRep(updatedReport);
    }
  };

  return (
    <TableRow
      key={rep.id}
      // onClick={() => handleRowClick(report.id)}
      className="cursor-pointer"
    >
      <TableCell>
        <Link href={`/dashboard/report/${rep.id}`}>
          <Image
            src={rep.photo ?? ""}
            alt={`Waste at ${rep.location}`}
            width={120}
            height={90}
            className="rounded-md object-cover w-auto h-auto"
            priority
            data-ai-hint="waste garbage"
          />
        </Link>
      </TableCell>
      <TableCell className="font-medium max-w-xs">
        <Link href={`/dashboard/report/${rep.id}`}>{rep.location}</Link>
      </TableCell>
      <TableCell>
        <Link href={`/dashboard/report/${rep.id}`}>
          <div className="font-medium">{rep.name}</div>
          <div className="text-sm text-muted-foreground">{rep.email}</div>
        </Link>
      </TableCell>
      <TableCell>
        {rep.status === "IN PROGRESS" && aReport ? (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                type="button"
                size={"sm"}
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="h-fit py-1 text-xs w-full max-w-40"
                variant={
                  aReport.status === "PENDING"
                    ? "secondary"
                    : aReport.status === "REJECTED"
                    ? "destructive"
                    : "default"
                }
              >
                {aReport.status} Report
              </Button>
            </DialogTrigger>
            <DialogContent aria-describedby="" className="w-full max-w-sm">
              <DialogTitle>Assignment complete</DialogTitle>
              <div className="w-full space-y-5">
                <Image
                  width={1000}
                  height={1000}
                  alt="Assignment report"
                  src={aReport.photo}
                  className="w-auto h-auto rounded-lg mx-auto"
                />
                <p className="">{aReport.description}</p>
                <div className="flex gap-5 justify-between">
                  <DialogClose asChild>
                    <Button
                      variant={"destructive"}
                      className="h-fit py-1 text-xs w-full max-w-40 text-white"
                      onClick={() => {
                        handleAcceptOrReject("REJECTED");
                      }}
                    >
                      Reject
                    </Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      variant={"default"}
                      className="h-fit py-1 text-xs w-full max-w-40 text-white"
                      onClick={() => {
                        handleAcceptOrReject("ACCEPTED");
                      }}
                    >
                      Accept
                    </Button>
                  </DialogClose>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ) : (
          <Badge variant={getStatusVariant(rep.status)}>{rep.status}</Badge>
        )}
      </TableCell>
      <TableCell>
        {rep.created_at && (<>{new Date(rep.created_at).toDateString()} {new Date(rep.created_at).toLocaleTimeString()}</>)}
      </TableCell>
      <TableCell className="text-right">
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => handleDelete(e, rep.id)}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
          <span className="sr-only">Delete Report</span>
        </Button>
      </TableCell>
    </TableRow>
  );
};
