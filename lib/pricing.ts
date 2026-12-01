export const DEFAULT_FEE_PERCENT = 10;

export type PriceBreakdown = {
  studentPayKzt: number;
  feePercent: number;
  serviceFeeKzt: number;
  customerTotalKzt: number;
};

/**
 * The single place where the service fee and customer total are computed.
 * service_fee_kzt = round(student_pay_kzt * fee_percent / 100)
 * customer_total_kzt = student_pay_kzt + service_fee_kzt
 */
export function computePricing(
  studentPayKzt: number,
  feePercent: number = DEFAULT_FEE_PERCENT,
): PriceBreakdown {
  const serviceFeeKzt = Math.round((studentPayKzt * feePercent) / 100);
  return {
    studentPayKzt,
    feePercent,
    serviceFeeKzt,
    customerTotalKzt: studentPayKzt + serviceFeeKzt,
  };
}
