import DriverShell from "@/components/driver-shell";
import DeliveryDetailInner from "./delivery-detail-inner";

export default async function DeliveryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <DriverShell>
      <DeliveryDetailInner deliveryId={id} />
    </DriverShell>
  );
}
