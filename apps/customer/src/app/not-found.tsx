import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4">
      <h1 className="font-bold text-4xl tracking-tight">404</h1>
      <p className="text-lg text-muted-foreground">
        This storefront does not exist.
      </p>
      <p className="text-muted-foreground text-sm">
        The subdomain you visited does not match any active store.
      </p>
      <Link
        className="mt-4 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90"
        href="/"
      >
        Go to homepage
      </Link>
    </div>
  );
}
