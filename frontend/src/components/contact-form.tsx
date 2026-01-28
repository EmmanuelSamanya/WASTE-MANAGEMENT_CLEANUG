"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Loader2,
  Send,
  PartyPopper,
  AlertCircle,
  MapPin,
  Image as ImageIcon,
} from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { handleFormSubmission } from "@/lib/actions";
import { toast } from "@/hooks/use-toast";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  description: z.string().min(10, {
    message: "Please describe the issue in at least 10 characters.",
  }),
  location: z.string().min(3, { message: "Please provide a location." }),
  coordinates: z.record(z.string(), z.number()),
  photo: z
    .any()
    .refine((files) => files?.length == 1, "Image is required.")
    .refine(
      (files) => files?.[0]?.size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`
    )
    .refine(
      (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      ".jpg, .jpeg, .png and .webp files are accepted."
    )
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

export function ContactForm() {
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
      name: "",
      email: "",
      description: "",
      // coordinates:,
      location: "",
    },
  });

  const photoRef = form.register("photo");

  const handleGetCoordinates = () => {
    navigator.geolocation.getCurrentPosition(
      (data) => {
        const {
          coords: { latitude, longitude, accuracy, speed },
        } = data;
        form.setValue("coordinates", {
          latitude,
          longitude,
          accuracy,
          speed: speed ?? 0,
        });
      },
      (error) => {
        console.log(error.message);
      }
    );
  };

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

    const result = await handleFormSubmission(data);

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
        <CardTitle className="text-3xl font-bold text-center">
          Report an Issue
        </CardTitle>
        <CardDescription className="text-center pt-2">
          See an issue with waste disposal? Fill out the form below to report
          it.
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
                        <p className="text-xs text-muted-foreground">
                          Upload a picture of the waste. Max 5MB.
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
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="e.g., Nakasero Market, behind the main building"
                        className="pl-10"
                        {...field}
                        disabled={isSubmitting}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="coordinates"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Coordinates</FormLabel>
                  <FormControl>
                    <div className="">
                      {field.value && (
                        <span className="">
                          {field.value?.longitude}, {field.value?.latitude}
                        </span>
                      )}
                      <Button
                        className="flex items-center gap-2 w-full"
                        type="button"
                        onClick={handleGetCoordinates}
                      >
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span>Get coordinates</span>
                      </Button>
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
                      placeholder="Describe the issue in more detail..."
                      className="min-h-[120px]"
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Your Name"
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="your.email@example.com"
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
