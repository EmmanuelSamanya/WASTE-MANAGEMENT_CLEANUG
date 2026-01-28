export function Footer() {
  return (
    <footer className="w-full border-t bg-card">
      <div className="container mx-auto py-8 text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} Clean-UG. All rights reserved.
      </div>
    </footer>
  );
}
