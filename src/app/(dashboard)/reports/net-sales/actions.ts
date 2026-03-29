"use server";

import {
  getNetSalesSummary,
  getSalesTotals,
  getFilterOptions,
  type ReportFilters,
} from "@/lib/reports/queries";

export async function fetchNetSales(filters: ReportFilters = {}) {
  const [channelBreakdown, totals, filterOptions] = await Promise.all([
    getNetSalesSummary(filters),
    getSalesTotals(filters),
    getFilterOptions(),
  ]);

  return {
    data: channelBreakdown,
    totals,
    filterOptions,
  };
}
