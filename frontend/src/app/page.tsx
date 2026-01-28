import { Camera, LayoutDashboard } from "lucide-react";
import { ContactForm } from "@/components/contact-form";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8 font-body antialiased">
      <main className="w-full max-w-4xl mx-auto flex flex-col items-center gap-12 lg:gap-16">
        <header className="text-center space-y-4 animate-in fade-in-0 slide-in-from-top-8 duration-1000">
          <div className="inline-flex items-center justify-center gap-4">
            <h1 className="text-5xl md:text-6xl font-bold font-headline tracking-tight">
              Clean-UG
            </h1>
          </div>
          <p className="text-lg md:text-xl text-muted-foreground m">
            A community-powered platform for reporting improper waste disposal
            in your area. Help keep Uganda clean by reporting issues directly to
            managing bodies like KCCA.
          </p>
        </header>

        <section className="w-full grid md:grid-cols-2 gap-8 text-center animate-in fade-in-0 slide-in-from-top-12 duration-1000 delay-200">
          <div className="flex flex-col items-center space-y-2">
            <div className="p-3 bg-accent rounded-full">
              <LayoutDashboard className="w-8 h-8 text-white" />
            </div>
            <h3 className="font-semibold text-lg">View Dashboards</h3>
            <p className="text-sm text-muted-foreground">
              Access dashboards for residents to track their reports and for
              managing bodies to view all submissions.
            </p>
          </div>
          <div className="flex flex-col items-center space-y-2">
            <div className="p-3 bg-accent rounded-full">
              <Camera className="w-8 h-8 text-white" />
            </div>
            <h3 className="font-semibold text-lg">Snap & Report</h3>
            <p className="text-sm text-muted-foreground">
              Easily report improper waste disposal by uploading a photo and
              location. Your report goes directly to the responsible
              authorities.
            </p>
          </div>
        </section>

        <section
          id="contact"
          className="w-full flex justify-center animate-in fade-in-0 slide-in-from-top-16 duration-1000 delay-400"
        >
          <ContactForm />
        </section>
      </main>
    </div>
  );
}
