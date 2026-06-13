import { cn } from "@pèlerin-apps/ui/lib/utils";
import { Package } from "lucide-react";
import Link from "next/link";

interface DeliveryCardProps {
  customerName: string | null;
  deliveryAddress: string;
  id: string;
  pickupAddress: string;
  status: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  assigned: { label: "Assigned", className: "bg-blue-100 text-blue-800" },
  accepted: { label: "Accepted", className: "bg-indigo-100 text-indigo-800" },
  in_transit: { label: "In Transit", className: "bg-amber-100 text-amber-800" },
  delivered: {
    label: "Delivered",
    className: "bg-green-100 text-green-800",
  },
  pending: { label: "Pending", className: "bg-gray-100 text-gray-800" },
};

export default function DeliveryCard({
  id,
  pickupAddress,
  deliveryAddress,
  status,
  customerName,
}: DeliveryCardProps) {
  const config = statusConfig[status] ?? {
    label: status,
    className: "bg-gray-100 text-gray-800",
  };

  return (
    <Link
      className="block rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md active:scale-[0.98]"
      href={`/delivery/${id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {customerName && (
            <p className="font-medium text-muted-foreground text-sm">
              {customerName}
            </p>
          )}

          <div className="space-y-1">
            <div className="flex items-start gap-2">
              <Package className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="truncate font-medium text-sm">Pickup</p>
                <p className="truncate text-muted-foreground text-sm">
                  {pickupAddress}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Package className="mt-0.5 h-4 w-4 shrink-0 rotate-180 text-muted-foreground" />
              <div className="min-w-0">
                <p className="truncate font-medium text-sm">Delivery</p>
                <p className="truncate text-muted-foreground text-sm">
                  {deliveryAddress}
                </p>
              </div>
            </div>
          </div>
        </div>

        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 font-medium text-xs",
            config.className
          )}
        >
          {config.label}
        </span>
      </div>
    </Link>
  );
}
