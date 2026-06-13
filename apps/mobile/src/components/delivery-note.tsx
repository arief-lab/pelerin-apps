"use client";

import { FileText } from "lucide-react";

interface DeliveryNoteProps {
  notes: string;
}

export default function DeliveryNote({ notes }: DeliveryNoteProps) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-start gap-2">
        <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
        <div>
          <p className="mb-1 font-semibold text-sm">Notes</p>
          <p className="text-muted-foreground text-sm">{notes}</p>
        </div>
      </div>
    </div>
  );
}
