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
import { Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { useReports } from "@/lib/hooks";
import { getStatusVariant } from "@/lib/utils";

export default function ResidentDashboard() {
  const router = useRouter();

  const { loading, reports, error } = useReports();

  const handleRowClick = (reportId: string) => {
    router.push(`/dashboard/report/${reportId}`);
  };

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Resident Dashboard</h1>
            <p className="text-muted-foreground">
              Track the status of your submitted reports.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="mr-2" />
              Back to Home
            </Link>
          </Button>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Your Reports</CardTitle>
            <CardDescription>
              A list of all reports you have submitted.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Photo</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {error ? (
                  <TableRow className="text-red-500 text-center">
                    <TableCell colSpan={4} className="w-full rounded-md">
                      {typeof error === "object"
                        ? JSON.stringify(error)
                        : error}
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {reports?.map((report, index) => (
                      <TableRow
                        key={index}
                        onClick={() => handleRowClick(report.id)}
                        className="cursor-pointer"
                      >
                        <TableCell>
                          <Image
                            src={report.photo ?? "/placeholder.svg"}
                            alt={`Waste at ${report.location}`}
                            width={120}
                            height={90}
                            className="rounded-md object-cover"
                            data-ai-hint="waste street"
                          />
                        </TableCell>
                        <TableCell className="font-medium max-w-xs">
                          {report.location}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusVariant(report.status)}>
                            {report.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {report.created_at && (<>{new Date(report.created_at).toDateString()} {new Date(report.created_at).toLocaleTimeString()}</>)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
