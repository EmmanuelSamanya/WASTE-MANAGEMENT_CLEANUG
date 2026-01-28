"use client";

import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";
import {
  AlertCircle,
  ImageIcon,
  Info,
  Loader2,
  PartyPopper,
  Send,
} from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { Switch } from "./ui/switch";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  fetchAsignmentsReports,
  handleFormSubmission,
  handleReportSubmission,
} from "@/lib/actions";
import { toast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import Image from "next/image";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

const formSchema = z.object({
  description: z.string().min(10, {
    message: "Please describe the site in at least 10 characters.",
  }),
  photo: z
    .any()
    .refine((files) => files?.length == 1, "Image is required.")
    .optional(),
});

export type ReportFormData = z.infer<typeof formSchema>;

const fileToDataUri = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export function ReportForm({ assignment }: { assignment: string }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    success: boolean;
    message: string;
    errors?: string[];
  } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const form = useForm<ReportFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
    },
  });

  const photoRef = form.register("photo");

  async function onSubmit(data: ReportFormData) {
    setIsSubmitting(true);
    setSubmissionResult(null);

    let photoDataUri: string | undefined = undefined;
    if (data.photo && data.photo.length > 0) {
      try {
        photoDataUri = await fileToDataUri(data.photo[0]);
      } catch (error) {
        console.error("Error converting file to data URI", error);
        setSubmissionResult({
          success: false,
          message: "There was an error processing the image.",
          errors: ["Please try uploading the image again."],
        });
        setIsSubmitting(false);
        return;
      }
    }

    const result = await handleReportSubmission({ ...data, assignment });

    toast({
      description:
        "If your're not signed in, please do so before you can submit a report",
      title: "Report upload failed.",
      variant: "destructive",
    });

    setSubmissionResult(result);
    setIsSubmitting(false);

    if (result.success) {
      form.reset();
      setPreview(null);
    }
  }

  if (submissionResult?.success) {
    return (
      <Card className="w-full max-w-lg shadow-lg animate-in fade-in-50 duration-500">
        <CardContent className="p-8 text-center flex flex-col items-center">
          <PartyPopper className="w-16 h-16 mx-auto text-primary" />
          <h2 className="text-2xl font-bold mt-4">Thank You!</h2>
          <p className="text-muted-foreground mt-2">
            {submissionResult.message}
          </p>
          <Button
            onClick={() => {
              setSubmissionResult(null);
              setPreview(null);
            }}
            className="mt-6"
          >
            Submit another report
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg shadow-lg">
      <CardHeader>
        <CardDescription className="text-center pt-2">
          After clearing a scene? Fill out the form below to report.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="photo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Photo of the Issue</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-24 rounded-md border border-dashed flex items-center justify-center bg-muted/40">
                        {preview ? (
                          <Image
                            src={preview}
                            alt="Image preview"
                            width={96}
                            height={96}
                            className="rounded-md object-cover w-full h-full"
                          />
                        ) : (
                          <ImageIcon className="w-10 h-10 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 space-y-2">
                        <Input
                          type="file"
                          accept="image/*"
                          {...photoRef}
                          onChange={(e) => {
                            field.onChange(e.target.files);
                            if (e.target.files && e.target.files[0]) {
                              setPreview(
                                URL.createObjectURL(e.target.files[0])
                              );
                            } else {
                              setPreview(null);
                            }
                          }}
                          disabled={isSubmitting}
                          className="file:text-primary file:font-semibold"
                        />
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          Upload a picture of the cleared scene. Max 5MB.
                        </p>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description of Issue</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the clearing process in more detail..."
                      className="min-h-[120px]"
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {submissionResult &&
              !submissionResult.success &&
              submissionResult.errors && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>{submissionResult.message}</AlertTitle>
                  {submissionResult.errors.length > 0 && (
                    <AlertDescription>
                      <ul className="list-disc pl-5 mt-2">
                        {submissionResult.errors.map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  )}
                </Alert>
              )}

            <Button
              type="submit"
              className="w-full !mt-8 bg-accent text-white"
              disabled={isSubmitting}
              size="lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting Report...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Submit Report
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export const Assignment = ({ a }: { a: any }) => {
  const [report, setReport] = useState<any>();

  useEffect(() => {
    console.log(a.report);
    const fetch = async () => {
      if (!a?.report?.id) {
        return;
      }
      const { a_reports, error } = await fetchAsignmentsReports(a.report.id);
      if (a_reports) {
        setReport(a_reports[0]);
      }
    };

    fetch();
  }, []);

  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${
    a.report?.coordinates.longitude - 0.005
  },${a.report?.coordinates.latitude - 0.005},${
    a.report?.coordinates.longitude + 0.005
  },${a.report?.coordinates.latitude + 0.005}&layer=mapnik&marker=${
    a.report?.coordinates.latitude
  },${a.report?.coordinates.longitude}`;

  return (
    <div className="flex justify-between items-center rounded-lg hover:bg-gray-50 px-5 py-2">
      <Dialog>
        <DialogTrigger asChild>
          <div className="w-full">
            <p className="text-sm capitalize">{a.report?.location}</p>
            <p className="text-xs text-gray-400">{a.report?.description}</p>
          </div>
        </DialogTrigger>
        <DialogContent className="w-full max-w-sm">
          <DialogTitle>{a.report?.location}</DialogTitle>
          <div className="w-full space-y-5">
            <Image
              width={1000}
              height={1000}
              alt="Assignment report"
              src={`http://127.0.0.1:8000${a.report.photo}`}
              className="w-auto h-auto rounded-lg mx-auto"
            />
            <p className="">{a.report.location}</p>
            <p className="">{a.report.description}</p>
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
        </DialogContent>
      </Dialog>
      <div className="w-full max-w-40">
        {report ? (
          <div className="w-full bg-gray-50 px-5 py-2 rounded-lg">
            {report.status === "PENDING" ? (
              <p className="text-xs text-gray-500 font-bold">
                Report submitted
              </p>
            ) : (
              <p
                className={`text-xs font-bold ${
                  report.status === "REJECTED"
                    ? "text-red-500"
                    : "text-green-500"
                }`}
              >
                Report {report.status}
              </p>
            )}
          </div>
        ) : (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                size={"sm"}
                className="bg-gray-500 h-fit px-5 py-1 text-white w-full"
              >
                Done
              </Button>
            </DialogTrigger>
            <DialogContent className="p-0">
              <DialogTitle className="text-gray-500 p-5 pb-2">
                Work done report
              </DialogTitle>
              <div className="p-5 pt-0">
                <ReportForm assignment={a.id} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
};
