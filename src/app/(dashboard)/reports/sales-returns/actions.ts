"use server";

import {
  getSalesReturnsTrend,
  getSalesTotals,
  getFilterOptions,
  type ReportFilters,
} from "@/lib/reports/queries";

export async function fetchSalesReturns(filters: ReportFilters = {}) {
  const [trend, totals, filterOptions] = await Promise.all([
    getSalesReturnsTrend(filters),
    getSalesTotals(filters),
    getFilterOptions(),
  ]);

  return {
    data: trend,
    totals,
    filterOptions,
  };
}
