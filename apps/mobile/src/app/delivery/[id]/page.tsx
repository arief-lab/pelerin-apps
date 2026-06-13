import DriverShell from "@/components/driver-shell";

export default async function DeliveryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // Placeholder — will be implemented in issues 21-23
  return (
    <DriverShell>
      <div className="flex min-h-[60dvh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="font-semibold text-lg">Delivery Details</h2>
          <p className="mt-1 text-muted-foreground text-sm">
            Delivery #{id.slice(0, 8)} — coming in the next update.
          </p>
        </div>
      </div>
    </DriverShell>
  );
}
