import { formatKzt } from "@/lib/format";
import type { PriceBreakdown as Breakdown } from "@/lib/pricing";

export function PriceBreakdown({ pricing }: { pricing: Breakdown }) {
  return (
    <dl className="space-y-1 rounded-lg bg-muted/60 p-3 text-sm">
      <div className="flex justify-between gap-4">
        <dt>Student pay</dt>
        <dd className="font-medium">{formatKzt(pricing.studentPayKzt)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt>Service fee ({pricing.feePercent}%)</dt>
        <dd className="font-medium">{formatKzt(pricing.serviceFeeKzt)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-t pt-1">
        <dt className="font-medium">Customer total</dt>
        <dd className="font-semibold">{formatKzt(pricing.customerTotalKzt)}</dd>
      </div>
    </dl>
  );
}
