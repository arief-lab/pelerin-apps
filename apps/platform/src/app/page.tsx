import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="font-bold text-xl">Pèlerin</h1>
        <div className="flex items-center gap-4">
          <Link
            className="text-muted-foreground text-sm transition-colors hover:text-foreground"
            href="/login"
          >
            Sign in
          </Link>
          <Link
            className="inline-flex items-center rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90"
            href="/login"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <h2 className="max-w-2xl font-bold text-4xl tracking-tight sm:text-5xl">
          Delivery management for{" "}
          <span className="text-primary">local businesses</span>
        </h2>
        <p className="mt-4 max-w-lg text-lg text-muted-foreground">
          Manage inventory, dispatch drivers, track deliveries in real time, and
          grow your delivery operation — all from one dashboard.
        </p>
        <div className="mt-8 flex gap-4">
          <Link
            className="inline-flex items-center rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            href="/login"
          >
            Start Free Trial
          </Link>
          <Link
            className="inline-flex items-center rounded-md border bg-background px-6 py-3 font-medium transition-colors hover:bg-accent"
            href="#how-it-works"
          >
            Learn More
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/30 px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h3 className="text-center font-bold text-2xl tracking-tight">
            Everything you need to run deliveries
          </h3>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Inventory Management",
                description:
                  "Add, edit, and organize your products. Keep your catalog up to date in real time.",
              },
              {
                title: "Order Creation",
                description:
                  "Create orders for walk-ins or phone calls. Assign drivers and track fulfilment.",
              },
              {
                title: "Driver Dispatch",
                description:
                  "Invite drivers, assign deliveries, and track their progress from pickup to drop-off.",
              },
              {
                title: "Live Tracking",
                description:
                  "See your drivers on a live map. Know exactly where every delivery is at any moment.",
              },
              {
                title: "Revenue Reports",
                description:
                  "View completed orders and revenue at a glance. Export CSV data for your own reporting.",
              },
              {
                title: "Branded Storefront",
                description:
                  "Give your customers a web storefront to browse your catalog and place orders.",
              },
            ].map((feature) => (
              <div
                className="rounded-xl border bg-card p-6 transition-shadow hover:shadow-md"
                key={feature.title}
              >
                <h4 className="font-semibold">{feature.title}</h4>
                <p className="mt-2 text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-20" id="how-it-works">
        <div className="mx-auto max-w-3xl text-center">
          <h3 className="font-bold text-2xl tracking-tight">How it works</h3>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Set up your store",
                description:
                  "Register your business, add your products, and configure your delivery zones.",
              },
              {
                step: "2",
                title: "Invite drivers",
                description:
                  "Invite your delivery drivers. They get a mobile PWA to manage their deliveries.",
              },
              {
                step: "3",
                title: "Start delivering",
                description:
                  "Create orders, dispatch drivers, and track everything live from your dashboard.",
              },
            ].map((item) => (
              <div key={item.step}>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary font-bold text-lg text-primary-foreground">
                  {item.step}
                </div>
                <h4 className="mt-4 font-semibold">{item.title}</h4>
                <p className="mt-2 text-muted-foreground text-sm">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary px-6 py-20 text-center text-primary-foreground">
        <h3 className="font-bold text-3xl tracking-tight">
          Ready to streamline your deliveries?
        </h3>
        <p className="mx-auto mt-3 max-w-md opacity-90">
          Join businesses using Pèlerin to manage their delivery operations.
        </p>
        <Link
          className="mt-8 inline-flex items-center rounded-md bg-white px-6 py-3 font-medium text-primary transition-colors hover:bg-white/90"
          href="/login"
        >
          Start Free Trial
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t px-6 py-6 text-center text-muted-foreground text-xs">
        &copy; {new Date().getFullYear()} Pèlerin. All rights reserved.
      </footer>
    </div>
  );
}
